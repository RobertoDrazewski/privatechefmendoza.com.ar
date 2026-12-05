// Energía por 100 g o 100 ml del ingrediente tal como se compra (en unidades «u»: por unidad).
// Valores de referencia (USDA / BEDCA) redondeados. Los vinos y fondos de cocción ya descuentan
// la evaporación del alcohol; las grasas de cocción se cuentan completas (criterio prudente).
export const KCAL = {
  // verdulería y frutas
  tomate: 18, tomate_cherry: 18, durazno: 39, pepino: 12, albahaca: 23, rucula: 25, menta: 44, limon: 25, melon: 34,
  choclo: 110, zucchini: 17, berenjena: 25, cebolla: 40, ajo: 149, romero: 131, perejil: 36, papa: 77, papines: 77,
  chauchas: 31, zapallo: 35, hongos: 22, pera: 57, manzana: 52, manzana_verde: 52, batata: 86, coliflor: 25,
  naranja: 60, puerro: 61, remolacha: 43, zanahoria: 41, cilantro: 23, esparragos: 20, habas: 80, rabanitos: 16,
  arvejas: 81, eneldo: 43, salvia: 100, tomillo: 101, frutillas: 32, cerezas: 63, frutos_rojos: 45, lechuga: 15,
  cebollin: 30, jengibre: 80,
  // carnes
  lomo: 155, bife_chorizo: 185, bife_ancho: 240, panceta: 450, jamon_crudo: 240, carre_cordero: 220, asado_tira: 330,
  vacio: 200, entrana: 200, ojo_bife: 220, matambre: 180, bondiola: 250, pollo: 180, chorizo: 290, morcilla: 300,
  molleja: 170, chinchulin: 150, cuadril: 160,
  // pescadería
  langostinos: 85, trucha: 140, trucha_ahumada: 160, salmon: 208, salmon_ahumado: 170,
  // lácteos y huevos
  burrata: 250, mozzarella: 250, parmesano: 390, queso_cabra: 270, queso_azul: 350, gruyere: 410, gorgonzola: 360,
  provoleta: 700, manteca: 717, huevo: 75, crema_leche: 330, mascarpone: 410, leche: 62, queso_crema: 300,
  helado_crema: 200, dulce_de_leche: 315,
  // almacén
  aceite_oliva: 810, vinagre_vino: 19, vinagre_balsamico: 88, alcaparras: 23, pinones: 670, pan_rustico: 265,
  arroz_risotto: 350, caldo_vegetal: 6, caldo_carne: 10, vino_blanco: 40, vino_tinto: 50, tomate_triturado: 32,
  crema_coco: 330, leche_coco: 190, almendras: 580, nueces: 654, azucar_mascabo: 380, azucar: 387,
  chocolate_amargo: 560, vainillas: 380, cafe: 2, cacao: 230, miel: 304, harina: 364, avena: 380, aceite_coco: 860,
  canela: 247, hojaldre: 550, garbanzos: 164, curry: 325, arroz_basmati: 350, lentejas: 350, mostaza: 66,
  pan_rallado: 395, galletitas: 470, gelatina: 335, pasta_larga: 360, oregano: 265, aji: 282, carbon: 0, vainilla: 288,
};

/**
 * Energía de una porción. `ings`: [[ingrediente, cantidad por persona]].
 * `overrides`: valores propios cargados en el panel. Devuelve kcal redondeadas a 5 y los ingredientes sin dato.
 */
export function dishKcal(ings, catalog, overrides = {}) {
  let total = 0;
  const missing = [];
  for (const [k, q] of ings) {
    const e = overrides[k] ?? KCAL[k];
    if (e == null) { missing.push(k); continue; }
    total += catalog.ingredients[k]?.[3] === 'u' ? e * q : (e * q) / 100;
  }
  return { kcal: Math.round(total / 5) * 5, missing };
}
