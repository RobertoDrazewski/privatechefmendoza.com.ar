import { store } from './db.js';
import { FORMATS, LINES, DESSERTS, sum } from '../../shared/constants.js';
import { CUTS } from '../../shared/grill.js';
import { materialsCost } from '../../shared/shopping.js';
import { lineCost } from '../../shared/costs.js';
import { getBase, getCosts, getInfo } from './catalog.js';
import { publicInfo } from '../../shared/dishinfo.js';
import { servicePlan } from '../../shared/timing.js';
import { WINES } from '../../shared/wines.js';

// Precios y zonas. VALORES DE EJEMPLO: definir los reales en el panel (Tarifas) antes de publicar.
// El front nunca recibe estos números hasta el último paso de la reserva.
//
// Se cobra por persona y por plato, no por tiempo:
//   honorario = base + porPersona × (comensales − incluidos) + postre × postres (solo parrilla)
// Los productos se suman aparte en el menú (costo de compra + margen) y la parrilla los incluye.
export const DEFAULT_PRICING = {
  currency: 'ARS',
  fee: {
    menu: { base: 0, perPerson: 60000, included: 0, dessert: 0 },
    italian: { base: 0, perPerson: 60000, included: 0, dessert: 0 },
    grill: { base: 260000, perPerson: 45000, included: 5, dessert: 12000 },
    diet: { base: 0, perPerson: 70000, included: 0, dessert: 0 },
    fridge: { base: 90000, perPerson: 0, included: 0, dessert: 0 },
  },
  // Menú infantil: honorario por plato (cocción controlada, producto orgánico); los productos se suman con el mismo margen.
  kids: { perDish: 28000 },
  // markupPct: sobre el costo de compra, cubre mermas, hielo y traslado de la mercadería.
  // dietPerPerson: estimación fija de productos para dieta médica.
  materials: { markupPct: 15, dietPerPerson: 30000 },
  // Traslado en Uber ida y vuelta: km (solo ida) × 2 × tarifa, con mínimo.
  travel: { perKm: 900, minimum: 8000 },
  // Ayudantes de cocina: hasta `soloMax` comensales el chef va solo; hasta `oneMax`, con 1 ayudante; más, con 2.
  // Cada ayudante cobra la hora (todo el servicio: llegada, servicio y limpieza, redondeado hacia arriba a la hora),
  // su Uber de ida y vuelta (igual que el del chef, según la zona) y el seguro por día que cubre accidentes in itinere.
  // `charge`: si está activo se suma al total que paga el cliente; si no, queda como costo propio.
  team: { soloMax: 5, oneMax: 10, hourly: 8000, insurancePerDay: 12000, charge: true },
  // km aproximados desde el punto de partida (Maipú). Editable.
  zones: [
    { id: 'maipu', name: 'Maipú', km: 6 },
    { id: 'godoy-cruz', name: 'Godoy Cruz', km: 14 },
    { id: 'carrodilla', name: 'Carrodilla', km: 18 },
    { id: 'mendoza', name: 'Ciudad de Mendoza', km: 17 },
    { id: 'guaymallen', name: 'Guaymallén', km: 18 },
    { id: 'las-heras', name: 'Las Heras', km: 24 },
    { id: 'lujan', name: 'Luján de Cuyo', km: 22 },
    { id: 'drummond', name: 'Drummond', km: 22 },
    { id: 'perdriel', name: 'Perdriel', km: 26 },
    { id: 'chacras', name: 'Chacras de Coria', km: 24 },
    { id: 'vistalba', name: 'Vistalba', km: 28 },
  ],
};

/** Tarifas vigentes: las del panel sobre las de fábrica (los campos nuevos toman su valor por defecto). */
export function getPricing() {
  const s = store.getSetting('pricing') || {};
  const fee = Object.fromEntries(FORMATS.map((k) => [k, { ...DEFAULT_PRICING.fee[k], ...(s.fee?.[k] || {}) }]));
  return { ...DEFAULT_PRICING, ...s, fee, materials: { ...DEFAULT_PRICING.materials, ...(s.materials || {}) }, kids: { ...DEFAULT_PRICING.kids, ...(s.kids || {}) }, team: { ...DEFAULT_PRICING.team, ...(s.team || {}) } };
}
const zoneById = (id) => getPricing().zones.find((z) => z.id === id);

const round100 = (n) => Math.round(n / 100) * 100;
const travelOf = (P, zone) => Math.max(P.travel.minimum, round100(zone.km * 2 * P.travel.perKm));

/** Ayudantes del servicio y su costo: horas trabajadas, Uber de cada uno y seguro del día. */
export const helpersFor = (P, persons) => (persons <= P.team.soloMax ? 0 : persons <= P.team.oneMax ? 1 : 2);
function teamOf(P, sel, zone) {
  const helpers = helpersFor(P, sel.persons);
  if (!helpers) return { helpers: 0, hours: 0, labor: 0, uber: 0, insurance: 0, total: 0, charged: P.team.charge };
  const plan = servicePlan(sel, { ...getBase(), info: publicInfo(getInfo()) });
  const hours = Math.max(1, Math.ceil(plan.totalMin / 60));
  const labor = round100(helpers * hours * P.team.hourly);
  const uber = round100(helpers * travelOf(P, zone));
  const insurance = round100(helpers * P.team.insurancePerDay);
  return { helpers, hours, labor, uber, insurance, total: labor + uber + insurance, charged: P.team.charge };
}

/** Honorario por persona y por plato. */
function feeOf(P, sel) {
  const f = P.fee[sel.format];
  const extra = Math.max(0, sel.persons - (f.included || 0));
  const desserts = sel.format === 'grill' ? sum(sel.desserts) : 0;
  return f.base + f.perPerson * extra + (f.dessert || 0) * desserts;
}

