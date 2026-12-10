import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import nodemailer from 'nodemailer';
import { ALLERGENS } from '../../../shared/allergens.js';
import { BRAND, slotTime } from '../../../shared/constants.js';
import { env } from '../config.js';
import { store } from '../db.js';
import { buildReceipt } from './receipt.js';
import { REFERRAL_PCT } from './referral.js';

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
const IDX = { es: 0, en: 1, it: 2 };

const MAIL = {
  es: {
    subject: (date) => `Reserva confirmada · ${date}`,
    hello: (n) => `Estimado/a ${n}:`,
    intro: 'Su reserva está confirmada. Muchas gracias por su confianza.',
    receipt: { name: 'Comprobante de reserva', text: 'Adjunto el comprobante de su reserva en PDF, junto con mi documentación.' },
    insuranceH: 'Seguro',
    insurance: 'Cada servicio cuenta con un seguro contratado por mí.',
    accessH: 'Acceso al domicilio',
    access: 'Viajo en auto de aplicación (Uber o similar). Le ruego autorizar el ingreso del vehículo hasta la puerta de su casa. Si la política del barrio no lo permite, por favor infórmelo antes del servicio para coordinar el ingreso.',
    summary: 'Resumen de su reserva',
    code: 'Código de reserva', service: 'Servicio', when: 'Fecha y horario', guests: 'Comensales', where: 'Domicilio',
    allergies: 'Alergias e intolerancias declaradas', none: 'No declaró alergias ni intolerancias',
    formats: { menu: 'Menú de temporada', italian: 'Menú italiano', grill: 'Cocina argentina típica', diet: 'Dieta médica', fridge: 'Con los productos de su heladera' },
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
    close: {
      subject: (date) => `Servicio realizado · ${date}`,
      intro: 'El servicio de hoy concluyó con éxito. Fue un placer cocinar para usted y sus invitados.',
      desserts: 'Los postres quedaron emplatados en su refrigerador, listos para ser servidos.',
      kitchenH: 'Su cocina',
      kitchen: 'Limpié y sanitizé los utensilios y mi estación de trabajo, y dejé la cocina como la encontré. Adjunto una foto como constancia.',
      photoName: 'Su cocina',
      againH: 'Volver a solicitar el servicio',
      again: 'Será un gusto volver a cocinar para usted. Puede reservar una nueva fecha cuando lo desee:',
      refH: 'Programa de recomendación',
      ref: (code) => `Si desea recomendar mi servicio, quien reserve con su código (${code}) recibe un ${REFERRAL_PCT} % de descuento en el honorario de su primer servicio, y usted recibe un ${REFERRAL_PCT} % de descuento en el honorario de su próximo servicio por cada cliente nuevo que contrate gracias a su recomendación. Enlace para compartir:`,
      thanks: 'Muchas gracias por su confianza.',
      tipH: 'Propina',
      tip: (alias, usd) => `Si el servicio fue de su agrado y considera que merece una propina, puede enviarla a mi cuenta de Mercado Pago, ${usd ? `en pesos al alias ${alias} o en dólares al alias ${usd}` : `alias: ${alias}`}. El monto queda enteramente a su criterio: no hay mínimo ni máximo.`,
    },
  },
  en: {
    subject: (date) => `Booking confirmed · ${date}`,
    hello: (n) => `Dear ${n},`,
    intro: 'Your booking is confirmed. Thank you for your trust.',
    receipt: { name: 'Booking receipt', text: 'Please find attached the receipt for your booking in PDF, together with my documentation.' },
    insuranceH: 'Insurance',
    insurance: 'Every service is covered by an insurance policy I take out myself.',
    accessH: 'Access to your home',
    access: 'I travel by ride-hailing car (Uber or similar). Please authorise the vehicle to drive up to your front door. If the neighbourhood policy does not allow it, please let me know before the service so we can arrange the entry.',
    summary: 'Your booking summary',
    code: 'Booking code', service: 'Service', when: 'Date and time', guests: 'Guests', where: 'Address',
    allergies: 'Declared allergies and intolerances', none: 'No allergies or intolerances declared',
    formats: { menu: 'Seasonal menu', italian: 'Italian menu', grill: 'Traditional Argentine cooking', diet: 'Medical diet', fridge: 'With the ingredients in your fridge' },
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
    close: {
      subject: (date) => `Service completed · ${date}`,
      intro: 'Today’s service was a complete success. It was a pleasure to cook for you and your guests.',
      desserts: 'The desserts have been plated and left in your fridge, ready to be served.',
      kitchenH: 'Your kitchen',
      kitchen: 'I cleaned and sanitised the utensils and my work station, and left the kitchen as I found it. I attach a photo as confirmation.',
      photoName: 'Your kitchen',
      againH: 'Book the service again',
      again: 'It will be a pleasure to cook for you again. You can book a new date whenever you wish:',
      refH: 'Referral programme',
      ref: (code) => `If you would like to recommend my service, whoever books with your code (${code}) receives ${REFERRAL_PCT}% off the fee for their first service, and you receive ${REFERRAL_PCT}% off the fee for your next service for each new client who books thanks to your recommendation. Link to share:`,
      thanks: 'Thank you very much for your trust.',
      tipH: 'Gratuity',
      tip: (alias, usd) => `If you enjoyed the service and feel it deserves a tip, you can send it to my Mercado Pago account, ${usd ? `in pesos to the alias ${alias} or in US dollars to the alias ${usd}` : `alias: ${alias}`}. The amount is entirely up to you: there is no minimum or maximum.`,
    },
  },
  it: {
    subject: (date) => `Prenotazione confermata · ${date}`,
    hello: (n) => `Gentile ${n},`,
    intro: 'La sua prenotazione è confermata. La ringrazio per la fiducia.',
    receipt: { name: 'Ricevuta di prenotazione', text: 'In allegato la ricevuta della sua prenotazione in PDF, insieme alla mia documentazione.' },
    insuranceH: 'Assicurazione',
    insurance: 'Ogni servizio è coperto da un’assicurazione che stipulo personalmente.',
    accessH: 'Accesso all\'abitazione',
    access: 'Viaggio con un\'auto a chiamata (Uber o simili). La prego di autorizzare l\'ingresso del veicolo fino alla porta di casa. Se la politica del quartiere non lo consente, mi informi prima del servizio per concordare l\'ingresso.',
    summary: 'Riepilogo della prenotazione',
    code: 'Codice di prenotazione', service: 'Servizio', when: 'Data e ora', guests: 'Ospiti', where: 'Indirizzo',
    allergies: 'Allergie e intolleranze dichiarate', none: 'Nessuna allergia o intolleranza dichiarata',
    formats: { menu: 'Menù di stagione', italian: 'Menù italiano', grill: 'Cucina argentina tipica', diet: 'Dieta medica', fridge: 'Con gli ingredienti del suo frigorifero' },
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
    close: {
      subject: (date) => `Servizio concluso · ${date}`,
      intro: 'Il servizio di oggi si è concluso con successo. È stato un piacere cucinare per lei e per i suoi ospiti.',
      desserts: 'I dessert sono stati impiattati e lasciati nel suo frigorifero, pronti da servire.',
      kitchenH: 'La sua cucina',
      kitchen: 'Ho pulito e igienizzato gli utensili e la mia postazione di lavoro, e ho lasciato la cucina come l\'ho trovata. Allego una foto come conferma.',
      photoName: 'La sua cucina',
      againH: 'Richiedere di nuovo il servizio',
      again: 'Sarà un piacere cucinare di nuovo per lei. Può prenotare una nuova data quando desidera:',
      refH: 'Programma di segnalazione',
      ref: (code) => `Se desidera raccomandare il mio servizio, chi prenota con il suo codice (${code}) riceve il ${REFERRAL_PCT} % di sconto sul compenso del primo servizio, e lei riceve il ${REFERRAL_PCT} % di sconto sul compenso del servizio successivo per ogni nuovo cliente che prenota grazie alla sua raccomandazione. Link da condividere:`,
      thanks: 'La ringrazio molto per la fiducia.',
      tipH: 'Mancia',
      tip: (alias, usd) => `Se il servizio è stato di suo gradimento e ritiene che meriti una mancia, può inviarla al mio conto Mercado Pago, ${usd ? `in pesos all\'alias ${alias} o in dollari all\'alias ${usd}` : `alias: ${alias}`}. L\'importo è interamente a sua discrezione: non c\'è minimo né massimo.`,
    },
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
  const lang = MAIL[b.client.lang] ? b.client.lang : 'es';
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
