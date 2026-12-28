import { addDays, toISO } from '../../../shared/constants.js';
import { env } from '../config.js';
import { store } from '../db.js';
import { MARK, pushToGoogle, pullGoogle, googleConfigured } from './googleCalendar.js';

const DOMAIN = 'privatechefmendoza.com.ar';
const MAX_DAYS = 400; // tope por evento, por si el calendario trae algo absurdo

// ── Lectura de un calendario .ics ──────────────────────────────
const ymd = (s) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;

/** Fecha local (Mendoza) de un valor iCal: «20261224», «20261224T190000» o «20261224T220000Z». */
function icalDate(value, params) {
  const v = value.trim();
  if (/^\d{8}$/.test(v) || params.includes('VALUE=DATE')) return { date: ymd(v), allDay: true };
  if (v.endsWith('Z')) {
    const d = new Date(`${ymd(v)}T${v.slice(9, 11)}:${v.slice(11, 13)}:${v.slice(13, 15) || '00'}Z`);
    return { date: toISO(d), allDay: false, time: d.getHours() * 60 + d.getMinutes() };
  }
  return { date: ymd(v), allDay: false, time: Number(v.slice(9, 11)) * 60 + Number(v.slice(11, 13)) };
}

export function parseIcs(text) {
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  const events = [];
  let cur = null;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') { cur = {}; continue; }
    if (line === 'END:VEVENT') { if (cur?.start) events.push(cur); cur = null; continue; }
    if (!cur) continue;
    const i = line.indexOf(':');
    if (i < 0) continue;
    const [name, ...params] = line.slice(0, i).split(';');
    const value = line.slice(i + 1);
    if (name === 'UID') cur.uid = value.trim();
    else if (name === 'SUMMARY') cur.summary = value.replace(/\\,/g, ',').replace(/\\n/g, ' ').trim();
    else if (name === 'STATUS') cur.status = value.trim().toUpperCase();
    else if (name === 'DTSTART') cur.start = icalDate(value, params);
    else if (name === 'DTEND') cur.end = icalDate(value, params);
  }
  return events.filter((e) => e.status !== 'CANCELLED');
}

/** Días que cubre un evento: los de día completo terminan el día anterior a DTEND; los de horario, el día de DTEND. */
function eventDays(e) {
  const days = [];
  const [y, m, d] = e.start.date.split('-').map(Number);
  let day = new Date(y, m - 1, d);
  let last = e.start.date;
  if (e.end) {
    last = e.end.date;
    const exclusive = e.end.allDay || e.end.time === 0;
    if (exclusive && last > e.start.date) { const [ey, em, ed] = last.split('-').map(Number); last = toISO(addDays(new Date(ey, em - 1, ed), -1)); }
  }
  for (let i = 0; i < MAX_DAYS; i++) {
    const iso = toISO(day);
    if (iso > last) break;
    days.push(iso);
    day = addDays(day, 1);
  }
  return days;
}

// «Reserved» / «Reservado» es una reserva real; «Not available» / «No disponible» es un bloqueo del anfitrión.
// Los bloqueos del anfitrión en Airbnb también cierran el día en la web. Si Airbnb devuelve el eco de un bloqueo nuestro,
// se libera solo cuando Airbnb actualiza su calendario (ICAL_IMPORT_BLOCKS=0 para no importarlos).
const isBlock = (summary = '') => /not available|no disponible|blocked|bloquead/i.test(summary);

async function pull(source) {
  const res = await fetch(source.url, { signal: AbortSignal.timeout(20_000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PrivateChefCalendar/1.0)' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  if (!text.includes('BEGIN:VCALENDAR')) throw new Error('no es un calendario .ics');
  const rows = [];
  let events = 0;
  for (const e of parseIcs(text)) {
    if ((e.summary || '').startsWith(MARK)) continue; // lo escribió la web: no se vuelve a importar como si fuera de Airbnb
    events++;
    const blockEvent = isBlock(e.summary);
    for (const date of eventDays(e)) rows.push({ uid: e.uid || `${e.start.date}`, date, summary: e.summary || '', blocking: blockEvent && !env.icalImportBlocks ? 0 : 1 });
  }
  return { rows, events };
}

let running = null;

/** Baja todos los calendarios configurados y reemplaza lo importado. Nunca toca las reservas propias. */
export function syncExternal() {
  if (!env.icalSources.length && !googleConfigured()) return Promise.resolve({ configured: false });
  running ||= (async () => {
    const results = [];
    for (const s of env.icalSources) {
      try {
        const { rows, events } = await pull(s);
        store.replaceExternal(s.name, rows);
        results.push({ name: s.name, ok: true, events, days: rows.filter((r) => r.blocking).length });
      } catch (e) {
        // Si falla, se conserva lo último que se bajó: mejor un dato viejo que dejar libre un día ocupado.
        results.push({ name: s.name, ok: false, error: e.message });
      }
    }
    if (googleConfigured()) {
      try {
        const { rows, events } = await pullGoogle();
        store.replaceExternal('google', rows);
        results.push({ name: 'google', ok: true, events, days: rows.length });
      } catch (e) { results.push({ name: 'google', ok: false, error: e.message }); }
    }
    const status = { at: Date.now(), results };
    store.putSetting('calendarSync', status);
    const google = await pushToGoogle();
    return { configured: true, ...status, google };
  })().finally(() => { running = null; });
  return running;
}

/** Antes de confirmar una reserva: si el calendario importado tiene más de `maxAgeMs`, lo actualiza (sin trabar la reserva si falla). */
export async function syncIfStale(maxAgeMs = 5 * 60_000) {
  if (!env.icalSources.length && !googleConfigured()) return;
  const last = store.getSetting('calendarSync');
  if (last && Date.now() - last.at < maxAgeMs) return;
  try { await syncExternal(); } catch { /* se sigue con lo que hay */ }
}

// ── Calendario que publicamos (Airbnb y Google lo leen) ────────
const stamp = () => new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const compact = (iso) => iso.replace(/-/g, '');
const nextDay = (iso) => { const [y, m, d] = iso.split('-').map(Number); return toISO(addDays(new Date(y, m - 1, d), 1)); };

/** Reservas vigentes y días bloqueados, sin ningún dato del cliente. */
export function buildIcs() {
  const since = toISO(addDays(new Date(), -30));
  const now = Date.now();
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Private Chef Mendoza//Calendario//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Private Chef Mendoza'];
  const add = (uid, date, summary) => out.push('BEGIN:VEVENT', `UID:${uid}@${DOMAIN}`, `DTSTAMP:${stamp()}`, `DTSTART;VALUE=DATE:${compact(date)}`, `DTEND;VALUE=DATE:${compact(nextDay(date))}`, `SUMMARY:${summary}`, 'TRANSP:OPAQUE', 'END:VEVENT');
  const seen = new Set();
  for (const b of store.allBookings()) {
    const active = b.status === 'paid' || b.status === 'done' || (b.status === 'pending' && b.hold_until > now);
    if (!active || b.date < since) continue;
    seen.add(b.date);
    add(`reserva-${b.code}`, b.date, 'Reservado');
  }
  for (const k of store.allBlocks()) {
    if (k.date < since || seen.has(k.date)) continue;
    seen.add(k.date);
    add(`bloqueo-${k.date}`, k.date, 'No disponible');
  }
  out.push('END:VCALENDAR');
  return out.join('\r\n') + '\r\n';
}

export function startCalendarSync() {
  if (!env.icalSources.length && !googleConfigured()) return;
  syncExternal().catch(() => {});
  setInterval(() => syncExternal().catch(() => {}), 15 * 60_000).unref();
}
