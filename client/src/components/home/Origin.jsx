import { useT } from '../../i18n/index.jsx';
import { Card } from '../ui.jsx';

const ITEMS = [
  ['meat', 'grill'],
  ['fish', 'fish'],
  ['veg', 'sprout'],
  ['eco', 'leaf'],
];

export default function Origin() {
  const { t } = useT();
  return (
    <section id="origin" className="sec wrap">
      <div className="sec-head">
        <h2>{t('origin.title')}</h2>
        <p className="lead">{t('origin.sub')}</p>
      </div>
      <div className="origin-grid">
        {ITEMS.map(([key, icon]) => (
          <Card key={key} icon={icon} title={t(`origin.${key}.t`)}>
            <p>{t(`origin.${key}.d`)}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
