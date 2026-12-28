import { useMemo, useReducer } from 'react';
import { WINE_MAX, WINE_TOTAL_MAX } from '@shared/wines.js';
import { BEER_MAX, BEER_TOTAL_MAX } from '@shared/beers.js';
import { KIDS_KEYS } from '@shared/kids.js';
import { FORMATS, LIMITS, TIME_RE, addDays, personsMax, personsMin, noticeDaysFor, seasonOf, sum, toISO, validateSelection } from '@shared/constants.js';

export const STEPS = ['who', 'format', 'choose', 'date', 'details', 'pay'];
export const STEP_ICONS = { who: 'users', format: 'hat', choose: 'list', date: 'calendar', details: 'pin', pay: 'card' };

const initial = (format) => ({
  persons: 2,
  zone: '',
  utensils: '', // '' | 'yes' | 'no': la cocina cuenta con los utensilios básicos
  format: FORMATS.includes(format) ? format : '',
  season: seasonOf(toISO(new Date())),
  starters: {},
  lines: {},
  desserts: {},
  cuts: [],
  wines: {},
  beers: {},
  exclude: [],
  kidsOn: false,
  kids: {},
  notes: '',
  date: '',
  slot: '',
  client: { name: '', email: '', phone: '', address: '', barrio: '', allergies: '', allergens: [], referral: '' },
  ok: { grill: false, access: false, terms: false },
});

// Menú y parrillada toman la estación de la fecha elegida; la fecha nunca queda bloqueada por la estación.
const seasonal = (format) => format === 'menu' || format === 'grill';
const withDateSeason = (s) => (s.date && seasonal(s.format) ? { ...s, season: seasonOf(s.date) } : s);

function reducer(s, a) {
  switch (a.type) {
    case 'patch':
      return { ...s, ...a.patch };
    case 'persons': {
      // Al cambiar la cantidad se reparten de nuevo los platos; si el formato ya no alcanza, se vuelve a elegir.
      let format = s.format;
      if (a.value > LIMITS.menuMax) format = format === 'menu' ? 'grill' : format === 'grill' ? 'grill' : format === 'italian' && a.value <= LIMITS.italianMax ? 'italian' : '';
      if (format === 'italian' && a.value < LIMITS.italianMin) format = '';
      // Con 6 o más comensales hace falta una semana de aviso: si la fecha ya elegida queda corta, se vuelve a elegir.
      const tooSoon = s.date && s.date < toISO(addDays(new Date(), noticeDaysFor(a.value)));
      return { ...s, persons: a.value, starters: {}, lines: {}, desserts: {}, format, ...(tooSoon ? { date: '', slot: '' } : {}) };
    }
    case 'format':
      return withDateSeason({ ...s, format: a.value });
    case 'season':
      // Con una fecha ya elegida de otra estación, se vuelve a elegir el día.
      return s.date && seasonal(s.format) && seasonOf(s.date) !== a.value ? { ...s, season: a.value, date: '', slot: '' } : { ...s, season: a.value };
    case 'count': {
      // No se puede superar la cantidad de comensales entre todas las opciones del grupo.
      const group = s[a.group];
      const room = s.persons - (sum(group) - (group[a.key] || 0));
      return { ...s, [a.group]: { ...group, [a.key]: Math.max(0, Math.min(a.value, room)) } };
    }
    case 'wine': {
      // Hasta 12 botellas por vino y 24 por reserva.
      const room = WINE_TOTAL_MAX - (sum(s.wines) - (s.wines[a.key] || 0));
      return { ...s, wines: { ...s.wines, [a.key]: Math.max(0, Math.min(a.value, WINE_MAX, room)) } };
    }
    case 'beer': {
      // Hasta 12 botellas por cerveza y 24 por reserva.
      const room = BEER_TOTAL_MAX - (sum(s.beers) - (s.beers[a.key] || 0));
      return { ...s, beers: { ...s.beers, [a.key]: Math.max(0, Math.min(a.value, BEER_MAX, room)) } };
    }
    case 'allergen': {
      const cur = s.client.allergens || [];
      return { ...s, client: { ...s.client, allergens: cur.includes(a.key) ? cur.filter((k) => k !== a.key) : [...cur, a.key] } };
    }
    case 'exclude':
      return { ...s, exclude: a.keys ? a.keys : s.exclude.includes(a.key) ? s.exclude.filter((k) => k !== a.key) : [...s.exclude, a.key] };
    case 'kidsToggle':
      return { ...s, kidsOn: a.value, kids: a.value ? s.kids : {} };
    case 'kid': {
      const room = LIMITS.kidsMax - (sum(s.kids) - (s.kids[a.key] || 0));
      return { ...s, kids: { ...s.kids, [a.key]: Math.max(0, Math.min(a.value, room)) } };
    }
    case 'cut':
      return { ...s, cuts: s.cuts.includes(a.key) ? s.cuts.filter((k) => k !== a.key) : [...s.cuts, a.key] };
    case 'client':
      return { ...s, client: { ...s.client, [a.field]: a.value } };
    case 'ok':
      return { ...s, ok: { ...s.ok, [a.field]: a.value } };
    default:
      return s;
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useBooking(format) {
  const [s, dispatch] = useReducer(reducer, format, initial);

  const selection = useMemo(
    () => ({ format: s.format, persons: s.persons, season: s.season, starters: s.starters, lines: s.lines, desserts: s.desserts, cuts: s.cuts, wines: s.wines, beers: s.beers, kids: s.kidsOn ? s.kids : {}, exclude: s.exclude, notes: s.notes }),
    [s.format, s.persons, s.season, s.starters, s.lines, s.desserts, s.cuts, s.wines, s.beers, s.kidsOn, s.kids, s.exclude, s.notes],
  );

  const valid = useMemo(() => {
    const c = s.client;
    const max = personsMax(s.format);
    const min = personsMin(s.format);
    return {
      who: Boolean(s.zone) && s.persons >= 1 && s.persons <= LIMITS.grillMax && s.utensils === 'yes',
      format: Boolean(s.format) && s.persons <= max && s.persons >= min,
      choose: Boolean(s.format) && !validateSelection(selection),
      date: Boolean(s.date && TIME_RE.test(s.slot)),
      details:
        c.name.trim().length >= 2 && EMAIL.test(c.email.trim()) && c.phone.trim().length >= 6 && c.address.trim().length >= 5 &&
        s.ok.access && s.ok.terms && (s.format !== 'grill' || s.ok.grill),
      pay: true,
    };
  }, [s, selection]);

  return { s, dispatch, selection, valid };
}
