import { useEffect, useState } from 'react';
import { KCAL } from '@shared/nutrition.js';
import { DEFAULT_PRICES } from '@shared/costs.js';
import { CATEGORIES } from '@shared/ingredients.js';
import { WINES } from '@shared/wines.js';
import { admin } from '../../lib/adminApi.js';
import { SaveNote, useSave } from './hooks.jsx';

const CATS = { v: 'Verdulería y frutas', c: 'Carnicería', p: 'Pescadería', l: 'Lácteos y huevos', a: 'Almacén', b: 'Vinos y bebidas' };
const PER = { g: 'por kg', ml: 'por litro', u: 'por unidad' };
const num = (v) => (v === '' ? 0 : Math.max(0, Number(v)));
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function Supplies() {
  const [data, setData] = useState(null);
  const [draft, setDraft] = useState({ name: '', cats: [], phone: '', address: '', notes: '' });
  const [state, run] = useSave();
  useEffect(() => { Promise.all([admin.costs(), admin.catalog()]).then(([costs, catalog]) => setData({ costs, catalog })); }, []);
  if (!data) return null;
  const { costs, catalog } = data;
  const edit = (fn) => setData((cur) => { const n = structuredClone(cur); fn(n.costs); return n; });
  const save = () => run(() => admin.saveCosts(costs)).catch(() => {});
  const reset = async () => { if (confirm('¿Volver a los precios de ejemplo? Se pierden tus precios y proveedores.')) setData({ ...data, costs: await admin.resetCosts() }); };
  const toggle = (cats, c) => (cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c]);
  const addSupplier = () => {
    const id = `${slug(draft.name) || 'proveedor'}-${Date.now().toString(36)}`;
    edit((c) => { c.suppliers.push({ ...draft, id }); });
    setDraft({ name: '', cats: [], phone: '', address: '', notes: '' });
  };

  return (
    <section className="admin-sec">
      <div className="card">
        <h3>Proveedores</h3>
        <div className="stack">
          {costs.suppliers.map((s, i) => (
            <div className="supplier" key={s.id}>
              <div className="row-between"><strong>{s.name}</strong><button className="link" onClick={() => edit((c) => { c.suppliers.splice(i, 1); })}>Quitar</button></div>
              <p className="mute">{s.cats.map((c) => CATS[c]).join(' · ') || 'Sin rubros'}</p>
              <p className="mute">{[s.phone, s.address].filter(Boolean).join(' · ')}</p>
              {s.notes && <p className="mute">{s.notes}</p>}
            </div>
          ))}
          {!costs.suppliers.length && <p className="mute">Todavía no cargaste proveedores.</p>}
        </div>
        <div className="fields">
          <label className="field"><span>Nombre</span><input type="text" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
          <div className="chips">
            {[...CATEGORIES, 'b'].map((c) => <button key={c} type="button" className="chip" aria-pressed={draft.cats.includes(c)} onClick={() => setDraft({ ...draft, cats: toggle(draft.cats, c) })}>{CATS[c]}</button>)}
          </div>
          <div className="fee-row">
            <label className="field"><span>Teléfono</span><input type="text" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} /></label>
            <label className="field"><span>Dirección</span><input type="text" value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} /></label>
          </div>
          <label className="field"><span>Notas (días, horarios, condiciones)</span><input type="text" value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} /></label>
          <button className="btn sm" onClick={addSupplier} disabled={!draft.name.trim()}>Agregar proveedor</button>
        </div>
      </div>

      <div className="card">
        <h3>Vinos de Mendoza</h3>
        <p className="mute">Escribí la etiqueta concreta que le pedís a tu proveedor, lo que te cuesta cada botella y el precio al que la ofrecés. El cliente solo ve el precio en el último paso de la reserva.</p>
        <div className="price-head mute"><span>Vino y etiqueta</span><span>Costo por botella</span><span>Precio de venta</span></div>
        {WINES.map((w) => (
          <div className="wine-edit" key={w.id}>
            <span><strong>{w.n[0]}</strong> <small className="mute">{w.z[0]}</small></span>
            <input type="text" aria-label={`Etiqueta de ${w.n[0]}`} placeholder="Etiqueta (bodega y línea)" value={costs.wines[w.id]?.label || ''} onChange={(e) => edit((c) => { c.wines[w.id].label = e.target.value; })} />
            <input type="url" aria-label={`Foto de ${w.n[0]}`} placeholder="Foto (dirección de la imagen, opcional)" value={costs.wines[w.id]?.img || ''} onChange={(e) => edit((c) => { c.wines[w.id].img = e.target.value; })} />
            <div className="price-row">
              <input type="number" min="0" aria-label={`Costo de ${w.n[0]}`} value={costs.wines[w.id]?.cost ?? 0} onChange={(e) => edit((c) => { c.wines[w.id].cost = num(e.target.value); })} />
              <input type="number" min="0" aria-label={`Precio de ${w.n[0]}`} value={costs.wines[w.id]?.price ?? 0} onChange={(e) => edit((c) => { c.wines[w.id].price = num(e.target.value); })} />
            </div>
          </div>
        ))}
      </div>

      {CATEGORIES.map((cat) => {
        const items = Object.entries(catalog.ingredients).filter(([, v]) => v[4] === cat).sort((a, b) => a[1][0].localeCompare(b[1][0], 'es'));
        if (!items.length) return null;
        return (
          <div className="card" key={cat}>
            <h3>{CATS[cat]}</h3>
            <div className="price-head mute"><span>Ingrediente</span><span>Precio de compra</span><span>kcal por 100</span></div>
            {items.map(([k, v]) => (
              <div className="price-row" key={k}>
                <span>{v[0]} <small className="mute">{PER[v[3]]}</small></span>
                <input type="number" min="0" aria-label={`Precio de ${v[0]}`} value={costs.prices[k] ?? 0} onChange={(e) => edit((c) => { c.prices[k] = num(e.target.value); })} />
                <input type="number" min="0" aria-label={`Calorías de ${v[0]}`} value={costs.kcal[k] ?? KCAL[k] ?? ''} placeholder="—" onChange={(e) => edit((c) => { if (e.target.value === '') delete c.kcal[k]; else c.kcal[k] = num(e.target.value); })} />
              </div>
            ))}
          </div>
        );
      })}
      <p className="mute">Los precios de ejemplo ({Object.keys(DEFAULT_PRICES).length} productos y los vinos) son una referencia: reemplazalos por los de tus proveedores. Las calorías son por 100 g o 100 ml (por unidad en los productos «por unidad»).</p>

      <div className="save-bar"><button className="btn gold" onClick={save}>Guardar insumos</button><button className="btn" onClick={reset}>Restablecer</button><SaveNote state={state} /></div>
    </section>
  );
}
