import nodemailer from 'nodemailer';
import { env } from '../config.js';

let transport;
const getTransport = () => (transport ||= nodemailer.createTransport({ service: 'gmail', auth: { user: env.smtpUser, pass: env.smtpPass } }));

/** Escapa el texto del cliente antes de armar el HTML del correo. */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * Entrega al chef una consulta del formulario. Responde a la dirección del cliente.
 * Sin SMTP_PASS (y fuera de producción) solo se muestra en la consola.
 */
export async function sendContact({ name, email, phone, message }) {
  const subject = `Consulta web: ${name}`;
  const text = `Nombre: ${name}\nCorreo: ${email}\nTeléfono: ${phone || '—'}\n\n${message}`;
  if (!env.smtpPass) {
    if (env.prod) throw new Error('mail_not_configured');
    console.log(`[correo simulado] ${subject}\n${text}`);
    return { simulated: true };
  }
  const html = `<p><strong>${esc(name)}</strong><br>${esc(email)}${phone ? `<br>${esc(phone)}` : ''}</p><p style="white-space:pre-wrap">${esc(message)}</p>`;
  await getTransport().sendMail({ from: `"Private Chef" <${env.smtpUser}>`, to: env.contactTo, replyTo: `"${name.replace(/["\r\n]/g, '')}" <${email}>`, subject, text, html });
  return { simulated: false };
}
