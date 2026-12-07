import { existsSync } from 'node:fs';
import { join } from 'node:path';
import nodemailer from 'nodemailer';
import { ALLERGENS } from '../../../shared/allergens.js';
import { BRAND, slotTime } from '../../../shared/constants.js';
import { env } from '../config.js';
import { store } from '../db.js';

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
const IDX = { es: 0, en: 1, it: 2 };

const MAIL = {
  es: {
    subject: (date) => `Reserva confirmada · ${date}`,
    hello: (n) => `Estimado/a ${n}:`,
    intro: 'Su reserva está confirmada. Muchas gracias por su confianza.',
    summary: 'Resumen de su reserva',
    code: 'Código de reserva', service: 'Servicio', when: 'Fecha y horario', guests: 'Comensales', where: 'Domicilio',
    allergies: 'Alergias e intolerancias declaradas', none: 'No declaró alergias ni intolerancias',
    formats: { menu: 'Menú de temporada', grill: 'Cocina argentina típica', diet: 'Dieta médica', fridge: 'Con los productos de su heladera' },
    detail: 'Detalle completo de su selección',
    gate: 'Datos para el ingreso al barrio',
    gateIntro: 'Le ruego informar estos datos en la guardia para autorizar mi ingreso:',
    fullName: 'Nombre completo', dni: 'DNI', reason: 'Motivo', reasonV: (d) => `Servicio de chef a domicilio, contratado por usted para el ${d}`,
    who: 'Privacidad y comunicación',
    privacy: [
      'Trabajo por recomendación y garantizo la privacidad y la confidencialidad de cada hogar: no publico imágenes ni referencias de los domicilios donde trabajo.',
      'Toda la comunicación entre usted y yo se realiza a través de la web y de este correo, para que quede registrada. Para cualquier consulta, responda este mensaje.',
    ],
    cancel: 'Cancelación',
    cancelText: 'Puede cancelar hasta una hora antes del servicio. La cancelación no genera reembolso: los productos se compran frescos para cada servicio y se retiene su costo, junto con el valor del día reservado.',
    terms: 'Condiciones completas',
    docsH: 'Documentación adjunta',
    docsIntro: 'Para su tranquilidad, adjunto mi documentación personal y profesional:',
    docs: { cv: 'CV', antecedentes: 'Certificado de antecedentes penales', dni: 'DNI', bromatologia: 'Carnet de manipulación de alimentos', diploma: 'Diploma Food Safety Level 3', constancia: 'Constancia de inscripción en ARCA' },
    bye: 'Quedo a su disposición.',
  },
  en: {
    subject: (date) => `Booking confirmed · ${date}`,
    hello: (n) => `Dear ${n},`,
    intro: 'Your booking is confirmed. Thank you for your trust.',
    summary: 'Your booking summary',
    code: 'Booking code', service: 'Service', when: 'Date and time', guests: 'Guests', where: 'Address',
    allergies: 'Declared allergies and intolerances', none: 'No allergies or intolerances declared',
    formats: { menu: 'Seasonal menu', grill: 'Traditional Argentine cooking', diet: 'Medical diet', fridge: 'With the ingredients in your fridge' },
    detail: 'Full details of your selection',
    gate: 'Details for the gatehouse',
    gateIntro: 'Please give these details to the gatehouse to authorise my entry:',
    fullName: 'Full name', dni: 'ID number (DNI)', reason: 'Reason', reasonV: (d) => `Private chef service at home, booked by you for ${d}`,
    who: 'Privacy and communication',
    privacy: [
      'I work by referral and guarantee the privacy and confidentiality of every home: I do not publish images or references of the homes where I work.',
      'All communication between you and me takes place through the website and this email, so that it is recorded. For any question, reply to this message.',
    ],
    cancel: 'Cancellation',
    cancelText: 'You can cancel up to one hour before the service. Cancellation is not refunded: the ingredients are bought fresh for each service and their cost is retained, together with the value of the reserved day.',
    terms: 'Full conditions',
    docsH: 'Attached documents',
    docsIntro: 'For your peace of mind, I attach my personal and professional documents:',
    docs: { cv: 'CV', antecedentes: 'Criminal record certificate', dni: 'National ID (DNI)', bromatologia: 'Food handler card', diploma: 'Food Safety Level 3 diploma', constancia: 'ARCA tax registration certificate' },
    bye: 'I remain at your disposal.',
  },
  it: {
    subject: (date) => `Prenotazione confermata · ${date}`,
    hello: (n) => `Gentile ${n},`,
    intro: 'La sua prenotazione è confermata. La ringrazio per la fiducia.',
    summary: 'Riepilogo della prenotazione',
    code: 'Codice di prenotazione', service: 'Servizio', when: 'Data e ora', guests: 'Ospiti', where: 'Indirizzo',
    allergies: 'Allergie e intolleranze dichiarate', none: 'Nessuna allergia o intolleranza dichiarata',
    formats: { menu: 'Menù di stagione', grill: 'Cucina argentina tipica', diet: 'Dieta medica', fridge: 'Con gli ingredienti del suo frigorifero' },
    detail: 'Dettaglio completo della sua selezione',
    gate: 'Dati per l\'ingresso nel quartiere',
    gateIntro: 'La prego di comunicare questi dati alla portineria per autorizzare il mio ingresso:',
    fullName: 'Nome completo', dni: 'Documento (DNI)', reason: 'Motivo', reasonV: (d) => `Servizio di chef a domicilio, richiesto da lei per il ${d}`,
    who: 'Privacy e comunicazione',
    privacy: [
      'Lavoro su raccomandazione e garantisco la privacy e la riservatezza di ogni casa: non pubblico immagini né riferimenti dei domicili in cui lavoro.',
      'Tutta la comunicazione tra lei e me avviene tramite il sito e questa e-mail, in modo che resti registrata. Per qualsiasi domanda, risponda a questo messaggio.',
    ],
    cancel: 'Cancellazione',
    cancelText: 'Può cancellare fino a un\'ora prima del servizio. La cancellazione non prevede rimborso: gli ingredienti sono acquistati freschi per ogni servizio e se ne trattiene il costo, insieme al valore del giorno riservato.',
    terms: 'Condizioni complete',
    docsH: 'Documentazione allegata',
    docsIntro: 'Per sua tranquillità, allego la mia documentazione personale e professionale:',
    docs: { cv: 'CV', antecedentes: 'Certificato del casellario giudiziale', dni: 'Documento d\'identità (DNI)', bromatologia: 'Libretto sanitario alimentare', diploma: 'Diploma Food Safety Level 3', constancia: 'Certificato di iscrizione fiscale ARCA' },
    bye: 'Resto a sua disposizione.',
  },
};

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

