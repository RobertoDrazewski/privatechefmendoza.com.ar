import { useState } from 'react';
import { DESSERTS, LINES, seasonOf, toISO } from '@shared/constants.js';
import { IDX } from '@shared/ingredients.js';
import { dishKcal } from '@shared/nutrition.js';
import { pairWine, wineById } from '@shared/wines.js';
import { useCatalog } from '../../catalog.jsx';
import { useT } from '../../i18n/index.jsx';
import Icon from '../Icon.jsx';
import Carousel from '../Carousel.jsx';
import { DESSERT_ICON, DishPhoto, LINE_ICON, SeasonTabs } from '../ui.jsx';

export default function Menus() {
  const { t, lang } = useT();
  const [season, setSeason] = useState(() => seasonOf(toISO(new Date())));
  const catalog = useCatalog();
  const menu = catalog.menus[season];

  // Cada grupo: curso (ent | main | pos), claves y etiqueta/ícono de cada plato.
  const groups = [
    ['ent', 'menus.starters', LINES, (k) => [t(`line.${k}`), LINE_ICON[k]]],
    ['main', 'menus.mains', LINES, (k) => [t(`line.${k}`), LINE_ICON[k]]],
    ['pos', 'menus.dessert', DESSERTS, (k) => [t(`dessert.${k}`), DESSERT_ICON[k]]],
  ];

  return (
    <section id="menus" className="sec wrap">
      <div className="sec-head">
        <h2>{t('menus.title')}</h2>
        <p className="lead">{t('menus.sub')}</p>
      </div>
      <SeasonTabs value={season} onChange={setSeason} />
      {groups.map(([course, title, keys, label]) => (
        <div key={course} className="menu-group">
          <h3 className="group-title">{t(title)}</h3>
          <Carousel className="dish-grid">
            {keys.map((key) => {
              const [tag, icon] = label(key);
              const dish = menu[course][key];
              const name = dish.n[IDX[lang]];
              const desc = catalog.info?.[`${season}-${course}-${key}`]?.d[IDX[lang]];
              const { kcal } = dishKcal(dish.i, catalog, catalog.kcal);
              const wine = wineById(pairWine(season, course, key));
              return (
                <article key={key} className="dish-card">
                  <DishPhoto file={`${season}-${course}-${key}`} alt={name} icon={icon} />
                  <span className="tag"><Icon name={icon} />{' '}{tag}</span>
                  <p className="dish-name">{name}</p>
                  {desc && <p className="dish-desc">{desc}</p>}
                  <p className="dish-wine"><Icon name="wine" />{t('wine.pair', { w: `${wine.n[IDX[lang]]} · ${wine.z[IDX[lang]]}` })}</p>
                  <p className="dish-kcal"><Icon name="flame" />{t('dish.kcal', { n: kcal })}</p>
                </article>
              );
            })}
          </Carousel>
        </div>
      ))}
      <p className="note kcal-note">{t('menus.kcal.note')}</p>
    </section>
  );
}
