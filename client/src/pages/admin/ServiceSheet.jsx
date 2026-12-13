import { useEffect, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { IDX } from '@shared/ingredients.js';
import { startersOf } from '@shared/constants.js';
import { ALLERGENS } from '@shared/allergens.js';
import { KIDS_DISHES, KIDS_ING } from '@shared/kids.js';
import { purchaseList } from '@shared/shopping.js';
import { wineOrder } from '@shared/wines.js';
import { beerOrder } from '@shared/beers.js';
import { FOCACCIA_PP, FOCACCIA_STEPS, ITALIAN_DISHES } from '@shared/italian.js';
import { ALLERGEN_SHORT, dishAllergens } from '@shared/dishAllergens.js';
import { BASE_CHECKLIST } from '@shared/checklist.js';
import { admin } from '../../lib/adminApi.js';

const COURSE = { ent: 'Entrada', main: 'Principal', pos: 'Postre' };
const LINE = { vegano: 'Vegano', vegetariano: 'Vegetariano', carne: 'Carne', pescado: 'Pescado', lactosa: 'Sin lactosa', gluten: 'Sin gluten', full: 'Sin restricciones' };
const SECTIONS = [['recipes', 'Recetas'], ['buy', 'Compras'], ['go', 'Antes de salir']];
const CATS = { v: 'Verdulería y frutas', c: 'Carnicería', p: 'Pescadería', l: 'Lácteos y huevos', a: 'Almacén' };

/** Casillas tildadas de una reserva. Se guardan en este celular, así sobreviven si se cierra la pantalla. */
function useChecks(code) {
  const key = `chef-hoja-${code}`;
  const [done, setDone] = useState(() => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } });
  const save = (next) => { setDone(next); try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* sin almacenamiento */ } };
  return [done, (id) => save({ ...done, [id]: !done[id] }), () => save({})];
}

function Check({ id, done, toggle, children }) {
  return (
    <label className={`chk${done[id] ? ' on' : ''}`}>
      <input type="checkbox" checked={!!done[id]} onChange={() => toggle(id)} />
      <span>{children}</span>
    </label>
  );
}

/** Platos elegidos en la reserva: [{ id, course, key, n, dish }] */
function pickedDishes(b, catalog) {
  const s = b.selection;
  const menu = catalog.menus[s.season];
  if (!menu) return [];
  const out = [];
  const add = (course, counts) => {
    for (const [key, n] of Object.entries(counts || {})) {
      if (n > 0 && menu[course]?.[key]) out.push({ id: `${s.season}-${course}-${key}`, course, key, n, dish: menu[course][key] });
    }
  };
  if (b.format === 'menu') { add('ent', startersOf(s)); add('main', s.lines); }
  if (b.format === 'menu' || b.format === 'grill') add('pos', s.desserts);
  return out;
}

