import { useEffect, useState } from 'react';
import { DESSERTS, LIMITS, LINES, sum } from '@shared/constants.js';
import { IDX } from '@shared/ingredients.js';
import { CUTS, GRILL_SIDES, GRILL_TARGET_G } from '@shared/grill.js';
import { useCatalog } from '../../catalog.jsx';
import { useT } from '../../i18n/index.jsx';
import Icon from '../Icon.jsx';
import { WINES, WINE_MAX, recommendWines, wineById } from '@shared/wines.js';
import { KIDS_DISHES, KIDS_ING } from '@shared/kids.js';
import { BEER_MAX } from '@shared/beers.js';
import { ITALIAN_DISHES } from '@shared/italian.js';
import { Allergens, Counter, DESSERT_ICON, DishPhoto, LINE_ICON, SeasonTabs } from '../ui.jsx';

/** Reparte los comensales entre opciones (platos o postres). */
function Allocation({ title, items, group, b }) {
  const { t } = useT();
  const { s, dispatch } = b;
  const used = sum(s[group]);
  return (
    <div className="alloc">
      <p className="label">{title}</p>
      <p className="note" aria-live="polite">{t('choose.assigned', { a: used, b: s.persons })}</p>
      <div className="alloc-rows hs">
      {items.map((it) => (
        <div key={it.key} className="alloc-row">
          <span className="ico"><Icon name={it.icon} /></span>
          <span>
            <p><strong>{it.title}</strong></p>
            <p className="sub">{it.sub}</p>
          </span>
          <Counter value={s[group][it.key] || 0} max={s.persons} label={it.title} onChange={(v) => dispatch({ type: 'count', group, key: it.key, value: v })} />
        </div>
      ))}
      </div>
    </div>
  );
}

/** Vinos de Mendoza opcionales: primero los recomendados por el chef para la selección, luego toda la carta. */
function WinePicker({ b }) {
  const { t, lang } = useT();
  const { s, dispatch, selection } = b;
  const catalog = useCatalog();
  const [all, setAll] = useState(false);
  const i = IDX[lang];
  const rec = recommendWines(selection);
  const rest = WINES.filter((w) => !rec.includes(w.id));
  const row = (id, recommended) => {
    const w = wineById(id);
    const label = catalog.wines?.[id]?.label;
    const img = catalog.wines?.[id]?.img;
    return (
      <div className="alloc-row" key={id}>
        <span className="ico">{img ? <img className="wine-thumb" src={img} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : <Icon name="wine" />}</span>
        <span>
          <p><strong>{w.n[i]}</strong>{recommended && <small className="tag-rec">{t('choose.wines.rec')}</small>}</p>
          <p className="sub">{w.z[i]}{label ? ` · ${label}` : ''}</p>
          <p className="sub">{w.d[i]}</p>
        </span>
        <Counter value={s.wines[id] || 0} max={WINE_MAX} label={w.n[i]} onChange={(v) => dispatch({ type: 'wine', key: id, value: v })} />
      </div>
    );
  };
  return (
    <div className="alloc">
      <p className="label">{t('choose.wines.t')}</p>
      <p className="note">{t('choose.wines.hint')}</p>
      <div className="alloc-rows hs">
        {rec.map((id) => row(id, true))}
        {all && rest.map((w) => row(w.id, false))}
      </div>
      {rest.length > 0 && (
        <button type="button" className="link" onClick={() => setAll(!all)}>{all ? t('choose.wines.hide') : t('choose.wines.all')}</button>
      )}
    </div>
  );
}

/** Cervezas artesanales opcionales: las que el chef cargó en el panel; si todavía no hay ninguna, no se muestra. */
function BeerPicker({ b }) {
  const { t } = useT();
  const { s, dispatch } = b;
  const catalog = useCatalog();
  const beers = catalog.beers || [];
  if (!beers.length) return null;
  return (
    <div className="alloc">
      <p className="label">{t('choose.beers.t')}</p>
      <p className="note">{t('choose.beers.hint')}</p>
      <div className="alloc-rows hs">
        {beers.map((be) => (
          <div className="alloc-row" key={be.id}>
            <span className="ico">{be.logo ? <img className="wine-thumb" src={be.logo} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : <Icon name="drop" />}</span>
            <span>
              <p><strong>{be.name}</strong></p>
              <p className="sub">{[be.brand, be.style].filter(Boolean).join(' · ')}</p>
              {be.note && <p className="sub">{be.note}</p>}
            </span>
            <Counter value={s.beers[be.id] || 0} max={BEER_MAX} label={be.name} onChange={(v) => dispatch({ type: 'beer', key: be.id, value: v })} />
          </div>
        ))}
      </div>
    </div>
  );
}

