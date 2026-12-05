import { useState } from 'react';
import { IDX } from '@shared/ingredients.js';
import { slotTime, startersOf } from '@shared/constants.js';
import { admin, hours, money } from '../../lib/adminApi.js';
import { downloadPurchaseList } from '../../lib/purchasePdf.js';
import { useLoad } from './hooks.jsx';

const STATUS = { pending: 'Pendiente', paid: 'Pagada', done: 'Realizada', cancelled: 'Cancelada' };
const FORMAT = { menu: 'Menú', grill: 'Parrilla', diet: 'Dieta médica', fridge: 'Con los productos del cliente' };
const LABEL = { vegano: 'vegano', vegetariano: 'vegetariano', carne: 'carne', pescado: 'pescado', lactosa: 'sin lactosa', gluten: 'sin gluten', full: 'sin restricciones' };
const counts = (o = {}) => Object.entries(o).filter(([, n]) => n).map(([k, n]) => `${n} ${LABEL[k]}`).join(', ');
const load = () => Promise.all([admin.bookings(), admin.blocks(), admin.catalog(), admin.costs()]);

export default function Bookings() {
  const { data, reload } = useLoad(load);
  const [filter, setFilter] = useState('all');
  const [block, setBlock] = useState({ date: '', slot: 'all' }); // se bloquea el día completo
  if (!data) return null;
  const [bookings, blocks, catalog, costs] = data;
  const list = bookings.filter((b) => filter === 'all' || b.status === filter);

  return (
    <section className="admin-sec">
      <div className="tabs">
        {['all', ...Object.keys(STATUS)].map((k) => (
          <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>{k === 'all' ? 'Todas' : STATUS[k]}</button>
        ))}
      </div>

      <div className="stack">
        {list.map((b) => {
          const s = b.selection;
          const q = b.quote;
          const cuts = (s.cuts || []).map((k) => catalog.ingredients[k]?.[IDX.es] || k).join(', ');
          const shop = b.format === 'menu' || b.format === 'grill';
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
              {b.wineOrder?.length > 0 && <p className="mute">Vinos a pedir: {b.wineOrder.map((w) => `${w.qty} × ${w.label || w.name}`).join(' · ')}</p>}
              {s.notes && <p className="mute">“{s.notes}”</p>}
              {b.client.allergies && <p className="mute">Alergias o restricciones: {b.client.allergies}</p>}
              {b.client.utensils && <p className="mute">El cliente confirmó que su cocina cuenta con los utensilios básicos.</p>}
              {(b.referrer || b.credit_used === 1) && <p className="mute">{b.referrer ? `Recomendado por la reserva ${b.referrer}` : 'Usó su crédito por recomendación'} · 20 % de descuento en el honorario</p>}
              <p className="mute">
                Honorario {money(q.fee)}{q.discount ? ` (− ${money(q.discount)})` : ''} · Productos {q.materialsIncluded ? 'incluidos' : money(q.materials || 0)} · Traslado {money(q.travel)}
                {b.cogs != null && <> · Costo estimado de productos {money(b.cogs)}</>}
              </p>
              <p className="mute">Llegar a las {b.plan.arrival} · duración estimada {hours(b.plan.totalMin)} ({hours(b.plan.leadMin)} de preparación previa)</p>
              <div className="row-between">
                <span>{money(q.total, q.currency)} <small className="mute">({b.code})</small></span>
                <span className="inline-form">
                  {shop && <button className="btn sm" onClick={() => downloadPurchaseList(b, catalog, costs)}>Lista de compras</button>}
                  <select value={b.status} onChange={async (e) => { await admin.setStatus(b.code, e.target.value); reload(); }}>
                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </span>
              </div>
            </article>
          );
        })}
        {!list.length && <p className="mute">No hay reservas en esta vista.</p>}
      </div>

      <div className="card">
        <h3>Bloquear fechas</h3>
        <form className="inline-form" onSubmit={async (e) => { e.preventDefault(); await admin.addBlock(block.date, block.slot); setBlock({ ...block, date: '' }); reload(); }}>
          <input type="date" value={block.date} onChange={(e) => setBlock({ ...block, date: e.target.value })} required />
          <button className="btn gold sm">Bloquear</button>
        </form>
        <ul className="plain">
          {blocks.map((x) => (
            <li key={x.date + x.slot} className="row-between">{x.date} · Todo el día
              <button className="link" onClick={async () => { await admin.delBlock(x.date, x.slot); reload(); }}>Liberar</button></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
