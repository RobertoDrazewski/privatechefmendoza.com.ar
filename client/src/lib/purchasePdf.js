import { BRAND, slotTime } from '@shared/constants.js';
import { purchaseList } from '@shared/shopping.js';
import { wineOrder } from '@shared/wines.js';
import { beerOrder } from '@shared/beers.js';

const GOLD = [160, 124, 40];
const CATS = { v: 'Verduleria y frutas', c: 'Carniceria', p: 'Pescaderia', l: 'Lacteos y huevos', a: 'Almacen' };
const money = (n) => `$ ${Math.round(n).toLocaleString('es-AR')}`;
const ascii = (s) => String(s).replace(/ż/g, 'z').replace(/ą/g, 'a');

/**
 * Lista de compras del chef para una reserva, con el costo estimado y los proveedores de cada rubro.
 * `booking`: reserva del panel; `catalog` y `costs`: los vigentes.
 */
export async function downloadPurchaseList(booking, catalog, costs) {
  const { jsPDF } = await import('jspdf'); // carga diferida: solo pesa cuando se usa
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  let y = 22;
  const newPage = () => { doc.addPage(); y = 22; };

  try {
    const blob = await (await fetch('/icons/logo-512.png')).blob();
    const data = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
    doc.addImage(data, 'PNG', W - 18 - 22, 12, 22, 22);
  } catch { /* sin logo si no carga */ }
  doc.setFont('times', 'bold').setFontSize(20).setTextColor(...GOLD).text(ascii(BRAND), 18, y);
  y += 8;
  doc.setFont('helvetica', 'normal').setFontSize(11).setTextColor(60).text('Lista de compras', 18, y);
  y += 6;
  const slot = slotTime(booking.slot);
  doc.setFontSize(10).text(`${booking.date} (${slot})   |   ${booking.persons} comensales   |   ${ascii(booking.client.name)}   |   ${booking.code}`, 18, y);
  y += 4;
  doc.setDrawColor(...GOLD).line(18, y, W - 18, y);
  y += 8;

  const { groups, total } = purchaseList(booking.selection, catalog, costs.prices);
  for (const g of groups) {
    if (y > H - 40) newPage();
    doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...GOLD).text(CATS[g.cat].toUpperCase(), 18, y);
    const who = costs.suppliers.filter((s) => s.cats.includes(g.cat)).map((s) => ascii(s.name)).join(', ');
    if (who) doc.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(110).text(who, W - 18, y, { align: 'right' });
    y += 6;
    doc.setFont('helvetica', 'normal').setFontSize(10.5).setTextColor(30);
    for (const item of g.items) {
      if (y > H - 20) newPage();
      doc.text(ascii(item.name), 22, y);
      doc.text(item.qty, W - 55, y, { align: 'right' });
      doc.text(money(item.cost), W - 18, y, { align: 'right' });
      y += 5.6;
    }
    doc.setFont('helvetica', 'bold').text(`Subtotal ${money(g.subtotal)}`, W - 18, y, { align: 'right' });
    y += 9;
  }
  const beers = beerOrder(booking.selection, costs.beers || []);
  if (beers.length) {
    if (y > H - 50) newPage();
    doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...GOLD).text('CERVEZAS (PEDIDO AL PROVEEDOR)', 18, y);
    y += 6;
    doc.setFont('helvetica', 'normal').setFontSize(10.5).setTextColor(30);
    for (const w of beers) {
      if (y > H - 20) newPage();
      doc.text(ascii(`${w.qty} x ${w.name}`), 22, y);
      doc.text(money(w.cost), W - 18, y, { align: 'right' });
      y += 5.6;
    }
    y += 6;
  }
  const wines = wineOrder(booking.selection, costs.wines);
  if (wines.length) {
    if (y > H - 50) newPage();
    doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...GOLD).text('VINOS (PEDIDO AL PROVEEDOR)', 18, y);
    const who = costs.suppliers.filter((s) => s.cats.includes('b')).map((s) => ascii(s.name)).join(', ');
    if (who) doc.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(110).text(who, W - 18, y, { align: 'right' });
    y += 6;
    doc.setFont('helvetica', 'normal').setFontSize(10.5).setTextColor(30);
    for (const w of wines) {
      if (y > H - 20) newPage();
      doc.text(ascii(`${w.qty} x ${w.label || w.name}`), 22, y);
      doc.text(money(w.cost), W - 18, y, { align: 'right' });
      y += 5.6;
    }
    y += 6;
  }
  if (y > H - 24) newPage();
  doc.setFont('helvetica', 'bold').setFontSize(12).setTextColor(30).text(`Costo estimado de productos: ${money(total)}`, W - 18, y, { align: 'right' });
  doc.setFont('helvetica', 'normal').setFontSize(8.5).setTextColor(110).text('Cantidades estimadas a los precios cargados en el panel. Llevar hielo y conservadoras para mantener la cadena de frio.', 18, H - 14);
  doc.save(`lista-de-compras-${booking.code}.pdf`);
}
