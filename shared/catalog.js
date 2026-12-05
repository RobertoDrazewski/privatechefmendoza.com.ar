import { INGREDIENTS } from './ingredients.js';
import { MENUS } from './menus.js';
import { DEFAULT_DISHINFO, publicInfo } from './dishinfo.js';

/**
 * Catálogo por defecto. El panel de administración puede reemplazar menús e ingredientes (se guardan en la base).
 * `info` trae descripción y tiempos de cada plato (sin la receta, que es interna).
 */
export const DEFAULT_CATALOG = { menus: MENUS, ingredients: INGREDIENTS, info: publicInfo(DEFAULT_DISHINFO), kcal: {} };
