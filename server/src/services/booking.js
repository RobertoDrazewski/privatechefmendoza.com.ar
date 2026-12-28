import { LIMITS, addDays, noticeDaysFor, toISO } from '../../../shared/constants.js';
import { store } from '../db.js';

const HOLD_MS = 30 * 60 * 1000;
export const newHold = () => Date.now() + HOLD_MS;

/** Valida fecha y disponibilidad. La estación no limita la fecha: el menú toma la de la fecha elegida. Devuelve un código de error o null. */
export function bookingError(date, selection, ignoreCode) {
  const [y, m, d] = date.split('-').map(Number);
  if (toISO(new Date(y, m - 1, d)) !== date) return 'date';

  const today = new Date();
  const min = toISO(addDays(today, noticeDaysFor(selection?.persons)));
  const max = toISO(new Date(today.getFullYear(), today.getMonth() + LIMITS.monthsAhead, today.getDate()));
  if (date < min || date > max) return 'date';

  // Un solo servicio por día: el cliente elige la hora, pero el día queda reservado para él.
  const taken = (store.takenSlots(date, date)[date] || []).length > 0;
  if (taken && !(ignoreCode && store.bookingByCode(ignoreCode)?.date === date)) return 'slot_taken';
  return null;
}
