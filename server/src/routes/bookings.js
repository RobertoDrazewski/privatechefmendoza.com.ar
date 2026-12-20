import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { codeSchema, bookingSchema, quoteSchema } from '../validation.js';
import { newCode, store } from '../db.js';
import { quote } from '../pricing.js';
import { seasonOf } from '../../../shared/constants.js';
import { bookingError, newHold } from '../services/booking.js';
import { requireCaptcha } from '../services/turnstile.js';
import { notifySafe } from '../services/push.js';
import { discountFor } from '../services/referral.js';
import { bestDiscount } from '../services/promos.js';
import { env } from '../config.js';
import { toUsd, usdRate } from '../services/fx.js';
import { syncIfStale } from '../services/calendarSync.js';

const router = Router();
// Menú y parrillada toman la estación de la fecha elegida: la fecha nunca se bloquea por la estación.
const withSeason = (selection, date) => {
  if (date && (selection.format === 'menu' || selection.format === 'grill')) selection.season = seasonOf(date);
};

const writeLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });

// Presupuesto: el precio aparece recién en el último paso.
router.post('/quote', async (req, res) => {
  const { selection, zone, email, referral, date } = quoteSchema.parse(req.body);
  withSeason(selection, date);
  const d = bestDiscount(discountFor(email, referral), date);
  const q = quote(selection, zone, d.pct);
  if (!q) return res.status(400).json({ error: 'zone' });
  const fx = env.usdAlias ? await usdRate() : null;
  res.json({ ...q, discountReason: d.reason, promoTitle: d.promo?.title || null, referralInvalid: d.referralInvalid, usd: fx ? { rate: fx.rate, total: toUsd(q.total, fx.rate) } : null });
});

router.post('/', writeLimit, requireCaptcha, async (req, res) => {
  const { selection, zone, date, slot, client, referral } = bookingSchema.parse(req.body); // `utensils` ya fue validado
  withSeason(selection, date);
  const d = bestDiscount(discountFor(client.email, referral), date);
  const q = quote(selection, zone, d.pct);
  if (!q) return res.status(400).json({ error: 'zone' });
  q.discountReason = d.reason;
  if (d.promo) q.promoTitle = d.promo.title;
  await syncIfStale(); // última mirada al calendario de Airbnb antes de ocupar el día
  const error = bookingError(date, selection);
  if (error) return res.status(409).json({ error });

  const code = newCode();
  store.insertBooking({
    code,
    hold_until: newHold(),
    date,
    slot,
    zone,
    persons: selection.persons,
    format: selection.format,
    selection: JSON.stringify(selection),
    client: JSON.stringify({ ...client, utensils: true }),
    quote: JSON.stringify(q),
    referrer: d.reason === 'referred' ? d.referrer : null,
    credit_used: d.reason === 'credit' ? 1 : 0,
    accepted_at: Date.now(), // hora en que aceptó las condiciones (`accepts` es obligatorio)
    created_at: Date.now(),
  });
  notifySafe({ title: 'Nueva reserva sin pagar', body: `${date} · ${selection.persons} personas · ${client.name || ''}`.trim() });
  res.status(201).json({ code, quote: q });
});

router.get('/:code', (req, res) => {
  const { code } = codeSchema.parse(req.params);
  const b = store.bookingByCode(code);
  if (!b) return res.status(404).json({ error: 'not_found' });
  res.json({
    code: b.code,
    status: b.status,
    date: b.date,
    slot: b.slot,
    persons: b.persons,
    format: b.format,
    selection: b.selection,
    quote: b.quote,
    name: b.client.name,
    // Pago en dólares: datos de la transferencia mientras la reserva espera el pago.
    usd: b.pay_method === 'usd' && b.status === 'pending' && env.usdAlias ? { alias: env.usdAlias, amount: b.usd_amount, rate: b.usd_rate, until: b.hold_until } : null,
    contact: { whatsapp: env.contactWhatsapp, email: env.contactEmail },
    // Datos para el ingreso al barrio: solo con la reserva pagada.
    chef: b.status === 'paid' && env.chefName && env.chefDni ? { name: env.chefName, dni: env.chefDni } : null,
  });
});

export default router;
