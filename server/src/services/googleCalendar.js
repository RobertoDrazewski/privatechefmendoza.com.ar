import { createSign } from 'node:crypto';
import { addDays, toISO } from '../../../shared/constants.js';
import { env } from '../config.js';
import { store } from '../db.js';

// Escribe las reservas y bloqueos de la web en un calendario de Google (el que Airbnb Services ya tiene conectado),
// así Airbnb los ve sin que haya que tocar nada a mano. Usa una cuenta de servicio de Google: gratis y sin pantalla de login.
export const MARK = 'Web · ';
const API = 'https://www.googleapis.com/calendar/v3/calendars';
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');

export const googleConfigured = () => Boolean(env.googleCalendarId && env.googleServiceAccount);

function credentials() {
  const raw = env.googleServiceAccount.trim();
  return JSON.parse(raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8'));
}

let token = { value: '', exp: 0 };
async function accessToken() {
  if (token.value && Date.now() < token.exp - 60_000) return token.value;
  const c = credentials();
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: 'RS256', typ: 'JWT' });
  const body = b64({ iss: c.client_email, scope: 'https://www.googleapis.com/auth/calendar.events', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
  const sig = createSign('RSA-SHA256').update(`${head}.${body}`).sign(c.private_key, 'base64url');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${body}.${sig}` }),
    signal: AbortSignal.timeout(20_000),
  });
  const j = await res.json();
  if (!res.ok) throw new Error(`token: ${j.error_description || j.error || res.status}`);
  token = { value: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return token.value;
}

async function g(path, method = 'GET', body) {
  const res = await fetch(`${API}/${encodeURIComponent(env.googleCalendarId)}${path}`, {
    method,
    headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20_000),
  });
  if (res.status === 204 || res.status === 410) return {};
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`google ${res.status}: ${j.error?.message || ''}`);
  return j;
}

const nextDay = (iso) => { const [y, m, d] = iso.split('-').map(Number); return toISO(addDays(new Date(y, m - 1, d), 1)); };

/** Lo que tiene que existir en Google: una entrada por día ocupado por la web (reservas vigentes + bloqueos propios). */
function wanted() {
  const since = toISO(addDays(new Date(), -1));
  const now = Date.now();
  const out = new Map();
  for (const b of store.allBookings()) {
    const active = b.status === 'paid' || b.status === 'done' || (b.status === 'pending' && b.hold_until > now);
    if (active && b.date >= since) out.set(`d-${b.date}`, { date: b.date, summary: `${MARK}Reservado` });
  }
  for (const k of store.allBlocks()) if (k.date >= since && !out.has(`d-${k.date}`)) out.set(`d-${k.date}`, { date: k.date, summary: `${MARK}Bloqueado` });
  return out;
}

/** Lo que Airbnb (u otra fuente) puso en el calendario de Google: solo eventos de día completo, que son los que ocupan fechas.
 *  Los eventos con horario (turnos médicos, reuniones) no bloquean la web, y los que escribe la propia web se ignoran. */
export async function pullGoogle() {
  const rows = [];
  let pageToken, events = 0;
  const from = toISO(addDays(new Date(), -1));
  const to = toISO(addDays(new Date(), 400));
  do {
    const q = new URLSearchParams({ timeMin: `${from}T00:00:00Z`, timeMax: `${to}T00:00:00Z`, singleEvents: 'true', maxResults: '250' });
    if (pageToken) q.set('pageToken', pageToken);
    const j = await g(`/events?${q}`);
    for (const e of j.items || []) {
      if (e.status === 'cancelled' || !e.start?.date) continue; // los de día completo creados a mano vienen como «Libre»: igual ocupan la fecha
      if (e.extendedProperties?.private?.source === 'chefweb' || (e.summary || '').startsWith(MARK)) continue;
      events++;
      let day = e.start.date;
      const last = e.end?.date ? toISO(addDays(new Date(`${e.end.date}T12:00:00`), -1)) : day;
      for (let i = 0; i < 400 && day <= last; i++) { rows.push({ uid: e.id, date: day, summary: e.summary || '', blocking: 1 }); day = nextDay(day); }
    }
    pageToken = j.nextPageToken;
  } while (pageToken);
  return { rows, events };
}

let running = null;

/** Deja el calendario de Google igual a la web: crea lo que falta, borra lo que ya no corresponde. Solo toca eventos creados por la web. */
export function pushToGoogle() {
  if (!googleConfigured()) return Promise.resolve({ configured: false });
  running ||= (async () => {
    try {
      const want = wanted();
      const have = new Map();
      let pageToken;
      do {
        const q = new URLSearchParams({ privateExtendedProperty: 'source=chefweb', timeMin: `${toISO(addDays(new Date(), -1))}T00:00:00Z`, singleEvents: 'true', maxResults: '250' });
        if (pageToken) q.set('pageToken', pageToken);
        const j = await g(`/events?${q}`);
        for (const e of j.items || []) have.set(e.extendedProperties?.private?.key, e);
        pageToken = j.nextPageToken;
      } while (pageToken);
      let created = 0, removed = 0;
      for (const [key, w] of want) {
        if (have.has(key)) continue;
        await g('/events', 'POST', { summary: w.summary, start: { date: w.date }, end: { date: nextDay(w.date) }, transparency: 'opaque', extendedProperties: { private: { source: 'chefweb', key } } });
        created++;
      }
      for (const [key, e] of have) {
        if (want.has(key) || !key) continue;
        await g(`/events/${encodeURIComponent(e.id)}`, 'DELETE');
        removed++;
      }
      const status = { at: Date.now(), ok: true, created, removed, total: want.size };
      store.putSetting('googlePush', status);
      return { configured: true, ...status };
    } catch (e) {
      const status = { at: Date.now(), ok: false, error: e.message };
      store.putSetting('googlePush', status);
      return { configured: true, ...status };
    }
  })().finally(() => { running = null; });
  return running;
}
