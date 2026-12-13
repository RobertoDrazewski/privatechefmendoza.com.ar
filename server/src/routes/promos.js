import { Router } from 'express';
import { store } from '../db.js';
import { visiblePromos } from '../services/promos.js';

const router = Router();

// Carrusel de promociones de la portada: solo lo que se muestra (sin imágenes embebidas).
router.get('/', (_req, res) => {
  res.json(visiblePromos().map((p) => ({ id: p.id, title: p.title, sub: p.sub, pct: p.pct, from: p.from, to: p.to, img: p.image ? `/api/promos/${p.id}/image?v=${p.image}` : '' })));
});

router.get('/:id/image', (req, res) => {
  const row = /^[a-z0-9-]{1,40}$/.test(req.params.id) && store.image(`promo-${req.params.id}`);
  if (!row) return res.status(404).end();
  res.set('Content-Type', row.mime).set('Cache-Control', 'public, max-age=31536000, immutable').send(Buffer.from(row.data));
});

export default router;
