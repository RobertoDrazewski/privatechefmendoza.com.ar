import { startersOf } from './constants.js';

// Carta de vinos de Mendoza. Los nombres son estilos (variedad y zona); la etiqueta concreta de cada uno
// la define el chef en el panel (Insumos → Vinos) según lo que consiga con su proveedor.
// Cada vino: [es, en, it] para nombre, zona y nota.
export const WINES = [
  { id: 'espumante', kind: 'espumoso',
    n: ['Espumante Extra Brut', 'Extra Brut sparkling wine', 'Spumante Extra Brut'],
    z: ['Valle de Uco, método tradicional', 'Uco Valley, traditional method', 'Valle de Uco, metodo tradizionale'],
    d: ['Burbuja fina y acidez viva. Abre la mesa y acompaña con elegancia entradas frescas y postres ligeros.',
      'Fine bubbles and lively acidity. It opens the table and pairs gracefully with fresh starters and light desserts.',
      'Perlage fine e acidità vivace. Apre la tavola e accompagna con eleganza antipasti freschi e dessert leggeri.'] },
  { id: 'sauvignon', kind: 'blanco',
    n: ['Sauvignon Blanc', 'Sauvignon Blanc', 'Sauvignon Blanc'],
    z: ['Valle de Uco', 'Uco Valley', 'Valle de Uco'],
    d: ['Cítrico y herbal, de gran frescura. Realza pescados, mariscos y verduras de estación.',
      'Citrus and herbal, wonderfully fresh. It lifts fish, shellfish and seasonal vegetables.',
      'Agrumato ed erbaceo, di grande freschezza. Esalta pesce, crostacei e verdure di stagione.'] },
  { id: 'chardonnay', kind: 'blanco',
    n: ['Chardonnay', 'Chardonnay', 'Chardonnay'],
    z: ['Valle de Uco', 'Uco Valley', 'Valle de Uco'],
    d: ['Cremoso y mineral, con muy poca madera. Acompaña pescados en salsa, cremas y platos de verduras asadas.',
      'Creamy and mineral, with very little oak. It suits fish in sauce, velouté dishes and roasted vegetables.',
      'Cremoso e minerale, con pochissimo legno. Accompagna pesce in salsa, vellutate e verdure arrostite.'] },
  { id: 'rosado', kind: 'rosado',
    n: ['Rosado de Malbec', 'Malbec rosé', 'Rosato di Malbec'],
    z: ['Luján de Cuyo', 'Luján de Cuyo', 'Luján de Cuyo'],
    d: ['Fresco, frutal y de color delicado. Ideal para las noches de verano y las entradas de la huerta.',
      'Fresh, fruity and delicately coloured. Ideal for summer evenings and garden starters.',
      'Fresco, fruttato e dal colore delicato. Ideale per le sere d\'estate e gli antipasti dell\'orto.'] },
  { id: 'pinot', kind: 'tinto',
    n: ['Pinot Noir', 'Pinot Noir', 'Pinot Nero'],
    z: ['Valle de Uco', 'Uco Valley', 'Valle de Uco'],
    d: ['Tinto elegante y de cuerpo ligero, de fruta roja y taninos finos. Sostiene aves, cerdo y hongos sin imponerse.',
      'Elegant, light-bodied red with red fruit and fine tannins. It supports poultry, pork and mushrooms without overpowering them.',
      'Rosso elegante e di corpo leggero, con frutta rossa e tannini fini. Sostiene volatili, maiale e funghi senza sovrastarli.'] },
  { id: 'bonarda', kind: 'tinto',
    n: ['Bonarda', 'Bonarda', 'Bonarda'],
    z: ['Este mendocino', 'Eastern Mendoza', 'Mendoza orientale'],
    d: ['Jugoso, amable y de fruta madura. Un compañero natural de pastas, risottos y platos de queso.',
      'Juicy, approachable and full of ripe fruit. A natural companion to pasta, risotto and cheese dishes.',
      'Succoso, cordiale e di frutta matura. Compagno naturale di paste, risotti e piatti di formaggio.'] },
  { id: 'cabfranc', kind: 'tinto',
    n: ['Cabernet Franc', 'Cabernet Franc', 'Cabernet Franc'],
    z: ['Valle de Uco', 'Uco Valley', 'Valle de Uco'],
    d: ['Especiado y fragante, de estructura precisa. Acompaña cordero, carnes a la parrilla y platos de hierbas.',
      'Spiced and fragrant, with precise structure. It accompanies lamb, grilled meats and herb-led dishes.',
      'Speziato e fragrante, di struttura precisa. Accompagna agnello, carni alla griglia e piatti alle erbe.'] },
  { id: 'malbec', kind: 'tinto',
    n: ['Malbec', 'Malbec', 'Malbec'],
    z: ['Luján de Cuyo', 'Luján de Cuyo', 'Luján de Cuyo'],
    d: ['El clásico mendocino: fruta negra, redondez y carácter. Una elección segura para la carne y la parrilla.',
      'The Mendoza classic: dark fruit, roundness and character. A sure choice for red meat and the grill.',
      'Il classico di Mendoza: frutta nera, rotondità e carattere. Una scelta sicura per la carne e la griglia.'] },
  { id: 'malbec_altura', kind: 'tinto',
    n: ['Malbec de altura', 'High-altitude Malbec', 'Malbec d\'altitudine'],
    z: ['Valle de Uco', 'Uco Valley', 'Valle de Uco'],
    d: ['Más tenso y mineral, con frescura de montaña y taninos de gran finura. Para una ocasión especial.',
      'Tauter and more mineral, with mountain freshness and very fine tannins. For a special occasion.',
      'Più teso e minerale, con freschezza di montagna e tannini finissimi. Per un\'occasione speciale.'] },
  { id: 'tardio', kind: 'dulce',
    n: ['Cosecha tardía', 'Late harvest', 'Vendemmia tardiva'],
    z: ['Mendoza', 'Mendoza', 'Mendoza'],
    d: ['Dulce y aromático, con acidez que lo mantiene fresco. Cierra la cena junto al postre.',
      'Sweet and aromatic, with acidity that keeps it fresh. It closes the dinner alongside dessert.',
      'Dolce e aromatico, con un\'acidità che lo mantiene fresco. Chiude la cena insieme al dessert.'] },
];

