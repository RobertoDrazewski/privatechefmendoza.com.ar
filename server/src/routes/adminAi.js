import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { env } from '../config.js';
import { store } from '../db.js';
import { chatJson, makeImage, aiEnabled } from '../services/openai.js';
import { getPromos, savePromos } from '../services/promos.js';
import { getBase, getCosts, getInfo } from '../catalog.js';
import { DEFAULT_CATALOG } from '../../../shared/catalog.js';
import { GROUPS, brief } from '../../../shared/promoScene.js';
import { DEFAULT_DISHINFO, mergeInfo } from '../../../shared/dishinfo.js';
import { KCAL, dishKcal } from '../../../shared/nutrition.js';
import { dishAllergens } from '../../../shared/dishAllergens.js';
import { ALLERGEN_KEYS } from '../../../shared/allergens.js';
import { DESSERTS, LINES, SEASONS } from '../../../shared/constants.js';
import { isoDate } from '../validation.js';
import { expandTo12 } from '../services/extras.js';

// Herramientas con IA del panel (cada llamada se cobra a la cuenta de OpenAI): tope por hora.
const router = Router();
router.use(rateLimit({ windowMs: 60 * 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false, message: { error: 'rate' } }));
router.get('/ai/status', (_req, res) => res.json({ ai: aiEnabled() }));

const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res); } catch (e) {
    if (e.code === 'ai_off') return res.status(503).json({ error: 'ai_off' });
    if (e.code === 'ai_error' || e.code === 'ai_format') { console.error('openai', e.message); return res.status(502).json({ error: e.code, detail: String(e.message).slice(0, 200) }); }
    next(e);
  }
};
const jpeg = (b64, max) => {
  const buf = Buffer.from(b64, 'base64');
  if (buf.length < 100 || buf.length > max || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  return buf;
};
const ok = (res) => res.json({ ok: true });

// ── Promociones ─────────────────────────────────────────
const trio = z.tuple([z.string().trim().min(1).max(160), z.string().trim().min(1).max(160), z.string().trim().min(1).max(160)]);
const texts = z.array(z.string().trim().min(1).max(600)).min(3).max(12);
const promoSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,40}$/),
  active: z.boolean(),
  title: texts,
  sub: texts,
  pct: z.number().int().min(1).max(90),
  from: isoDate,
  to: isoDate,
  image: z.string().max(20).nullable().default(null),
}).refine((p) => p.from <= p.to, { message: 'range' });

router.get('/promos', (_req, res) => res.json({ promos: getPromos(), ai: aiEnabled() }));
router.put('/promos', wrap(async (req, res) => {
  const list = z.array(promoSchema).max(60).parse(req.body);
  // Los textos se traducen a los 12 idiomas solo cuando cambian (o son nuevos).
  const prev = new Map(getPromos().map((p) => [p.id, p]));
  for (const p of list) {
    const old = prev.get(p.id);
    for (const f of ['title', 'sub']) {
      const same = old && old[f]?.length === 12 && [0, 1, 2].every((i) => old[f][i] === p[f][i]);
      if (same) p[f] = old[f];
      else if (p[f].length < 12) p[f] = (await expandTo12([p[f]]))[0];
    }
  }
  const keep = new Set(list.map((p) => p.id));
  for (const old of getPromos()) if (!keep.has(old.id)) store.clearImage(`promo-${old.id}`);
  savePromos(list);
  ok(res);
}));

const SEASON_NOW = 'Mendoza climate: dry, sunny; summer hot (35°C), autumn golden vineyards, winter cold with Andes snow, spring blossoms.';

router.post('/promos/copy', wrap(async (req, res) => {
  const { idea, pct, from, to } = z.object({ idea: z.string().trim().min(3).max(600), pct: z.number().int().min(1).max(90), from: isoDate, to: isoDate }).parse(req.body);
  const out = await chatJson(
    `Sos redactor publicitario argentino con humor picaresco, al estilo de las publicidades de cerveza de los años 90, para un chef privado a domicilio en Mendoza (Argentina). Creá el banner de una promoción. Devolvé JSON: {"title":[es,en,it],"sub":[es,en,it],"scene":"..."}.
- title: máximo 7 palabras, gracioso y con gancho, sin mencionar precios; incluí el descuento solo si queda natural.
- sub: máximo 16 palabras: condición clara (fechas, que se reserva desde la web del chef) con un guiño de humor.
- Los tres idiomas deben sonar naturales (es-AR, en, it), no traducción literal.
- scene: descripción en INGLÉS (40-80 palabras) SOLO del motivo de la promoción: qué ocasión se celebra, cómo van vestidos o disfrazados los invitados y el gesto gracioso o la situación. NO describas el lugar ni el plato (eso se elige aparte). El chef va con su chaqueta negra lisa: nunca pines, escarapelas, banderas ni insignias, salvo que la ocasión sea una fiesta patria argentina. Escena creíble, de alto nivel y exclusiva. Sin texto, letras ni carteles en la imagen. ${SEASON_NOW}`,
    `Idea: ${idea}\nDescuento: ${pct}% en el honorario\nServicios del ${from} al ${to}`);
  const t = z.object({ title: trio, sub: trio, scene: z.string().min(20).max(1500) }).safeParse(out);
  if (!t.success) return res.status(502).json({ error: 'ai_format' });
  res.json(t.data);
}));

