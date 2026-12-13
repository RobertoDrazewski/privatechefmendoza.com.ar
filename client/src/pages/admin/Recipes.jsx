import { useEffect, useState } from 'react';
import { LINES, DESSERTS, SEASONS } from '@shared/constants.js';
import { dishKcal } from '@shared/nutrition.js';
import { lineCost } from '@shared/costs.js';
import { admin, money } from '../../lib/adminApi.js';
import { SaveNote, useSave } from './hooks.jsx';
import RecipeAI from './RecipeAI.jsx';

const SEASON_LABEL = { ver: 'Verano', oto: 'Otoño', inv: 'Invierno', pri: 'Primavera' };
const KEY_LABEL = { vegano: 'Vegano', vegetariano: 'Vegetariano', carne: 'Carne', pescado: 'Pescado', lactosa: 'Sin lactosa', gluten: 'Sin gluten', full: 'Sin restricciones' };
const COURSES = [['ent', 'Entrada', LINES], ['main', 'Principal', LINES], ['pos', 'Postre', DESSERTS]];
const LANGS = ['Español', 'English', 'Italiano'];
const UNIT = { g: 'g', ml: 'ml', u: 'u.' };
const num = (v) => (v === '' ? 0 : Math.max(0, Number(v)));
const hideBroken = (e) => { e.currentTarget.style.display = 'none'; };

export default function Recipes() {
  const [data, setData] = useState(null);
  const [season, setSeason] = useState('ver');
  const [open, setOpen] = useState('');
  const [editing, setEditing] = useState('');
  const [state, run] = useSave();
  const load = () => Promise.all([admin.dishinfo(), admin.catalog(), admin.costs()]).then(([info, catalog, costs]) => setData({ info, catalog, costs }));
  useEffect(() => { load(); }, []);
  if (!data) return null;
  const { info, catalog, costs } = data;
  const edit = (id, fn) => setData((cur) => { const n = structuredClone(cur); fn(n.info[id]); return n; });
  const save = () => run(() => admin.saveDishinfo(info)).catch(() => {});
  const reset = async () => { if (confirm('¿Volver a las fichas originales? Se pierden tus cambios en descripciones, tiempos y recetas.')) setData({ ...data, info: await admin.resetDishinfo() }); };

  return (
    <section className="admin-sec">
      <RecipeAI onDone={load} />
      <div className="tabs">{SEASONS.map((s) => <button key={s} aria-pressed={season === s} onClick={() => { setSeason(s); setOpen(''); setEditing(''); }}>{SEASON_LABEL[s]}</button>)}</div>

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
            const steps = f.s.filter((x) => x.trim());
            const isOpen = open === id;
            return (
              <article className="card dish" key={id}>
                <button className="dish-head" onClick={() => { setOpen(isOpen ? '' : id); setEditing(''); }} aria-expanded={isOpen}>
                  <img className="dish-thumb" src={`/dishes/${id}.jpg`} alt="" loading="lazy" onError={hideBroken} />
                  <span className="dish-title">
                    <strong>{dish.n[0]}</strong>
                    <span className="mute">{KEY_LABEL[key]} · {kcal} kcal · {f.p + f.c} min</span>
                  </span>
                </button>

                {isOpen && (
                  <div className="recipe-read">
                    <img className="dish-photo big" src={`/dishes/${id}.jpg`} alt={`Emplatado: ${dish.n[0]}`} loading="lazy" onError={hideBroken} />
                    <div className="dish-chips">
                      <span>{kcal} kcal</span>
                      <span>Costo {money(cost)} por porción</span>
                      <span>Preparación {f.p} min</span>
                      <span>Cocción {f.c} min</span>
                      {f.r > 0 && <span>Reposo {f.r} min</span>}
                    </div>
                    {f.d[0] && <p>{f.d[0]}</p>}
                    <div className="recipe-read grid2">
                      <div>
                        <h4>Ingredientes por porción</h4>
                        <ul className="ing">
                          {dish.i.map(([k, q]) => <li key={k}><span>{catalog.ingredients[k]?.[0] || k}</span><span>{q} {UNIT[catalog.ingredients[k]?.[3]] || ''}</span></li>)}
                        </ul>
                      </div>
                      <div>
                        <h4>Preparación</h4>
                        {steps.length > 0 ? <ol>{steps.map((x, i) => <li key={i}>{x}</li>)}</ol> : <p className="mute">Todavía no tiene pasos cargados.</p>}
                      </div>
                    </div>
                    {missing.length > 0 && <p className="err">Sin dato calórico: {missing.map((k) => catalog.ingredients[k]?.[0] || k).join(', ')}. Cargalo en Insumos.</p>}
                    <button className="btn sm" onClick={() => setEditing(editing === id ? '' : id)}>{editing === id ? 'Cerrar edición' : 'Editar ficha'}</button>

                    {editing === id && (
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
                        <p className="mute">Para que se publique en el sitio, tocá «Guardar fichas» abajo.</p>
                      </div>
                    )}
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
