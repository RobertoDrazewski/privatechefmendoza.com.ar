import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import { ALLERGENS } from '../../../shared/allergens.js';
import { BRAND, slotTime } from '../../../shared/constants.js';
import { env } from '../config.js';

const asset = (name) => fileURLToPath(new URL(`../../assets/${name}`, import.meta.url));
const FONT = { serif: asset('fonts/LiberationSerif-Bold.ttf'), sans: asset('fonts/LiberationSans-Regular.ttf'), bold: asset('fonts/LiberationSans-Bold.ttf') };
const LOGO = asset('logo-512.png');

const GOLD = '#a07c28';
const INK = '#1c1a17';
const MUTE = '#6b665c';
const LINE = '#d9cfb8';
const IDX = { es: 0, en: 1, it: 2 };

/** Textos del comprobante en los tres idiomas del sitio. */
const T = {
  es: {
    title: 'Comprobante de reserva', code: 'Código de reserva', issued: 'Emitido el',
    paid: 'Pago acreditado', via: { mp: 'Mercado Pago, en pesos argentinos', usd: 'Transferencia en dólares' },
    usdLine: (amount, rate) => `Abonado: US$ ${amount} · cotización de referencia $ ${rate} por dólar`,
    serviceH: 'Servicio contratado', client: 'Cliente', service: 'Servicio', date: 'Fecha', time: 'Horario', guests: 'Comensales', address: 'Domicilio', allergies: 'Alergias e intolerancias declaradas', none: 'No declaró alergias ni intolerancias',
    formats: { menu: 'Menú de temporada', italian: 'Menú italiano', grill: 'Cocina argentina típica', diet: 'Dieta médica', fridge: 'Con los productos de su heladera' },
    amountsH: 'Importes', fee: 'Honorarios del chef', materials: 'Productos', wines: 'Vinos', beers: 'Cervezas', kids: 'Menú infantil', travel: 'Traslado', discount: 'Descuento', total: 'Total',
    condH: 'Condiciones',
    access: 'Acceso al domicilio: el cliente debe autorizar el ingreso del auto (Uber o similar) hasta la puerta de la casa. Si el barrio no lo permite, debe informarlo antes del servicio.',
    cancel: 'Puede cancelar hasta una hora antes del servicio. La cancelación no genera reembolso: los productos se compran frescos para cada servicio y se retiene su costo, junto con el valor del día reservado.',
    privacy: 'Trabajo por recomendación y garantizo la privacidad y la confidencialidad de cada hogar. Toda la comunicación se realiza por la web y por correo, para que quede registrada.',
    detail: 'Detalle completo de su selección', terms: 'Condiciones completas',
    foot: 'Documento emitido automáticamente al acreditarse el pago.',
  },
  en: {
    title: 'Booking receipt', code: 'Booking code', issued: 'Issued on',
    paid: 'Payment received', via: { mp: 'Mercado Pago, in Argentine pesos', usd: 'Bank transfer in US dollars' },
    usdLine: (amount, rate) => `Paid: US$ ${amount} · reference rate ARS ${rate} per dollar`,
    serviceH: 'Service booked', client: 'Client', service: 'Service', date: 'Date', time: 'Time', guests: 'Guests', address: 'Address', allergies: 'Declared allergies and intolerances', none: 'No allergies or intolerances declared',
    formats: { menu: 'Seasonal menu', italian: 'Italian menu', grill: 'Traditional Argentine cuisine', diet: 'Medical diet', fridge: 'With the ingredients in your fridge' },
    amountsH: 'Amounts', fee: 'Chef fee', materials: 'Ingredients', wines: 'Wines', beers: 'Beers', kids: 'Children’s menu', travel: 'Travel', discount: 'Discount', total: 'Total',
    condH: 'Terms',
    access: 'Access to the home: the client must authorise the car (Uber or similar) to drive up to the front door. If the neighbourhood does not allow it, the client must let me know before the service.',
    cancel: 'You can cancel up to one hour before the service. Cancellation is not refunded: the ingredients are bought fresh for each service and their cost is retained, together with the value of the reserved date.',
    privacy: 'I work by referral and guarantee the privacy and confidentiality of every home. All communication takes place through the website and email, so that it is recorded.',
    detail: 'Full details of your selection', terms: 'Full terms',
    foot: 'Document issued automatically once the payment is received.',
  },
  it: {
    title: 'Ricevuta di prenotazione', code: 'Codice di prenotazione', issued: 'Emessa il',
    paid: 'Pagamento ricevuto', via: { mp: 'Mercado Pago, in pesos argentini', usd: 'Bonifico in dollari' },
    usdLine: (amount, rate) => `Pagato: US$ ${amount} · cambio di riferimento ARS ${rate} per dollaro`,
    serviceH: 'Servizio prenotato', client: 'Cliente', service: 'Servizio', date: 'Data', time: 'Orario', guests: 'Ospiti', address: 'Indirizzo', allergies: 'Allergie e intolleranze dichiarate', none: 'Nessuna allergia o intolleranza dichiarata',
    formats: { menu: 'Menù di stagione', italian: 'Menù italiano', grill: 'Cucina argentina tipica', diet: 'Dieta medica', fridge: 'Con i prodotti del suo frigorifero' },
    amountsH: 'Importi', fee: 'Compenso dello chef', materials: 'Prodotti', wines: 'Vini', beers: 'Birre', kids: 'Menù per bambini', travel: 'Trasferta', discount: 'Sconto', total: 'Totale',
    condH: 'Condizioni',
    access: 'Accesso all’abitazione: il cliente deve autorizzare l’ingresso dell’auto (Uber o simili) fino alla porta di casa. Se il quartiere non lo consente, deve comunicarlo prima del servizio.',
    cancel: 'Può cancellare fino a un’ora prima del servizio. La cancellazione non prevede rimborso: i prodotti si acquistano freschi per ogni servizio e il loro costo viene trattenuto, insieme al valore del giorno riservato.',
    privacy: 'Lavoro su raccomandazione e garantisco la privacy e la riservatezza di ogni casa. Tutta la comunicazione avviene tramite il sito e la posta elettronica, in modo che resti registrata.',
    detail: 'Dettaglio completo della sua selezione', terms: 'Condizioni complete',
    foot: 'Documento emesso automaticamente al ricevimento del pagamento.',
  },
};

