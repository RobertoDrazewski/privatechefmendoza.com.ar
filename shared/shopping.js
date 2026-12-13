import { CATEGORIES, IDX } from './ingredients.js';
import { DEFAULT_CATALOG } from './catalog.js';
import { CUTS, GRILL_SIDES, GRILL_TARGET_G } from './grill.js';
import { lineCost } from './costs.js';
import { startersOf } from './constants.js';
import { KIDS_ING } from './kids.js';
import { ITALIAN_DISHES } from './italian.js';

const UNIT_U = { es: 'u', en: 'pcs', it: 'pz' };

/** Totales por ingrediente (en g, ml o unidades) para una selección. */
function shoppingTotals(sel, catalog = DEFAULT_CATALOG) {
  const t = {};
  const add = (k, q) => { t[k] = (t[k] || 0) + q; };
  const menu = catalog.menus[sel.season];
  if (!menu) return t;

  if (sel.format === 'menu') {
    for (const [course, counts] of [['ent', startersOf(sel)], ['main', sel.lines || {}]]) {
      for (const [line, n] of Object.entries(counts)) {
        if (!n) continue;
        for (const [k, q] of menu[course][line].i) add(k, q * n);
      }
    }
  }

  if (sel.format === 'italian') {
    for (const d of ITALIAN_DISHES) for (const [k, q] of d.i) add(k, q * sel.persons);
  }

  if (sel.format === 'grill') {
    const picked = CUTS.filter((c) => sel.cuts?.includes(c.key));
    const refG = picked.reduce((a, c) => a + (c.g || 0), 0);
    const factor = refG ? Math.min(2, GRILL_TARGET_G / refG) : 1;
    for (const c of picked) add(c.key, c.g ? Math.round(c.g * factor * sel.persons) : c.u * sel.persons);
    for (const [k, q] of GRILL_SIDES) add(k, q * sel.persons);
  }

  for (const [dish, n] of Object.entries(sel.kids || {})) {
    if (n) for (const [k, q] of KIDS_ING[dish] || []) add(k, q * n);
  }

  if (sel.format === 'menu' || sel.format === 'grill') {
    for (const [dessert, n] of Object.entries(sel.desserts || {})) {
      if (n) for (const [k, q] of menu.pos[dessert].i) add(k, q * n);
    }
  }
  return t;
}

const trim = (n) => String(Number(n.toFixed(2)));

function formatQty(unit, total, lang) {
  if (unit === 'u') return `${Math.max(1, Math.ceil(total - 1e-9))} ${UNIT_U[lang] || 'pcs'}`;
  const base = unit === 'g' ? 'g' : 'ml';
  const big = unit === 'g' ? 'kg' : 'L';
  if (total >= 1000) return `${trim((Math.ceil(total / 50) * 50) / 1000)} ${big}`;
  return `${Math.ceil(total / 10) * 10} ${base}`;
}

/**
 * Lista de compras del chef con el costo estimado de cada línea.
 * `prices`: pesos por kg, por litro o por unidad (ver costs.js). Devuelve { groups, total }.
 */
export function purchaseList(sel, catalog = DEFAULT_CATALOG, prices = {}, lang = 'es') {
  const totals = shoppingTotals(sel, catalog);
  const i = IDX[lang] ?? 0;
  const ing = catalog.ingredients;
  let total = 0;
  const groups = CATEGORIES.map((cat) => {
    const items = Object.entries(totals)
      .filter(([k]) => ing[k]?.[4] === cat)
      .map(([k, q]) => ({ key: k, name: ing[k][i], qty: formatQty(ing[k][3], q, lang), cost: lineCost(ing[k][3], q, prices[k] || 0) }))
      .sort((a, b) => a.name.localeCompare(b.name, lang));
    const subtotal = items.reduce((a, it) => a + it.cost, 0);
    total += subtotal;
    return { cat, items, subtotal };
  }).filter((g) => g.items.length);
  return { groups, total };
}

/** Costo de los productos de una selección. */
export const materialsCost = (sel, catalog, prices) => purchaseList(sel, catalog, prices).total;
