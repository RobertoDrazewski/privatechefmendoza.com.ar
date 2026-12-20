import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { requireCaptcha } from '../services/turnstile.js';
import { notifySafe } from '../services/push.js';
import { sendContact } from '../services/mailer.js';

const router = Router();

// Pocas consultas por hora desde una misma conexión: evita el envío masivo de correo.
router.use(rateLimit({ windowMs: 60 * 60 * 1000, limit: 6, standardHeaders: true, legacyHeaders: false, message: { error: 'too_many' } }));

const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(120),
  phone: z.string().trim().max(30).default(''),
  message: z.string().trim().min(10).max(1500),
  captcha: z.string().optional(),
  website: z.string().max(0).optional().default(''), // trampa para bots: queda vacío en un formulario real
});

router.post('/', requireCaptcha, async (req, res, next) => {
  try {
    const body = contactSchema.parse(req.body);
    await sendContact(body);
    notifySafe({ title: 'Nueva consulta', body: `${body.name}: ${body.message}`.slice(0, 160) });
    res.json({ ok: true });
  } catch (e) {
    if (e instanceof z.ZodError) return next(e);
    console.error('contacto:', e.message);
    res.status(502).json({ error: 'mail' });
  }
});

export default router;
