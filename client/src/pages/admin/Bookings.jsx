import { useEffect, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { IDX } from '@shared/ingredients.js';
import { slotTime, startersOf, sum } from '@shared/constants.js';
import { ALLERGENS } from '@shared/allergens.js';
import { KIDS_DISHES } from '@shared/kids.js';
import { admin, hours, money, shrinkImage } from '../../lib/adminApi.js';
import { downloadPurchaseList } from '../../lib/purchasePdf.js';
import { useLoad } from './hooks.jsx';
import ServiceSheet from './ServiceSheet.jsx';

const STATUS = { paid: 'Pagada', pending: 'Sin pagar', done: 'Realizada', rejected: 'Rechazada', cancelled: 'Cancelada' };
const FORMAT = { menu: 'Menú', italian: 'Menú italiano', grill: 'Parrilla', diet: 'Dieta médica', fridge: 'Con los productos del cliente' };
const LABEL = { vegano: 'vegano', vegetariano: 'vegetariano', carne: 'carne', pescado: 'pescado', lactosa: 'sin lactosa', gluten: 'sin gluten', full: 'sin restricciones' };
const counts = (o = {}) => Object.entries(o).filter(([, n]) => n).map(([k, n]) => `${n} ${LABEL[k]}`).join(', ');
const STAGES = [['booked', 'Reservada'], ['service', 'En servicio'], ['photo', 'Cocina lista'], ['closed', 'Cerrada']];

/** Foto de la cocina guardada en el servidor (se pide con el token y se muestra con una URL temporal). */
function Photo({ code }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let url = '';
    admin.photoUrl(code).then((u) => { url = u; setSrc(u); }).catch(() => {});
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [code]);
  return src ? <img className="close-photo" src={src} alt="Foto de la cocina" /> : null;
}

/** Cierre del servicio, pensado para el celular: empezar, sacar la foto de la cocina y enviar el correo final con un toque. */
function Closing({ b, reload, preview = false }) {
  const [busy, setBusy] = useState(false);
  const off = busy || preview;
  const [msg, setMsg] = useState('');
  const stage = b.stage || 'booked';
  const run = async (fn, ok = '') => {
    setBusy(true); setMsg('');
    try { await fn(); setMsg(ok); reload(); } catch { setMsg('No se pudo completar. Probá de nuevo.'); }
    setBusy(false);
  };
  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) run(async () => admin.uploadPhoto(b.code, await shrinkImage(file)));
  };
  return (
    <div className="close-box">
      <ul className="stages" aria-label="Etapas del servicio">
        {STAGES.map(([k, label]) => (
          <li key={k} className={STAGES.findIndex(([x]) => x === stage) >= STAGES.findIndex(([x]) => x === k) ? 'on' : ''} aria-current={k === stage ? 'step' : undefined}>{label}</li>
        ))}
      </ul>
      {stage === 'closed' ? (
        <p className="mute">Correo final enviado{b.closed_at ? ` el ${new Date(b.closed_at).toLocaleString('es-AR')}` : ''}.</p>
      ) : (
        <div className="close-act">
          <span className="ico"><Icon name="camera" /></span>
          <div className="stack">
            {stage === 'photo' ? (
              <>
                <Photo code={b.code} />
                <button className="btn gold close-btn" disabled={off} onClick={() => run(() => admin.closeService(b.code), 'Correo final enviado.')}>{busy ? 'Enviando…' : `Enviar el correo final a ${b.client.email}`}</button>
                <button className="btn sm" disabled={off} onClick={() => run(() => admin.deletePhoto(b.code))}>Sacar otra foto</button>
              </>
            ) : (
              <>
                {stage === 'booked' && <button className="btn close-btn" disabled={off} onClick={() => run(() => admin.setStage(b.code, 'service'))}>Empezar el servicio</button>}
                <label className={`btn gold close-btn${off ? ' off' : ''}`}>
                  {busy ? 'Subiendo la foto…' : 'Terminé: foto de la cocina'}
                  <input type="file" accept="image/*" capture="environment" onChange={onPhoto} disabled={off} hidden />
                </label>
              </>
            )}
            {msg && <p className="notice">{msg}</p>}
          </div>
        </div>
      )}
    </div>
  );
}


const DEMO = { code: 'DEMO', stage: 'booked', client: { email: 'cliente@correo.com' } };

