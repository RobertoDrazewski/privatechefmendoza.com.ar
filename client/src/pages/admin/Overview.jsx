import { useEffect, useState } from 'react';
import { ClipboardList, Star } from 'lucide-react';
import { slotTime } from '@shared/constants.js';
import { admin } from '../../lib/adminApi.js';
import { sky, useClock } from './ClockWeather.jsx';
import PushToggle from './PushToggle.jsx';

const DAY = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
const LONG = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

/** Inicio del panel: hora, clima y lo que hay que atender. */
export default function Overview({ weather, go }) {
  const t = useClock();
  const [list, setList] = useState([]);
  const [pending, setPending] = useState(0);
  useEffect(() => { admin.bookings().then(setList).catch(() => {}); admin.pushPending().then((r) => setPending(r.pending)).catch(() => {}); }, []);
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Mendoza' });
  const next = list.filter((b) => b.date >= today && (b.status === 'paid' || b.status === 'pending')).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
  const now = weather?.now;
  const Ico = now ? sky(now.code)[0] : null;
  return (
    <section className="admin-sec">
      <div className="sh-cards">
        <article className="card sh-big"><time>{t.hour}</time><p className="mute">{t.day} · Mendoza</p></article>
        {now && <article className="card sh-big sh-wx"><Ico size={44} /><div><b>{now.temp}°</b><p className="mute">{sky(now.code)[1]} · viento {now.wind} km/h · humedad {now.humidity}%</p></div></article>}
      </div>
      {weather?.days && (
        <div className="sh-days">
          {weather.days.map((d) => { const [I, label] = sky(d.code); return <article key={d.date} className="card"><I size={22} /><div><strong>{DAY(d.date)}</strong><p className="mute">{label}</p><p>{d.max}° / {d.min}° · lluvia {d.rain}%</p></div></article>; })}
        </div>
      )}
      <div className="sh-todo">
        <button type="button" className="card" onClick={() => go('bookings')}><ClipboardList size={28} /><span><strong>{pending ? `${pending} para atender` : 'Todo al día'}</strong><small className="mute">Reservas sin pagar y reseñas por revisar</small></span></button>
        <button type="button" className="card" onClick={() => go('reviews')}><Star size={28} /><span><strong>Reseñas</strong><small className="mute">Aprobar o esconder opiniones</small></span></button>
      </div>
      <article className="card sh-push"><strong>Avisos al celular</strong><p className="mute">Recibí una notificación cuando entra una reserva.</p><div className="admin-actions"><PushToggle /></div></article>
      <h3 className="sh-title">Próximos servicios</h3>
      {!next.length && <p className="mute">Todavía no hay servicios por venir.</p>}
      {next.map((b) => <article key={b.code} className="card sh-event"><div><strong>{b.client.name}</strong><p className="mute">{LONG(b.date)} · {slotTime(b.slot)} · {b.persons} pers.</p></div><span className="tag">{b.status === 'paid' ? 'Pagada' : 'Sin pagar'}</span></article>)}
    </section>
  );
}
