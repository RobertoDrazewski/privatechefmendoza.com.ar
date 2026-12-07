import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useT } from '../../i18n/index.jsx';
import { Stars } from '../ui.jsx';
import Carousel from '../Carousel.jsx';

export default function Reviews() {
  const { t, lang } = useT();
  const [list, setList] = useState([]);
  useEffect(() => { api.reviews().then(setList).catch(() => {}); }, []);
  const date = (ms) => new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(ms);

  return (
    <div className="duo-col" id="reviews">
      <div className="sec-head">
        <h2>{t('reviews.title')}</h2>
        <p className="lead">{t('reviews.note')}</p>
      </div>
      {list.length === 0 ? (
        <p className="note">{t('reviews.empty')}</p>
      ) : (
        <Carousel always className="rv-track">
          {list.map((r, i) => (
            <article key={i} className="rc review" style={{ display: 'block' }}>
              <Stars value={r.rating} />
              <p className="text">{r.text}</p>
              <small>{r.name === 'Anónimo' ? t('rv.anon') : r.name} · {date(r.createdAt)}</small>
            </article>
          ))}
        </Carousel>
      )}
      <Link to="/resena" className="btn">{t('reviews.cta')}</Link>
    </div>
  );
}
