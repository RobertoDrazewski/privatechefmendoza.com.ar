import { useEffect, useState } from 'react';
import { LINES, DESSERTS, SEASONS } from '@shared/constants.js';
import { dishKcal } from '@shared/nutrition.js';
import { lineCost } from '@shared/costs.js';
import { admin, money } from '../../lib/adminApi.js';
import { SaveNote, useSave } from './hooks.jsx';

const SEASON_LABEL = { ver: 'Verano', oto: 'Otoño', inv: 'Invierno', pri: 'Primavera' };
const KEY_LABEL = { vegano: 'Vegano', vegetariano: 'Vegetariano', carne: 'Carne', pescado: 'Pescado', lactosa: 'Sin lactosa', gluten: 'Sin gluten', full: 'Sin restricciones' };
const COURSES = [['ent', 'Entrada', LINES], ['main', 'Principal', LINES], ['pos', 'Postre', DESSERTS]];
const LANGS = ['Español', 'English', 'Italiano'];
const num = (v) => (v === '' ? 0 : Math.max(0, Number(v)));

export default function Recipes() {
  const [data, setData] = useState(null);
  const [season, setSeason] = useState('ver');
  const [open, setOpen] = useState('');
  const [state, run] = useSave();
  useEffect(() => { Promise.all([admin.dishinfo(), admin.catalog(), admin.costs()]).then(([info, catalog, costs]) => setData({ info, catalog, costs })); }, []);
  if (!data) return null;
  const { info, catalog, costs } = data;
  const edit = (id, fn) => setData((cur) => { const n = structuredClone(cur); fn(n.info[id]); return n; });
  const save = () => run(() => admin.saveDishinfo(info)).catch(() => {});
  const reset = async () => { if (confirm('¿Volver a las fichas originales? Se pierden tus cambios en descripciones, tiempos y recetas.')) setData({ ...data, info: await admin.resetDishinfo() }); };

  return (
    <section className="admin-sec">
      <p className="mute">Descripción (se publica en el sitio, en tres idiomas), tiempos y receta paso a paso de cada plato. Los tiempos son para hasta 2 porciones y crecen con los comensales. Las calorías y el costo se calculan solos con los ingredientes de la pestaña Menús y los precios de Insumos.</p>
      <div className="tabs">{SEASONS.map((s) => <button key={s} aria-pressed={season === s} onClick={() => setSeason(s)}>{SEASON_LABEL[s]}</button>)}</div>

      {COURSES.map(([course, title, keys]) => (
        <div className="stack" key={course}>
          <p className="label">{title}</p>
          {keys.map((key) => {
            const id = `${season}-${course}-${key}`;
            const dish = catalog.menus[season][course][key];
            const f = info[id];
            if (!f) return null;
            const { kcal, missing } = dishKcal(dish.i, catalog, costs.kcal);
            const cost = dish.i.reduce((a, [k, q]) => a + lineCost(catalog.ingredients[k]?.[3], q, costs.prices[k] || 0), 0);
            return (
              <article className="card dish" key={id}>
                <button className="dish-head" onClick={() => setOpen(open === id ? '' : id)} aria-expanded={open === id}>
                  <strong>{KEY_LABEL[key]} · {dish.n[0]}</strong>
                  <span className="mute">{kcal} kcal · costo {money(cost)} por porción · {f.p + f.c} min</span>
                </button>
                {open === id && (
                  <div className="fields">
                    {LANGS.map((lang, i) => (
                      <label className="field" key={lang}><span>Descripción · {lang}</span>
                        <textarea style={{ minHeight: 96 }} value={f.d[i]} onChange={(e) => edit(id, (x) => { x.d[i] = e.target.value; })} /></label>
                    ))}
                    <div className="fee-row wide">
                      <label className="field"><span>Preparación previa (min)</span><input type="number" min="0" value={f.p} onChange={(e) => edit(id, (x) => { x.p = num(e.target.value); })} /></label>
                      <label className="field"><span>Cocción y terminación (min)</span><input type="number" min="0" value={f.c} onChange={(e) => edit(id, (x) => { x.c = num(e.target.value); })} /></label>
                      <label className="field"><span>Reposo o enfriado (min)</span><input type="number" min="0" value={f.r} onChange={(e) => edit(id, (x) => { x.r = num(e.target.value); })} /></label>
                    </div>
                    <label className="field"><span>Receta, un paso por línea</span>
                      <textarea style={{ minHeight: 170 }} value={f.s.join('\n')} onChange={(e) => edit(id, (x) => { x.s = e.target.value.split('\n'); })} /></label>
                    {missing.length > 0 && <p className="err">Sin dato calórico: {missing.map((k) => catalog.ingredients[k]?.[0] || k).join(', ')}. Cargalo en Insumos.</p>}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ))}

      <div className="save-bar"><button className="btn gold" onClick={save}>Guardar fichas</button><button className="btn" onClick={reset}>Restablecer</button><SaveNote state={state} /></div>
    </section>
  );
}
