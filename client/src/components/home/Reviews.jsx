import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useT } from '../../i18n/index.jsx';
import { Stars } from '../ui.jsx';
import Carousel from '../Carousel.jsx';

// Una opinión larga no cabe en la lista: en ese caso se muestra de a una, deslizando.
const LONG = 100;

export default function Reviews() {
  const { t, lang } = useT();
  const [list, setList] = useState([]);
  useEffect(() => { api.reviews().then(setList).catch(() => {}); }, []);
  const date = (ms) => new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(ms);
  const by = (r) => `${r.name === 'Anónimo' ? t('rv.anon') : r.name} · ${date(r.createdAt)}`;
  const shown = list.slice(0, 5);
  const long = shown.some((r) => (r.text || '').length > LONG);

  return (
    <div className="duo-col" id="reviews">
      <div className="sec-head">
        <h2>{t('reviews.title')}</h2>
        <p className="lead">{t('reviews.note')}</p>
      </div>
      <div className="rv-box">
        <div className="rv-inner">
          {shown.length === 0 && <p className="rv-empty">{t('rv.empty')}</p>}
          {shown.length > 0 && (long ? (
            <Carousel always className="rv-track">
              {shown.map((r, i) => (
                <article key={i} className="rc review">
                  <Stars value={r.rating} />
                  {r.text && <p className="text" lang={r.lang}>{r.text}</p>}
                  <small>{by(r)}</small>
                </article>
              ))}
            </Carousel>
          ) : (
            <ul className="rv-list">
              {shown.map((r, i) => (
                <li key={i}>
                  <div className="rv-top"><Stars value={r.rating} /><small>{by(r)}</small></div>
                  {r.text && <p className="text" lang={r.lang}>{r.text}</p>}
                </li>
              ))}
            </ul>
          ))}
          <Link to="/resena" className="btn rv-cta">{t('reviews.cta')}</Link>
        </div>
      </div>
    </div>
  );
}
