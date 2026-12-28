import { timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config.js';
import { store } from '../db.js';
import { isoDate, clientSchema } from '../validation.js';
import { TIME_RE } from '../../../shared/constants.js';
import { DEFAULT_PRICING, getPricing, simulate } from '../pricing.js';
import { DEFAULT_CATALOG } from '../../../shared/catalog.js';
import { DEFAULT_DISHINFO, publicInfo } from '../../../shared/dishinfo.js';
import { materialsCost } from '../../../shared/shopping.js';
import { arrivalTime, servicePlan } from '../../../shared/timing.js';
import { parseSupplierPdf } from '../services/supplier.js';
import { wineOrder } from '../../../shared/wines.js';
import { beerOrder } from '../../../shared/beers.js';
import { SEASONS, LINES, DESSERTS, FORMATS, slotTime, sum } from '../../../shared/constants.js';
import { getBase, getCosts, getInfo } from '../catalog.js';
import { notifyPaid, sendServiceClosing } from '../services/mailer.js';
import { usdRate } from '../services/fx.js';
import { syncExternal } from '../services/calendarSync.js';
import { pushToGoogle } from '../services/googleCalendar.js';
import adminAi from './adminAi.js';
import { vapidPublicKey, saveSubscription, dropSubscription, pushNotify } from '../services/push.js';
import { ALLERGEN_KEYS } from '../../../shared/allergens.js';

// Cada vez que cambia un bloqueo se avisa enseguida al calendario de Google (y de ahí a Airbnb), sin esperar los 15 minutos.
const notify = () => { pushToGoogle().catch(() => {}); };

const router = Router();

// Panel de administración: protegido con ADMIN_TOKEN (header x-admin-token).
router.use((req, res, next) => {
  const given = Buffer.from(String(req.get('x-admin-token') || ''));
  const real = Buffer.from(env.adminToken);
  if (!env.adminToken || given.length !== real.length || !timingSafeEqual(given, real)) {
    return res.status(404).json({ error: 'not_found' });
  }
  next();
});

router.use(adminAi);

// Avisos al celular: clave pública, alta y baja de dispositivos y aviso de prueba.
router.get('/push/key', (_req, res) => res.json({ key: vapidPublicKey() }));
router.post('/push/subscribe', (req, res) => (saveSubscription(req.body) ? res.json({ ok: true }) : res.status(400).json({ error: 'invalid' })));
router.post('/push/unsubscribe', (req, res) => { dropSubscription(String(req.body?.endpoint || '')); res.json({ ok: true }); });
router.post('/push/test', async (_req, res) => res.json({ sent: await pushNotify({ title: 'Private Chef Mendoza', body: 'Los avisos están funcionando en este dispositivo.' }) }));
router.get('/push/pending', (_req, res) => res.json({ pending: store.pendingCount() }));
const ok = (res) => res.json({ ok: true });
const block = z.object({ date: isoDate, slot: z.literal('all').default('all') });
const received = (b) => (b.status === 'paid' || b.status === 'done' ? b.quote.total : 0);

router.get('/check', (_req, res) => ok(res));

// Clima de Maipú, sin clave ni costo: se guarda 15 minutos para no consultar de más.
let weatherCache = { at: 0, data: null };
router.get('/weather', async (_req, res) => {
  if (weatherCache.data && Date.now() - weatherCache.at < 15 * 60 * 1000) return res.json(weatherCache.data);
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=-33.0&longitude=-68.79&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=America%2FArgentina%2FMendoza&forecast_days=4';
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    weatherCache = { at: Date.now(), data: {
      now: { temp: Math.round(j.current.temperature_2m), code: j.current.weather_code, wind: Math.round(j.current.wind_speed_10m), humidity: j.current.relative_humidity_2m },
      days: j.daily.time.map((d, i) => ({ date: d, code: j.daily.weather_code[i], max: Math.round(j.daily.temperature_2m_max[i]), min: Math.round(j.daily.temperature_2m_min[i]), rain: j.daily.precipitation_probability_max[i] })),
    } };
    res.json(weatherCache.data);
  } catch (e) {
    if (weatherCache.data) return res.json(weatherCache.data);
    res.status(502).json({ error: 'weather' });
  }
});

