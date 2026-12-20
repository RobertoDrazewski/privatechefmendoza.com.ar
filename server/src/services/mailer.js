import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import nodemailer from 'nodemailer';
import { ALLERGENS } from '../../../shared/allergens.js';
import { BRAND, slotTime } from '../../../shared/constants.js';
import { env } from '../config.js';
import { store } from '../db.js';
import { buildReceipt } from './receipt.js';

/** Sello de la marca, incrustado por cid en el encabezado de los correos al cliente. */
const LOGO_MAIL = { filename: 'private-chef.png', path: fileURLToPath(new URL('../../assets/logo-mail.png', import.meta.url)), cid: 'seal', contentDisposition: 'inline' };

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

// ── Confirmación de la reserva ─────────────────────────────────────────────
import { IDX, LANGS } from '../../../shared/langs.js';

import { MAIL as MAIL_BASE } from './mailText.js';
import { expand } from './langText.js';
import { notifySafe } from './push.js';

/** Textos del correo en cualquiera de los 12 idiomas (los que no están traducidos usan el inglés). */
const MAIL = new Proxy({}, { get: (_t, lang) => expand('mail', MAIL_BASE, lang) });

/** Documentos del chef que se adjuntan si el archivo existe en la carpeta de documentos. El CV puede tener una versión por idioma. */
const DOCS = [
  { key: 'cv', files: (lang) => [`cv-${lang}`, 'cv-en', 'cv'] },
  { key: 'antecedentes', files: () => ['antecedentes'] },
  { key: 'dni', files: () => ['dni'] },
  { key: 'bromatologia', files: () => ['carnet-manipulador'] },
  { key: 'constancia', files: () => ['constancia-arca'] },
  { key: 'diploma', files: () => ['diploma-food-safety'] },
];
const DOC_EXT = ['pdf', 'jpg', 'jpeg', 'png'];

function bookingDocs(lang) {
  const names = MAIL[lang].docs;
  const out = [];
  for (const d of DOCS) {
    for (const base of d.files(lang)) {
      const ext = DOC_EXT.find((e) => existsSync(join(env.docsDir, `${base}.${e}`)));
      if (ext) {
        out.push({ label: names[d.key], filename: `${names[d.key]}.${ext}`, path: join(env.docsDir, `${base}.${ext}`) });
        break;
      }
    }
  }
  return out;
}

/** Convierte los bloques de un correo en texto plano y HTML. Un bloque puede llevar `img` (foto incrustada por cid). */
function render(blocks) {
  const text = blocks.map((x) => [x.h && `${x.h}\n${'-'.repeat(x.h.length)}`, ...(x.lead || []), ...(x.rows || []).map(([k, v]) => `${k}: ${v}`), ...(x.p || [])].filter(Boolean).join('\n')).join('\n\n');
  const inner = blocks.map((x) => [
    x.h && `<h3 style="margin:22px 0 6px;font-family:Georgia,serif;font-weight:normal">${esc(x.h)}</h3>`,
    ...(x.lead || []).map((t) => `<p style="margin:6px 0">${esc(t)}</p>`),
    x.rows && `<table style="border-collapse:collapse">${x.rows.map(([k, v]) => `<tr><td style="padding:3px 14px 3px 0;color:#666">${esc(k)}</td><td style="padding:3px 0"><strong>${esc(v)}</strong></td></tr>`).join('')}</table>`,
    ...(x.p || []).map((t) => `<p style="margin:6px 0">${esc(t)}</p>`),
    x.img && `<p style="margin:12px 0"><img src="cid:${x.img}" alt="" style="max-width:100%;border-radius:8px"></p>`,
  ].filter(Boolean).join('')).join('');
  const head = `<div style="text-align:center;padding:6px 0 18px;margin-bottom:6px;border-bottom:2px solid #c9a24b"><img src="cid:seal" width="110" height="110" alt="${esc(BRAND)}" style="display:block;margin:0 auto;border:0"></div>`;
  const foot = `<div style="margin-top:28px;padding-top:14px;border-top:1px solid #d9cfb8;font-size:12px;line-height:1.5;color:#6b665c;text-align:center">${esc(BRAND)}<br>Mendoza, Argentina · ${esc(env.siteUrl.replace(/^https?:\/\//, ''))}</div>`;
  return { text, html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#222;max-width:560px;margin:0 auto">${head}${inner}${foot}</div>` };
}

/** Arma asunto, texto y HTML del correo de confirmación para una reserva pagada. */
function buildConfirmation(b) {
  const lang = LANGS.includes(b.client.lang) ? b.client.lang : 'es';
  const m = MAIL[lang];
  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'full' }).format(new Date(`${b.date}T00:00`));
  const when = `${date} · ${slotTime(b.slot)}`;
  const picked = (b.client.allergens || []).map((k) => ALLERGENS.find((a) => a.key === k)?.n[IDX[lang]] || k);
  const free = (b.client.allergies || '').trim();
  const allergies = picked.length || free ? [...picked, ...(free ? [free] : [])].join('; ') : m.none;
  const link = (path) => `${env.siteUrl}${path}`;

  // Cada bloque: título opcional y filas [etiqueta, valor] o párrafos de texto.
  const blocks = [
    { p: [m.hello(b.client.name), m.intro, m.receipt.text] },
    {
      h: m.summary,
      rows: [[m.code, b.code], [m.service, m.formats[b.format] || b.format], [m.when, when], [m.guests, String(b.persons)], [m.where, b.client.address], [m.allergies, allergies]],
      p: [`${m.detail}: ${link(`/reserva/${b.code}`)}`],
    },
  ];
  if (env.chefName && env.chefDni) {
    blocks.push({ h: m.gate, lead: [m.gateIntro], rows: [[m.fullName, env.chefName], [m.dni, env.chefDni], [m.reason, m.reasonV(date)]] });
  }
  blocks.push({ h: m.who, p: m.privacy });
  const attachments = bookingDocs(lang);
  if (attachments.length) blocks.push({ h: m.docsH, p: [m.docsIntro, ...attachments.map((d) => `· ${d.label}`)] });
  blocks.push({ h: m.insuranceH, p: [m.insurance] });
  blocks.push({ h: m.accessH, p: [m.access] });
  blocks.push({ h: m.cancel, p: [m.cancelText, `${m.terms}: ${link('/informacion#cancelacion')}`] });
  blocks.push({ p: [m.bye, BRAND] });

  const { text, html } = render(blocks);
  return { subject: m.subject(date), receiptName: `${m.receipt.name} ${b.code}.pdf`, attachments: attachments.map(({ filename, path }) => ({ filename, path })), text, html };
}

