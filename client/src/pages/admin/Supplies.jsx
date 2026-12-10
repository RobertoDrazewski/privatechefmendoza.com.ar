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
  const [supplier, setSupplier] = useState({ updated: 0, items: [] });
  const [upMsg, setUpMsg] = useState('');
  useEffect(() => { admin.supplier().then(setSupplier).catch(() => {}); }, []);
  useEffect(() => { Promise.all([admin.costs(), admin.catalog()]).then(([costs, catalog]) => setData({ costs, catalog })); }, []);
  if (!data) return null;
  const { costs, catalog } = data;
  const edit = (fn) => setData((cur) => { const n = structuredClone(cur); fn(n.costs); return n; });
  const save = () => run(() => admin.saveCosts(costs)).catch(() => {});
  const reset = async () => { if (confirm('¿Volver a los precios de ejemplo? Se pierden tus precios y proveedores.')) setData({ ...data, costs: await admin.resetCosts() }); };
  const wineItems = supplier.items.filter((i) => i.kind === 'vino' || i.kind === 'espumante');
  const sellPrice = (cost) => Math.round((cost * (1 + (costs.wineMarkup ?? 10) / 100)) / 50) * 50;
  const pick = (id, label) => edit((c) => {
    c.wines[id].label = label;
    const it = wineItems.find((i) => i.name === label);
    if (it) { c.wines[id].code = it.code; c.wines[id].cost = it.price; c.wines[id].price = sellPrice(it.price); }
  });
  const repriceAll = () => edit((c) => { for (const id of Object.keys(c.wines)) c.wines[id].price = sellPrice(c.wines[id].cost); });
  const refreshCosts = () => edit((c) => {
    for (const id of Object.keys(c.wines)) {
      const it = wineItems.find((i) => i.code === c.wines[id].code);
      if (it) { c.wines[id].cost = it.price; c.wines[id].price = sellPrice(it.price); }
    }
  });
  const upload = async (files) => {
    setUpMsg('Leyendo…');
    try {
      for (const f of files) {
        const b64 = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(f); });
        await admin.uploadSupplier(b64);
      }
      setSupplier(await admin.supplier());
      setUpMsg('Lista actualizada. Usá «Actualizar costos desde la lista» y guardá.');
    } catch { setUpMsg('No pude leer ese PDF: tiene que ser la lista de precios del proveedor.'); }
  };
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
        <h3>Cervezas artesanales</h3>
        <p className="mute">Las cervezas que el cliente puede sumar a su reserva (menú italiano y demás servicios). Cargá nombre, cervecería, costo y precio de venta; el logo es la dirección de la imagen (por ejemplo /beers/barraca.png). Mientras la lista esté vacía, la opción no aparece en la reserva.</p>
        <div className="stack">
          {(costs.beers || []).map((be, i) => (
            <div className="fee-row wide" key={be.id}>
              <label className="field"><span>Nombre</span><input value={be.name} onChange={(e) => edit((c) => { c.beers[i].name = e.target.value; })} /></label>
              <label className="field"><span>Cervecería</span><input value={be.brand} onChange={(e) => edit((c) => { c.beers[i].brand = e.target.value; })} /></label>
              <label className="field"><span>Estilo</span><input value={be.style} onChange={(e) => edit((c) => { c.beers[i].style = e.target.value; })} /></label>
              <label className="field"><span>Descripción corta</span><input value={be.note} onChange={(e) => edit((c) => { c.beers[i].note = e.target.value; })} /></label>
              <label className="field"><span>Logo (dirección de la imagen)</span><input value={be.logo} onChange={(e) => edit((c) => { c.beers[i].logo = e.target.value; })} /></label>
              <label className="field"><span>Costo por botella</span><input type="number" min="0" value={be.cost} onChange={(e) => edit((c) => { c.beers[i].cost = num(e.target.value); })} /></label>
              <label className="field"><span>Precio de venta</span><input type="number" min="0" value={be.price} onChange={(e) => edit((c) => { c.beers[i].price = num(e.target.value); })} /></label>
              <button type="button" className="btn sm" onClick={() => edit((c) => { c.beers.splice(i, 1); })}>Quitar</button>
            </div>
          ))}
        </div>
        <button type="button" className="btn sm" onClick={() => edit((c) => { c.beers = [...(c.beers || []), { id: `cerveza-${Date.now().toString(36)}`, name: 'Nueva cerveza', brand: '', style: '', note: '', logo: '', cost: 0, price: 0 }]; })}>Agregar cerveza</button>
      </div>

      <div className="card">
        <h3>Vinos de Mendoza</h3>
        <p className="mute">Subí los PDF de lista de precios de tu proveedor (vinos, espumantes) y elegí para cada estilo el vino real. El costo sale de la lista y el precio de venta suma el recargo por retiro en depósito. El cliente ve el vino y su foto; el precio solo aparece en el último paso de la reserva.</p>
        <div className="wine-tools">
          <label className="btn sm">
            Subir lista del proveedor (PDF)
            <input type="file" accept="application/pdf" multiple hidden onChange={(e) => { upload([...e.target.files]); e.target.value = ''; }} />
          </label>
          <label className="field inline"><span>Recargo sobre el costo (%)</span>
            <input type="number" min="0" max="200" value={costs.wineMarkup ?? 10} onChange={(e) => edit((c) => { c.wineMarkup = num(e.target.value); })} />
          </label>
          <button type="button" className="btn sm" onClick={repriceAll}>Recalcular precios de venta</button>
          <button type="button" className="btn sm" onClick={refreshCosts} disabled={!supplier.items.length}>Actualizar costos desde la lista</button>
        </div>
        <p className="mute">{supplier.items.length ? `Lista cargada: ${supplier.items.filter((i) => i.kind === 'vino').length} vinos, ${supplier.items.filter((i) => i.kind === 'espumante').length} espumantes, ${supplier.items.filter((i) => i.kind === 'bebida').length} bebidas${supplier.updated ? ` · ${new Date(supplier.updated).toLocaleDateString('es-AR')}` : ''}.` : 'Todavía no cargaste ninguna lista.'}{upMsg && ` ${upMsg}`}</p>
        <datalist id="supplier-wines">{wineItems.map((i) => <option key={i.code} value={i.name} />)}</datalist>
        <div className="wine-edit wine-head mute"><span>Estilo</span><span>Etiqueta (elegir de la lista)</span><span>Foto</span><span>Costo · Venta</span></div>
        {WINES.map((w) => (
          <div className="wine-edit" key={w.id}>
            <span><strong>{w.n[0]}</strong> <small className="mute">{w.z[0]}</small></span>
            <input type="text" list="supplier-wines" aria-label={`Etiqueta de ${w.n[0]}`} placeholder="Escribí para buscar en la lista" value={costs.wines[w.id]?.label || ''} onChange={(e) => pick(w.id, e.target.value)} />
            <input type="url" aria-label={`Foto de ${w.n[0]}`} placeholder="Dirección de la imagen (opcional)" value={costs.wines[w.id]?.img || ''} onChange={(e) => edit((c) => { c.wines[w.id].img = e.target.value; })} />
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
