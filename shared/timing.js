import { startersOf } from './constants.js';
// Plan de tiempos de un servicio. El precio NO depende del tiempo (se cobra por persona y por plato):
// esto sirve para saber cuándo llegar y cuánto rinde cada servicio por hora.
const TIMING = {
  setup: 30,         // llegada, revisión de la cocina y puesta a punto
  clean: 30,         // cocina en perfecto orden al finalizar
  courseMin: 40,     // ritmo de servicio por curso
  overlap: 0.6,      // parte de la cocción que no se superpone con el servicio de otros cursos
  prepPerExtra: 0.12, // la preparación crece 12 % por cada comensal desde el tercero
  cookPerExtra: 0.05, // la cocción crece 5 % por cada comensal desde el tercero
};

const grow = (n, k) => 1 + k * Math.max(0, n - 2);
const r5 = (n) => Math.round(n / 5) * 5;

/** Minutos de llegada antes del servicio, duración del servicio y total, para una selección. */
export function servicePlan(sel, catalog) {
  const T = TIMING;
  const info = catalog.info || {};
  const dish = (id, n) => {
    const i = info[id] || {};
    return { id, n, prep: (i.p ?? 20) * grow(n, T.prepPerExtra), cook: (i.c ?? 15) * grow(n, T.cookPerExtra), rest: i.r ?? 0 };
  };
  const dishes = [];
  const desserts = Object.entries(sel.desserts || {}).filter(([, n]) => n).map(([k, n]) => dish(`${sel.season}-pos-${k}`, n));
  const sumPrep = (list) => list.reduce((a, d) => a + d.prep, 0);
  let lead;
  let service;

  if (sel.format === 'menu') {
    for (const [line, n] of Object.entries(startersOf(sel))) if (n) dishes.push(dish(`${sel.season}-ent-${line}`, n));
    for (const [line, n] of Object.entries(sel.lines || {})) if (n) dishes.push(dish(`${sel.season}-main-${line}`, n));
    dishes.push(...desserts);
    // Se llega con tiempo para la preparación total y para el plato que necesite más reposo.
    lead = T.setup + Math.max(sumPrep(dishes), ...dishes.map((d) => d.prep + d.rest), 0);
    service = Math.max(T.overlap * dishes.reduce((a, d) => a + d.cook, 0), T.courseMin * 3);
  } else if (sel.format === 'grill') {
    dishes.push(...desserts);
    lead = T.setup + 60 + 2 * sel.persons + sumPrep(desserts);
    service = 100 + 4 * sel.persons;
  } else if (sel.format === 'italian') {
    // Se llega con la bandeja de focaccia ya fermentada: reposo a temperatura ambiente, aderezo y horneado.
    lead = T.setup + 75 + 4 * sel.persons;
    service = T.courseMin * 2;
  } else if (sel.format === 'diet') {
    lead = T.setup + 60 + 8 * sel.persons;
    service = T.courseMin * 3;
  } else {
    lead = T.setup + 30 + 5 * sel.persons;
    service = T.courseMin * 2;
  }
  // Menú infantil: preparación y control de temperatura de cocción de cada plato.
  const kids = Object.values(sel.kids || {}).reduce((a, b) => a + (b || 0), 0);
  if (kids) { lead += 15 + 4 * kids; service += 10; }
  return {
    leadMin: r5(lead),
    serviceMin: r5(service),
    cleanMin: T.clean,
    totalMin: r5(lead + service + T.clean),
    dishes: dishes.map((d) => ({ id: d.id, n: d.n, prep: Math.round(d.prep), cook: Math.round(d.cook), rest: d.rest })),
  };
}

/** Hora de llegada sugerida (HH:MM) para un servicio que comienza a la hora indicada. */
export function arrivalTime(slotTime, leadMin) {
  const [h, m] = slotTime.split(':').map(Number);
  const t = h * 60 + m - leadMin;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
}
