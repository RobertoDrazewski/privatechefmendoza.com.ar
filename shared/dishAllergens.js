import { ALLERGEN_KEYS } from './allergens.js';

// Alérgenos que aporta cada ingrediente (de las 14 alergias de declaración obligatoria). Se declaran según la receta base.
const BY_ALLERGEN = {
  gluten: ['pan_rustico', 'harina', 'avena', 'hojaldre', 'pan_rallado', 'galletitas', 'vainillas', 'pasta_larga', 'pan_brioche'],
  milk: ['burrata', 'mozzarella', 'parmesano', 'queso_cabra', 'queso_azul', 'gruyere', 'gorgonzola', 'provoleta', 'manteca', 'crema_leche',
    'mascarpone', 'leche', 'queso_crema', 'helado_crema', 'dulce_de_leche', 'galletitas', 'pan_brioche', 'hojaldre'],
  eggs: ['huevo', 'vainillas', 'pan_brioche', 'helado_crema'],
  fish: ['trucha', 'trucha_ahumada', 'salmon', 'salmon_ahumado'],
  crustaceans: ['langostinos'],
  nuts: ['pinones', 'almendras', 'nueces'],
  sulphites: ['vino_blanco', 'vino_tinto', 'vinagre_vino', 'vinagre_balsamico'],
  mustard: ['mostaza'],
  celery: ['caldo_vegetal', 'caldo_carne'],
};

const ING = {};
for (const [a, list] of Object.entries(BY_ALLERGEN)) for (const k of list) (ING[k] ||= []).push(a);

/** Alérgenos de un plato a partir de sus ingredientes [[clave, cantidad], ...]. Siguen el orden de la lista oficial. */
export function dishAllergens(items = [], extra = []) {
  const found = new Set(extra);
  for (const [k] of items) (ING[k] || []).forEach((a) => found.add(a));
  return ALLERGEN_KEYS.filter((a) => found.has(a));
}

// Nombre corto [es, en, it] e ícono de cada alergia, para las etiquetas de los platos.
export const ALLERGEN_SHORT = {
  celery: ['Apio', 'Celery', 'Sedano'],
  gluten: ['Gluten', 'Gluten', 'Glutine'],
  crustaceans: ['Crustáceos', 'Crustaceans', 'Crostacei'],
  eggs: ['Huevo', 'Egg', 'Uova'],
  fish: ['Pescado', 'Fish', 'Pesce'],
  lupin: ['Altramuz', 'Lupin', 'Lupino'],
  milk: ['Lácteos', 'Milk', 'Latticini'],
  molluscs: ['Moluscos', 'Molluscs', 'Molluschi'],
  mustard: ['Mostaza', 'Mustard', 'Senape'],
  nuts: ['Frutos secos', 'Tree nuts', 'Frutta a guscio'],
  peanuts: ['Maní', 'Peanuts', 'Arachidi'],
  sesame: ['Sésamo', 'Sesame', 'Sesamo'],
  soya: ['Soja', 'Soya', 'Soia'],
  sulphites: ['Sulfitos', 'Sulphites', 'Solfiti'],
};
export const ALLERGEN_ICON = {
  celery: 'leaf', gluten: 'wheat', crustaceans: 'shrimp', eggs: 'egg', fish: 'fish', lupin: 'sprout', milk: 'milk', molluscs: 'fish',
  mustard: 'sprout', nuts: 'nut', peanuts: 'nut', sesame: 'drop', soya: 'sprout', sulphites: 'wine',
};