const STYLE = `Real commercial advertising photograph, shot on a full-frame camera with an 85mm lens at f/2.0-2.8, for an exclusive private-chef service in Mendoza, Argentina, whose clients are wealthy families in luxury residences. It must look like a genuine campaign photo by a top food-and-lifestyle photographer, never an illustration, 3D render or stock-looking AI image: natural skin with pores, real fabric, metal and wood textures, believable light and shadows, subtle film grain, shallow depth of field with creamy bokeh, rich but natural colour grade, appetizing real dishes with steam and glossy sauces. It must convey exclusivity, professionalism and the chef's warm, confident personality, and make people want to book. Every image is a unique, new composition: never reuse the same background, props or table layout between images.
CHEF: the man in the reference photos; keep his face, glasses, full dark beard, tattooed forearms and build exactly. Follow the chef wardrobe notes in the direction below.
REALISM RULES, no exceptions: every object is a real, correctly built object. A frying pan or pot has exactly ONE handle (or two symmetrical side handles only on a casserole), never duplicated or fused; cutlery, glasses, plates and bottles are normal, complete and physically plausible; each person has exactly two arms, two hands and five fingers per hand, natural proportions, no merged or extra limbs; no floating or melted objects; no duplicated faces. Absolutely no text, letters, numbers, logos, watermarks or signs anywhere in the image.`;

const composition = (hands) => (hands
  ? 'COMPOSITION: the photo will be cropped into a very wide banner. Wide framing with the hands and food in the central horizontal band (30% to 70% of the height), generous calm space around, nothing important in the top 20% or bottom 20%.'
  : 'COMPOSITION (critical, the photo will be cropped into a very wide banner): wide medium shot with generous empty space above the heads; the chef\'s whole head with his hat, and every guest\'s whole head, must sit inside the central horizontal band of the frame, roughly between 30% and 65% of its height, with nothing important in the top 25% or the bottom 25%. The chef is the hero, near the centre, facing the camera or in three-quarter view, his face fully visible and sharp. Keep the bottom fifth calm and dark.');

const assets = (f) => fileURLToPath(new URL(`../../assets/${f}`, import.meta.url));

const refs = (hat) => {
  const dir = [env.clientDist, join(env.clientDist, '../public')].find((d) => existsSync(join(d, 'chef.jpg')));
  const photos = dir ? ['chef.jpg', 'about/chef-sombrero.jpg', 'about/chef-cocina.jpg'].map((f) => join(dir, f)).filter(existsSync) : [];
  return hat ? [...photos, assets('logo-512.png')].filter(existsSync) : photos;
};

