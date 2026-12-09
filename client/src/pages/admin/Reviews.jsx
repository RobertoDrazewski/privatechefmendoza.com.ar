import { admin } from '../../lib/adminApi.js';
import { useLoad } from './hooks.jsx';

const LANG = { es: 'Español', en: 'Inglés', it: 'Italiano' };

export default function Reviews() {
  const { data, reload } = useLoad(admin.reviews);
  if (!data) return null;
  const pending = data.filter((r) => r.hidden).length;
  return (
    <section className="admin-sec stack">
      <p className="mute">{pending ? `${pending} pendiente${pending > 1 ? 's' : ''} de aprobar. ` : ''}En la web se muestran las últimas 5 publicadas, tal como fueron escritas.</p>
      {data.map((r) => (
        <article className="card" key={r.id}>
          <div className="row-between"><strong>{r.name} · {'★'.repeat(r.rating)} {r.hidden ? <span className="badge">Pendiente</span> : <span className="badge">Publicada</span>} <small className="mute">{LANG[r.lang] || r.lang}</small></strong>
            <button className="btn sm" onClick={async () => { await admin.hideReview(r.id, !r.hidden); reload(); }}>{r.hidden ? 'Aprobar y publicar' : 'Quitar de la web'}</button></div>
          {r.text && <p className={r.hidden ? 'mute' : ''} lang={r.lang}>{r.text}</p>}
        </article>
      ))}
      {!data.length && <p className="mute">Todavía no hay reseñas.</p>}
    </section>
  );
}