const money = (n, lang) => `$ ${new Intl.NumberFormat(lang === 'es' ? 'es-AR' : lang).format(Math.round(n))}`;

/**
 * Comprobante de la reserva en PDF (A4), con el sello, el estado del pago, el servicio, los importes y las condiciones.
 * Devuelve un Buffer listo para adjuntar al correo de confirmación.
 */
export function buildReceipt(b) {
  const lang = T[b.client.lang] ? b.client.lang : 'es';
  const t = T[lang];
  const q = b.quote || {};
  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'full' }).format(new Date(`${b.date}T00:00`));
  const issued = new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date());
  const picked = (b.client.allergens || []).map((k) => ALLERGENS.find((a) => a.key === k)?.n[IDX[lang]] || k);
  const free = (b.client.allergies || '').trim();
  const allergies = picked.length || free ? [...picked, ...(free ? [free] : [])].join('; ') : t.none;
  const viaUsd = b.pay_method === 'usd' && b.usd_amount;

  const doc = new PDFDocument({ size: 'A4', margin: 54, info: { Title: `${t.title} ${b.code}`, Author: BRAND, Subject: t.title } });
  doc.registerFont('serif', FONT.serif).registerFont('sans', FONT.sans).registerFont('bold', FONT.bold);
  const chunks = [];
  doc.on('data', (c) => chunks.push(c));
  const done = new Promise((resolve, reject) => { doc.on('end', () => resolve(Buffer.concat(chunks))); doc.on('error', reject); });

  const L = doc.page.margins.left;
  const W = doc.page.width - L - doc.page.margins.right;
  const R = L + W;

  // Cabecera: sello a la izquierda, título y código a la derecha
  doc.image(LOGO, L, 48, { width: 92 });
  doc.font('sans').fontSize(9).fillColor(MUTE).text(t.title.toUpperCase(), L + 112, 62, { characterSpacing: 2 });
  doc.font('serif').fontSize(22).fillColor(INK).text(BRAND, L + 112, 78, { width: W - 112 });
  doc.font('sans').fontSize(10).fillColor(MUTE).text(`${t.code}: `, L + 112, 112, { continued: true }).font('bold').fillColor(INK).text(b.code);
  doc.font('sans').fontSize(10).fillColor(MUTE).text(`${t.issued} ${issued}`, L + 112, 128);
  doc.moveTo(L, 158).lineTo(R, 158).lineWidth(1.2).strokeColor(GOLD).stroke();

  // Estado del pago
  let y = 176;
  doc.roundedRect(L, y, W, viaUsd ? 62 : 46, 4).lineWidth(0.8).strokeColor(LINE).stroke();
  doc.font('bold').fontSize(12).fillColor(GOLD).text(t.paid, L + 16, y + 12);
  doc.font('sans').fontSize(10).fillColor(INK).text(t.via[viaUsd ? 'usd' : 'mp'], L + 16, y + 29);
  if (viaUsd) doc.fillColor(MUTE).text(t.usdLine(b.usd_amount, Math.round(b.usd_rate).toLocaleString(lang === 'es' ? 'es-AR' : lang)), L + 16, y + 44);
  y += (viaUsd ? 62 : 46) + 24;

  const heading = (text) => {
    doc.font('serif').fontSize(14).fillColor(INK).text(text, L, y);
    y += 22;
    doc.moveTo(L, y - 4).lineTo(R, y - 4).lineWidth(0.6).strokeColor(LINE).stroke();
  };
  const row = (k, v, strong) => {
    doc.font('sans').fontSize(10).fillColor(MUTE);
    const h = Math.max(doc.heightOfString(k, { width: 150 }), doc.font(strong ? 'bold' : 'sans').heightOfString(String(v), { width: W - 170 }));
    doc.font('sans').fillColor(MUTE).text(k, L, y, { width: 150 });
    doc.font(strong ? 'bold' : 'sans').fillColor(INK).text(String(v), L + 170, y, { width: W - 170 });
    y += h + 7;
  };

  heading(t.serviceH);
  row(t.client, b.client.name);
  row(t.service, t.formats[b.format] || b.format);
  row(t.date, date);
  row(t.time, slotTime(b.slot));
  row(t.guests, b.persons);
  row(t.address, b.client.address);
  row(t.allergies, allergies);
  y += 14;

  heading(t.amountsH);
  const lines = [[t.fee, q.fee], [t.materials, q.materialsIncluded ? 0 : q.materials], [t.wines, q.wines], [t.beers, q.beers || 0], [t.kids, q.kids], [t.travel, q.travel]];
  for (const [k, v] of lines) if (v > 0) row(k, money(v, lang));
  if (q.discount > 0) row(t.discount, `− ${money(q.discount, lang)}`);
  doc.moveTo(L, y).lineTo(R, y).lineWidth(0.6).strokeColor(LINE).stroke();
  y += 8;
  doc.font('bold').fontSize(12).fillColor(INK).text(t.total, L, y);
  doc.font('bold').fontSize(12).fillColor(INK).text(money(q.total, lang), L + 170, y, { width: W - 170 });
  y += 36;

  heading(t.condH);
  doc.font('sans').fontSize(9.5).fillColor(INK).text(t.access, L, y, { width: W, lineGap: 2 });
  y = doc.y + 8;
  doc.text(t.cancel, L, y, { width: W, lineGap: 2 });
  y = doc.y + 8;
  doc.text(t.privacy, L, y, { width: W, lineGap: 2 });
  y = doc.y + 8;
  doc.fillColor(MUTE).text(`${t.detail}: ${env.siteUrl}/reserva/${b.code}`, L, y, { width: W });
  doc.text(`${t.terms}: ${env.siteUrl}/informacion#cancelacion`, L, doc.y + 2, { width: W });

  // Pie (sin margen inferior para que el texto no abra una segunda página)
  doc.page.margins.bottom = 0;
  const fy = doc.page.height - 74;
  doc.moveTo(L, fy).lineTo(R, fy).lineWidth(0.6).strokeColor(LINE).stroke();
  doc.font('sans').fontSize(8.5).fillColor(MUTE).text(`${BRAND} · Mendoza, Argentina · ${env.siteUrl.replace(/^https?:\/\//, '')}`, L, fy + 10, { width: W, align: 'center', lineBreak: false });
  doc.text(t.foot, L, fy + 24, { width: W, align: 'center', lineBreak: false });

  doc.end();
  return done;
}
