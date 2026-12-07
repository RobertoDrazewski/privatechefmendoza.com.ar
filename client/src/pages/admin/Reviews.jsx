import { admin } from '../../lib/adminApi.js';
import { useLoad } from './hooks.jsx';

export default function Reviews() {
  const { data, reload } = useLoad(admin.reviews);
  if (!data) return null;
  return (
    <section className="admin-sec stack">
      {data.map((r) => (
        <article className="card" key={r.id}>
          <div className="row-between"><strong>{r.name} · {'★'.repeat(r.rating)} {r.hidden && <span className="badge">Pendiente</span>}</strong>
            <button className="btn sm" onClick={async () => { await admin.hideReview(r.id, !r.hidden); reload(); }}>{r.hidden ? 'Publicar' : 'Quitar de la web'}</button></div>
          <p className={r.hidden ? 'mute' : ''}>{r.text}</p>
        </article>
      ))}
      {!data.length && <p className="mute">Todavía no hay reseñas.</p>}
    </section>
  );
}
