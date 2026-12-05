import { LIMITS, addDays, seasonOf, toISO } from '../../../shared/constants.js';
import { store } from '../db.js';

const HOLD_MS = 30 * 60 * 1000;
export const newHold = () => Date.now() + HOLD_MS;

/** Valida fecha, estación y disponibilidad. Devuelve un código de error o null. */
export function bookingError(date, selection, ignoreCode) {
  const [y, m, d] = date.split('-').map(Number);
  if (toISO(new Date(y, m - 1, d)) !== date) return 'date';

  const today = new Date();
  const min = toISO(addDays(today, LIMITS.minNoticeDays));
  const max = toISO(new Date(today.getFullYear(), today.getMonth() + LIMITS.monthsAhead, today.getDate()));
  if (date < min || date > max) return 'date';

  if ((selection.format === 'menu' || selection.format === 'grill') && seasonOf(date) !== selection.season) return 'season';

  // Un solo servicio por día: el cliente elige la hora, pero el día queda reservado para él.
  const taken = (store.takenSlots(date, date)[date] || []).length > 0;
  if (taken && !(ignoreCode && store.bookingByCode(ignoreCode)?.date === date)) return 'slot_taken';
  return null;
}
