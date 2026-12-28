export const BRAND = 'Private Chef Robert Drążewski Abad';

export const LIMITS = { menuMax: 5, italianMin: 2, italianMax: 8, grillMax: 20, kidsMax: 10, beersMax: 24, minNoticeDays: 3, bigGroupMin: 6, bigGroupNoticeDays: 7, monthsAhead: 6 };
/** Días mínimos de aviso: los grupos de 6 o más necesitan una semana para programar al equipo. */
export const noticeDaysFor = (persons) => (Number(persons) >= LIMITS.bigGroupMin ? LIMITS.bigGroupNoticeDays : LIMITS.minNoticeDays);
export const FORMATS = ['menu', 'italian', 'grill', 'diet', 'fridge'];
export const LINES = ['vegano', 'vegetariano', 'carne', 'pescado'];
export const DESSERTS = ['vegano', 'lactosa', 'gluten', 'full'];
export const SEASONS = ['ver', 'oto', 'inv', 'pri'];
/** El horario lo elige el cliente (HH:MM). Las reservas viejas guardaban 'lunch' o 'dinner'. */
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const OLD_SLOTS = { lunch: '13:00', dinner: '20:30' };
export const slotTime = (slot) => OLD_SLOTS[slot] || slot;

const pad = (n) => String(n).padStart(2, '0');
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Estación (hemisferio sur) de una fecha ISO YYYY-MM-DD. */
export function seasonOf(iso) {
  const [, m, d] = iso.split('-').map(Number);
  const v = m * 100 + d;
  if (v >= 1221 || v < 321) return 'ver';
  if (v < 621) return 'oto';
  if (v < 921) return 'inv';
  return 'pri';
}

/** Entradas elegidas. Las reservas anteriores usaban la misma línea para entrada y principal. */
export const startersOf = (sel) => (sum(sel.starters) > 0 ? sel.starters : sel.lines || {});

export const sum = (o = {}) => Object.values(o).reduce((a, b) => a + (b || 0), 0);

/** Mínimo y máximo de comensales de cada formato. */
export const personsMin = (format) => (format === 'italian' ? LIMITS.italianMin : 1);
export const personsMax = (format) => (format === 'grill' ? LIMITS.grillMax : format === 'italian' ? LIMITS.italianMax : LIMITS.menuMax);

/** Devuelve el campo inválido o null. Se usa igual en el cliente y en el servidor. */
export function validateSelection(s) {
  const max = personsMax(s.format);
  if (!(s.persons >= personsMin(s.format) && s.persons <= max)) return 'persons';
  if (s.format === 'menu') {
    if (sum(s.starters) !== s.persons) return 'starters';
    if (sum(s.lines) !== s.persons) return 'lines';
    if (sum(s.desserts) !== s.persons) return 'desserts';
  }
  if (s.format === 'grill') {
    if (!s.cuts?.length) return 'cuts';
    const d = sum(s.desserts);
    if (d !== 0 && d !== s.persons) return 'desserts';
  }
  if (sum(s.wines) > 24) return 'wines';
  if (sum(s.beers) > LIMITS.beersMax) return 'beers';
  if (sum(s.kids) > LIMITS.kidsMax) return 'kids';
  if (s.format === 'diet' && (s.notes || '').trim().length < 10) return 'notes';
  if (s.format === 'fridge' && (s.notes || '').trim().length < 20) return 'notes';
  return null;
}
