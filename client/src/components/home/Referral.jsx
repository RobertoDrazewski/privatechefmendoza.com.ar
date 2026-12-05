import { useT } from '../../i18n/index.jsx';
import Icon from '../Icon.jsx';

export default function Referral() {
  const { t } = useT();
  return (
    <section id="referral" className="sec wrap">
      <div className="sec-head">
        <h2>{t('ref.title')}</h2>
        <p className="lead">{t('ref.sub')}</p>
      </div>
      <div className="ref-block">
        {[['new', 'users'], ['old', 'star']].map(([key, icon]) => (
          <div key={key} className="feature-row">
            <span className="ico"><Icon name={icon} /></span>
            <span>
              <h3>{t(`ref.${key}.t`)}</h3>
              <p>{t(`ref.${key}.d`)}</p>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