/** Herramienta de cierre siempre visible: se elige la reserva de un selector. Sin reservas pagadas se muestra de ejemplo, sin acciones. */
/** Cotización con la que se fija el monto en dólares: la del dólar oficial o una fijada a mano. */
function UsdRate() {
  const { data, reload } = useLoad(loadRate);
  const [value, setValue] = useState('');
  if (!data?.alias) return null;
  const save = async (manual) => { await admin.setUsdRate(manual); setValue(''); reload(); };
  return (
    <div className="card">
      <h3>Dólar para los pagos en USD</h3>
      <p className="mute">{data.rate ? `$ ${Math.round(data.rate).toLocaleString('es-AR')} (${data.source === 'manual' ? 'fijado por vos' : 'dólar oficial, automático'})` : 'Sin cotización disponible por ahora.'} Alias en dólares: {data.alias}</p>
      <form className="inline-form" onSubmit={(e) => { e.preventDefault(); if (Number(value) > 0) save(Number(value)); }}>
        <input type="number" inputMode="decimal" min="1" step="any" placeholder="Fijar cotización (ARS por USD)" value={value} onChange={(e) => setValue(e.target.value)} />
        <button className="btn sm" type="submit" disabled={!(Number(value) > 0)}>Fijar</button>
        {data.manual && <button className="btn sm" type="button" onClick={() => save(null)}>Volver al automático</button>}
      </form>
    </div>
  );
}

function ClosingPanel({ bookings, reload }) {
  const open = bookings.filter((b) => ['paid', 'done'].includes(b.status));
  const [code, setCode] = useState('');
  const current = open.find((b) => b.code === code) || open[0];
  return (
    <div className="card">
      <h3>Cierre del servicio</h3>
      <label className="field"><span>Reserva</span>
        <select value={current?.code || ''} onChange={(e) => setCode(e.target.value)} disabled={!open.length}>
          {open.length
            ? open.map((b) => <option key={b.code} value={b.code}>{b.date} · {b.client.name} ({b.code})</option>)
            : <option value="">Sin reservas pagadas todavía</option>}
        </select>
      </label>
      {current ? <Closing key={current.code} b={current} reload={reload} /> : (
        <>
          <Closing b={DEMO} reload={reload} preview />
          <p className="mute">Vista de ejemplo. Cuando una reserva esté pagada, la elegís arriba y los botones se activan.</p>
        </>
      )}
    </div>
  );
}

const load = () => Promise.all([admin.bookings(), admin.blocks(), admin.catalog(), admin.costs()]);
const loadRate = () => admin.usdRate();

