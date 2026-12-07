import { IDX } from '@shared/ingredients.js';
import { KIDS_DISHES, KIDS_ING } from '@shared/kids.js';
import { dishAllergens } from '@shared/dishAllergens.js';
import { Link } from 'react-router-dom';
import { useT } from '../../i18n/index.jsx';
import Icon from '../Icon.jsx';
import Carousel from '../Carousel.jsx';
import { Allergens, DishPhoto } from '../ui.jsx';

export default function Kids() {
  const { t, lang } = useT();
  const i = IDX[lang];
  return (
    <section id="kids" className="sec wrap">
      <div className="sec-head">
        <h2>{t('kids.title')}</h2>
        <p className="lead">{t('kids.sub')}</p>
      </div>
      <Carousel always className="dish-grid">
        {KIDS_DISHES.map((d) => (
          <article key={d.key} className="dish-card">
            <DishPhoto file={d.file} alt={d.n[i]} icon={d.icon} />
            <div className="dish-body">
              <span className="tag"><Icon name={d.icon} />{' '}{t('kids.tag')}</span>
              <p className="dish-name">{d.n[i]}</p>
              <p className="dish-desc">{d.d[i]}</p>
              <Allergens keys={dishAllergens(KIDS_ING[d.key])} />
              <Link to="/reservar" className="btn sm">{t('kids.ask')}</Link>
            </div>
          </article>
        ))}
      </Carousel>
      <p className="lead kids-promise">{t('kids.promise')}</p>
      <p className="note kcal-note">{t('kids.note')}</p>
      <p className="note kcal-note">{t('menus.allergen.note')}</p>
    </section>
  );
}