function Recipes({ b, catalog, info }) {
  const s = b.selection;
  const dishes = pickedDishes(b, catalog);
  const kids = Object.entries(s.kids || {}).filter(([, n]) => n > 0);
  const ing = (k) => catalog.ingredients[k]?.[IDX.es] || k;
  return (
    <div className="stack">
      {dishes.map(({ id, course, key, n, dish }) => {
        const f = info?.[id];
        const alg = dishAllergens(dish.i, dish.a);
        return (
          <details className="sheet-dish" key={id}>
            <summary>
              <strong>{COURSE[course]} · {LINE[key]} × {n}</strong>
              <span>{dish.n[0]}</span>
            </summary>
            {alg.length > 0 && <p className="mute"><strong>Contiene:</strong> {alg.map((a) => ALLERGEN_SHORT[a][0]).join(', ')}.</p>}
            {f ? (
              <>
                <p className="mute">En casa: preparación previa {f.p} min · En lo del cliente: cocción {f.c} min{f.r ? ` · Reposo ${f.r} min` : ''} (tiempos para 2 porciones).</p>
                <ol className="steps">{f.s.filter(Boolean).map((t, i) => <li key={i}>{t}</li>)}</ol>
              </>
            ) : <p className="mute">Sin ficha de receta cargada.</p>}
            <p className="mute"><strong>Ingredientes por porción:</strong> {dish.i.map(([k, q]) => `${ing(k)} ${q}`).join(' · ')}</p>
          </details>
        );
      })}
      {b.format === 'italian' && (
        <details className="sheet-dish" open>
          <summary><strong>Focaccia × {b.persons}</strong><span>{ITALIAN_DISHES[0].n[0]}</span></summary>
          <p className="mute"><strong>Masa para {b.persons} (una bandeja de 40 × 30):</strong> harina Caputo {Math.round(FOCACCIA_PP.harina * b.persons)} g · agua {Math.round(FOCACCIA_PP.agua * b.persons)} g · sal {(FOCACCIA_PP.sal * b.persons).toFixed(1)} g · levadura fresca {(FOCACCIA_PP.levadura * b.persons).toFixed(1)} g · aceite en la masa {Math.round(FOCACCIA_PP.aceiteMasa * b.persons)} g · aceite en la bandeja {Math.round(FOCACCIA_PP.aceiteBandeja * b.persons)} g · aceite final {Math.round(FOCACCIA_PP.aceiteFinal * b.persons)} g · tomate pelado {Math.round(FOCACCIA_PP.tomate * b.persons)} g.</p>
          <p className="mute"><strong>Mezclar y empezar el día 1, 48 horas antes del servicio.</strong></p>
          <ol className="steps">{FOCACCIA_STEPS.map((t, i) => <li key={i}>{t}</li>)}</ol>
          <p className="mute"><strong>Ingredientes por persona:</strong> {ITALIAN_DISHES[0].i.map(([k, q]) => `${ing(k)} ${q}`).join(' · ')}</p>
        </details>
      )}
      {b.format === 'grill' && (
        <details className="sheet-dish" open>
          <summary><strong>Parrilla × {b.persons}</strong><span>{(s.cuts || []).map(ing).join(', ')}</span></summary>
          <p className="mute">El cliente pone su parrilla (churrasquera). Los cortes, las guarniciones y el carbón van en la pestaña Compras.</p>
        </details>
      )}
      {kids.map(([key, n]) => {
        const d = KIDS_DISHES.find((x) => x.key === key);
        return (
          <details className="sheet-dish" key={key}>
            <summary><strong>Infantil × {n}</strong><span>{d?.n[0] || key}</span></summary>
            <p className="mute">{d?.d[0]}</p>
            <p className="mute"><strong>Ingredientes por plato:</strong> {(KIDS_ING[key] || []).map(([k, q]) => `${ing(k)} ${q}`).join(' · ')}</p>
          </details>
        );
      })}
      {!dishes.length && !kids.length && b.format !== 'grill' && b.format !== 'italian' && <p className="mute">Esta reserva no tiene platos del menú. Revisá las notas del cliente en la reserva.</p>}
    </div>
  );
}

function Buy({ b, catalog, costs, done, toggle, onPdf }) {
  const { groups } = purchaseList(b.selection, catalog, costs.prices);
  const wines = wineOrder(b.selection, costs.wines);
  const beers = beerOrder(b.selection, costs.beers || []);
  return (
    <div className="stack">
      {groups.map((g) => {
        const who = costs.suppliers.filter((s) => s.cats.includes(g.cat)).map((s) => s.name).join(', ');
        return (
          <div className="stack" key={g.cat}>
            <p className="label">{CATS[g.cat]}{who ? <span className="mute"> · {who}</span> : null}</p>
            {g.items.map((it) => <Check key={it.key} id={`buy-${it.key}`} done={done} toggle={toggle}>{it.name} · <b>{it.qty}</b></Check>)}
          </div>
        );
      })}
      {wines.length > 0 && (
        <div className="stack">
          <p className="label">Vinos (pedido al proveedor)</p>
          {wines.map((w, i) => <Check key={i} id={`wine-${i}`} done={done} toggle={toggle}>{w.qty} × {w.label || w.name}</Check>)}
        </div>
      )}
      {beers.length > 0 && (
        <div className="stack">
          <p className="label">Cervezas (pedido al proveedor)</p>
          {beers.map((w, i) => <Check key={i} id={`beer-${i}`} done={done} toggle={toggle}>{w.qty} × {w.name}</Check>)}
        </div>
      )}
      {!groups.length && !wines.length && !beers.length && <p className="mute">Esta reserva no lleva lista de compras.</p>}
      {onPdf && <button className="btn sm" onClick={onPdf}>Descargar lista en PDF</button>}
    </div>
  );
}

