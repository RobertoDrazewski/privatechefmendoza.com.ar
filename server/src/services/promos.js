import { store } from '../db.js';

// Promociones guardadas en la tabla de ajustes (clave «promos»). El descuento se aplica al honorario, igual que el de recomendación.
// Cada promo: { id, active, title:[es,en,it], sub:[es,en,it], pct, from, to, image }  (from/to = fechas del SERVICIO)
// Siempre en orden cronológico de aparición de la oferta (fecha de inicio del servicio), sin importar cuándo se creó.
const byDate = (a, b) => String(a.from).localeCompare(String(b.from)) || String(a.to).localeCompare(String(b.to));
export const getPromos = () => [...(store.getSetting('promos') || [])].sort(byDate);
export const savePromos = (list) => store.putSetting('promos', list);

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Las que se muestran en el carrusel: activas y que todavía no terminaron. */
export const visiblePromos = () => getPromos().filter((p) => p.active && p.to >= today());

/** Promoción que rige para una fecha de servicio (la de mayor descuento). */
export function promoFor(date) {
  if (!date) return null;
  return getPromos().filter((p) => p.active && p.from <= date && date <= p.to).sort((a, b) => b.pct - a.pct)[0] || null;
}

/** Descuento final: el mayor entre la promo y el de recomendación (no se acumulan). */
export function bestDiscount(base, date) {
  const p = promoFor(date);
  if (p && p.pct > base.pct) return { ...base, pct: p.pct, reason: 'promo', promo: { id: p.id, title: p.title } };
  return base;
}
