// Objetivo de carne por persona (g). Los cortes elegidos se reparten ese total.
export const GRILL_TARGET_G = 500;

// g = gramos de referencia por persona (se escalan); u = unidades por persona (fijas).
export const CUTS = [
  { key: 'asado_tira', g: 300 },
  { key: 'vacio', g: 250 },
  { key: 'entrana', g: 200 },
  { key: 'bife_chorizo', g: 300 },
  { key: 'ojo_bife', g: 250 },
  { key: 'matambre', g: 200 },
  { key: 'bondiola', g: 200 },
  { key: 'pollo', g: 250 },
  { key: 'molleja', g: 100 },
  { key: 'chinchulin', g: 100 },
  { key: 'cuadril', g: 250 },
  { key: 'chorizo', u: 1 },
  { key: 'morcilla', u: 0.5 },
  { key: 'provoleta', u: 1 / 3 },
];

// Acompañamientos fijos por persona.
export const GRILL_SIDES = [
  ['lechuga', 60], ['tomate', 100], ['cebolla', 20], ['papa', 200], ['pan_rustico', 60],
  ['perejil', 5], ['ajo', 2], ['aceite_oliva', 15], ['vinagre_vino', 5], ['oregano', 1], ['aji', 0.5],
  ['carbon', 500],
];
