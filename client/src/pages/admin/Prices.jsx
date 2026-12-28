import { useEffect, useState } from 'react';
import { FORMATS, SEASONS, personsMax, personsMin } from '@shared/constants.js';
import { admin, hours, money, range } from '../../lib/adminApi.js';
import { SaveNote, useSave } from './hooks.jsx';

const LABEL = { menu: 'Menú de estación', italian: 'Menú italiano', grill: 'Parrilla', diet: 'Dieta médica', fridge: 'Con los productos del cliente' };
const HELP = {
  italian: 'Menú italiano de 2 a 8 comensales: honorario por persona (valor de ejemplo, ajustalo). Los productos se suman aparte con el mismo margen que el menú de estación.',
  menu: 'Entrada, plato principal y postre por persona. Los productos se suman aparte (costo de compra más el margen de abajo).',
  grill: 'El valor base cubre hasta las personas incluidas e incluye cortes, guarniciones y carbón. Cada persona adicional suma el valor por persona; cada postre elegido suma el valor por postre.',
  diet: 'Honorario por persona; los productos se estiman con el valor fijo por persona de abajo.',
  fridge: 'Honorario fijo: los productos los pone el cliente.',
};
const EXAMPLE = { menu: 4, italian: 4, grill: 8, diet: 2, fridge: 4 };
const SEASON_LABEL = { ver: 'Verano', oto: 'Otoño', inv: 'Invierno', pri: 'Primavera' };
const num = (v) => (v === '' ? 0 : Number(v));

function Simulator({ zones, stamp }) {
  const [f, setF] = useState({ format: 'menu', persons: 4, zone: zones[0]?.id || '', season: 'ver' });
  const [r, setR] = useState(null);
  useEffect(() => {
    if (!f.zone) return undefined;
    let live = true;
    const max = personsMax(f.format);
    admin.simulate({ ...f, persons: Math.max(personsMin(f.format), Math.min(f.persons, max)) }).then((x) => live && setR(x)).catch(() => live && setR(null));
    return () => { live = false; };
  }, [f, stamp]);
  const max = personsMax(f.format);
  const persons = Math.max(personsMin(f.format), Math.min(f.persons, max));
  const hourly = (n) => (r ? (n / (r.plan.totalMin / 60)) : 0);
  const pass = f.format === 'menu' || f.format === 'italian' || f.format === 'diet';

  return (
    <div className="card">
      <h3>Simulador de rentabilidad</h3>
      <p className="mute">Usa las tarifas guardadas y los precios cargados en Insumos. El tiempo no entra en el precio: se muestra solo para ver cuánto rinde cada servicio por hora.</p>
      <div className="inline-form">
        <select value={f.format} onChange={(e) => setF({ ...f, format: e.target.value })}>{FORMATS.map((k) => <option key={k} value={k}>{LABEL[k]}</option>)}</select>
        <input type="number" min="1" max={max} value={persons} onChange={(e) => setF({ ...f, persons: Math.max(1, num(e.target.value)) })} aria-label="Comensales" />
        <select value={f.zone} onChange={(e) => setF({ ...f, zone: e.target.value })}>{zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}</select>
        <select value={f.season} onChange={(e) => setF({ ...f, season: e.target.value })}>{SEASONS.map((s) => <option key={s} value={s}>{SEASON_LABEL[s]}</option>)}</select>
      </div>
      {r && (
        <div className="table-wrap"><table>
          <tbody>
            <tr><td>Honorario (tu ganancia por el servicio)</td><td>{money(r.fee)}</td></tr>
            <tr><td>Costo de los productos (de más barato a más caro)</td><td>{range(r.cost.min, r.cost.max)}</td></tr>
            {pass && <tr><td>Productos que se le cobran</td><td>{range(r.materials.min, r.materials.max)}</td></tr>}
            <tr><td>Movilidad (se cobra igual que lo que cuesta)</td><td>{money(r.travel)}</td></tr>
            {r.team.helpers > 0 && (
              <>
                <tr><td>Ayudantes: {r.team.helpers} × {r.team.hours} h de trabajo</td><td>{money(r.team.labor)}</td></tr>
                <tr><td>Ayudantes: Uber de ida y vuelta</td><td>{money(r.team.uber)}</td></tr>
                <tr><td>Ayudantes: seguro del día (accidentes in itinere)</td><td>{money(r.team.insurance)}</td></tr>
                <tr><td>Costo total de los ayudantes {r.team.charged ? '(se suma al total del cliente)' : '(lo asumís vos, no se cobra)'}</td><td>{money(r.team.total)}</td></tr>
              </>
            )}
            <tr><td><strong>Total que paga el cliente</strong></td><td><strong>{range(r.total.min, r.total.max)}</strong></td></tr>
            <tr><td><strong>Te queda</strong> (honorario{f.format === 'menu' || f.format === 'italian' ? ' + margen de productos' : f.format === 'grill' ? ' − costo de la carne y guarniciones' : ''})</td><td><strong>{range(Math.min(r.net.worst, r.net.best), Math.max(r.net.worst, r.net.best))}</strong></td></tr>
            <tr><td>Duración estimada del servicio</td><td>{hours(r.plan.totalMin)}</td></tr>
            <tr><td>Ingreso estimado por hora</td><td>{range(Math.min(hourly(r.net.worst), hourly(r.net.best)), Math.max(hourly(r.net.worst), hourly(r.net.best)))}</td></tr>
          </tbody>
        </table></div>
      )}
    </div>
  );
}

