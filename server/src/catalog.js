import { store } from './db.js';
import { DEFAULT_CATALOG } from '../../shared/catalog.js';
import { mergeCosts } from '../../shared/costs.js';
import { INGREDIENTS } from '../../shared/ingredients.js';
import { mergeInfo, publicInfo } from '../../shared/dishinfo.js';

/** Menús e ingredientes vigentes (panel de administración o de fábrica). */
export function getBase() {
  const saved = store.getSetting('catalog');
  return { menus: saved?.menus || DEFAULT_CATALOG.menus, ingredients: { ...INGREDIENTS, ...(saved?.ingredients || {}) } };
}

/** Fichas de los platos: descripción, tiempos y receta. */
export const getInfo = () => mergeInfo(store.getSetting('dishinfo'));

/** Catálogo público: menús, ingredientes y fichas sin la receta. */
export function getCatalog() {
  const { kcal, wines, beers } = getCosts();
  // Del vino solo se publica la etiqueta; costo y precio quedan en el panel hasta el último paso de la reserva.
  return { ...getBase(), info: publicInfo(getInfo()), kcal, wines: Object.fromEntries(Object.entries(wines).map(([id, w]) => [id, { label: w.label, img: w.img || '' }])),
    // De la cerveza solo se publica lo que se muestra: costo y precio quedan en el panel hasta el último paso de la reserva.
    beers: beers.map((b) => ({ id: b.id, name: b.name, brand: b.brand || '', style: b.style || '', note: b.note || '', logo: b.logo || '' })),
  };
}

/** Precios de compra, calorías propias y proveedores. */
export const getCosts = () => mergeCosts(store.getSetting('costs'));