// Agenda de proveedores de eventos (baños, mesas y sillas, cocina, mozos).
const txt = (v, n = 160) => String(v ?? '').trim().slice(0, n);
const providerOf = (b = {}) => ({ name: txt(b.name, 120), trade: txt(b.trade, 120), contact: txt(b.contact), whatsapp: String(b.whatsapp ?? '').replace(/\D/g, '').slice(0, 20), phone: txt(b.phone, 120), email: txt(b.email, 120), note: txt(b.note, 1000) });
router.get('/providers', (_req, res) => res.json(store.providers()));
router.post('/providers', (req, res) => {
  const p = providerOf(req.body);
  if (!p.name) return res.status(400).json({ error: 'invalid' });
  res.status(201).json({ ok: true, id: store.addProvider(p) });
});
router.put('/providers/:id', (req, res) => {
  const p = providerOf(req.body);
  const id = Number(req.params.id) || 0;
  if (!p.name) return res.status(400).json({ error: 'invalid' });
  if (!store.providerExists(id)) return res.status(404).json({ error: 'not_found' });
  store.editProvider(id, p);
  ok(res);
});
router.delete('/providers/:id', (req, res) => { store.delProvider(Number(req.params.id) || 0); ok(res); });
router.get('/metrics', (req, res) => {
  const days = Math.min(Math.max(Number(req.query.days) || 30, 1), 365);
  res.json(store.metricsReport(days, new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Mendoza' })));
});
router.get('/integration', (_req, res) => res.json({ enabled: Boolean(env.integrationKey), terranea: store.getSetting('terraneaSync') }));

// ── Reservas ───────────────────────────────────────────
// Cada reserva trae su plan de tiempos y el costo estimado de los productos a los precios vigentes.
router.get('/bookings', (_req, res) => {
  const photos = store.photoCodes();
  const catalog = { ...getBase(), info: publicInfo(getInfo()) };
  const { prices, wines, beers } = getCosts();
  res.json(store.allBookings().map((b) => {
    const plan = servicePlan(b.selection, catalog);
    const time = slotTime(b.slot);
    const cogs = ['menu', 'italian', 'grill'].includes(b.format) || sum(b.selection.kids) > 0 ? Math.round(materialsCost(b.selection, catalog, prices)) : null;
    return { ...b, hasPhoto: photos.has(b.code), plan: { ...plan, arrival: arrivalTime(time, plan.leadMin) }, cogs, wineOrder: wineOrder(b.selection, wines), beerOrder: beerOrder(b.selection, beers) };
  }));
});
router.patch('/bookings/:code', (req, res) => {
  const { status } = z.object({ status: z.enum(['pending', 'paid', 'done', 'cancelled', 'rejected']) }).parse(req.body);
  const code = req.params.code.toUpperCase();
  const before = store.bookingByCode(code);
  if (!before) return res.status(404).json({ error: 'not_found' });
  // Una transferencia confirmada a mano se trata como cualquier pago: queda registrada y sale el correo de confirmación.
  if (status === 'paid' && before.status === 'pending') {
    store.markPaid(code, before.pay_method === 'usd' ? 'usd-transfer' : 'manual');
    notifyPaid(code);
  } else {
    store.setStatus(code, status);
  }
  ok(res);
});
// ── Cierre del servicio: etapas, foto de la cocina y correo final al cliente ──
const bookingOf = (req) => store.bookingByCode(req.params.code.toUpperCase());
router.patch('/bookings/:code/stage', (req, res) => {
  const b = bookingOf(req);
  if (!b) return res.status(404).json({ error: 'not_found' });
  if (b.stage === 'closed') return res.status(409).json({ error: 'closed' });
  const { stage } = z.object({ stage: z.enum(['booked', 'service']) }).parse(req.body);
  store.setStage(b.code, stage);
  ok(res);
});
router.post('/photo/:code', (req, res) => {
  const b = bookingOf(req);
  if (!b) return res.status(404).json({ error: 'not_found' });
  if (b.stage === 'closed') return res.status(409).json({ error: 'closed' });
  const { data } = z.object({ data: z.string().min(100).max(4_000_000) }).parse(req.body);
  const buf = Buffer.from(data, 'base64');
  if (buf.length < 100 || buf.length > 3_000_000 || buf[0] !== 0xff || buf[1] !== 0xd8) return res.status(400).json({ error: 'image' });
  store.savePhoto(b.code, 'image/jpeg', buf);
  store.setStage(b.code, 'photo');
  ok(res);
});
router.get('/photo/:code', (req, res) => {
  const row = store.photo(req.params.code.toUpperCase());
  if (!row) return res.status(404).json({ error: 'not_found' });
  res.set('Content-Type', row.mime).set('Cache-Control', 'no-store').send(Buffer.from(row.photo));
});
router.delete('/photo/:code', (req, res) => {
  const b = bookingOf(req);
  if (!b) return res.status(404).json({ error: 'not_found' });
  if (b.stage === 'closed') return res.status(409).json({ error: 'closed' });
  store.clearPhoto(b.code);
  store.setStage(b.code, 'service');
  ok(res);
});
// Un solo clic: envía el correo final con la foto, marca la reserva como realizada y borra la foto del servidor.
router.post('/close/:code', async (req, res) => {
  const b = bookingOf(req);
  if (!b) return res.status(404).json({ error: 'not_found' });
  if (!['paid', 'done'].includes(b.status)) return res.status(409).json({ error: 'not_paid' });
  const row = store.photo(b.code);
  if (!row) return res.status(409).json({ error: 'no_photo' });
  if (!store.claimClose(b.code)) return res.status(409).json({ error: 'closed' });
  try {
    const r = await sendServiceClosing(b, Buffer.from(row.photo));
    store.setStatus(b.code, 'done');
    store.clearPhoto(b.code);
    res.json({ ok: true, simulated: r.simulated });
  } catch (e) {
    store.releaseClose(b.code);
    console.error('closing_mail', e.message);
    res.status(502).json({ error: 'mail' });
  }
});
router.put('/bookings/:code', (req, res) => {
  const code = req.params.code.toUpperCase();
  const b = store.bookingByCode(code);
  if (!b) return res.status(404).json({ error: 'not_found' });
  const body = z.object({ date: isoDate, slot: z.string().regex(TIME_RE), client: clientSchema }).parse(req.body);
  store.editBooking(code, body.date, body.slot, { ...b.client, ...body.client });
  ok(res);
});
router.delete('/bookings/:code', (req, res) => {
  store.delBooking(req.params.code.toUpperCase());
  ok(res);
});
const blockMany = z.object({ dates: z.array(isoDate).min(1).max(400) });
router.get('/blocks', (_req, res) => res.json(store.allBlocks()));
router.post('/blocks/bulk', (req, res) => { const b = blockMany.parse(req.body); store.setBlocks([...new Set(b.dates)], true); notify(); res.status(201).json({ ok: true, count: b.dates.length }); });
router.delete('/blocks/bulk', (req, res) => { const b = blockMany.parse(req.body); store.setBlocks([...new Set(b.dates)], false); notify(); ok(res); });
router.post('/blocks', (req, res) => { const b = block.parse(req.body); store.addBlock(b.date, b.slot); notify(); res.status(201).json({ ok: true }); });
router.delete('/blocks', (req, res) => { const b = block.parse(req.body); store.delBlock(b.date, b.slot); notify(); ok(res); });

// ── Calendarios: lo propio y lo importado (Airbnb, Google) en una sola vista ──
router.get('/calendar', (_req, res) => {
  const now = Date.now();
  const mine = store.allBookings()
    .filter((b) => b.status === 'paid' || b.status === 'done' || (b.status === 'pending' && b.hold_until > now))
    .map((b) => ({ date: b.date, kind: 'web', label: b.status === 'pending' ? 'Web · sin pagar' : 'Web · reservada', code: b.code }));
  const blocks = store.allBlocks().map((k) => ({ date: k.date, kind: 'block', label: 'Bloqueado por mí' }));
  const external = store.allExternal().map((r) => ({ date: r.date, kind: r.source === 'terranea' ? (r.blocking ? 'terraneaEvent' : 'terranea') : r.blocking ? 'external' : 'ignored', label: `${r.source} · ${r.summary || 'ocupado'}`, source: r.source }));
  res.json({
    configured: env.icalSources.length > 0 || Boolean(env.googleCalendarId && env.googleServiceAccount),
    sources: env.icalSources.map((s) => s.name),
    feedUrl: env.calendarToken ? `${env.siteUrl.replace(/\/$/, '')}/api/calendar/${env.calendarToken}.ics` : '',
    status: store.getSetting('calendarSync'),
    google: { configured: Boolean(env.googleCalendarId && env.googleServiceAccount), status: store.getSetting('googlePush') },
    entries: [...mine, ...blocks, ...external],
  });
});
router.post('/calendar/sync', async (_req, res) => res.json(await syncExternal()));

// ── Clientes: se agrupan por email ────────────────────
router.get('/clients', (_req, res) => {
  const map = new Map();
  for (const b of store.allBookings()) {
    const key = String(b.client.email || '').toLowerCase();
    const c = map.get(key) || { email: key, name: b.client.name, phone: b.client.phone, bookings: 0, spent: 0, last: '' };
    c.bookings += received(b) ? 1 : 0;
    c.spent += received(b);
    if (b.date > c.last) c.last = b.date;
    map.set(key, c);
  }
  res.json([...map.values()].sort((a, b) => b.spent - a.spent));
});

// ── Contabilidad ──────────────────────────────────────
const expense = z.object({
  date: isoDate,
  concept: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(40),
  amount: z.number().int().positive().max(1e9),
});
router.get('/expenses', (_req, res) => res.json(store.expenses()));
router.post('/expenses', (req, res) => { store.addExpense(expense.parse(req.body)); res.status(201).json({ ok: true }); });
router.delete('/expenses/:id', (req, res) => { store.delExpense(Number(req.params.id)); ok(res); });

router.get('/accounting', (_req, res) => {
  const months = {};
  const m = (d) => (months[d.slice(0, 7)] ||= { month: d.slice(0, 7), income: 0, expenses: 0 });
  for (const b of store.allBookings()) if (received(b)) m(b.date).income += received(b);
  for (const e of store.expenses()) m(e.date).expenses += e.amount;
  const rows = Object.values(months).sort((a, b) => b.month.localeCompare(a.month));
  const income = rows.reduce((a, r) => a + r.income, 0);
  const expenses = rows.reduce((a, r) => a + r.expenses, 0);
  const all = store.allBookings();
  const pending = all.filter((b) => b.status === 'pending' && b.hold_until > Date.now()).reduce((a, b) => a + b.quote.total, 0);
  // Productos estimados de los servicios cobrados, a los precios de compra vigentes.
  const catalog = getBase();
  const { prices } = getCosts();
  const cogs = Math.round(all.filter((b) => received(b) && (['menu', 'italian', 'grill'].includes(b.format) || sum(b.selection.kids) > 0)).reduce((a, b) => a + materialsCost(b.selection, catalog, prices), 0));
  res.json({ months: rows, income, expenses, balance: income - expenses, pending, cogs });
});

// ── Tarifas y zonas ───────────────────────────────────
const fee = z.object({
  base: z.number().min(0),
  perPerson: z.number().min(0),
  included: z.number().int().min(0).max(20).default(0),
  dessert: z.number().min(0).default(0),
});
const pricingSchema = z.object({
  currency: z.string().min(3).max(3),
  fee: z.object({ menu: fee, grill: fee, diet: fee, fridge: fee }),
  kids: z.object({ perDish: z.number().min(0) }).default({ perDish: 28000 }),
  materials: z.object({ markupPct: z.number().min(0).max(200), dietPerPerson: z.number().min(0) }),
  travel: z.object({ perKm: z.number().min(0), minimum: z.number().min(0) }),
  team: z.object({ soloMax: z.number().int().min(0).max(20), oneMax: z.number().int().min(0).max(20), hourly: z.number().min(0), insurancePerDay: z.number().min(0), charge: z.boolean() }).default({ soloMax: 5, oneMax: 10, hourly: 8000, insurancePerDay: 12000, charge: true }),
  zones: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]{2,40}$/), name: z.string().trim().min(1).max(60), km: z.number().min(0).max(500) })).min(1).max(60),
});
// Cotización del dólar para los pagos en USD: automática (oficial) o fijada a mano.
router.get('/usd-rate', async (_req, res) => {
  const manual = Number(store.getSetting('usdRate')?.manual) || null;
  const auto = manual ? null : await usdRate();
  res.json({ manual, rate: manual || auto?.rate || null, source: manual ? 'manual' : auto ? 'oficial' : null, alias: env.usdAlias });
});
router.put('/usd-rate', (req, res) => {
  const { manual } = z.object({ manual: z.number().positive().max(100000).nullable() }).parse(req.body);
  if (manual) store.putSetting('usdRate', { manual }); else store.delSetting('usdRate');
  ok(res);
});

