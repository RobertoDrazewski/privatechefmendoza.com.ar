import { timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { addDays, LIMITS, toISO } from '../../../shared/constants.js';
import { env } from '../config.js';
import { store } from '../db.js';
import { isoDate } from '../validation.js';
import { notifySafe } from '../services/push.js';

const router = Router();
const MAX_RANGE = 90;

const eachDay = (from, to) => {
  const out = [];
  const [y, m, d] = from.split('-').map(Number);
  let day = new Date(y, m - 1, d);
  for (let i = 0; i < 400; i++) {
    const iso = toISO(day);
    if (iso > to) break;
    out.push(iso);
    day = addDays(day, 1);
  }
  return out;
};

// Disponibilidad pública del chef, solo estados por día (sin datos de clientes).
// libre | ocupado | anticipacion (faltan menos de los días mínimos de aviso) | fuera (más allá del plazo de reserva)
router.get('/availability', (req, res) => {
  const { from, to } = z.object({ from: isoDate, to: isoDate }).parse(req.query);
  if (to < from) return res.status(400).json({ error: 'invalid' });
  const days = eachDay(from, to);
  if (days.length > MAX_RANGE) return res.status(400).json({ error: 'range' });
  const taken = store.takenSlots(from, to);
  const today = new Date();
  const min = toISO(addDays(today, LIMITS.minNoticeDays));
  const max = toISO(new Date(today.getFullYear(), today.getMonth() + LIMITS.monthsAhead, today.getDate()));
  const out = {};
  for (const d of days) out[d] = (taken[d] || []).length ? 'ocupado' : d < min ? 'anticipacion' : d > max ? 'fuera' : 'libre';
  res.set('Cache-Control', 'public, max-age=60').json({ days: out, minNoticeDays: LIMITS.minNoticeDays });
});

const keyOk = (req) => {
  const given = Buffer.from(String(req.get('x-integracion-clave') || ''));
  const real = Buffer.from(env.integrationKey);
  return Boolean(env.integrationKey) && given.length === real.length && timingSafeEqual(given, real);
};

const text = (max) => z.string().trim().max(max).default('');
const body = z.object({
  stays: z.array(z.object({ code: z.string().max(40), from: isoDate, to: isoDate, guests: z.number().int().min(0).max(100).default(0), channel: text(30) })).max(500),
  events: z.array(z.object({ id: z.union([z.number(), z.string()]), date: isoDate, time: text(5), type: z.enum(['chef', 'sunset']), people: z.number().int().min(0).max(1000).default(0), title: text(120) })).max(500),
});

// Terranea envía la foto completa de sus estadías y eventos; reemplaza lo anterior del mismo origen.
// Las estadías se ven en el calendario sin ocupar el día; las cenas del chef sí lo ocupan.
router.post('/terranea', (req, res) => {
  if (!keyOk(req)) return res.status(404).json({ error: 'not_found' });
  const b = body.parse(req.body);
  const rows = [];
  for (const s of b.stays) {
    if (s.to < s.from) continue;
    const label = `estadía ${s.guests} huésp.${s.channel ? ` (${s.channel})` : ''} ${s.from} a ${s.to}`;
    for (const date of eachDay(s.from, s.to).slice(0, 60)) rows.push({ uid: `estadia-${s.code}`, date, summary: label, blocking: 0 });
  }
  for (const e of b.events) {
    if (e.type !== 'chef') continue; // un sunset sin cena no ocupa al chef
    rows.push({ uid: `evento-${e.id}`, date: e.date, summary: `${e.title || 'cena'}${e.time ? ` ${e.time}` : ''} · ${e.people} personas`, blocking: 1 });
  }
  const had = store.getSetting('terraneaSync');
  const known = new Set(store.allExternal().filter((r) => r.source === 'terranea').map((r) => r.uid));
  store.replaceExternal('terranea', rows);
  if (had) {
    // Aviso solo de lo que antes no estaba: una cena nueva en Terranea ocupa el día; una estadía nueva es una oportunidad.
    const today = toISO(new Date());
    const fresh = new Map();
    for (const r of rows) if (!known.has(r.uid) && r.date >= today && !fresh.has(r.uid)) fresh.set(r.uid, r);
    for (const [uid, r] of [...fresh].slice(0, 3)) {
      notifySafe(uid.startsWith('evento-')
        ? { title: 'Terranea te sumó una cena', body: `${r.date}. ${r.summary}` }
        : { title: 'Nueva estadía en Terranea', body: r.summary });
    }
  }
  store.putSetting('terraneaSync', { at: Date.now(), stays: b.stays.length, events: b.events.length });
  res.json({ ok: true, days: rows.length });
});

export default router;