// ── Bloqueo de fechas: día, semana, mes, rango o días sueltos ──
const DAY = 86400000;
const toMs = (iso) => Date.parse(`${iso}T00:00:00Z`);
const toIso = (ms) => new Date(ms).toISOString().slice(0, 10);
const span = (from, to) => { const out = []; for (let t = toMs(from); t <= toMs(to) && out.length < 400; t += DAY) out.push(toIso(t)); return out; };
const nice = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
function weekOf(iso) { const dow = (new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7; const mon = toMs(iso) - dow * DAY; return span(toIso(mon), toIso(mon + 6 * DAY)); }
function monthOf(ym) { const [y, m] = ym.split('-').map(Number); return span(`${ym}-01`, toIso(Date.UTC(y, m, 0))); }
/** Agrupa fechas consecutivas: [{ from, to, days }] */
function groups(dates) {
  const out = [];
  [...dates].sort().forEach((d) => { const g = out[out.length - 1]; if (g && toMs(d) - toMs(g.to) === DAY) { g.to = d; g.days.push(d); } else out.push({ from: d, to: d, days: [d] }); });
  return out;
}
const MODES = [['day', 'Un día'], ['week', 'Semana'], ['month', 'Mes'], ['range', 'Desde – hasta'], ['pick', 'Días sueltos']];

function BlockDates({ blocks, reload }) {
  const [mode, setMode] = useState('week');
  const [one, setOne] = useState('');
  const [month, setMonth] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [picked, setPicked] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const already = new Set(blocks.map((x) => x.date));

  let dates = [];
  if (mode === 'day' && one) dates = [one];
  if (mode === 'week' && one) dates = weekOf(one);
  if (mode === 'month' && month) dates = monthOf(month);
  if (mode === 'range' && from && to && to >= from) dates = span(from, to);
  if (mode === 'pick') dates = picked;
  const fresh = dates.filter((d) => !already.has(d));

  const run = async (fn, list) => { setBusy(true); setMsg(''); try { await fn(list); await reload(); return true; } catch { setMsg('No se pudo guardar. Probá de nuevo.'); return false; } finally { setBusy(false); } };
  const submit = async (e) => {
    e.preventDefault();
    if (!fresh.length) return;
    if (await run(admin.addBlocks, fresh)) { setOne(''); setMonth(''); setFrom(''); setTo(''); setPicked([]); setMsg(`${fresh.length} ${fresh.length === 1 ? 'día bloqueado' : 'días bloqueados'}.`); }
  };
  const addPick = () => { if (one && !picked.includes(one)) setPicked([...picked, one].sort()); setOne(''); };

  const summary = !dates.length ? '' : mode === 'pick' ? `${dates.length} ${dates.length === 1 ? 'día elegido' : 'días elegidos'}` : `${nice(dates[0])} → ${nice(dates[dates.length - 1])} (${dates.length} ${dates.length === 1 ? 'día' : 'días'})`;
  const list = groups(blocks.map((x) => x.date));

  return (
    <div className="card">
      <h3>Bloquear fechas</h3>
      <div className="tabs">
        {MODES.map(([k, l]) => <button type="button" key={k} aria-pressed={mode === k} onClick={() => { setMode(k); setMsg(''); }}>{l}</button>)}
      </div>
      <form className="inline-form" onSubmit={submit}>
        {mode === 'day' && <input type="date" value={one} onChange={(e) => setOne(e.target.value)} required />}
        {mode === 'week' && <input type="date" value={one} onChange={(e) => setOne(e.target.value)} aria-label="Cualquier día de la semana" required />}
        {mode === 'month' && <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} required />}
        {mode === 'range' && (<>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Desde" required />
          <input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} aria-label="Hasta" required />
        </>)}
        {mode === 'pick' && (<>
          <input type="date" value={one} onChange={(e) => setOne(e.target.value)} />
          <button type="button" className="btn sm" onClick={addPick} disabled={!one}>Agregar día</button>
        </>)}
        <button className="btn gold sm" disabled={busy || !fresh.length}>Bloquear</button>
      </form>
      {mode === 'week' && <p className="mute">Elegí cualquier día: se bloquea la semana completa, de lunes a domingo.</p>}
      {mode === 'pick' && picked.length > 0 && (
        <div className="chips" style={{ marginTop: 10 }}>
          {picked.map((d) => <button type="button" key={d} className="chip" onClick={() => setPicked(picked.filter((x) => x !== d))}>{nice(d)} ✕</button>)}
        </div>
      )}
      {summary && <p className="mute">{summary}{dates.length !== fresh.length ? ` · ${dates.length - fresh.length} ya estaban bloqueados` : ''}.</p>}
      {msg && <p role="status" className="mute">{msg}</p>}

      <ul className="plain">
        {list.map((g) => (
          <li key={g.from} className="row-between">
            <span>{g.days.length === 1 ? nice(g.from) : `${nice(g.from)} → ${nice(g.to)} · ${g.days.length} días`}</span>
            <button className="link" disabled={busy} onClick={() => run(admin.delBlocks, g.days)}>{g.days.length === 1 ? 'Liberar' : 'Liberar todo'}</button>
          </li>
        ))}
        {!list.length && <li className="mute">No hay fechas bloqueadas.</li>}
      </ul>
      {list.some((g) => g.days.length > 1) && (
        <details>
          <summary className="mute">Liberar días sueltos</summary>
          <div className="chips" style={{ marginTop: 10 }}>
            {list.filter((g) => g.days.length > 1).flatMap((g) => g.days).map((d) => <button type="button" key={d} className="chip" disabled={busy} onClick={() => run(admin.delBlocks, [d])}>{nice(d)} ✕</button>)}
          </div>
        </details>
      )}
    </div>
  );
}

