import { fileURLToPath } from 'node:url';

process.env.TZ ||= 'America/Argentina/Mendoza';

const prod = process.env.NODE_ENV === 'production';

export const env = {
  prod,
  port: Number(process.env.PORT) || 3001,
  // URL pública del sitio (vuelta desde Mercado Pago). En desarrollo es el front de Vite.
  siteUrl: process.env.SITE_URL || 'http://localhost:5173',
  // URL pública de la API para el webhook (opcional; en local se confirma al volver del pago).
  webhookUrl: process.env.WEBHOOK_URL || '',
  mpToken: process.env.MP_ACCESS_TOKEN || '',
  adminToken: process.env.ADMIN_TOKEN || '',
  // Contacto público (opcional): se muestra si el cliente debe escribirme antes de reservar.
  contactWhatsapp: (process.env.CONTACT_WHATSAPP || '').replace(/\D/g, ''),
  contactEmail: process.env.CONTACT_EMAIL || '',
  // Correo del formulario: cuenta de Gmail con clave de aplicación. Las consultas llegan a contactTo.
  smtpUser: process.env.SMTP_USER || 'drazewski@gmail.com',
  smtpPass: (process.env.SMTP_PASS || '').replace(/\s/g, ''),
  contactTo: process.env.CONTACT_TO || 'drazewski@gmail.com',
  // Datos del chef para que el cliente lo anuncie en la guardia del barrio (se leen del entorno, no del repo).
  chefName: process.env.CHEF_FULL_NAME || '',
  chefDni: process.env.CHEF_DNI || '',
  // Carpeta con los documentos del chef que se adjuntan al correo de confirmación (ver server/docs/README.md).
  docsDir: process.env.DOCS_DIR || fileURLToPath(new URL('../docs', import.meta.url)),
  // Alias de Mercado Pago donde el cliente puede enviar una propina (se menciona al final del correo de cierre).
  tipAlias: process.env.TIP_ALIAS || 'drazewski.roberto',
  // Alias de la cuenta en dólares (Mercado Pago). Si está definido, la reserva ofrece pagar en USD por transferencia
  // y el correo de cierre lo menciona junto al alias en pesos para la propina.
  usdAlias: process.env.USD_ALIAS || '',
  // Captcha de Cloudflare (Turnstile). Sin las dos claves no se exige (desarrollo).
  turnstileSite: process.env.TURNSTILE_SITE_KEY || '',
  turnstileSecret: process.env.TURNSTILE_SECRET_KEY || '',
  dbPath: process.env.DB_PATH || fileURLToPath(new URL('../data/chef.db', import.meta.url)),
  clientDist: fileURLToPath(new URL('../../client/dist', import.meta.url)),
};

/** Sin token de Mercado Pago y fuera de producción, el pago se simula. */
export const devPayments = !env.mpToken && !env.prod;