/** Costo de compra de los productos de una selección, a los precios cargados. */
const cogsOf = (sel) => materialsCost(sel, getBase(), getCosts().prices);
const withoutKids = (sel) => ({ ...sel, kids: {} });
const onlyKids = (sel) => ({ format: 'kids', persons: 0, season: sel.season, starters: {}, lines: {}, desserts: {}, cuts: [], kids: sel.kids || {} });

/** Menú infantil: honorario por plato más el costo de los productos con el margen. */
function kidsOf(P, sel) {
  const n = sum(sel.kids);
  if (!n) return 0;
  return P.kids.perDish * n + round100(cogsOf(onlyKids(sel)) * (1 + P.materials.markupPct / 100));
}

/** Productos que se cobran aparte: menú (costo + margen) y dieta (estimación). La parrilla los incluye. */
function materialsOf(P, sel) {
  if (sel.format === 'menu' || sel.format === 'italian') return round100(cogsOf(withoutKids(sel)) * (1 + P.materials.markupPct / 100));
  if (sel.format === 'diet') return round100(P.materials.dietPerPerson * sel.persons);
  return 0;
}

/** Botellas elegidas a precio de venta; no se les aplica descuento. */
const winesOf = (sel) => {
  const { wines } = getCosts();
  return WINES.reduce((a, w) => a + (sel.wines?.[w.id] || 0) * (wines[w.id]?.price || 0), 0);
};

/** Cervezas elegidas a precio de venta (las de la lista del panel); no se les aplica descuento. */
const beersOf = (sel) => {
  const { beers } = getCosts();
  return Object.entries(sel.beers || {}).reduce((a, [id, n]) => a + (n || 0) * (beers.find((b) => b.id === id)?.price || 0), 0);
};

/** `discountPct`: porcentaje sobre el honorario (productos y traslado no se descuentan). */
export function quote(selection, zoneId, discountPct = 0) {
  const zone = zoneById(zoneId);
  if (!zone) return null;
  const P = getPricing();
  const fee = feeOf(P, selection);
  const materials = materialsOf(P, selection);
  const travel = travelOf(P, zone);
  const wines = winesOf(selection);
  const beers = beersOf(selection);
  const kids = kidsOf(P, selection);
  const team = teamOf(P, selection, zone);
  const teamCharge = team.charged ? team.total : 0;
  const discount = round100((fee * discountPct) / 100);
  // `fee` ya incluye a los ayudantes cuando se cobran (así se ve en el resumen y en el comprobante); `chefFee` es solo el del chef.
  return { currency: P.currency, fee: fee + teamCharge, chefFee: fee, team, materials, materialsIncluded: selection.format === 'grill', wines, beers, kids, discount, travel, total: fee + teamCharge + materials + wines + beers + kids - discount + travel };
}

// ── Simulador de rentabilidad (panel de administración) ───────────────────────
const lineSel = (season, persons, starter, main, dessert) => ({ format: 'menu', persons, season, starters: { [starter]: persons }, lines: { [main]: persons }, desserts: { [dessert]: persons }, cuts: [], notes: '' });

/** Rango de costo de los productos para un formato, comensales y estación. */
function cogsRange(P, { format, persons, season }) {
  if (format === 'menu') {
    const costs = [];
    for (const e of LINES) for (const m of LINES) for (const d of DESSERTS) costs.push(cogsOf(lineSel(season, persons, e, m, d)));
    return { min: Math.min(...costs), max: Math.max(...costs) };
  }
  if (format === 'grill') {
    const { ingredients } = getBase();
    const prices = getCosts().prices;
    // Costo de cada corte por kilo (o por unidad) para armar la parrillada más económica y la más completa.
    const ranked = CUTS.map((c) => ({ key: c.key, v: lineCost(ingredients[c.key][3], 1000, prices[c.key] || 0) })).sort((a, b) => a.v - b.v);
    const mk = (keys) => cogsOf({ format: 'grill', persons, season, starters: {}, lines: {}, desserts: {}, cuts: keys, notes: '' });
    return { min: mk(ranked.slice(0, 4).map((r) => r.key)), max: mk(ranked.map((r) => r.key)) };
  }
  if (format === 'italian') {
    const v = cogsOf({ format: 'italian', persons, season, starters: {}, lines: {}, desserts: {}, cuts: [], notes: '' });
    return { min: v, max: v };
  }
  if (format === 'diet') return { min: P.materials.dietPerPerson * persons, max: P.materials.dietPerPerson * persons };
  return { min: 0, max: 0 };
}

/** Cuánto cobra, cuánto cuesta y cuánto queda de un servicio. */
export function simulate(sel, zoneId) {
  const zone = zoneById(zoneId);
  if (!zone) return null;
  const P = getPricing();
  const fee = feeOf(P, sel);
  const range = cogsRange(P, sel);
  const markup = 1 + P.materials.markupPct / 100;
  const travel = travelOf(P, zone);
  const team = teamOf(P, sel, zone);
  const teamCharge = team.charged ? team.total : 0;
  // Menú: los productos se cobran aparte con margen. Parrilla: el honorario ya los incluye, así que se descuentan.
  const charged = (n) => (sel.format === 'menu' || sel.format === 'italian' ? round100(n * markup) : sel.format === 'diet' ? n : 0);
  const net = (cost) => fee + teamCharge - team.total + charged(cost) - cost;
  return {
    currency: P.currency, fee, travel, team,
    materials: { min: charged(range.min), max: charged(range.max) },
    cost: range,
    net: { best: net(range.min), worst: net(range.max) },
    total: { min: fee + teamCharge + charged(range.min) + travel, max: fee + teamCharge + charged(range.max) + travel },
  };
}
