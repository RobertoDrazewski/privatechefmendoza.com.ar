import { store } from '../db.js';

const TTL_MS = 3 * 60 * 60 * 1000;
const SOURCE = 'https://dolarapi.com/v1/dolares/oficial';
let cache = { rate: 0, at: 0 };

/**
 * Cotización del dólar para mostrar y fijar el monto en USD: la fijada a mano en el panel (si hay) o la del
 * dólar oficial (venta), guardada unas horas. Si la fuente falla se usa el último valor conocido.
 * Devuelve { rate, source } o null si todavía no hay ningún valor.
 */
export async function usdRate() {
  const manual = Number(store.getSetting('usdRate')?.manual);
  if (manual > 0) return { rate: manual, source: 'manual' };
  if (cache.rate && Date.now() - cache.at < TTL_MS) return { rate: cache.rate, source: 'oficial' };
  try {
    const res = await fetch(SOURCE, { signal: AbortSignal.timeout(5000) });
    const rate = Number((await res.json()).venta);
    if (rate > 0) cache = { rate, at: Date.now() };
  } catch (e) {
    console.error('fx', e.message);
  }
  return cache.rate ? { rate: cache.rate, source: 'oficial' } : null;
}

/** Total en dólares, redondeado hacia arriba al dólar entero. */
export const toUsd = (ars, rate) => Math.ceil(ars / rate);