router.post('/promos/:id/image', wrap(async (req, res) => {
  const optIds = Object.fromEntries(GROUPS.map((g) => [g.key, z.string().max(20).default('auto')]));
  const { scene, opts, hat, patriot } = z.object({
    scene: z.string().trim().min(20).max(1500),
    opts: z.object(optIds).partial().default({}),
    hat: z.boolean().default(true),
    patriot: z.boolean().default(false),
  }).parse(req.body);
  const list = getPromos();
  const p = list.find((x) => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  const d = brief(opts, { hat, patriot });
  const prompt = `${STYLE}\n\n${composition(d.hands)}\n\nDIRECTION (it overrides any conflicting detail of the story below):\n${d.text}\n\nStory of the promotion (occasion, costumes, humour only): ${scene}`;
  const buf = await makeImage(prompt, refs(hat && !d.hands), 'high');
  store.saveImage(`promo-${p.id}`, 'image/jpeg', buf);
  p.image = String(Date.now());
  savePromos(list);
  res.json({ image: p.image });
}));

router.post('/promos/:id/upload', (req, res) => {
  const { data } = z.object({ data: z.string().min(100).max(6_000_000) }).parse(req.body);
  const list = getPromos();
  const p = list.find((x) => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  const buf = jpeg(data, 4_000_000);
  if (!buf) return res.status(400).json({ error: 'image' });
  store.saveImage(`promo-${p.id}`, 'image/jpeg', buf);
  p.image = String(Date.now());
  savePromos(list);
  res.json({ image: p.image });
});

// ── Recetas con IA ──────────────────────────────────────
const slotSchema = z.object({ season: z.enum(SEASONS), course: z.enum(['ent', 'main', 'pos']), key: z.string() })
  .refine((s) => (s.course === 'pos' ? DESSERTS : LINES).includes(s.key), { message: 'slot' });
const idOf = (s) => `${s.season}-${s.course}-${s.key}`;
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 30) || 'ingrediente';
const num = (v, lo, hi, d = 0) => (Number.isFinite(Number(v)) ? Math.min(hi, Math.max(lo, Number(v))) : d);
const str = (v, n) => String(v ?? '').trim().slice(0, n);
const three = (v, fb) => (Array.isArray(v) && v.length >= 3 ? [0, 1, 2].map((i) => str(v[i], 600) || fb) : [fb, fb, fb]);

router.post('/ai/recipe', wrap(async (req, res) => {
  const body = slotSchema.and(z.object({ cuisine: z.string().max(40).default(''), text: z.string().trim().min(10).max(4000), photo: z.string().max(4_000_000).optional() })).parse(req.body);
  const photo = body.photo && jpeg(body.photo, 3_000_000) ? body.photo : undefined;
  const base = getBase();
  const known = Object.entries(base.ingredients).map(([k, v]) => `${k}=${v[0]} (${v[3]})`).join('; ');
  const courseName = { ent: 'entrada', main: 'plato principal', pos: 'postre' }[body.course];
  const out = await chatJson(
    `Sos el jefe de cocina de un chef privado en Mendoza que corrige y estructura recetas. Recibís la receta escrita por el chef (y a veces una foto del plato). Corregí ortografía y términos, completá cantidades razonables que falten y ordená los pasos, sin cambiar la esencia del plato. Todas las cantidades son POR UNA PORCIÓN. Devolvé SOLO JSON con esta forma:
{"corrected":"receta corregida en español","notes":["cambios o dudas, máx. 5, cortos"],"name":[es,en,it],"desc":[es,en,it],"ingredients":[{"key":"clave existente o null","name":[es,en,it],"qty":number,"unit":"g|ml|u","cat":"v|c|p|l|a","kcal100":number,"allergens":["..."]}],"prep":min,"cook":min,"rest":min,"steps":["paso en español"],"allergens":["..."]}
- name: nombre del plato, como en una carta elegante. desc: 2 oraciones sensoriales por idioma, estilo carta de restaurante, máx. 300 caracteres cada una.
- ingredients: si el ingrediente existe en esta lista usá su "key" exacta: ${known}. Si no existe, key=null y completá name, unit, cat (v verdulería/frutas, c carnes, p pescadería, l lácteos y huevos, a almacén) y kcal100 (kcal por 100 g o 100 ml; si unit es "u", kcal por unidad). Para los que ya existen, kcal100 es opcional.
- unit: g, ml o u (unidades). allergens: de esta lista oficial: ${ALLERGEN_KEYS.join(', ')}; indicá todas las que el plato contenga.
- prep/cook/rest: minutos (preparación previa, cocción y terminación, reposo).
- Es un ${courseName} de ${body.cuisine || 'cocina de autor'}, para la estación ${body.season} en Mendoza.`,
    `Receta del chef:\n${body.text}`, photo);

  const catalog = { ingredients: { ...base.ingredients } };
  const ingredientsNew = {}; const kcalNew = {}; const items = []; const algs = new Set();
  const costs = getCosts();
  for (const raw of Array.isArray(out.ingredients) ? out.ingredients.slice(0, 30) : []) {
    const qty = num(raw.qty, 0.1, 5000);
    if (!qty) continue;
    const nm = three(raw.name, str(raw.name?.[0] ?? raw.key, 80) || 'Ingrediente');
    let key = typeof raw.key === 'string' && catalog.ingredients[raw.key] ? raw.key : null;
    if (!key) {
      key = slug(nm[0]);
      if (!catalog.ingredients[key]) {
        const unit = ['g', 'ml', 'u'].includes(raw.unit) ? raw.unit : 'g';
        const cat = ['v', 'c', 'p', 'l', 'a'].includes(raw.cat) ? raw.cat : 'a';
        catalog.ingredients[key] = ingredientsNew[key] = [nm[0].slice(0, 100), nm[1].slice(0, 100), nm[2].slice(0, 100), unit, cat];
      }
    }
    if (KCAL[key] == null && costs.kcal[key] == null && raw.kcal100 != null) kcalNew[key] = num(raw.kcal100, 0, 900);
    (raw.allergens || []).forEach((a) => ALLERGEN_KEYS.includes(a) && algs.add(a));
    const prev = items.find((i) => i[0] === key);
    if (prev) prev[1] += qty; else items.push([key, qty]);
  }
  if (!items.length) return res.status(502).json({ error: 'ai_format' });
  (out.allergens || []).forEach((a) => ALLERGEN_KEYS.includes(a) && algs.add(a));
  dishAllergens(items).forEach((a) => algs.add(a));
  const name = three(out.name, 'Plato');
  const { kcal, missing } = dishKcal(items, catalog, { ...costs.kcal, ...kcalNew });
  res.json({
    slot: { season: body.season, course: body.course, key: body.key },
    replaces: base.menus[body.season][body.course][body.key]?.n?.[0] || '',
    dish: { n: name, i: items, a: ALLERGEN_KEYS.filter((a) => algs.has(a)) },
    ingredientsNew, kcalNew, kcal, missing,
    info: { d: three(out.desc, name[0]), p: num(out.prep, 0, 600), c: num(out.cook, 0, 600), r: num(out.rest, 0, 1440), s: (Array.isArray(out.steps) ? out.steps : []).map((x) => str(x, 300)).filter(Boolean).slice(0, 20) },
    corrected: str(out.corrected, 4000),
    notes: (Array.isArray(out.notes) ? out.notes : []).map((x) => str(x, 200)).filter(Boolean).slice(0, 5),
  });
}));

const publishSchema = slotSchema.and(z.object({
  dish: z.object({ n: trio, i: z.array(z.tuple([z.string(), z.number().positive().max(5000)])).min(1).max(30), a: z.array(z.enum(ALLERGEN_KEYS)).max(14).default([]) }),
  ingredientsNew: z.record(z.string().regex(/^[a-z0-9_]{1,30}$/), z.tuple([z.string().max(100), z.string().max(100), z.string().max(100), z.enum(['g', 'ml', 'u']), z.enum(['v', 'c', 'p', 'l', 'a'])])).default({}),
  kcalNew: z.record(z.string(), z.number().min(0).max(900)).default({}),
  info: z.object({ d: trio, p: z.number().min(0).max(600), c: z.number().min(0).max(600), r: z.number().min(0).max(1440), s: z.array(z.string().trim().min(1).max(300)).max(20) }),
  photo: z.string().max(4_000_000).optional(),
}));

router.post('/ai/recipe/publish', wrap(async (req, res) => {
  const b = publishSchema.parse(req.body);
  [b.dish.n, b.info.d] = (await expandTo12([b.dish.n, b.info.d])).map((x) => x);
  const base = getBase();
  const ingredients = { ...base.ingredients, ...b.ingredientsNew };
  if (b.dish.i.some(([k]) => !ingredients[k])) return res.status(400).json({ error: 'ingredient' });
  const menus = structuredClone(base.menus);
  const dish = { n: b.dish.n, i: b.dish.i, ...(b.dish.a.length ? { a: b.dish.a } : {}) };
  menus[b.season][b.course][b.key] = dish;
  const photo = b.photo ? jpeg(b.photo, 3_000_000) : null;
  if (b.photo && !photo) return res.status(400).json({ error: 'image' });
  store.putSetting('catalog', { menus, ingredients });
  store.putSetting('dishinfo', { ...getInfo(), [idOf(b)]: b.info });
  const costsRaw = store.getSetting('costs') || {};
  if (Object.keys(b.kcalNew).length) store.putSetting('costs', { ...costsRaw, kcal: { ...(costsRaw.kcal || {}), ...b.kcalNew } });
  if (photo) store.saveImage(`dish-${idOf(b)}`, 'image/jpeg', photo);
  ok(res);
}));

router.post('/ai/recipe/photo', (req, res) => {
  const b = slotSchema.and(z.object({ photo: z.string().min(100).max(4_000_000) })).parse(req.body);
  const photo = jpeg(b.photo, 3_000_000);
  if (!photo) return res.status(400).json({ error: 'image' });
  store.saveImage(`dish-${idOf(b)}`, 'image/jpeg', photo);
  ok(res);
});

// «Quitar»: el plato vuelve al original de fábrica (las casillas del menú son fijas, no se pueden dejar vacías).
router.post('/ai/recipe/restore', (req, res) => {
  const b = slotSchema.parse(req.body);
  const base = getBase();
  const menus = structuredClone(base.menus);
  menus[b.season][b.course][b.key] = DEFAULT_CATALOG.menus[b.season][b.course][b.key];
  store.putSetting('catalog', { menus, ingredients: base.ingredients });
  const id = idOf(b);
  const info = mergeInfo(store.getSetting('dishinfo'));
  info[id] = DEFAULT_DISHINFO[id];
  store.putSetting('dishinfo', info);
  store.clearImage(`dish-${id}`);
  ok(res);
});

export default router;