function Go({ b, catalog, done, toggle, bags }) {
  const s = b.selection;
  const kids = Object.entries(s.kids || {}).filter(([, n]) => n > 0);
  const lines = [
    ...bags.map(({ id, course, key, n, dish }) => ({ id: `bag-${id}`, text: `${dish.n[0]} · ${n} ${n === 1 ? 'porción' : 'porciones'} (${COURSE[course].toLowerCase()} ${LINE[key].toLowerCase()})` })),
    ...kids.map(([k, n]) => ({ id: `bag-kids-${k}`, text: `${KIDS_DISHES.find((d) => d.key === k)?.n[0] || k} · ${n} (infantil)` })),
  ];
  const extra = [];
  if (b.format === 'grill') extra.push({ id: 'x-parrilla', text: 'Confirmé con el cliente que tiene su parrilla (churrasquera)' });
  if (b.client.allergens?.length || b.client.allergies || s.exclude?.length) extra.push({ id: 'x-alergias', text: 'Revisé las alergias y lo que no come el cliente' });
  extra.push({ id: 'x-direccion', text: `Sé cómo llegar: ${b.client.address}` });
  const groups = [
    ...(lines.length ? [{ title: 'Platos porcionados, en bolsas al vacío', items: lines }] : []),
    ...BASE_CHECKLIST.map((g, gi) => ({ title: g.title, items: g.items.map((text, i) => ({ id: `eq-${gi}-${i}`, text })) })),
    { title: 'Esta reserva', items: extra },
  ];
  return (
    <div className="stack">
      {groups.map((g) => (
        <div className="stack" key={g.title}>
          <p className="label">{g.title}</p>
          {g.items.map((it) => <Check key={it.id} id={it.id} done={done} toggle={toggle}>{it.text}</Check>)}
        </div>
      ))}
    </div>
  );
}

/** Hoja del servicio: recetas, compras y lista de salida de una reserva, pensada para el celular. */
export default function ServiceSheet({ b, catalog, costs, onPdf }) {
  const [tab, setTab] = useState('go');
  const [info, setInfo] = useState(null);
  const [done, toggle, reset] = useChecks(b.code);
  useEffect(() => { admin.dishinfo().then(setInfo).catch(() => setInfo({})); }, []);

  const bags = pickedDishes(b, catalog);
  const goIds = [
    ...bags.map((d) => `bag-${d.id}`),
    ...Object.entries(b.selection.kids || {}).filter(([, n]) => n > 0).map(([k]) => `bag-kids-${k}`),
    ...BASE_CHECKLIST.flatMap((g, gi) => g.items.map((_, i) => `eq-${gi}-${i}`)),
    ...(b.format === 'grill' ? ['x-parrilla'] : []),
    ...(b.client.allergens?.length || b.client.allergies || b.selection.exclude?.length ? ['x-alergias'] : []),
    'x-direccion',
  ];
  const ready = goIds.filter((id) => done[id]).length;
  const s = b.selection;
  const warn = [
    b.client.allergens?.length ? `Alergias: ${b.client.allergens.map((k) => ALLERGENS.find((x) => x.key === k)?.n[0] || k).join(', ')}` : '',
    b.client.allergies ? `Restricciones: ${b.client.allergies}` : '',
    s.exclude?.length ? `No le gusta: ${s.exclude.map((k) => catalog.ingredients[k]?.[IDX.es] || k).join(', ')}` : '',
    s.notes ? `Nota del cliente: ${s.notes}` : '',
  ].filter(Boolean);

  return (
    <section className="sheet" aria-label="Hoja del servicio">
      <p className="mute">{b.persons} comensales · llegar a las {b.plan.arrival} · {b.client.address}</p>
      {warn.length > 0 && <div className="notice">{warn.map((t) => <p key={t}><strong>{t}</strong></p>)}</div>}
      <div className="tabs">
        {SECTIONS.map(([k, label]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{label}{k === 'go' ? ` ${ready}/${goIds.length}` : ''}</button>)}
      </div>
      {tab === 'recipes' && <Recipes b={b} catalog={catalog} info={info} />}
      {tab === 'buy' && <Buy b={b} catalog={catalog} costs={costs} done={done} toggle={toggle} onPdf={onPdf} />}
      {tab === 'go' && (
        <>
          <div className="progress" role="progressbar" aria-valuemin="0" aria-valuemax={goIds.length} aria-valuenow={ready}><span style={{ width: `${goIds.length ? (ready / goIds.length) * 100 : 0}%` }} /></div>
          {ready === goIds.length && <p className="notice"><Icon name="check" /> Todo listo para salir.</p>}
          <Go b={b} catalog={catalog} done={done} toggle={toggle} bags={bags} />
          <button className="btn sm" onClick={reset}>Desmarcar todo</button>
        </>
      )}
    </section>
  );
}
