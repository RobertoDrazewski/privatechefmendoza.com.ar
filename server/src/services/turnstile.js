import { env } from '../config.js';

/** Middleware: exige un token de Turnstile válido en `req.body.captcha`. Sin claves configuradas, deja pasar. */
export async function requireCaptcha(req, res, next) {
  if (!env.turnstileSecret) return next();
  const token = typeof req.body?.captcha === 'string' ? req.body.captcha : '';
  if (!token) return res.status(400).json({ error: 'captcha' });
  try {
    const form = new URLSearchParams({ secret: env.turnstileSecret, response: token });
    if (req.ip) form.set('remoteip', req.ip);
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form, signal: AbortSignal.timeout(8000) });
    const data = await r.json();
    if (!data.success) return res.status(400).json({ error: 'captcha' });
    next();
  } catch (e) {
    console.error('turnstile:', e.message);
    res.status(503).json({ error: 'captcha' });
  }
}
