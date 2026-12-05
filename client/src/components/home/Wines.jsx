import { IDX } from '@shared/ingredients.js';
import { WINES } from '@shared/wines.js';
import { useCatalog } from '../../catalog.jsx';
import { useT } from '../../i18n/index.jsx';
import { Card } from '../ui.jsx';
import Carousel from '../Carousel.jsx';

export default function Wines() {
  const { t, lang } = useT();
  const catalog = useCatalog();
  const i = IDX[lang];
  return (
    <section id="wines" className="sec wrap">
      <div className="sec-head">
        <h2>{t('wines.title')}</h2>
        <p className="lead">{t('wines.sub')}</p>
      </div>
      <Carousel className="grid wine-grid">
        {WINES.map((w) => {
          const label = catalog.wines?.[w.id]?.label;
          return (
            <Card key={w.id} icon="wine" title={w.n[i]}>
              <p className="sub">{w.z[i]}{label ? ` · ${label}` : ''}</p>
              <p>{w.d[i]}</p>
            </Card>
          );
        })}
      </Carousel>
      <p className="note">{t('wines.note')}</p>
    </section>
  );
}
