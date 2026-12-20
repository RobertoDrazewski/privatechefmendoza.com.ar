import { createHash } from 'node:crypto';
import { Router } from 'express';
import { LIMITS } from '../../../shared/constants.js';
import { devPayments, env } from '../config.js';
import { getPricing } from '../pricing.js';
import { store } from '../db.js';
import { getCatalog } from '../catalog.js';
import { isoDate } from '../validation.js';
import bookings from './bookings.js';
import payments from './payments.js';
import reviews from './reviews.js';
import contact from './contact.js';
import admin from './admin.js';
import calendar from './calendar.js';
import promos from './promos.js';
import chat from './chat.js';
import integration from './integration.js';

const api = Router();

// Configuración pública: nunca incluye precios.
api.get('/config', (_req, res) => {
  res.json({
    limits: LIMITS,
    zones: getPricing().zones.map(({ id, name }) => ({ id, name })),
    devPayments,
    usdPayments: Boolean(env.usdAlias),
    turnstileSiteKey: env.turnstileSite,
    contact: { whatsapp: env.contactWhatsapp, email: env.contactEmail },
  });
});

// Estado del servicio (Coolify y Docker lo consultan para saber si está sano).
api.get('/health', (_req, res) => res.json({ ok: true }));

api.get('/catalog', (_req, res) => res.json(getCatalog()));

api.get('/availability', (req, res) => {
  const month = String(req.query.month || '');
  if (!/^\d{4}-\d{2}$/.test(month)) return res.status(400).json({ error: 'invalid' });
  const from = isoDate.parse(`${month}-01`);
  const days = store.takenSlots(from, `${month}-31`);
  res.json({ days });
});

// Estadísticas propias, sin cookies ni datos personales: el visitante es un código que cambia cada día.
const EVENTS = new Set(['visit', 'reserve', 'instagram', 'terranea']);
const todayMza = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Mendoza' });
api.post('/m', (req, res) => {
  res.sendStatus(204);
  const ua = String(req.headers['user-agent'] || '');
  if (!ua || /bot|crawl|spider|slurp|preview|headless|lighthouse|curl|wget/i.test(ua)) return;
  const event = String(req.body?.e || '');
  if (!EVENTS.has(event)) return;
  const day = todayMza();
  const visitor = createHash('sha256').update(`${day}|${req.ip}|${ua}|${env.adminToken || 'local'}`).digest('hex').slice(0, 16);
  const clean = (v, n) => String(v || '').replace(/[^\w-]/g, '').slice(0, n) || null;
  const origin = ['directo', 'instagram', 'google', 'whatsapp', 'facebook', 'airbnb', 'terranea', 'otro'].includes(req.body?.o) ? req.body.o : null;
  try {
    store.addMetric({ day, event, place: clean(req.body?.l, 30), visitor, lang: clean(req.body?.i, 2), origin, device: /mobile|android|iphone/i.test(ua) ? 'celular' : 'computadora' });
  } catch { /* las estadísticas nunca rompen la web */ }
});

api.use('/bookings', bookings);
api.use('/payments', payments);
api.use('/reviews', reviews);
api.use('/contact', contact);
api.use('/calendar', calendar);
api.use('/promos', promos);
api.use('/chat', chat);
api.use('/integration', integration);
api.use('/admin', admin);

export default api;
