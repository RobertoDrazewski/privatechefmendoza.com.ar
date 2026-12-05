import { Link } from 'react-router-dom';
import { useT } from '../../i18n/index.jsx';
import Icon from '../Icon.jsx';
import { DishPhoto } from '../ui.jsx';

const ITEMS = [['diet', 'heart'], ['fridge', 'fridge']];

export default function Special() {
  const { t } = useT();
  return (
    <section id="special" className="sec wrap">
      <div className="sec-head">
        <h2>{t('special.title')}</h2>
        <p className="lead">{t('special.sub')}</p>
      </div>
      <div className="grid two">
        {ITEMS.map(([key, icon]) => (
          <article key={key} className="feature">
            <DishPhoto file={key === 'diet' ? 'dieta-medica' : 'heladera'} alt={t(`special.${key}.t`)} icon={icon} />
            <div className="feature-row">
              <span className="ico"><Icon name={icon} /></span>
              <span>
                <h3>{t(`special.${key}.t`)}</h3>
                <p>{t(`special.${key}.d`)}</p>
                <Link to={`/reservar?f=${key}`} className="btn sm">{t('special.cta')}</Link>
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
