import { useT } from '../../i18n/index.jsx';
import { Card } from '../ui.jsx';

const ITEMS = [
  ['choose', 'calendar'],
  ['pay', 'card'],
  ['shop', 'cart'],
  ['cook', 'knife'],
  ['dessert', 'cake'],
  ['clean', 'sparkle'],
];

export default function How() {
  const { t } = useT();
  return (
    <section id="how" className="sec wrap">
      <div className="sec-head">
        <h2>{t('how.title')}</h2>
        <p className="lead">{t('how.sub')}</p>
      </div>
      <div className="grid two hs">
        {ITEMS.map(([key, icon]) => (
          <Card key={key} icon={icon} title={t(`how.${key}.t`)}>
            <p>{t(`how.${key}.d`)}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
