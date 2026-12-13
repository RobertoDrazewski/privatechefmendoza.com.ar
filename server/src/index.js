import { LANGS } from '../../shared/langs.js';
import { existsSync } from 'node:fs';
import { store } from './db.js';
import { join } from 'node:path';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { ZodError } from 'zod';
import { devPayments, env } from './config.js';
import api from './routes/index.js';
import { startCalendarSync } from './services/calendarSync.js';

const app = express();
app.disable('x-powered-by');
// Detrás de Caddy: sin esto todos los clientes comparten la IP del proxy y el límite de pedidos se aplicaría a todos juntos.
if (env.prod) app.set('trust proxy', 1);
// Turnstile carga su script y su cuadro desde challenges.cloudflare.com.
const CF = 'https://challenges.cloudflare.com';
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: { useDefaults: true, directives: { 'script-src': ["'self'", CF], 'frame-src': ["'self'", CF], 'connect-src': ["'self'", CF], 'img-src': ["'self'", 'data:', 'https://jumboargentina.vteximg.com.br', 'https://carrefourar.vteximg.com.br'] } },
}));
app.use('/api/admin/supplier', express.json({ limit: '8mb' }));
app.use('/api/admin/photo', express.json({ limit: '4mb' }));
app.use(['/api/admin/ai', '/api/admin/promos'], express.json({ limit: '7mb' }));
app.use(express.json({ limit: '50kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
app.use('/api', api);
app.use('/api', (_req, res) => res.status(404).json({ error: 'not_found' }));

// Fotos de platos subidas desde el panel: tienen prioridad sobre las del repositorio.
app.get('/dishes/:file', (req, res, next) => {
  const m = /^([a-z]{3}-[a-z]+-[a-z]+)\.jpg$/.exec(req.params.file);
  const row = m && store.image(`dish-${m[1]}`);
  if (!row) return next();
  res.set('Content-Type', row.mime).set('Cache-Control', 'no-cache').send(Buffer.from(row.data));
});

// En producción el mismo servidor entrega el front compilado.
if (existsSync(env.clientDist)) {
  app.use(express.static(env.clientDist));
  // /en, /pt, /ja... (y sus subpáginas) sirven el HTML de su idioma; el resto, el español.
  app.get('/{*splat}', (req, res) => {
    const lang = /^\/([a-z]{2})(?:\/|$)/.exec(req.path)?.[1];
    const file = lang && lang !== 'es' && LANGS.includes(lang) ? join(env.clientDist, lang, 'index.html') : null;
    res.sendFile(file && existsSync(file) ? file : join(env.clientDist, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  if (err instanceof ZodError) return res.status(400).json({ error: 'invalid', fields: err.flatten().fieldErrors });
  console.error(err);
  res.status(500).json({ error: 'server' });
});

// Las reservas que quedaron sin pagar (el cliente vio el precio y se fue) se marcan «Rechazada» al día siguiente.
const STALE_MS = 24 * 60 * 60 * 1000;
const sweep = () => { try { store.rejectStale(STALE_MS); } catch (e) { console.error('sweep', e.message); } };
sweep();
setInterval(sweep, 60 * 60 * 1000).unref();

startCalendarSync();

app.listen(env.port, () => {
  console.log(`API lista en http://localhost:${env.port}`);
  if (devPayments) console.log('Pagos simulados (sin MP_ACCESS_TOKEN).');
  if (!env.smtpPass) console.log('Correo del formulario sin configurar (SMTP_PASS): las consultas se muestran en la consola.');
});
