import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import { ALLERGENS } from '../../../shared/allergens.js';
import { BRAND, slotTime } from '../../../shared/constants.js';
import { env } from '../config.js';

const asset = (name) => fileURLToPath(new URL(`../../assets/${name}`, import.meta.url));
const FONT = { serif: asset('fonts/LiberationSerif-Bold.ttf'), sans: asset('fonts/LiberationSans-Regular.ttf'), bold: asset('fonts/LiberationSans-Bold.ttf') };
// Japonés y chino llevan su propia tipografía (Noto Sans, licencia OFL); el resto de los idiomas usa Liberation.
const CJK = { ja: asset('fonts/NotoSansJP-Regular.ttf'), zh: asset('fonts/NotoSansSC-Regular.ttf') };
const LOGO = asset('logo-512.png');

const GOLD = '#a07c28';
const INK = '#1c1a17';
const MUTE = '#6b665c';
const LINE = '#d9cfb8';
import { IDX, LANGS } from '../../../shared/langs.js';
import { T as T_BASE } from './receiptText.js';
import { expand } from './langText.js';

/** Textos del comprobante en los tres idiomas del sitio. */
const T = new Proxy({}, { get: (_t, lang) => expand('receipt', T_BASE, lang) });

const money = (n, lang) => `$ ${new Intl.NumberFormat(lang === 'es' ? 'es-AR' : lang).format(Math.round(n))}`;

/**
 * Comprobante de la reserva en PDF (A4), con el sello, el estado del pago, el servicio, los importes y las condiciones.
 * Devuelve un Buffer listo para adjuntar al correo de confirmación.
 */
export function buildReceipt(b) {
  const lang = LANGS.includes(b.client.lang) ? b.client.lang : 'es';
  const t = T[lang];
  const q = b.quote || {};
  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'full' }).format(new Date(`${b.date}T00:00`));
  const issued = new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date());
  const picked = (b.client.allergens || []).map((k) => ALLERGENS.find((a) => a.key === k)?.n[IDX[lang]] || k);
  const free = (b.client.allergies || '').trim();
  const allergies = picked.length || free ? [...picked, ...(free ? [free] : [])].join('; ') : t.none;
  const viaUsd = b.pay_method === 'usd' && b.usd_amount;

  const doc = new PDFDocument({ size: 'A4', margin: 54, info: { Title: `${t.title} ${b.code}`, Author: BRAND, Subject: t.title } });
  const f = CJK[lang] ? { serif: CJK[lang], sans: CJK[lang], bold: CJK[lang] } : FONT;
  doc.registerFont('serif', f.serif).registerFont('sans', f.sans).registerFont('bold', f.bold);
  // El nombre de la marca lleva letras (ą, ż) que las tipografías japonesa y china no traen: siempre en Liberation.
  doc.registerFont('brand', FONT.serif).registerFont('brandsans', FONT.sans);
  const chunks = [];
  doc.on('data', (c) => chunks.push(c));
  const done = new Promise((resolve, reject) => { doc.on('end', () => resolve(Buffer.concat(chunks))); doc.on('error', reject); });

  const L = doc.page.margins.left;
  const W = doc.page.width - L - doc.page.margins.right;
  const R = L + W;

  // Cabecera: sello a la izquierda, título y código a la derecha
  doc.image(LOGO, L, 48, { width: 92 });
  doc.font('sans').fontSize(9).fillColor(MUTE).text(t.title.toUpperCase(), L + 112, 62, { characterSpacing: 2 });
  doc.font('brand').fontSize(22).fillColor(INK).text(BRAND, L + 112, 78, { width: W - 112 });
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
  const lines = [[t.fee, q.fee], [t.team, q.teamCharge || 0], [t.materials, q.materialsIncluded ? 0 : q.materials], [t.wines, q.wines], [t.kids, q.kids], [t.travel, q.travel]];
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
  doc.font('brandsans').fontSize(8.5).fillColor(MUTE).text(`${BRAND} · Mendoza, Argentina · ${env.siteUrl.replace(/^https?:\/\//, '')}`, L, fy + 10, { width: W, align: 'center', lineBreak: false });
  doc.text(t.foot, L, fy + 24, { width: W, align: 'center', lineBreak: false });

  doc.end();
  return done;
}
