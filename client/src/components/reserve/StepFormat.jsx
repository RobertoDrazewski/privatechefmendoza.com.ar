import { FORMATS, personsMax, personsMin } from '@shared/constants.js';
import { useT } from '../../i18n/index.jsx';
import { Card } from '../ui.jsx';

const ICON = { menu: 'hat', italian: 'wheat', grill: 'grill', diet: 'heart', fridge: 'fridge' };

export default function StepFormat({ b }) {
  const { t } = useT();
  const { s, dispatch } = b;
  return (
    <>
      <h2>{t('format.title')}</h2>
      <div className="opts hs">
        {FORMATS.map((f) => {
          const locked = s.persons > personsMax(f) || s.persons < personsMin(f);
          return (
            <Card key={f} as="button" type="button" icon={ICON[f]} title={t(`format.${f}.t`)} aria-pressed={s.format === f} disabled={locked} onClick={() => dispatch({ type: 'format', value: f })}>
              <p>{locked ? t('format.locked') : t(`format.${f}.d`)}</p>
            </Card>
          );
        })}
      </div>
    </>
  );
}