export const WINE_IDS = WINES.map((w) => w.id);
export const WINE_MAX = 12; // botellas por vino
export const WINE_TOTAL_MAX = 24; // botellas por reserva
export const wineById = (id) => WINES.find((w) => w.id === id);

// Maridaje propuesto por el chef, por curso y línea. Estas elecciones son editables: se cambian aquí.
const PAIR = {
  ent: { carne: 'pinot', pescado: 'sauvignon', vegano: 'sauvignon', vegetariano: 'chardonnay' },
  main: { carne: 'malbec', pescado: 'chardonnay', vegano: 'pinot', vegetariano: 'bonarda' },
  pos: { full: 'tardio', gluten: 'tardio', lactosa: 'espumante', vegano: 'espumante' },
};
// Ajustes por estación: más fresco en verano, más estructura en invierno.
const SEASON_PAIR = {
  ver: { 'ent-carne': 'rosado', 'main-carne': 'cabfranc', 'ent-vegetariano': 'rosado' },
  inv: { 'main-carne': 'malbec_altura', 'main-vegetariano': 'malbec', 'main-vegano': 'bonarda' },
  pri: { 'main-carne': 'cabfranc' },
};

/** Vino recomendado para un plato (estación, curso: ent | main | pos, y línea o postre). */
export const pairWine = (season, course, key) => SEASON_PAIR[season]?.[`${course}-${key}`] || PAIR[course][key];

/** Vinos recomendados para una selección, sin repetir y en orden de aparición. */
export function recommendWines(sel) {
  const out = [];
  const add = (id) => id && !out.includes(id) && out.push(id);
  if (sel.format === 'menu') {
    const st = startersOf(sel);
    for (const l of Object.keys(st)) if (st[l] > 0) add(pairWine(sel.season, 'ent', l));
    for (const l of Object.keys(sel.lines || {})) if (sel.lines[l] > 0) add(pairWine(sel.season, 'main', l));
    for (const d of Object.keys(sel.desserts || {})) if (sel.desserts[d] > 0) add(pairWine(sel.season, 'pos', d));
  } else if (sel.format === 'italian') {
    ['espumante', 'sauvignon', 'pinot'].forEach(add);
  } else if (sel.format === 'grill') {
    ['malbec', 'malbec_altura', 'cabfranc'].forEach(add);
    if (Object.values(sel.desserts || {}).some((n) => n > 0)) add('tardio');
  }
  return out;
}

/** Botellas pedidas con su nombre, etiqueta, costo y precio de venta (para el panel y el pedido al proveedor). */
export function wineOrder(sel, wines = {}, lang = 0) {
  return WINES.filter((w) => (sel.wines?.[w.id] || 0) > 0).map((w) => {
    const qty = sel.wines[w.id];
    const c = wines[w.id] || {};
    return { id: w.id, qty, name: `${w.n[lang]} · ${w.z[lang]}`, label: c.label || '', cost: (c.cost || 0) * qty, price: (c.price || 0) * qty };
  });
}
