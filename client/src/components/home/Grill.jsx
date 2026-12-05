import { Link } from 'react-router-dom';
import { IDX } from '@shared/ingredients.js';
import { CUTS } from '@shared/grill.js';
import { useCatalog } from '../../catalog.jsx';
import { useT } from '../../i18n/index.jsx';
import Icon from '../Icon.jsx';
import { DishPhoto } from '../ui.jsx';

export default function Grill() {
  const { t, lang } = useT();
  const { ingredients } = useCatalog();
  return (
    <section id="grill" className="sec wrap grill-sec">
      <div className="sec-head">
        <h2>{t('grill.title')}</h2>
        <p className="lead">{t('grill.sub')}</p>
      </div>
      <div className="grill-grid">
        <DishPhoto file="parrillada" alt={t('grill.title')} icon="grill" />
        <div className="grill-text">
          <p>{t('grill.p1')}</p>
          <p>{t('grill.p2')}</p>
          <p className="label">{t('grill.cuts')}</p>
          <div className="chips" aria-label={t('grill.cuts')}>
            {CUTS.map((c) => <span key={c.key} className="chip static"><Icon name="flame" />{ingredients[c.key][IDX[lang]]}</span>)}
          </div>
          <p className="note">{t('grill.p3')}</p>
          <Link to="/reservar?f=grill" className="btn gold">{t('grill.cta')}</Link>
        </div>
      </div>
    </section>
  );
}
