import { IDX } from '@shared/langs.js';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useT } from '../../i18n/index.jsx';
import Carousel from '../Carousel.jsx';


/** Promociones vigentes: carrusel debajo de la portada. El texto es del idioma de la web; la imagen no lleva letras. */
export default function Promos() {
  const { t, lang } = useT();
  const [list, setList] = useState([]);
  useEffect(() => { api.promos().then(setList).catch(() => {}); }, []);
  if (!list.length) return null;
  const day = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long' }).format(new Date(y, m - 1, d)); };
  const i = IDX[lang] ?? 0;
  return (
    <section className="wrap promos" aria-label={t('promo.label')}>
      <Carousel always className="promo-track">
        {list.map((p) => (
          <article className="promo" key={p.id}>
            {p.img ? <img src={p.img} alt="" loading="lazy" width="1536" height="1024" /> : <span className="promo-bg" />}
            <div className="promo-body">
              <span className="promo-off">{t('promo.off', { pct: p.pct })}</span>
              <h3>{p.title[i]}</h3>
              <p>{p.sub[i]}</p>
              <small>{t('promo.dates', { a: day(p.from), b: day(p.to) })}</small>
              <Link to="/reservar" className="btn gold sm">{t('promo.cta')}</Link>
            </div>
          </article>
        ))}
      </Carousel>
    </section>
  );
}
