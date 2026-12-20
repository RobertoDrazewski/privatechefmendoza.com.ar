import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { store } from '../db.js';
import { requireCaptcha } from '../services/turnstile.js';
import { notifySafe } from '../services/push.js';
import { reviewSchema } from '../validation.js';

const router = Router();
const writeLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });

// Solo las últimas 5 opiniones aprobadas desde el panel. El texto se devuelve tal como se escribió, con su idioma.
router.get('/', (_req, res) => {
  res.json(store.reviews().map(({ name, rating, text, lang, created_at }) => ({ name, rating, text, lang, createdAt: created_at })));
});

// Cualquiera puede opinar. Queda pendiente hasta que se aprueba en el panel de administración.
router.post('/', writeLimit, requireCaptcha, (req, res) => {
  if (req.body?.website) return res.status(201).json({ ok: true }); // campo trampa para bots: se descarta en silencio
  const { name, rating, text, lang } = reviewSchema.parse(req.body);
  store.addReview({ name: name || 'Anónimo', rating, text, lang });
  notifySafe({ title: 'Reseña por aprobar', body: `${rating} estrellas de ${name || 'Anónimo'}` });
  res.status(201).json({ ok: true });
});

export default router;
