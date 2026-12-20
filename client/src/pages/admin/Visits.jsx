import { useState } from 'react';
import { admin } from '../../lib/adminApi.js';
import { useLoad } from './hooks.jsx';

const ORIGINS = { directo: 'Directo', instagram: 'Instagram', google: 'Buscadores', whatsapp: 'WhatsApp', facebook: 'Facebook', airbnb: 'Airbnb', terranea: 'Web de Terranea', otro: 'Otros sitios', 'n/d': 'Sin dato' };
const DEVICES = { celular: 'Celular', computadora: 'Computadora', 'n/d': 'Sin dato' };
const N = (n) => Number(n || 0).toLocaleString('es-AR');
const dmy = (d) => d.split('-').reverse().join('/');

function List({ title, rows, names = {} }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <section className="card visits-list">
      <h3>{title}</h3>
      {rows.length === 0 ? <p className="mute">Todavía no hay datos.</p> : (
        <ul>{rows.map((r) => <li key={r.name}><span>{names[r.name] || r.name}</span><i style={{ width: `${(r.n / max) * 100}%` }} /><b>{N(r.n)}</b></li>)}</ul>
      )}
    </section>
  );
}

export default function Visits() {
  const [days, setDays] = useState(30);
  const { data: d } = useLoad(() => admin.metrics(days));
  if (!d) return null;
  const max = Math.max(1, ...d.series.map((s) => s.visits));
  return (
    <section className="admin-sec">
      <div className="row-between">
        <h3>Visitas</h3>
        <div className="visits-period" role="group" aria-label="Período">
          {[7, 30, 90].map((n) => <button key={n} className="btn sm" aria-pressed={days === n} onClick={() => setDays(n)}>{n} días</button>)}
        </div>
      </div>
      <p className="mute">Números reales de la web, sin cookies ni datos personales. {d.since ? `Se cuentan desde el ${dmy(d.since)}.` : 'Todavía no se registró ninguna visita.'}</p>
      <div className="kpis">
        {[['Visitas', d.visits], ['Personas distintas', d.people], ['Entradas a reservar', d.reserve], ['Clics en Instagram', d.instagram], ['Clics hacia Terranea', d.terranea]].map(([l, v]) => (
          <div className="kpi" key={l}><span className="label">{l}</span><strong>{N(v)}</strong></div>
        ))}
      </div>
      <section className="card">
        <h3>Visitas por día</h3>
        <div className="visits-bars" role="img" aria-label="Visitas por día">
          {d.series.map((s) => <div key={s.day} title={`${dmy(s.day)}: ${s.visits}`}><i style={{ height: `${(s.visits / max) * 100}%` }} /></div>)}
        </div>
        <p className="mute visits-foot"><span>{dmy(d.series[0].day)}</span><span>Máximo en un día: {N(max)}</span><span>{dmy(d.series.at(-1).day)}</span></p>
      </section>
      <div className="visits-grid">
        <List title="De dónde llegan" rows={d.origins} names={ORIGINS} />
        <List title="Desde qué equipo" rows={d.devices} names={DEVICES} />
        <List title="Idioma de la web" rows={d.langs} />
        <List title="Dónde tocaron el Instagram" rows={d.places} />
      </div>
    </section>
  );
}
