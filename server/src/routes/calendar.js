import { timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { env } from '../config.js';
import { buildIcs } from '../services/calendarSync.js';

const router = Router();

// Calendario público con clave en la URL: /api/calendar/<CALENDAR_TOKEN>.ics
// Lo leen Airbnb y Google Calendar. No trae nombres ni datos de clientes.
router.get('/:file', (req, res) => {
  const given = Buffer.from(String(req.params.file).replace(/\.ics$/, ''));
  const real = Buffer.from(env.calendarToken);
  if (!env.calendarToken || given.length !== real.length || !timingSafeEqual(given, real)) return res.status(404).json({ error: 'not_found' });
  res.set({ 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store' }).send(buildIcs());
});

export default router;
