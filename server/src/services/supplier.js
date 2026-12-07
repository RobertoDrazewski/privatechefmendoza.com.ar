import pdf from 'pdf-parse/lib/pdf-parse.js';

// Línea del listado del proveedor: código y artículo vienen pegados ("35ACHAVAL FERRER ..."), luego precio y stock.
const LINE = /^(\d+?)([A-ZÁÉÍÓÚÑ].*?)\s+(\d{1,3}(?:,\d{3})*\.\d{2})\s+(-?\d+)$/;
const KINDS = { VINOS: 'vino', ESPUMANTES: 'espumante', BEBIDAS: 'bebida' };

/** Lee un PDF de lista de precios y devuelve { kind, items: [{ code, name, price, stock }] }. */
export async function parseSupplierPdf(buffer) {
  const { text } = await pdf(buffer);
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const head = (lines[0] || '').split(/\s+/)[0].toUpperCase();
  const kind = KINDS[head] || 'otro';
  const items = [];
  for (const l of lines) {
    const m = LINE.exec(l);
    if (m) items.push({ code: Number(m[1]), name: m[2].replace(/\s+/g, ' ').trim(), price: Number(m[3].replace(/,/g, '')), stock: Number(m[4]), kind });
  }
  return { kind, items };
}