const SKIP = new Set(['carbon', 'aceite_oliva', 'azucar', 'vinagre_vino', 'vinagre_balsamico']);

/** Ingredientes de lo elegido, para que el cliente quite lo que no le gusta. */
function dislikeKeys(s, menu) {
  const keys = new Set();
  const add = (list = []) => list.forEach(([k]) => keys.add(k));
  if (s.format === 'menu') {
    for (const l of LINES) {
      if (s.starters[l]) add(menu.ent[l].i);
      if (s.lines[l]) add(menu.main[l].i);
    }
  }
  if (s.format === 'italian') ITALIAN_DISHES.forEach((d) => add(d.i));
  if (s.format === 'grill') {
    s.cuts.forEach((k) => keys.add(k));
    GRILL_SIDES.forEach(([k]) => keys.add(k));
  }
  for (const d of DESSERTS) if (s.desserts[d]) add(menu.pos[d].i);
  if (s.kidsOn) for (const [dish, n] of Object.entries(s.kids)) if (n) add(KIDS_ING[dish]);
  return [...keys].filter((k) => !SKIP.has(k));
}

/** Desplegable: el cliente quita lo que no le gusta; el chef siempre se adapta. */
function Dislikes({ b, menu }) {
  const { t, lang } = useT();
  const { s, dispatch } = b;
  const catalog = useCatalog();
  const i = IDX[lang];
  const keys = dislikeKeys(s, menu).filter((k) => catalog.ingredients[k]).sort((a, c) => catalog.ingredients[a][i].localeCompare(catalog.ingredients[c][i], lang));
  const stale = s.exclude.filter((k) => !keys.includes(k));
  useEffect(() => { if (stale.length) dispatch({ type: 'exclude', keys: s.exclude.filter((k) => keys.includes(k)) }); }); // eslint-disable-line react-hooks/exhaustive-deps
  if (!keys.length) return null;
  return (
    <details className="alloc dislikes">
      <summary className="label">{t('dislikes.t')}{s.exclude.length ? ` (${s.exclude.length})` : ''}</summary>
      <p className="note">{t('dislikes.hint')}</p>
      <div className="chips">
        {keys.map((k) => (
          <button key={k} type="button" className="chip" aria-pressed={s.exclude.includes(k)} onClick={() => dispatch({ type: 'exclude', key: k })}>
            <Icon name={s.exclude.includes(k) ? 'check' : 'leaf'} />{s.exclude.includes(k) ? t('dislikes.without', { x: catalog.ingredients[k][i] }) : catalog.ingredients[k][i]}
          </button>
        ))}
      </div>
    </details>
  );
}