router.get('/pricing', (_req, res) => res.json(getPricing()));
router.put('/pricing', (req, res) => { store.putSetting('pricing', pricingSchema.parse(req.body)); ok(res); });
router.delete('/pricing', (_req, res) => { store.delSetting('pricing'); res.json(DEFAULT_PRICING); });

// ── Menús e ingredientes ──────────────────────────────
const names = z.array(z.string().trim().min(1).max(600)).min(3).max(12);
const dish = z.object({ n: names, i: z.array(z.tuple([z.string(), z.number().positive().max(5000)])).max(30), a: z.array(z.enum(ALLERGEN_KEYS)).max(14).optional() });
const shape = (keys) => z.object(Object.fromEntries(keys.map((k) => [k, dish])));
const catalogSchema = z.object({
  menus: z.object(Object.fromEntries(SEASONS.map((s) => [s, z.object({ ent: shape(LINES), main: shape(LINES), pos: shape(DESSERTS) })]))),
  ingredients: z.record(z.string(), z.tuple([z.string(), z.string(), z.string(), z.enum(['g', 'ml', 'u']), z.enum(['v', 'c', 'p', 'l', 'a'])])),
}).superRefine((c, ctx) => {
  for (const menu of Object.values(c.menus)) for (const course of Object.values(menu)) for (const d of Object.values(course)) {
    for (const [k] of d.i) if (!c.ingredients[k]) ctx.addIssue({ code: 'custom', message: `ingrediente inexistente: ${k}` });
  }
});
router.get('/catalog', (_req, res) => res.json(getBase()));
router.put('/catalog', (req, res) => { store.putSetting('catalog', catalogSchema.parse(req.body)); ok(res); });
router.delete('/catalog', (_req, res) => { store.delSetting('catalog'); res.json({ menus: DEFAULT_CATALOG.menus, ingredients: DEFAULT_CATALOG.ingredients }); });

