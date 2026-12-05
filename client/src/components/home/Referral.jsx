import { useT } from '../../i18n/index.jsx';
import { Card } from '../ui.jsx';

export default function Referral() {
  const { t } = useT();
  return (
    <section id="referral" className="sec wrap">
      <div className="sec-head">
        <h2>{t('ref.title')}</h2>
        <p className="lead">{t('ref.sub')}</p>
      </div>
      <div className="grid two hs">
        {[['new', 'users'], ['old', 'star']].map(([key, icon]) => (
          <Card key={key} icon={icon} title={t(`ref.${key}.t`)}><p>{t(`ref.${key}.d`)}</p></Card>
        ))}
      </div>
    </section>
  );
}
