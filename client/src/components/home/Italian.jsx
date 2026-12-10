import { Link } from 'react-router-dom';
import { IDX } from '@shared/ingredients.js';
import { ITALIAN_DISHES } from '@shared/italian.js';
import { wineById } from '@shared/wines.js';
import { useCatalog } from '../../catalog.jsx';
import { useT } from '../../i18n/index.jsx';
import Icon from '../Icon.jsx';
import Carousel from '../Carousel.jsx';
import { Allergens, DishPhoto } from '../ui.jsx';

export default function Italian() {
  const { t, lang } = useT();
  const catalog = useCatalog();
  const i = IDX[lang];
  return (
    <section id="italian" className="sec wrap grill-sec">
      <div className="sec-head">
        <h2>{t('italian.title')}</h2>
        <p className="lead">{t('italian.sub')}</p>
      </div>
      <Carousel always className="dish-grid">
        {ITALIAN_DISHES.map((d) => {
          const wine = wineById(d.wine);
          const pair = catalog.wines?.[wine.id] || {};
          return (
            <article key={d.key} className="dish-card">
              <DishPhoto file={d.file} alt={d.n[i]} icon={d.icon} />
              <div className="dish-body">
                <span className="tag"><Icon name={d.icon} />{' '}{t('italian.tag')}</span>
                <p className="dish-name">{d.n[i]}</p>
                <p className="dish-desc">{d.d[i]}</p>
                <Allergens keys={d.a} />
                <div className="dish-pair">
                  {pair.img && <img src={pair.img} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
                  <p>
                    <small>{t('wine.perfect')}</small>
                    <strong>{wine.n[i]}{pair.label ? ` · ${pair.label}` : ''}</strong>
                    <span>{wine.z[i]}</span>
                  </p>
                </div>
                <Link to="/reservar?f=italian" className="btn gold sm">{t('italian.cta')}</Link>
              </div>
            </article>
          );
        })}
      </Carousel>
      <p className="note kcal-note">{t('italian.note')}</p>
      <p className="note kcal-note">{t('menus.allergen.note')}</p>
    </section>
  );
}
