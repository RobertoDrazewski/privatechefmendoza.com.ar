import { useEffect, useState } from 'react';
import { admin } from '../../lib/adminApi.js';
import { LINES, DESSERTS, SEASONS } from '@shared/constants.js';
import { SaveNote, useSave } from './hooks.jsx';

const SEASON_LABEL = { ver: 'Verano', oto: 'Otoño', inv: 'Invierno', pri: 'Primavera' };
const KEY_LABEL = { vegano: 'Vegano', vegetariano: 'Vegetariano', carne: 'Carne', pescado: 'Pescado', lactosa: 'Sin lactosa', gluten: 'Sin gluten', full: 'Sin restricciones' };
const COURSES = [['ent', 'Entrada', LINES], ['main', 'Principal', LINES], ['pos', 'Postre', DESSERTS]];
const UNIT = { g: 'g', ml: 'ml', u: 'u.' };
const CATS = { v: 'Verdulería', c: 'Carnicería', p: 'Pescadería', l: 'Lácteos', a: 'Almacén' };

export default function Menus() {
  const [cat, setCat] = useState(null);
  const [season, setSeason] = useState('ver');
  const [open, setOpen] = useState('');
  const [newIng, setNewIng] = useState({ es: '', en: '', it: '', unit: 'g', cat: 'v' });
  const [state, run] = useSave();
  useEffect(() => { admin.catalog().then(setCat); }, []);
  if (!cat) return null;

  const edit = (fn) => setCat((cur) => { const n = structuredClone(cur); fn(n); return n; });
  const dish = (n, course, key) => n.menus[season][course][key];
  const ingName = (k) => cat.ingredients[k]?.[0] ?? k;
  const ingOptions = Object.keys(cat.ingredients).sort((a, b) => ingName(a).localeCompare(ingName(b), 'es'));

  const addIngredient = () => {
    const key = newIng.es.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    if (!key || cat.ingredients[key]) return;
    edit((n) => { n.ingredients[key] = [newIng.es, newIng.en || newIng.es, newIng.it || newIng.es, newIng.unit, newIng.cat]; });
    setNewIng({ es: '', en: '', it: '', unit: 'g', cat: 'v' });
  };
  const save = () => run(() => admin.saveCatalog(cat)).catch(() => {});
  const reset = async () => { if (confirm('¿Volver a los menús originales? Se pierden tus cambios.')) setCat(await admin.resetCatalog()); };

  return (
    <section className="admin-sec">
      <div className="tabs">{SEASONS.map((s) => <button key={s} aria-pressed={season === s} onClick={() => setSeason(s)}>{SEASON_LABEL[s]}</button>)}</div>

      {COURSES.map(([course, title, keys]) => (
        <div className="stack" key={course}>
          <p className="label">{title}</p>
          {keys.map((key) => {
            const id = `${season}-${course}-${key}`;
            const d = dish(cat, course, key);
            return (
              <article className="card dish" key={id}>
                <button className="dish-head menu-head" onClick={() => setOpen(open === id ? '' : id)} aria-expanded={open === id}>
                  <strong>{KEY_LABEL[key]}</strong><span className="mute">{d.n[0]}</span>
                </button>
                {open === id && (
                  <div className="fields">
                    {['Español', 'English', 'Italiano'].map((lang, i) => (
                      <label className="field" key={lang}><span>{lang}</span>
                        <input type="text" value={d.n[i]} onChange={(e) => edit((n) => { dish(n, course, key).n[i] = e.target.value; })} /></label>
                    ))}
                    <p className="label">Ingredientes por persona</p>
                    {d.i.map(([k, q], j) => (
                      <div className="ing-row" key={j}>
                        <select value={k} onChange={(e) => edit((n) => { dish(n, course, key).i[j][0] = e.target.value; })}>
                          {ingOptions.map((o) => <option key={o} value={o}>{ingName(o)}</option>)}
                        </select>
                        <input type="number" min="1" value={q} onChange={(e) => edit((n) => { dish(n, course, key).i[j][1] = Number(e.target.value) || 1; })} />
                        <span className="mute">{UNIT[cat.ingredients[k]?.[3]]}</span>
                        <button className="link" onClick={() => edit((n) => { dish(n, course, key).i.splice(j, 1); })}>Quitar</button>
                      </div>
                    ))}
                    <button className="btn sm" onClick={() => edit((n) => { dish(n, course, key).i.push([ingOptions[0], 10]); })}>Agregar ingrediente</button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ))}

      <div className="card">
        <h3>Nuevo ingrediente</h3>
        <div className="fields">
          {[['es', 'Español'], ['en', 'English'], ['it', 'Italiano']].map(([k, l]) => (
            <label className="field" key={k}><span>{l}</span><input type="text" value={newIng[k]} onChange={(e) => setNewIng({ ...newIng, [k]: e.target.value })} /></label>
          ))}
          <div className="inline-form">
            <select value={newIng.unit} onChange={(e) => setNewIng({ ...newIng, unit: e.target.value })}><option value="g">gramos</option><option value="ml">mililitros</option><option value="u">unidades</option></select>
            <select value={newIng.cat} onChange={(e) => setNewIng({ ...newIng, cat: e.target.value })}>{Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <button className="btn sm" onClick={addIngredient} disabled={!newIng.es.trim()}>Crear</button>
          </div>
        </div>
      </div>

      <div className="save-bar"><button className="btn gold" onClick={save}>Guardar menús</button><button className="btn" onClick={reset}>Restablecer</button><SaveNote state={state} /></div>
    </section>
  );
}
