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
  adminToken: (process.env.ADMIN_TOKEN || '').trim().replace(/^(['"])(.*)\1$/, '$2').trim(),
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
  // Calendarios que se importan para no pisar fechas: «nombre|https://…/calendario.ics», separados por coma o salto de línea.
  // Ej.: airbnb|https://www.airbnb.com/calendar/ical/123.ics?s=abc,google|https://calendar.google.com/calendar/ical/…/basic.ics
  icalSources: (process.env.ICAL_IMPORT_URLS || '').split(/[\n,]+/).map((s) => s.trim()).filter(Boolean)
    .map((s) => { const i = s.indexOf('|'); return i > 0 ? { name: s.slice(0, i).trim(), url: s.slice(i + 1).trim() } : { name: 'calendario', url: s }; })
    .filter((s) => /^https:\/\//.test(s.url)),
  // 1 = los días «No disponible» del calendario importado también bloquean la web (por defecto solo las reservas).
  icalImportBlocks: process.env.ICAL_IMPORT_BLOCKS === '1',
  // Escritura en Google Calendar (el que Airbnb Services ya tiene conectado): id del calendario y JSON de la cuenta de servicio (o ese JSON en base64).
  googleCalendarId: process.env.GOOGLE_CALENDAR_ID || '',
  googleServiceAccount: process.env.GOOGLE_SERVICE_ACCOUNT_JSON || '',
  // Clave en la URL del calendario que publicamos (/api/calendar/<clave>.ics). Vacía = no se publica.
  calendarToken: process.env.CALENDAR_TOKEN || '',
  // Clave compartida con la web de Terranea (header x-integracion-clave). Vacía = la sincronización queda desactivada.
  integrationKey: process.env.INTEGRATION_KEY || '',
  dbPath: process.env.DB_PATH || fileURLToPath(new URL('../data/chef.db', import.meta.url)),
  clientDist: fileURLToPath(new URL('../../client/dist', import.meta.url)),
};

/** Sin token de Mercado Pago y fuera de producción, el pago se simula. */
export const devPayments = !env.mpToken && !env.prod;
