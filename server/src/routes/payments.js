import { Router } from 'express';
import { z } from 'zod';
import { devPayments, env } from '../config.js';
import { store } from '../db.js';
import { codeSchema } from '../validation.js';
import { bookingError, newHold } from '../services/booking.js';
import { confirmPayment, createCheckout, paymentCode } from '../services/mercadopago.js';
import { notifyPaid } from '../services/mailer.js';
import { toUsd, usdRate } from '../services/fx.js';

// Transferencia en dólares: el turno queda reservado 48 horas mientras llega el pago.
const USD_HOLD_MS = 48 * 60 * 60 * 1000;

const router = Router();

const pendingBooking = (code) => {
  const b = store.bookingByCode(code);
  return b?.status === 'pending' ? b : null;
};

// Devuelve la URL de pago. Si la reserva venció, la renueva solo si el turno sigue libre.
router.post('/checkout', async (req, res) => {
  const { code } = codeSchema.parse(req.body);
  const b = pendingBooking(code);
  if (!b) return res.status(404).json({ error: 'not_found' });

  if (b.hold_until < Date.now()) {
    if (bookingError(b.date, b.selection)) return res.status(409).json({ error: 'slot_taken' });
    store.extendHold(code, newHold());
  }
  const url = devPayments ? `${env.siteUrl}/reserva/${code}` : await createCheckout(b);
  res.json({ url });
});

// Pago en dólares por transferencia: fija el monto en USD con la cotización del momento.
router.post('/usd', async (req, res) => {
  if (!env.usdAlias) return res.status(404).json({ error: 'not_found' });
  const { code } = codeSchema.parse(req.body);
  const b = pendingBooking(code);
  if (!b) return res.status(404).json({ error: 'not_found' });
  if (b.hold_until < Date.now() && bookingError(b.date, b.selection)) return res.status(409).json({ error: 'slot_taken' });
  const fx = await usdRate();
  if (!fx) return res.status(503).json({ error: 'rate' });
  const amount = toUsd(b.quote.total, fx.rate);
  store.setUsd(code, amount, fx.rate, Date.now() + USD_HOLD_MS);
  res.json({ alias: env.usdAlias, amount, rate: fx.rate });
});

// Vuelta desde Mercado Pago: se verifica el pago contra su API.
router.post('/confirm', async (req, res) => {
  const { code, paymentId } = z.object({ ...codeSchema.shape, paymentId: z.string().regex(/^\d+$/) }).parse(req.body);
  const b = await confirmPayment(code, paymentId);
  res.json({ status: b?.status ?? 'unknown' });
});

// Webhook de Mercado Pago (requiere WEBHOOK_URL pública).
router.post('/webhook', async (req, res) => {
  const id = req.body?.data?.id || req.query['data.id'] || req.query.id;
  res.sendStatus(200);
  if (!id || (req.body?.type ?? req.query.type ?? req.query.topic) !== 'payment') return;
  try {
    const code = await paymentCode(id);
    if (code) await confirmPayment(code, id);
  } catch (e) {
    console.error('webhook', e.message);
  }
});

// Solo desarrollo sin token: simula el pago aprobado.
router.post('/dev-confirm', (req, res) => {
  if (!devPayments) return res.status(404).json({ error: 'not_found' });
  const { code } = codeSchema.parse(req.body);
  if (!pendingBooking(code)) return res.status(404).json({ error: 'not_found' });
  store.markPaid(code, 'dev');
  notifyPaid(code);
  res.json({ status: 'paid' });
});

export default router;