/**
 * Envía al cliente la confirmación de su reserva, con copia oculta al chef.
 * Responder el correo llega al chef, así toda la comunicación queda registrada.
 */
export async function sendBookingConfirmation(b) {
  const { subject, text, html, attachments, receiptName } = buildConfirmation(b);
  const receipt = await buildReceipt(b);
  const all = [{ filename: receiptName, content: receipt, contentType: 'application/pdf' }, ...attachments, LOGO_MAIL];
  if (!env.smtpPass) {
    if (env.prod) throw new Error('mail_not_configured');
    console.log(`[correo simulado] a ${b.client.email}: ${subject}\n${text}\nAdjuntos: ${all.map((x) => x.filename).join(', ')}`);
    return { simulated: true, receipt };
  }
  await getTransport().sendMail({
    from: `"Private Chef" <${env.smtpUser}>`,
    to: b.client.email,
    bcc: env.contactTo,
    replyTo: env.contactTo,
    subject, text, html, attachments: all,
  });
  return { simulated: false };
}

/**
 * Correo final del servicio: lo envía el chef al terminar, con la foto de la cocina.
 * Orden: agradecimiento y éxito, foto de la cocina, volver a reservar, recomendación y, al final de todo, la propina.
 */
export async function sendServiceClosing(b, photo) {
  const lang = LANGS.includes(b.client.lang) ? b.client.lang : 'es';
  const m = MAIL[lang];
  const c = m.close;
  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'full' }).format(new Date(`${b.date}T00:00`));
  const hasDessert = Object.values(b.selection.desserts || {}).some((n) => n > 0);
  const blocks = [
    { p: [m.hello(b.client.name), c.intro, ...(hasDessert ? [c.desserts] : [])] },
    { h: c.kitchenH, p: [c.kitchen], img: 'kitchen' },
    { h: c.againH, p: [c.again, `${env.siteUrl}/reservar`] },
    { h: c.refH, p: [c.ref(b.code), `${env.siteUrl}/reservar?ref=${b.code}`] },
    { p: [c.thanks, m.bye, BRAND] },
    { h: c.tipH, p: [c.tip(env.tipAlias, env.usdAlias)] },
  ];
  const { text, html } = render(blocks);
  const subject = c.subject(date);
  const attachments = [{ filename: `${c.photoName}.jpg`, content: photo, contentType: 'image/jpeg', cid: 'kitchen' }, LOGO_MAIL];
  if (!env.smtpPass) {
    if (env.prod) throw new Error('mail_not_configured');
    console.log(`[correo simulado] a ${b.client.email}: ${subject}\n${text}\nAdjuntos: ${attachments[0].filename} (${photo.length} bytes)`);
    return { simulated: true };
  }
  await getTransport().sendMail({ from: `"Private Chef" <${env.smtpUser}>`, to: b.client.email, bcc: env.contactTo, replyTo: env.contactTo, subject, text, html, attachments });
  return { simulated: false };
}

/** Se llama al confirmarse el pago. El correo sale una sola vez por reserva; si falla, se puede reintentar. */
export async function notifyPaid(code) {
  try {
    if (!store.claimMail(code)) return;
    const b = store.bookingByCode(code);
    if (!b) return;
    notifySafe({ title: 'Pago confirmado', body: `${b.date} · ${b.selection?.persons || ''} personas · ${b.client?.name || ''}`.trim() });
    try {
      await sendBookingConfirmation(b);
    } catch (e) {
      store.releaseMail(code);
      throw e;
    }
  } catch (e) {
    console.error('confirmation_mail', e.message);
  }
}