/** Arma asunto, texto y HTML del correo de confirmación para una reserva pagada. */
function buildConfirmation(b) {
  const lang = MAIL[b.client.lang] ? b.client.lang : 'es';
  const m = MAIL[lang];
  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'full' }).format(new Date(`${b.date}T00:00`));
  const when = `${date} · ${slotTime(b.slot)}`;
  const picked = (b.client.allergens || []).map((k) => ALLERGENS.find((a) => a.key === k)?.n[IDX[lang]] || k);
  const free = (b.client.allergies || '').trim();
  const allergies = picked.length || free ? [...picked, ...(free ? [free] : [])].join('; ') : m.none;
  const link = (path) => `${env.siteUrl}${path}`;

  // Cada bloque: título opcional y filas [etiqueta, valor] o párrafos de texto.
  const blocks = [
    { p: [m.hello(b.client.name), m.intro] },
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
  blocks.push({ h: m.cancel, p: [m.cancelText, `${m.terms}: ${link('/informacion#cancelacion')}`] });
  blocks.push({ p: [m.bye, BRAND] });

  const text = blocks.map((x) => [x.h && `${x.h}\n${'-'.repeat(x.h.length)}`, ...(x.lead || []), ...(x.rows || []).map(([k, v]) => `${k}: ${v}`), ...(x.p || [])].filter(Boolean).join('\n')).join('\n\n');
  const html = blocks.map((x) => [
    x.h && `<h3 style="margin:22px 0 6px;font-family:Georgia,serif;font-weight:normal">${esc(x.h)}</h3>`,
    ...(x.lead || []).map((t) => `<p style="margin:6px 0">${esc(t)}</p>`),
    x.rows && `<table style="border-collapse:collapse">${x.rows.map(([k, v]) => `<tr><td style="padding:3px 14px 3px 0;color:#666">${esc(k)}</td><td style="padding:3px 0"><strong>${esc(v)}</strong></td></tr>`).join('')}</table>`,
    ...(x.p || []).map((t) => `<p style="margin:6px 0">${esc(t)}</p>`),
  ].filter(Boolean).join('')).join('');
  return { subject: m.subject(date), attachments: attachments.map(({ filename, path }) => ({ filename, path })), text, html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#222;max-width:560px">${html}</div>` };
}

/**
 * Envía al cliente la confirmación de su reserva, con copia oculta al chef.
 * Responder el correo llega al chef, así toda la comunicación queda registrada.
 */
export async function sendBookingConfirmation(b) {
  const { subject, text, html, attachments } = buildConfirmation(b);
  if (!env.smtpPass) {
    if (env.prod) throw new Error('mail_not_configured');
    console.log(`[correo simulado] a ${b.client.email}: ${subject}\n${text}\nAdjuntos: ${attachments.map((x) => x.filename).join(', ') || 'ninguno'}`);
    return { simulated: true };
  }
  await getTransport().sendMail({
    from: `"Private Chef" <${env.smtpUser}>`,
    to: b.client.email,
    bcc: env.contactTo,
    replyTo: env.contactTo,
    subject, text, html, attachments,
  });
  return { simulated: false };
}

/** Se llama al confirmarse el pago. El correo sale una sola vez por reserva; si falla, se puede reintentar. */
export async function notifyPaid(code) {
  try {
    if (!store.claimMail(code)) return;
    const b = store.bookingByCode(code);
    if (!b) return;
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