export default function Prices() {
  const [p, setP] = useState(null);
  const [state, run] = useSave();
  useEffect(() => { admin.pricing().then(setP); }, []);
  if (!p) return null;

  const set = (path, value) => setP((cur) => { const n = structuredClone(cur); let o = n; path.slice(0, -1).forEach((k) => { o = o[k]; }); o[path.at(-1)] = value; return n; });
  const zone = (i, k, v) => setP((cur) => ({ ...cur, zones: cur.zones.map((z, j) => (j === i ? { ...z, [k]: v } : z)) }));
  const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'zona';
  const addZone = () => setP((cur) => ({ ...cur, zones: [...cur.zones, { id: `zona-${Date.now().toString(36)}`, name: 'Nueva zona', km: 10 }] }));
  const save = () => run(() => admin.savePricing({ ...p, zones: p.zones.map((z) => ({ ...z, id: z.id.startsWith('zona-') ? slug(z.name) + '-' + z.id.slice(5) : z.id })) })).then(() => admin.pricing().then(setP)).catch(() => {});
  const reset = async () => { if (confirm('¿Volver a las tarifas de ejemplo?')) setP(await admin.resetPricing()); };
  const field = (k, key, label, min = 0) => (
    <label className="field"><span>{label}</span><input type="number" min={min} value={p.fee[k][key]} onChange={(e) => set(['fee', k, key], num(e.target.value))} /></label>
  );

  return (
    <section className="admin-sec">
      <div className="card">
        <h3>Honorarios</h3>
        <p className="mute">Se cobra por persona y por plato, no por tiempo. Honorario = base + por persona × (comensales − incluidos).</p>
        <div className="fees">
          {FORMATS.map((k) => (
            <div className="fee-row wide" key={k}><strong>{LABEL[k]}</strong>
              <p className="mute help">{HELP[k]}</p>
              <p className="help fee-example">Ejemplo con {EXAMPLE[k]} comensales: <strong>{money(p.fee[k].base + p.fee[k].perPerson * Math.max(0, EXAMPLE[k] - p.fee[k].included))}</strong>{p.fee[k].base === 0 ? ' · Base en 0 significa sin cargo fijo: se cobra solo por persona.' : ` · La base (${money(p.fee[k].base)}) se cobra siempre${p.fee[k].included ? ` y cubre hasta ${p.fee[k].included} personas` : ''}.`}</p>
              {field(k, 'base', 'Base')}
              {field(k, 'perPerson', 'Por persona')}
              {field(k, 'included', 'Personas incluidas en la base')}
              {k === 'grill' && field(k, 'dessert', 'Por postre elegido')}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Productos</h3>
        <div className="fee-row">
          <label className="field"><span>Margen sobre el costo de compra (%)</span><input type="number" min="0" max="200" value={p.materials.markupPct} onChange={(e) => set(['materials', 'markupPct'], num(e.target.value))} /></label>
          <label className="field"><span>Dieta médica: productos por persona</span><input type="number" min="0" value={p.materials.dietPerPerson} onChange={(e) => set(['materials', 'dietPerPerson'], num(e.target.value))} /></label>
        </div>
        <div className="fee-row">
          <label className="field"><span>Menú infantil: honorario por plato</span><input type="number" min="0" value={p.kids?.perDish ?? 0} onChange={(e) => set(['kids', 'perDish'], num(e.target.value))} /></label>
        </div>
        <p className="mute">El menú infantil se cobra por plato (honorario) más los productos con el margen de arriba; sus ingredientes se cargan en Insumos.</p>
        <p className="mute">El margen cubre mermas, hielo y el traslado de la mercadería. Los costos de compra se cargan en Insumos.</p>
      </div>

      <div className="card">
        <h3>Ayudantes de cocina</h3>
        <p className="mute">Según los comensales: hasta {p.team.soloMax} vas solo; de {p.team.soloMax + 1} a {p.team.oneMax} con 1 ayudante; de {p.team.oneMax + 1} en adelante con 2. Cada ayudante suma sus horas de trabajo (llegada, servicio y limpieza, redondeado hacia arriba a la hora), su Uber de ida y vuelta (igual que el tuyo, según la zona) y el seguro del día.</p>
        <div className="fee-row">
          <label className="field"><span>Hasta cuántos comensales vas solo</span><input type="number" min="0" max="20" value={p.team.soloMax} onChange={(e) => set(['team', 'soloMax'], num(e.target.value))} /></label>
          <label className="field"><span>Hasta cuántos comensales con 1 ayudante</span><input type="number" min="0" max="20" value={p.team.oneMax} onChange={(e) => set(['team', 'oneMax'], num(e.target.value))} /></label>
        </div>
        <div className="fee-row">
          <label className="field"><span>Pago por hora de cada ayudante</span><input type="number" min="0" value={p.team.hourly} onChange={(e) => set(['team', 'hourly'], num(e.target.value))} /></label>
          <label className="field"><span>Seguro por día de cada ayudante (accidentes in itinere)</span><input type="number" min="0" value={p.team.insurancePerDay} onChange={(e) => set(['team', 'insurancePerDay'], num(e.target.value))} /></label>
        </div>
        <label className="field inline"><input type="checkbox" checked={p.team.charge} onChange={(e) => set(["team", "charge"], e.target.checked)} /><span>Sumar el costo de los ayudantes al total que paga el cliente</span></label>
        <p className="mute">Si lo desactivás, el costo de los ayudantes lo asumís vos y baja tu ganancia en el simulador.</p>
      </div>

      <div className="card">
        <h3>Traslado (Uber ida y vuelta)</h3>
        <div className="fee-row">
          <label className="field"><span>Por km</span><input type="number" min="0" value={p.travel.perKm} onChange={(e) => set(['travel', 'perKm'], num(e.target.value))} /></label>
          <label className="field"><span>Mínimo</span><input type="number" min="0" value={p.travel.minimum} onChange={(e) => set(['travel', 'minimum'], num(e.target.value))} /></label>
        </div>
      </div>

      <div className="card">
        <div className="row-between"><h3>Zonas</h3><button className="btn sm" onClick={addZone}>Agregar zona</button></div>
        <div className="stack">
          {p.zones.map((z, i) => (
            <div className="zone-row" key={z.id}>
              <input type="text" value={z.name} onChange={(e) => zone(i, 'name', e.target.value)} aria-label="Nombre" />
              <input type="number" min="0" value={z.km} onChange={(e) => zone(i, 'km', num(e.target.value))} aria-label="Km (solo ida)" />
              <button className="link" onClick={() => setP((cur) => ({ ...cur, zones: cur.zones.filter((_, j) => j !== i) }))} disabled={p.zones.length < 2}>Quitar</button>
            </div>
          ))}
        </div>
        <p className="mute">Kilómetros solo de ida desde tu punto de partida.</p>
      </div>

      <div className="save-bar"><button className="btn gold" onClick={save}>Guardar tarifas</button><button className="btn" onClick={reset}>Restablecer</button><SaveNote state={state} /></div>

      <Simulator zones={p.zones} stamp={state} />
    </section>
  );
}
