import { useEffect, useState } from 'react';
import { LINES, DESSERTS, SEASONS } from '@shared/constants.js';
import { dishKcal } from '@shared/nutrition.js';
import { ALLERGEN_KEYS } from '@shared/allergens.js';
import { ALLERGEN_SHORT } from '@shared/dishAllergens.js';
import { admin, shrinkImage } from '../../lib/adminApi.js';

const SEASON_LABEL = { ver: 'Verano', oto: 'Otoño', inv: 'Invierno', pri: 'Primavera' };
const KEY_LABEL = { vegano: 'Vegano', vegetariano: 'Vegetariano', carne: 'Carne', pescado: 'Pescado', lactosa: 'Sin lactosa', gluten: 'Sin gluten', full: 'Sin restricciones' };
const COURSES = { ent: 'Entrada', main: 'Principal', pos: 'Postre' };
const CUISINES = ['Argentina', 'Italiana', 'De autor', 'Mediterránea', 'Parrilla'];
const UNIT = { g: 'g', ml: 'ml', u: 'u.' };
const LANGS = ['Español', 'English', 'Italiano'];

const aiError = (e) => (e.message === 'ai_off' ? 'La IA no está activada: falta cargar OPENAI_API_KEY en el servidor.'
  : e.message === 'ai_error' ? 'OpenAI rechazó el pedido. Revisá la clave y el saldo de la cuenta.'
  : e.message === 'rate' ? 'Muchas solicitudes seguidas. Esperá un rato.' : 'No se pudo completar. Revisá los datos e intentá de nuevo.');

