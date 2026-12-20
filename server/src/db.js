import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomBytes } from 'node:crypto';
import { env } from './config.js';

mkdirSync(dirname(env.dbPath), { recursive: true });
const db = new DatabaseSync(env.dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'pending',   -- pending | paid | done | cancelled | rejected
    hold_until INTEGER NOT NULL,
    date TEXT NOT NULL,
    slot TEXT NOT NULL,
    zone TEXT NOT NULL,
    persons INTEGER NOT NULL,
    format TEXT NOT NULL,
    selection TEXT NOT NULL,
    client TEXT NOT NULL,
    quote TEXT NOT NULL,
    payment_id TEXT,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(date);
  CREATE TABLE IF NOT EXISTS blocks (
    date TEXT NOT NULL,
    slot TEXT NOT NULL,                        -- lunch | dinner | all
    PRIMARY KEY (date, slot)
  );
  CREATE TABLE IF NOT EXISTS external_days (
    source TEXT NOT NULL,                      -- nombre del calendario importado (airbnb, google...)
    uid TEXT NOT NULL,
    date TEXT NOT NULL,
    summary TEXT NOT NULL DEFAULT '',
    blocking INTEGER NOT NULL DEFAULT 1        -- 1 = ocupa el día en la web
  );
  CREATE INDEX IF NOT EXISTS idx_external_date ON external_days(date);
  CREATE TABLE IF NOT EXISTS push_subs (
    endpoint TEXT PRIMARY KEY,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS providers (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, trade TEXT NOT NULL DEFAULT '', contact TEXT NOT NULL DEFAULT '',
    whatsapp TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,                      -- pricing | catalog
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY,
    date TEXT NOT NULL,
    concept TEXT NOT NULL,
    category TEXT NOT NULL,
    amount INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS closings (
    code TEXT PRIMARY KEY,                     -- foto de la cocina al terminar; se borra al enviar el correo final
    mime TEXT NOT NULL,
    photo BLOB NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS images (
    id TEXT PRIMARY KEY,                       -- banners de promociones y fotos de platos subidas desde el panel
    mime TEXT NOT NULL,
    data BLOB NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS metrics (
    id INTEGER PRIMARY KEY,
    day TEXT NOT NULL,
    event TEXT NOT NULL,
    place TEXT,
    visitor TEXT,                              -- código que cambia cada día: no identifica a nadie
    lang TEXT,
    origin TEXT,
    device TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_metrics_day ON metrics(day, event);
  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY,
    booking_id INTEGER,                        -- ya no se exige: cualquiera puede opinar
    name TEXT NOT NULL,
    rating INTEGER NOT NULL,
    text TEXT NOT NULL DEFAULT '',
    lang TEXT NOT NULL DEFAULT 'es',           -- idioma de la página en que se escribió
    hidden INTEGER NOT NULL DEFAULT 1,         -- 1 = pendiente de aprobación
    created_at INTEGER NOT NULL
  );
`);

// Migración: las opiniones dejan de estar atadas a una reserva y pasan a tener idioma.
const reviewCols = db.prepare('PRAGMA table_info(reviews)').all();
if (reviewCols.some((c) => c.name === 'booking_id' && c.notnull)) {
  db.exec(`
    ALTER TABLE reviews RENAME TO reviews_old;
    CREATE TABLE reviews (
      id INTEGER PRIMARY KEY,
      booking_id INTEGER,
      name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      text TEXT NOT NULL DEFAULT '',
      lang TEXT NOT NULL DEFAULT 'es',
      hidden INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL
    );
    INSERT INTO reviews (id, booking_id, name, rating, text, hidden, created_at)
      SELECT id, booking_id, name, rating, text, hidden, created_at FROM reviews_old;
    DROP TABLE reviews_old;
  `);
} else if (!reviewCols.some((c) => c.name === 'lang')) {
  db.exec("ALTER TABLE reviews ADD COLUMN lang TEXT NOT NULL DEFAULT 'es'");
}


// Migración: columnas de recomendación para bases creadas antes de este cambio.
const cols = db.prepare('PRAGMA table_info(bookings)').all().map((c) => c.name);
if (!cols.includes('referrer')) db.exec("ALTER TABLE bookings ADD COLUMN referrer TEXT");
if (!cols.includes('credit_used')) db.exec('ALTER TABLE bookings ADD COLUMN credit_used INTEGER NOT NULL DEFAULT 0');
// Migración: hora en que el cliente aceptó las condiciones y control del correo de confirmación.
if (!cols.includes('accepted_at')) db.exec('ALTER TABLE bookings ADD COLUMN accepted_at INTEGER');
// Migración: etapa del servicio (booked | service | photo | closed) y hora del correo final.
if (!cols.includes('stage')) db.exec("ALTER TABLE bookings ADD COLUMN stage TEXT NOT NULL DEFAULT 'booked'");
if (!cols.includes('closed_at')) db.exec('ALTER TABLE bookings ADD COLUMN closed_at INTEGER');
// Migración: pago en dólares por transferencia (método elegido, monto y cotización fijados al reservar).
if (!cols.includes('pay_method')) db.exec("ALTER TABLE bookings ADD COLUMN pay_method TEXT NOT NULL DEFAULT 'mp'");
if (!cols.includes('usd_amount')) db.exec('ALTER TABLE bookings ADD COLUMN usd_amount INTEGER');
if (!cols.includes('usd_rate')) db.exec('ALTER TABLE bookings ADD COLUMN usd_rate REAL');
if (!cols.includes('mail_sent')) db.exec('ALTER TABLE bookings ADD COLUMN mail_sent INTEGER NOT NULL DEFAULT 0');

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = () =>
  Array.from(randomBytes(8), (b) => ALPHABET[b % ALPHABET.length]).join('');

const q = {
  insertBooking: db.prepare(`INSERT INTO bookings (code, hold_until, date, slot, zone, persons, format, selection, client, quote, referrer, credit_used, accepted_at, created_at)
    VALUES (:code, :hold_until, :date, :slot, :zone, :persons, :format, :selection, :client, :quote, :referrer, :credit_used, :accepted_at, :created_at)`),
  claimMail: db.prepare('UPDATE bookings SET mail_sent = 1 WHERE code = ? AND mail_sent = 0'),
  releaseMail: db.prepare('UPDATE bookings SET mail_sent = 0 WHERE code = ?'),
  byCode: db.prepare('SELECT * FROM bookings WHERE code = ?'),
  markPaid: db.prepare("UPDATE bookings SET status = 'paid', payment_id = ? WHERE code = ?"),
  extendHold: db.prepare('UPDATE bookings SET hold_until = ? WHERE code = ?'),
  setUsd: db.prepare("UPDATE bookings SET pay_method = 'usd', usd_amount = ?, usd_rate = ?, hold_until = ? WHERE code = ?"),
  taken: db.prepare(`SELECT date, slot FROM bookings
    WHERE date BETWEEN ? AND ? AND (status IN ('paid', 'done') OR (status = 'pending' AND hold_until > ?))`),
  blocks: db.prepare('SELECT date, slot FROM blocks WHERE date BETWEEN ? AND ?'),
  external: db.prepare('SELECT date FROM external_days WHERE blocking = 1 AND date BETWEEN ? AND ?'),
  allExternal: db.prepare('SELECT source, uid, date, summary, blocking FROM external_days ORDER BY date'),
  delExternal: db.prepare('DELETE FROM external_days WHERE source = ?'),
  addExternal: db.prepare('INSERT INTO external_days (source, uid, date, summary, blocking) VALUES (?, ?, ?, ?, ?)'),
  addBlock: db.prepare('INSERT OR IGNORE INTO blocks (date, slot) VALUES (?, ?)'),
  delBlock: db.prepare('DELETE FROM blocks WHERE date = ? AND slot = ?'),
  allBookings: db.prepare('SELECT * FROM bookings ORDER BY date DESC, slot'),
  addReview: db.prepare('INSERT INTO reviews (booking_id, name, rating, text, lang, hidden, created_at) VALUES (NULL, ?, ?, ?, ?, 1, ?)'),
  reviewOf: db.prepare('SELECT id FROM reviews WHERE booking_id = ?'),
  reviews: db.prepare('SELECT id, name, rating, text, lang, created_at FROM reviews WHERE hidden = 0 ORDER BY created_at DESC, id DESC LIMIT 5'),
  hideReview: db.prepare('UPDATE reviews SET hidden = ? WHERE id = ?'),
  allReviews: db.prepare('SELECT id, name, rating, text, lang, hidden, created_at FROM reviews ORDER BY hidden DESC, created_at DESC'),
  paidByEmail: db.prepare(`SELECT COUNT(*) AS n FROM bookings WHERE json_extract(client, '$.email') = ? AND status IN ('paid', 'done')`),
  creditsEarned: db.prepare(`SELECT COUNT(*) AS n FROM bookings r JOIN bookings o ON r.referrer = o.code
    WHERE json_extract(o.client, '$.email') = ? AND r.status IN ('paid', 'done')`),
  creditsUsed: db.prepare(`SELECT COUNT(*) AS n FROM bookings WHERE json_extract(client, '$.email') = ? AND credit_used = 1
    AND (status IN ('paid', 'done') OR (status = 'pending' AND hold_until > ?))`),
  setStatus: db.prepare('UPDATE bookings SET status = ? WHERE code = ?'),
  delReviewOf: db.prepare('DELETE FROM reviews WHERE booking_id = (SELECT id FROM bookings WHERE code = ?)'),
  delBooking: db.prepare('DELETE FROM bookings WHERE code = ?'),
  editBooking: db.prepare('UPDATE bookings SET date = ?, slot = ?, client = ? WHERE code = ?'),
  rejectStale: db.prepare("UPDATE bookings SET status = 'rejected' WHERE status = 'pending' AND hold_until < ?"),
  pushSubs: db.prepare('SELECT endpoint, p256dh, auth FROM push_subs'),
  addPushSub: db.prepare('INSERT INTO push_subs (endpoint, p256dh, auth, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth'),
  delPushSub: db.prepare('DELETE FROM push_subs WHERE endpoint = ?'),
  pendingCount: db.prepare("SELECT (SELECT COUNT(*) FROM bookings WHERE status = 'pending' AND hold_until > ?) + (SELECT COUNT(*) FROM reviews WHERE hidden = 1) AS n"),
  getSetting: db.prepare('SELECT value FROM settings WHERE key = ?'),
  putSetting: db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'),
  delSetting: db.prepare('DELETE FROM settings WHERE key = ?'),
  expenses: db.prepare('SELECT * FROM expenses ORDER BY date DESC, id DESC'),
  addExpense: db.prepare('INSERT INTO expenses (date, concept, category, amount, created_at) VALUES (?, ?, ?, ?, ?)'),
  delExpense: db.prepare('DELETE FROM expenses WHERE id = ?'),
  allBlocks: db.prepare('SELECT date, slot FROM blocks ORDER BY date'),
  setStage: db.prepare('UPDATE bookings SET stage = ? WHERE code = ?'),
  claimClose: db.prepare("UPDATE bookings SET stage = 'closed', closed_at = ? WHERE code = ? AND stage != 'closed'"),
  releaseClose: db.prepare("UPDATE bookings SET stage = 'photo', closed_at = NULL WHERE code = ?"),
  putPhoto: db.prepare('INSERT INTO closings (code, mime, photo, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(code) DO UPDATE SET mime = excluded.mime, photo = excluded.photo, created_at = excluded.created_at'),
  getPhoto: db.prepare('SELECT mime, photo FROM closings WHERE code = ?'),
  delPhoto: db.prepare('DELETE FROM closings WHERE code = ?'),
  photoCodes: db.prepare('SELECT code FROM closings'),
  putImage: db.prepare('INSERT INTO images (id, mime, data, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET mime = excluded.mime, data = excluded.data, created_at = excluded.created_at'),
  getImage: db.prepare('SELECT mime, data, created_at FROM images WHERE id = ?'),
  delImage: db.prepare('DELETE FROM images WHERE id = ?'),
};

// Proveedores de eventos de la zona de Maipú: se cargan una sola vez; después se editan o se borran desde el panel.
if (!db.prepare("SELECT 1 FROM settings WHERE key = 'providers_seeded'").get()) {
  const seed = [

    ['E.V.J. Group', 'Baños químicos', 'Antártida Argentina 351, Maipú', '5492616730022', '', 'Baños químicos portátiles y módulos VIP para eventos, con desagote en el Gran Mendoza. Datos tomados de su sitio web evjgroup.com.'],
    ['Saniservi', 'Baños químicos', 'Bruno Morón 3433, Coquimbito, Maipú', '5492615687881', '', 'Alquiler de baños químicos para eventos, con servicio de limpieza y mantenimiento. Datos tomados de saniservi.com.'],
    ["Sanit's Cuyo", 'Baños químicos', 'Las Heras y Guaymallén (reparto en el Gran Mendoza)', '5492616796997', '', 'Baños químicos para eventos, con entrega y retiro. Datos tomados de sanitscuyo.com.'],
    ['Makyguchi Sillas Tiffany', 'Mesas y sillas', 'Maipú', '5492613052376', '', 'Alquiler de sillas Tiffany, mobiliario y ambientación. Contacto tomado de su página de Facebook.'],
    ['Banquetes Adamo', 'Mesas y sillas · Equipo de cocina', 'Ozamis 1659, General Gutiérrez, Maipú', '5492616438988', '(0261) 497-2505', 'Alquiler de mesas, sillas, living, vajilla, hornos y calefactores; logística para eventos. Segundo celular 261 691-2255.'],
    ['Gye Banquetes y Living Gabriel', 'Mesas y sillas · Equipo de cocina', 'Usandivaras 833, Maipú', '5492615432933', '(0261) 481-1022', 'Mesas redondas y tablones, sillas, cubresillas, vajilla, hornos y freezers; servicio de banquete hasta 300 personas. Otro celular 261 659-7207.'],
    ['Staff Catering & Servicios', 'Equipo de cocina · Vajilla', 'Loria Oeste 165, Godoy Cruz', '', '(0261) 439-8042', 'Vajilla y equipamiento para fiestas, catering, sonido e iluminación. Teléfono fijo: confirmar por llamada si atienden WhatsApp.'],
    ['El Marquez Eventos', 'Mozos y ayudantes de cocina', 'Adolfo Calle 1910, Guaymallén', '5492615998187', '', 'Catering propio con equipo de cocina y mozos. Contacto tomado de su sitio web elmarquezeventos.com.ar.'],
    ['La Lucía Catering', 'Mozos y ayudantes de cocina', 'Av. Sarmiento 658, Ciudad de Mendoza', '5492615415072', '', 'Catering con staff de cocina y servicio, parrillas en vivo. Consultas por WhatsApp según su sitio lalucia.ar.'],
    ['Newface Personal para Eventos', 'Mozos y ayudantes de cocina', 'Oficina en CABA; personal activo en Mendoza', '5491170500155', '', 'Mozos, bartenders, baristas y sommelier para eventos, con libreta sanitaria y ART. Presupuesto en 24 horas, según newface.com.ar.']
  ];
  const ins = db.prepare('INSERT INTO providers (name, trade, contact, whatsapp, phone, note) VALUES (?, ?, ?, ?, ?, ?)');
  for (const row of seed) ins.run(...row);
  db.prepare("INSERT INTO settings (key, value) VALUES ('providers_seeded', '1')").run();
}

const parse = (row) =>
  row && { ...row, selection: JSON.parse(row.selection), client: JSON.parse(row.client), quote: JSON.parse(row.quote) };

export const store = {
  providers: () => db.prepare('SELECT * FROM providers ORDER BY name COLLATE NOCASE').all(),
  providerExists: (id) => Boolean(db.prepare('SELECT 1 FROM providers WHERE id = ?').get(id)),
  addProvider: (p) => Number(db.prepare('INSERT INTO providers (name, trade, contact, whatsapp, phone, email, note) VALUES (?, ?, ?, ?, ?, ?, ?)').run(p.name, p.trade, p.contact, p.whatsapp, p.phone, p.email, p.note).lastInsertRowid),
  editProvider: (id, p) => db.prepare('UPDATE providers SET name = ?, trade = ?, contact = ?, whatsapp = ?, phone = ?, email = ?, note = ? WHERE id = ?').run(p.name, p.trade, p.contact, p.whatsapp, p.phone, p.email, p.note, id),
  delProvider: (id) => db.prepare('DELETE FROM providers WHERE id = ?').run(id),
  insertBooking: (b) => q.insertBooking.run(b),
  bookingByCode: (code) => parse(q.byCode.get(code)),
  /** Reserva el envío del correo de confirmación: true solo la primera vez (evita duplicados con el webhook). */
  claimMail: (code) => Number(q.claimMail.run(code).changes) > 0,
  releaseMail: (code) => q.releaseMail.run(code),
  markPaid: (code, paymentId) => q.markPaid.run(String(paymentId), code),
  extendHold: (code, until) => q.extendHold.run(until, code),
  /** Deja la reserva a la espera de una transferencia en dólares, con el monto y la cotización fijados. */
  setUsd: (code, amount, rate, until) => q.setUsd.run(amount, rate, until, code),
  /** { 'YYYY-MM-DD': ['13:00', ...] }: días con reserva o bloqueo en el rango (un servicio por día). */
  takenSlots(from, to) {
    const out = {};
    const put = (date, slot) => { (out[date] ||= []).push(slot); };
    q.taken.all(from, to, Date.now()).forEach((r) => put(r.date, r.slot));
    q.blocks.all(from, to).forEach((r) => put(r.date, r.slot));
    q.external.all(from, to).forEach((r) => put(r.date, 'all')); // reservas de Airbnb u otros calendarios importados
    return out;
  },
  /** Reemplaza todo lo importado de un calendario, en una sola transacción. */
  replaceExternal(source, rows) {
    db.exec('BEGIN');
    try {
      q.delExternal.run(source);
      rows.forEach((r) => q.addExternal.run(source, r.uid, r.date, r.summary, r.blocking));
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  },
  allExternal: () => q.allExternal.all(),
  addBlock: (date, slot) => q.addBlock.run(date, slot),
  delBlock: (date, slot) => q.delBlock.run(date, slot),
  /** Bloquea o libera muchos días de una vez (todo el día), en una sola transacción. */
  setBlocks(dates, on) {
    db.exec('BEGIN');
    try { dates.forEach((d) => (on ? q.addBlock : q.delBlock).run(d, 'all')); db.exec('COMMIT'); }
    catch (e) { db.exec('ROLLBACK'); throw e; }
  },
  allBookings: () => q.allBookings.all().map(parse),
  addReview: (r) => q.addReview.run(r.name, r.rating, r.text, r.lang, Date.now()),
  hasReview: (bookingId) => Boolean(q.reviewOf.get(bookingId)),
  reviews: () => q.reviews.all(),
  hideReview: (id, hidden) => q.hideReview.run(hidden ? 1 : 0, id),
  allReviews: () => q.allReviews.all(),
  paidByEmail: (email) => q.paidByEmail.get(email).n,
  creditsAvailable: (email) => q.creditsEarned.get(email).n - q.creditsUsed.get(email, Date.now()).n,
  setStatus: (code, status) => q.setStatus.run(status, code),
  delBooking: (code) => { q.delReviewOf.run(code); q.delPhoto.run(code); q.delBooking.run(code); },
  editBooking: (code, date, slot, client) => q.editBooking.run(date, slot, JSON.stringify(client), code),
  /** Reservas que nunca se pagaron y cuya espera ya venció pasan a «Rechazada». */
  rejectStale: (olderThanMs) => Number(q.rejectStale.run(Date.now() - olderThanMs).changes),
  pushSubs: () => q.pushSubs.all(),
  addPushSub: (endpoint, p256dh, auth) => q.addPushSub.run(endpoint, p256dh, auth, Date.now()),
  delPushSub: (endpoint) => q.delPushSub.run(endpoint),
  /** Lo que espera atención: reservas sin pagar con el lugar retenido y reseñas por aprobar. */
  pendingCount: () => q.pendingCount.get(Date.now()).n,
  getSetting: (key) => { const r = q.getSetting.get(key); return r ? JSON.parse(r.value) : null; },
  putSetting: (key, value) => q.putSetting.run(key, JSON.stringify(value)),
  delSetting: (key) => q.delSetting.run(key),
  expenses: () => q.expenses.all(),
  addExpense: (e) => q.addExpense.run(e.date, e.concept, e.category, e.amount, Date.now()),
  delExpense: (id) => q.delExpense.run(id),
  allBlocks: () => q.allBlocks.all(),
  setStage: (code, stage) => q.setStage.run(stage, code),
  /** Reserva el cierre: true solo la primera vez (evita enviar dos veces el correo final). */
  claimClose: (code) => Number(q.claimClose.run(Date.now(), code).changes) > 0,
  releaseClose: (code) => q.releaseClose.run(code),
  savePhoto: (code, mime, buf) => q.putPhoto.run(code, mime, buf, Date.now()),
  photo: (code) => q.getPhoto.get(code) || null,
  clearPhoto: (code) => q.delPhoto.run(code),
  saveImage: (id, mime, buf) => q.putImage.run(id, mime, buf, Date.now()),
  image: (id) => q.getImage.get(id) || null,
  clearImage: (id) => q.delImage.run(id),
  addMetric: (m) => db.prepare('INSERT INTO metrics (day, event, place, visitor, lang, origin, device) VALUES (?,?,?,?,?,?,?)').run(m.day, m.event, m.place, m.visitor, m.lang, m.origin, m.device),
  /** Resumen de visitas de los últimos `days` días (hasta hoy, hora de Mendoza). */
  metricsReport(days, today) {
    const from = new Date(new Date(`${today}T12:00:00`).getTime() - (days - 1) * 86_400_000).toLocaleDateString('sv-SE');
    const one = (sql, ...p) => db.prepare(sql).get(from, ...p);
    const n = (event) => one('SELECT COUNT(*) AS n FROM metrics WHERE day >= ? AND event = ?', event).n;
    const perDay = Object.fromEntries(db.prepare("SELECT day, COUNT(*) AS n FROM metrics WHERE day >= ? AND event = 'visit' GROUP BY day").all(from).map((r) => [r.day, r.n]));
    const series = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(new Date(`${today}T12:00:00`).getTime() - i * 86_400_000).toLocaleDateString('sv-SE');
      series.push({ day: d, visits: perDay[d] || 0 });
    }
    const group = (col, event) => db.prepare(`SELECT COALESCE(${col}, 'n/d') AS name, COUNT(*) AS n FROM metrics WHERE day >= ? AND event = ? GROUP BY 1 ORDER BY n DESC LIMIT 8`).all(from, event);
    return {
      days, visits: n('visit'),
      people: one("SELECT COUNT(DISTINCT day || visitor) AS n FROM metrics WHERE day >= ? AND event = 'visit'").n,
      reserve: n('reserve'), instagram: n('instagram'), terranea: n('terranea'), series,
      origins: group('origin', 'visit'), devices: group('device', 'visit'), langs: group('lang', 'visit'), places: group('place', 'instagram'),
      since: db.prepare('SELECT MIN(day) AS d FROM metrics').get().d || null,
    };
  },
  photoCodes: () => new Set(q.photoCodes.all().map((r) => r.code)),
};