// ── Fichas de los platos: descripción, tiempos y receta ──
const dishId = z.string().regex(/^(ver|oto|inv|pri)-(ent|main|pos)-[a-z]+$/);
const infoSchema = z.record(dishId, z.object({
  d: z.array(z.string().trim().min(1).max(600)).min(3).max(12),
  p: z.number().min(0).max(600), c: z.number().min(0).max(600), r: z.number().min(0).max(1440),
  s: z.array(z.string().trim().min(1).max(300)).max(20),
}));
router.get('/dishinfo', (_req, res) => res.json(getInfo()));
router.put('/dishinfo', (req, res) => { store.putSetting('dishinfo', infoSchema.parse(req.body)); ok(res); });
router.delete('/dishinfo', (_req, res) => { store.delSetting('dishinfo'); res.json(DEFAULT_DISHINFO); });

// ── Precios de compra, calorías propias y proveedores ──
const costsSchema = z.object({
  prices: z.record(z.string(), z.number().min(0).max(1e8)),
  kcal: z.record(z.string(), z.number().min(0).max(1000)),
  wineMarkup: z.number().min(0).max(200).default(10),
  wines: z.record(z.string(), z.object({ label: z.string().trim().max(120).default(''), img: z.string().trim().max(300).default(''), code: z.number().int().min(0).default(0), cost: z.number().min(0).max(1e7), price: z.number().min(0).max(1e7) })).default({}),
  beers: z.array(z.object({
    id: z.string().regex(/^[a-z0-9-]{1,40}$/),
    name: z.string().trim().min(1).max(80),
    brand: z.string().trim().max(80).default(''),
    style: z.string().trim().max(60).default(''),
    note: z.string().trim().max(300).default(''),
    logo: z.string().trim().max(300).default(''),
    cost: z.number().min(0).max(1e7),
    price: z.number().min(0).max(1e7),
  })).max(40).default([]),
  suppliers: z.array(z.object({
    id: z.string().regex(/^[a-z0-9-]{2,40}$/),
    name: z.string().trim().min(1).max(80),
    cats: z.array(z.enum(['v', 'c', 'p', 'l', 'a', 'b'])).max(6),
    phone: z.string().trim().max(40).default(''),
    address: z.string().trim().max(160).default(''),
    notes: z.string().trim().max(400).default(''),
  })).max(60),
});
// Lista de precios del proveedor (PDF): se lee en el servidor y reemplaza los artículos del mismo rubro.
router.get('/supplier', (_req, res) => res.json(store.getSetting('supplier') || { updated: 0, items: [] }));
router.post('/supplier', async (req, res) => {
  const { data } = z.object({ data: z.string().min(100).max(8_000_000) }).parse(req.body);
  let parsed;
  try { parsed = await parseSupplierPdf(Buffer.from(data, 'base64')); } catch { return res.status(400).json({ error: 'pdf' }); }
  if (!parsed.items.length) return res.status(400).json({ error: 'empty' });
  const cur = store.getSetting('supplier') || { items: [] };
  const items = [...cur.items.filter((i) => i.kind !== parsed.kind), ...parsed.items];
  store.putSetting('supplier', { updated: Date.now(), items });
  res.json({ kind: parsed.kind, count: parsed.items.length, total: items.length });
});
router.get('/costs', (_req, res) => res.json(getCosts()));
router.put('/costs', (req, res) => { store.putSetting('costs', costsSchema.parse(req.body)); ok(res); });
router.delete('/costs', (_req, res) => { store.delSetting('costs'); res.json(getCosts()); });

// ── Simulador de rentabilidad ──
router.post('/simulate', (req, res) => {
  const body = z.object({
    format: z.enum(FORMATS), persons: z.number().int().min(1).max(20), zone: z.string().max(40), season: z.enum(SEASONS),
  }).parse(req.body);
  const r = simulate({ ...body, starters: {}, lines: {}, desserts: {}, cuts: [], notes: '' }, body.zone);
  if (!r) return res.status(400).json({ error: 'zone' });
  res.json({ ...r, plan: servicePlan({ ...body, starters: { vegano: body.persons }, lines: { vegano: body.persons }, desserts: { full: body.persons }, cuts: [], notes: '' }, { ...getBase(), info: publicInfo(getInfo()) }) });
});

// ── Reseñas ───────────────────────────────────────────
router.get('/reviews', (_req, res) => res.json(store.allReviews()));
router.patch('/reviews/:id', (req, res) => {
  store.hideReview(Number(req.params.id), z.object({ hidden: z.boolean() }).parse(req.body).hidden);
  ok(res);
});

export default router;
