import { z } from 'zod';
import { LANGS } from '../../shared/langs.js';
import { DESSERTS, FORMATS, LINES, SEASONS, TIME_RE, validateSelection } from '../../shared/constants.js';
import { CUTS } from '../../shared/grill.js';
import { ALLERGEN_KEYS } from '../../shared/allergens.js';
import { KIDS_KEYS } from '../../shared/kids.js';
import { WINE_IDS, WINE_MAX } from '../../shared/wines.js';
import { BEER_MAX } from '../../shared/beers.js';

const counts = (keys) =>
  z.object(Object.fromEntries(keys.map((k) => [k, z.number().int().min(0).max(20).optional()]))).strict().default({});

const selectionSchema = z
  .object({
    format: z.enum(FORMATS),
    persons: z.number().int().min(1).max(20),
    season: z.enum(SEASONS),
    starters: counts(LINES),
    lines: counts(LINES),
    desserts: counts(DESSERTS),
    wines: z.object(Object.fromEntries(WINE_IDS.map((k) => [k, z.number().int().min(0).max(WINE_MAX).optional()]))).strict().default({}),
    beers: z.record(z.string().regex(/^[a-z0-9-]{1,40}$/), z.number().int().min(0).max(BEER_MAX)).default({}),
    kids: counts(KIDS_KEYS),
    exclude: z.array(z.string().regex(/^[a-z0-9_]{1,40}$/)).max(60).default([]),
    cuts: z.array(z.enum(CUTS.map((c) => c.key))).max(20).default([]),
    notes: z.string().trim().max(1500).default(''),
  })
  .refine((s) => !validateSelection(s), { message: 'selection' });

export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const slotId = z.string().regex(TIME_RE);

export const clientSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(120),
  phone: z.string().trim().min(6).max(30),
  address: z.string().trim().min(5).max(200),
  barrio: z.string().trim().max(80).default(''),
  allergies: z.string().trim().max(500).default(''),
  allergens: z.array(z.enum(ALLERGEN_KEYS)).max(14).optional(),
  lang: z.enum(LANGS).optional(),
});

const referral = z.string().trim().toUpperCase().max(8).optional().default('');

export const quoteSchema = z.object({
  selection: selectionSchema,
  zone: z.string().max(40),
  email: z.string().trim().toLowerCase().max(120).optional().default(''),
  referral,
  date: isoDate.optional(),
});

export const bookingSchema = quoteSchema.omit({ email: true }).extend({
  date: isoDate,
  slot: slotId,
  client: clientSchema,
  accepts: z.literal(true),
  utensils: z.literal(true),
});

export const codeSchema = z.object({ code: z.string().trim().toUpperCase().length(8) });

// Cualquiera puede opinar: solo estrellas, nombre de pila (o anónimo) y un comentario opcional.
export const reviewSchema = z.object({
  name: z.string().trim().max(24).regex(/^[^\s]*$/).default(''),
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().max(600).default(''),
  lang: z.enum(LANGS).default('es'),
});