export default function Bookings() {
  const { data, reload } = useLoad(load);
  const [filter, setFilter] = useState('paid');
  const [editing, setEditing] = useState(null); // { code, date, slot, name, phone, email, address, allergies }
  const [err, setErr] = useState('');
  const [sheet, setSheet] = useState(''); // código de la reserva con la hoja del servicio abierta
  if (!data) return null;
  const [bookings, blocks, catalog, costs] = data;
  const list = bookings.filter((b) => filter === 'all' || b.status === filter);
  const unpaid = bookings.filter((b) => b.status === 'pending').length;

  const setStatus = async (code, status) => { await admin.setStatus(code, status); reload(); };
  const remove = async (b) => {
    if (!window.confirm(`¿Eliminar la reserva de ${b.client.name} (${b.code})? No se puede deshacer.`)) return;
    await admin.delBooking(b.code);
    reload();
  };
  const startEdit = (b) => { setErr(''); setEditing({ code: b.code, date: b.date, slot: slotTime(b.slot), ...b.client }); };
  const saveEdit = async (e) => {
    e.preventDefault();
    const { code, date, slot, name, email, phone, address, allergies } = editing;
    try {
      await admin.editBooking(code, { date, slot, client: { name, email, phone, address, allergies: allergies || '' } });
      setEditing(null);
      reload();
    } catch { setErr('Revisá los datos: nombre, email, teléfono y dirección son obligatorios.'); }
  };
  const field = (k, label, type = 'text') => (
    <label className="field"><span>{label}</span>
      <input type={type} value={editing[k] ?? ''} onChange={(e) => setEditing({ ...editing, [k]: e.target.value })} required={k !== 'allergies'} /></label>
  );

  return (
    <section className="admin-sec">
      <UsdRate />
      <ClosingPanel bookings={bookings} reload={reload} />
      <div className="tabs">
        {[...Object.keys(STATUS), 'all'].map((k) => (
          <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>{k === 'all' ? 'Todas' : STATUS[k]}{k === 'pending' && unpaid ? ` (${unpaid})` : ''}</button>
        ))}
      </div>

      <div className="stack">
        {list.map((b) => {
          const s = b.selection;
          const q = b.quote;
          const cuts = (s.cuts || []).map((k) => catalog.ingredients[k]?.[IDX.es] || k).join(', ');
          const shop = b.format === 'menu' || b.format === 'italian' || b.format === 'grill' || sum(s.kids) > 0;
          return (
            <article className="card booking-card" key={b.code}>
              <div className="row-between">
                <strong>{b.date} · {slotTime(b.slot)}</strong>
                <span className={`badge ${b.status}`}>{STATUS[b.status]}</span>
              </div>
              <p>{b.client.name} · {b.persons} pers. · {FORMAT[b.format]} · {b.zone}</p>
              <p className="mute">{b.client.phone} · {b.client.email} · {b.client.address}</p>
              {b.format === 'menu' && <p className="mute">Entradas: {counts(startersOf(s))}. Principales: {counts(s.lines)}. Postres: {counts(s.desserts)}.</p>}
              {b.format === 'grill' && <p className="mute">Cortes: {cuts}.{counts(s.desserts) ? ` Postres: ${counts(s.desserts)}.` : ''}</p>}
              {sum(s.kids) > 0 && <p className="mute">Menú infantil: {Object.entries(s.kids).filter(([, n]) => n).map(([k, n]) => `${n} × ${KIDS_DISHES.find((d) => d.key === k)?.n[0] || k}`).join(', ')}.</p>}
              {b.beerOrder?.length > 0 && <p className="mute">Cervezas a pedir: {b.beerOrder.map((w) => `${w.qty} × ${w.name}`).join(' · ')}</p>}
              {b.wineOrder?.length > 0 && <p className="mute">Vinos a pedir: {b.wineOrder.map((w) => `${w.qty} × ${w.label || w.name}`).join(' · ')}</p>}
              {s.notes && <p className="mute">“{s.notes}”</p>}
              {b.client.allergens?.length > 0 && <p className="mute"><strong>Alergias:</strong> {b.client.allergens.map((k) => ALLERGENS.find((x) => x.key === k)?.n[0] || k).join(', ')}.</p>}
              {s.exclude?.length > 0 && <p className="mute"><strong>Sin (no le gusta):</strong> {s.exclude.map((k) => catalog.ingredients[k]?.[IDX.es] || k).join(', ')}.</p>}
              {b.client.allergies && <p className="mute">Alergias o restricciones: {b.client.allergies}</p>}
              {b.accepted_at && <p className="mute">Aceptó las condiciones el {new Date(b.accepted_at).toLocaleString('es-AR')}.</p>}
              {b.client.utensils && <p className="mute">El cliente confirmó que su cocina cuenta con los utensilios básicos.</p>}
              {(b.referrer || b.credit_used === 1) && <p className="mute">{b.referrer ? `Recomendado por la reserva ${b.referrer}` : 'Usó su crédito por recomendación'} · 20 % de descuento en el honorario</p>}
              {b.pay_method === 'usd' && b.usd_amount && (
                <p className="mute"><strong>Pago en dólares por transferencia:</strong> US$ {b.usd_amount.toLocaleString('es-AR')} (cotización $ {Math.round(b.usd_rate).toLocaleString('es-AR')}){b.status === 'pending' ? ' · esperando la transferencia' : ''}</p>
              )}
              <p className="mute">
                Honorario {money(q.chefFee ?? q.fee)}{q.discount ? ` (− ${money(q.discount)})` : ''}{q.team?.helpers > 0 ? ` · ${q.team.helpers} ayudante${q.team.helpers > 1 ? 's' : ''} ${money(q.team.total)} (${q.team.hours} h + Uber + seguro)${q.team.charged ? '' : ' · a tu cargo'}` : ''} · Productos {q.materialsIncluded ? 'incluidos' : money(q.materials || 0)} · Traslado {money(q.travel)}
                {b.cogs != null && <> · Costo estimado de productos {money(b.cogs)}</>}
              </p>
              <p className="mute">Llegar a las {b.plan.arrival} · duración estimada {hours(b.plan.totalMin)} ({hours(b.plan.leadMin)} de preparación previa)</p>
              <div className="row-between">
                <span>{money(q.total, q.currency)} <small className="mute">({b.code})</small></span>
                <span className="inline-form">
                  {shop && <button className="btn sm" onClick={() => downloadPurchaseList(b, catalog, costs)}>Lista de compras</button>}
                  <select value={b.status} onChange={(e) => setStatus(b.code, e.target.value)}>
                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </span>
              </div>
              {['paid', 'done'].includes(b.status) && (
                <>
                  <button className="btn gold close-btn" onClick={() => setSheet(sheet === b.code ? '' : b.code)} aria-expanded={sheet === b.code}>
                    {sheet === b.code ? 'Cerrar la hoja del servicio' : 'Hoja del servicio: recetas, compras y lista de salida'}
                  </button>
                  {sheet === b.code && <ServiceSheet b={b} catalog={catalog} costs={costs} onPdf={shop ? () => downloadPurchaseList(b, catalog, costs) : undefined} />}
                  <Closing b={b} reload={reload} />
                </>
              )}
              <div className="inline-form">
                {b.status === 'pending' && <button className="btn sm gold" onClick={() => setStatus(b.code, 'paid')}>{b.pay_method === 'usd' ? 'Transferencia recibida: marcar pagada' : 'Marcar pagada'}</button>}
                {b.status === 'pending' && <button className="btn sm" onClick={() => setStatus(b.code, 'rejected')}>Rechazar</button>}
                <button className="btn sm" onClick={() => startEdit(b)}>Editar</button>
                <button className="btn sm danger" onClick={() => remove(b)}>Eliminar</button>
              </div>
              {editing?.code === b.code && (
                <form className="stack" onSubmit={saveEdit}>
                  {field('date', 'Fecha', 'date')}
                  {field('slot', 'Hora', 'time')}
                  {field('name', 'Nombre')}
                  {field('email', 'Email', 'email')}
                  {field('phone', 'Teléfono')}
                  {field('address', 'Dirección')}
                  {field('allergies', 'Alergias o restricciones')}
                  {err && <p className="notice">{err}</p>}
                  <div className="inline-form">
                    <button className="btn gold sm">Guardar</button>
                    <button type="button" className="btn sm" onClick={() => setEditing(null)}>Cancelar</button>
                  </div>
                </form>
              )}
            </article>
          );
        })}
        {!list.length && <p className="mute">No hay reservas en esta vista.</p>}
      </div>

      <BlockDates blocks={blocks} reload={reload} />
    </section>
  );
}