/** Menú infantil opcional: solo aparece si la familia tiene niños. */
function KidsPicker({ b }) {
  const { t, lang } = useT();
  const { s, dispatch } = b;
  const i = IDX[lang];
  return (
    <div className="alloc">
      <button type="button" className="chip" aria-pressed={s.kidsOn} onClick={() => dispatch({ type: 'kidsToggle', value: !s.kidsOn })}>
        <Icon name={s.kidsOn ? 'check' : 'heart'} />{t('kids.q')}
      </button>
      {s.kidsOn && (
        <>
          <p className="note">{t('kids.q.hint', { n: LIMITS.kidsMax })}</p>
          <p className="note" aria-live="polite">{t('kids.q.count', { a: sum(s.kids), b: LIMITS.kidsMax })}</p>
          <div className="alloc-rows hs">
            {KIDS_DISHES.map((d) => (
              <div key={d.key} className="alloc-row">
                <span className="ico"><Icon name={d.icon} /></span>
                <span>
                  <p><strong>{d.n[i]}</strong></p>
                  <p className="sub">{d.d[i]}</p>
                </span>
                <Counter value={s.kids[d.key] || 0} max={LIMITS.kidsMax} label={d.n[i]} onChange={(v) => dispatch({ type: 'kid', key: d.key, value: v })} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function StepChoose({ b }) {
  const { t, lang } = useT();
  const { s, dispatch } = b;
  const catalog = useCatalog();
  const menu = catalog.menus[s.season];
  const name = (d) => d.n[IDX[lang]];

  const dessertItems = DESSERTS.map((d) => ({ key: d, icon: DESSERT_ICON[d], title: t(`dessert.${d}`), sub: name(menu.pos[d]) }));

  if (s.format === 'italian') {
    const i = IDX[lang];
    return (
      <>
        <h2>{t('format.italian.t')}</h2>
        <p className="note">{t('choose.italian.intro')}</p>
        <div className="alloc-rows">
          {ITALIAN_DISHES.map((d) => (
            <article key={d.key} className="dish-card">
              <DishPhoto file={d.file} alt={d.n[i]} icon={d.icon} />
              <div className="dish-body">
                <p className="dish-name">{d.n[i]}</p>
                <p className="dish-desc">{d.d[i]}</p>
                <Allergens keys={d.a} />
              </div>
            </article>
          ))}
        </div>
        <p className="note">{t('choose.italian.oven')}</p>
        <Dislikes b={b} menu={menu} />
        <KidsPicker b={b} />
        <WinePicker b={b} />
        <BeerPicker b={b} />
      </>
    );
  }

  if (s.format === 'diet' || s.format === 'fridge') {
    return (
      <>
        <h2>{t(`choose.${s.format}.t`)}</h2>
        <label className="field">
          <textarea value={s.notes} placeholder={t(`choose.${s.format}.ph`)} onChange={(e) => dispatch({ type: 'patch', patch: { notes: e.target.value } })} />
          <p className="note">{t(`choose.${s.format}.hint`)}</p>
        </label>
        <KidsPicker b={b} />
        {s.format === 'fridge' && <WinePicker b={b} />}
      </>
    );
  }

  return (
    <>
      <h2>{t(`format.${s.format}.t`)}</h2>
      <div>
        <p className="label" style={{ marginBottom: 10 }}>{t('choose.season')}</p>
        <SeasonTabs value={s.season} onChange={(v) => dispatch({ type: 'season', value: v })} />
      </div>

      {s.format === 'menu' && (
        <>
          <Allocation
            title={t('choose.starters')}
            group="starters"
            b={b}
            items={LINES.map((l) => ({ key: l, icon: LINE_ICON[l], title: t(`line.${l}`), sub: name(menu.ent[l]) }))}
          />
          <Allocation
            title={t('choose.mains')}
            group="lines"
            b={b}
            items={LINES.map((l) => ({ key: l, icon: LINE_ICON[l], title: t(`line.${l}`), sub: name(menu.main[l]) }))}
          />
        </>
      )}

      {s.format === 'grill' && (
        <div className="field">
          <span>{t('choose.cuts')}</span>
          <div className="chips">
            {CUTS.map((c) => (
              <button key={c.key} type="button" className="chip" aria-pressed={s.cuts.includes(c.key)} onClick={() => dispatch({ type: 'cut', key: c.key })}>
                <Icon name={s.cuts.includes(c.key) ? 'check' : 'flame'} />{catalog.ingredients[c.key][IDX[lang]]}
              </button>
            ))}
          </div>
          <p className="note">{t('choose.cuts.note', { g: GRILL_TARGET_G })}</p>
          <p className="note">{t('choose.grill.note')}</p>
        </div>
      )}

      <Allocation title={s.format === 'grill' ? t('choose.desserts.opt') : t('choose.desserts')} group="desserts" b={b} items={dessertItems} />
      <Dislikes b={b} menu={menu} />
      <KidsPicker b={b} />
      <WinePicker b={b} />
      <BeerPicker b={b} />
    </>
  );
}
