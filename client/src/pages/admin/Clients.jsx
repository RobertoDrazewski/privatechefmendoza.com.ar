import { admin, money } from '../../lib/adminApi.js';
import { useLoad } from './hooks.jsx';

export default function Clients() {
  const { data } = useLoad(admin.clients);
  if (!data) return null;
  return (
    <section className="admin-sec stack">
      {data.map((c) => (
        <article className="card" key={c.email}>
          <div className="row-between"><strong>{c.name}</strong><span>{money(c.spent)}</span></div>
          <p className="mute">{c.phone} · {c.email}</p>
          <p className="mute">{c.bookings} {c.bookings === 1 ? 'servicio' : 'servicios'} · última fecha: {c.last}</p>
        </article>
      ))}
      {!data.length && <p className="mute">Todavía no hay clientes.</p>}
    </section>
  );
}