/** Nueva receta: el chef la escribe (o la dicta), la IA la corrige, calcula calorías, y al aprobar se publica en la web. */
export default function RecipeAI({ onDone }) {
  const [open, setOpen] = useState(false);
  const [env, setEnv] = useState(null); // { catalog, costs }
  const [slot, setSlot] = useState({ season: 'ver', course: 'main', key: 'carne' });
  const [cuisine, setCuisine] = useState(CUISINES[0]);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState('');
  const [prop, setProp] = useState(null);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState('');

  useEffect(() => { if (open) Promise.all([admin.catalog(), admin.costs()]).then(([catalog, costs]) => setEnv({ catalog, costs })); }, [open]);

  const keys = slot.course === 'pos' ? DESSERTS : LINES;
  const setSlotPart = (patch) => setSlot((s) => {
    const n = { ...s, ...patch };
    const list = n.course === 'pos' ? DESSERTS : LINES;
    return list.includes(n.key) ? n : { ...n, key: list[0] };
  });
  const current = env?.catalog.menus[slot.season][slot.course][slot.key]?.n[0] || '';
  const pick = async (file) => { if (file) setPhoto(await shrinkImage(file, 1400)); };

  const correct = async () => {
    setBusy('ai'); setMsg(''); setOk(''); setProp(null);
    try { setProp(await admin.aiRecipe({ ...slot, cuisine, text, ...(photo ? { photo } : {}) })); } catch (e) { setMsg(aiError(e)); } finally { setBusy(''); }
  };
  const edit = (fn) => setProp((p) => { const n = structuredClone(p); fn(n); return n; });
  const kcal = prop && env ? dishKcal(prop.dish.i, { ingredients: { ...env.catalog.ingredients, ...prop.ingredientsNew } }, { ...env.costs.kcal, ...prop.kcalNew }) : null;
  const nameOf = (k) => prop.ingredientsNew[k]?.[0] || env.catalog.ingredients[k]?.[0] || k;
  const unitOf = (k) => prop.ingredientsNew[k]?.[3] || env.catalog.ingredients[k]?.[3];

  const publish = async () => {
    setBusy('pub'); setMsg('');
    try {
      const used = new Set(prop.dish.i.map(([k]) => k));
      await admin.publishRecipe({
        ...slot, dish: prop.dish, info: { ...prop.info, s: prop.info.s.filter((x) => x.trim()) },
        ingredientsNew: Object.fromEntries(Object.entries(prop.ingredientsNew).filter(([k]) => used.has(k))),
        kcalNew: Object.fromEntries(Object.entries(prop.kcalNew).filter(([k]) => used.has(k))),
        ...(photo ? { photo } : {}),
      });
      setOk(`«${prop.dish.n[0]}» quedó publicado en la web (${SEASON_LABEL[slot.season]} · ${COURSES[slot.course]} · ${KEY_LABEL[slot.key]}).`);
      setProp(null); setText(''); setPhoto('');
      onDone?.();
    } catch { setMsg('No se pudo publicar. Revisá los datos.'); } finally { setBusy(''); }
  };
  const restore = async () => {
    if (!confirm(`¿Quitar «${current}» y volver al plato original de esta casilla? También se borra su foto subida.`)) return;
    await admin.restoreRecipe(slot); setOk('La casilla volvió al plato original.'); setEnv(null); onDone?.();
    Promise.all([admin.catalog(), admin.costs()]).then(([catalog, costs]) => setEnv({ catalog, costs }));
  };

  if (!open) return <button className="btn gold" onClick={() => setOpen(true)}>Nueva receta con IA</button>;

  return (
    <div className="card recipe-ai">
      <div className="row-between"><h3>Nueva receta con IA</h3><button className="btn sm" onClick={() => setOpen(false)}>Cerrar</button></div>
      <p className="mute">Escribí la receta como te salga. La IA la corrige, arma ingredientes por porción, tiempos, alérgenos y calorías. Si te gusta, la aprobás y se publica en la web.</p>
      <div className="fee-row wide">
        <label className="field"><span>Estación</span><select value={slot.season} onChange={(e) => setSlotPart({ season: e.target.value })}>{SEASONS.map((s) => <option key={s} value={s}>{SEASON_LABEL[s]}</option>)}</select></label>
        <label className="field"><span>Categoría</span><select value={slot.course} onChange={(e) => setSlotPart({ course: e.target.value })}>{Object.entries(COURSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="field"><span>Línea</span><select value={slot.key} onChange={(e) => setSlotPart({ key: e.target.value })}>{keys.map((k) => <option key={k} value={k}>{KEY_LABEL[k]}</option>)}</select></label>
        <label className="field"><span>Cocina</span><select value={cuisine} onChange={(e) => setCuisine(e.target.value)}>{CUISINES.map((c) => <option key={c}>{c}</option>)}</select></label>
      </div>
      {current && <p className="mute">Esta casilla hoy tiene «{current}». Al publicar, se reemplaza.</p>}

      <label className="field"><span>Tu receta</span>
        <textarea style={{ minHeight: 150 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ej.: milanesa de pollo napolitana, pechuga fina, pan rallado con ajo y perejil, salsa de tomate, muzzarella…" /></label>
      <div className="actions">
        <label className="btn">Sacar foto del plato<input type="file" accept="image/*" capture="environment" hidden onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} /></label>
        <label className="btn">Elegir foto<input type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} /></label>
        {photo && <button className="btn sm" onClick={() => setPhoto('')}>Quitar foto</button>}
      </div>
      {photo && <img className="dish-photo big" src={`data:image/jpeg;base64,${photo}`} alt="Foto del plato" />}
      <div className="actions">
        <button className="btn gold" disabled={busy || text.trim().length < 10} onClick={correct}>{busy === 'ai' ? 'La IA está trabajando…' : 'Corregir con la IA'}</button>
        {current && <button className="btn danger" onClick={restore}>Quitar este plato (volver al original)</button>}
      </div>
      {msg && <p className="err" role="alert">{msg}</p>}
      {ok && <p className="mute" role="status">{ok}</p>}

      {prop && env && (
        <div className="stack ai-result">
          <h4>Propuesta para revisar</h4>
          {prop.notes.length > 0 && <ul className="ai-notes">{prop.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}
          {LANGS.map((l, i) => (
            <label className="field" key={l}><span>Nombre · {l}</span><input value={prop.dish.n[i]} onChange={(e) => edit((p) => { p.dish.n[i] = e.target.value; })} /></label>
          ))}
          {LANGS.map((l, i) => (
            <label className="field" key={l}><span>Descripción · {l}</span><textarea style={{ minHeight: 90 }} value={prop.info.d[i]} onChange={(e) => edit((p) => { p.info.d[i] = e.target.value; })} /></label>
          ))}
          <div>
            <p className="label">Ingredientes por porción</p>
            <ul className="ing ing-edit">
              {prop.dish.i.map(([k, q], idx) => (
                <li key={k}>
                  <span>{nameOf(k)}{prop.ingredientsNew[k] ? ' (nuevo)' : ''}</span>
                  <span><input type="number" min="0" step="any" value={q} onChange={(e) => edit((p) => { p.dish.i[idx][1] = Math.max(0.1, Number(e.target.value) || 0.1); })} /> {UNIT[unitOf(k)]}</span>
                  <button type="button" className="btn sm" aria-label={`Quitar ${nameOf(k)}`} onClick={() => edit((p) => { p.dish.i.splice(idx, 1); })} disabled={prop.dish.i.length < 2}>Quitar</button>
                </li>
              ))}
            </ul>
          </div>
          <div className="dish-chips"><span>≈ {kcal.kcal} kcal por porción</span>{kcal.missing.length > 0 && <span className="err">Sin dato calórico: {kcal.missing.join(', ')}</span>}</div>
          <div className="fee-row wide">
            <label className="field"><span>Preparación (min)</span><input type="number" min="0" value={prop.info.p} onChange={(e) => edit((p) => { p.info.p = Math.max(0, Number(e.target.value) || 0); })} /></label>
            <label className="field"><span>Cocción (min)</span><input type="number" min="0" value={prop.info.c} onChange={(e) => edit((p) => { p.info.c = Math.max(0, Number(e.target.value) || 0); })} /></label>
            <label className="field"><span>Reposo (min)</span><input type="number" min="0" value={prop.info.r} onChange={(e) => edit((p) => { p.info.r = Math.max(0, Number(e.target.value) || 0); })} /></label>
          </div>
          <label className="field"><span>Receta corregida, un paso por línea</span>
            <textarea style={{ minHeight: 170 }} value={prop.info.s.join('\n')} onChange={(e) => edit((p) => { p.info.s = e.target.value.split('\n'); })} /></label>
          <div>
            <p className="label">Alérgenos que declara el plato</p>
            <div className="idea-chips">{ALLERGEN_KEYS.map((a) => (
              <button type="button" key={a} className="btn sm" aria-pressed={prop.dish.a.includes(a)} onClick={() => edit((p) => { p.dish.a = p.dish.a.includes(a) ? p.dish.a.filter((x) => x !== a) : [...p.dish.a, a]; })}>{ALLERGEN_SHORT[a][0]}</button>
            ))}</div>
            <p className="mute">Revisalos siempre: la IA puede equivocarse y son datos de seguridad para el cliente.</p>
          </div>
          <div className="save-bar">
            <button className="btn gold" disabled={busy || prop.dish.n.some((n) => !n.trim()) || prop.info.d.some((n) => !n.trim())} onClick={publish}>{busy === 'pub' ? 'Publicando…' : 'Aprobar y publicar en la web'}</button>
            <button className="btn" onClick={() => setProp(null)}>Descartar</button>
          </div>
        </div>
      )}
    </div>
  );
}
