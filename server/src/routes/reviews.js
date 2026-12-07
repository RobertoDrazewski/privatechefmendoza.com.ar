import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { toISO } from '../../../shared/constants.js';
import { store } from '../db.js';
import { requireCaptcha } from '../services/turnstile.js';
import { reviewSchema } from '../validation.js';

const router = Router();
const writeLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

router.get('/', (_req, res) => {
  res.json(store.reviews().map(({ name, rating, text, created_at }) => ({ name, rating, text, createdAt: created_at })));
});

// Solo puede reseñar quien tiene una reserva paga, con su código y email, una vez realizado el servicio.
router.post('/', writeLimit, requireCaptcha, (req, res) => {
  const { code, email, name, rating, text } = reviewSchema.parse(req.body);
  const b = store.bookingByCode(code);
  if (!b || b.status !== 'paid' || b.client.email !== email) return res.status(403).json({ error: 'not_client' });
  if (b.date > toISO(new Date())) return res.status(403).json({ error: 'too_early' });
  if (store.hasReview(b.id)) return res.status(409).json({ error: 'already' });
  store.addReview({ bookingId: b.id, name: name || 'Anónimo', rating, text });
  res.status(201).json({ ok: true });
});

export default router;
