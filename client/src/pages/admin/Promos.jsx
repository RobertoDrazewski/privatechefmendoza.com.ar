import { useEffect, useState } from 'react';
import { admin, shrinkImage } from '../../lib/adminApi.js';
import Progress from './Progress.jsx';
import { GROUPS, DEFAULTS } from '@shared/promoScene.js';
import { SaveNote, useSave } from './hooks.jsx';

const LANGS = ['Español', 'English', 'Italiano'];
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const nextOn = (m, d, len = 0) => {
  const now = new Date(); const t = iso(now);
  let y = now.getFullYear();
  const from = (yy) => new Date(yy, m - 1, d);
  const to = (yy) => { const x = from(yy); x.setDate(x.getDate() + len); return x; };
  if (iso(to(y)) < t) y += 1;
  return [iso(from(y)), iso(to(y))];
};
const nthSunday = (m, n) => { // m: 1-12; n-ésimo domingo del mes (próximo año si ya pasó)
  const now = new Date(); const t = iso(now);
  const calc = (y) => { const d = new Date(y, m - 1, 1); d.setDate(1 + ((7 - d.getDay()) % 7) + (n - 1) * 7); return d; };
  let d = calc(now.getFullYear()); if (iso(d) < t) d = calc(now.getFullYear() + 1);
  return [iso(d), iso(d)];
};

// Ideas listas para usar: la fecha se calcula sola (próxima vez que ocurre).
const IDEAS = [
  ['Vendimia: almuerzos después del Carrusel', () => nextOn(2, 26, 9), 'Vendimia, la temporada más alta de Mendoza: almuerzo privado para hasta 20 personas después del Carrusel de la Vendimia, con el chef cocinando en vivo y los invitados todavía con el ánimo de la fiesta.'],
  ['Vendimia: cena antes de la Fiesta', () => nextOn(2, 26, 9), 'Vendimia: cena privada exclusiva antes de la Fiesta de la Vendimia para los turistas que llegan a Mendoza, con vista lejana al anfiteatro iluminado y el chef sirviendo.'],
  ['Reyes Magos', () => nextOn(1, 4, 3), 'Día de Reyes (6 de enero): los tres Reyes Magos comiendo los platos del chef en una mesa larga, con coronas y capas, y el chef sirviéndoles.'],
  ['San Valentín', () => nextOn(2, 12, 3), 'San Valentín con 50 % de descuento: «si cocino para vos, tu pareja y tu amante». Mesa íntima con tres comensales, velas y el chef sirviendo con picardía.'],
  ['Fiestas patrias 25 de mayo', () => nextOn(5, 23, 3), '25 de Mayo: el chef con escarapela en el pecho y bandera argentina en la manga, cocinando locro y empanadas típicas para una mesa criolla.'],
  ['Día del Padre', () => nthSunday(6, 3), 'Día del Padre: un papá feliz en la cabecera de la mesa con una parrilla humeante y el chef asando para toda la familia.'],
  ['9 de julio', () => nextOn(7, 7, 3), '9 de Julio, Día de la Independencia: el chef con escarapela y detalles celestes y blancos preparando platos típicos argentinos para una mesa familiar.'],
  ['Día de la Madre', () => nthSunday(10, 3), 'Día de la Madre: la mamá homenajeada, sentada como reina en la mesa del jardín, y el chef cocinando para ella y su familia.'],
  ['Verano: Papá Noel de vacaciones', () => nextOn(1, 2, 28), 'Verano en Mendoza: Papá Noel descansando en enero, con camisa hawaiana y ojotas, sentado a la mesa mientras el chef le cocina.'],
  ['Ruta del vino en bici', () => nextOn(3, 1, 30), 'Ruta del vino en bici y alojamiento en Maipú: ciclistas en el viñedo y el chef llegando apurado en bicicleta para no llegar tarde a cocinar.'],
  ['Asado para 20 (sunset)', () => nextOn(2, 1, 28), 'Sunset privado y asado para hasta 20 personas: tablón larguísimo con 20 invitados distintos al atardecer y el chef atendiendo la parrilla.'],
  ['Invierno en Mendoza', () => nextOn(6, 21, 30), 'Invierno en Mendoza con la cordillera nevada: el chef con bufanda cocinando guisos y platos de olla para una mesa abrigada.'],
  ['Primavera', () => nextOn(9, 21, 30), 'Primavera en Mendoza: viñedos brotando, mesa al aire libre con flores y el chef cocinando platos frescos de estación.'],
  ['Feriado largo', () => nextOn(3, 24, 3), 'Feriado largo: amigos reunidos en una casa de campo en Mendoza y el chef cocinando para todos mientras ellos descansan.'],
];

const PATRIA = /patri|mayo|julio/i;
const blank = (idea = '', dates, name = '') => ({ opts: { ...DEFAULTS }, hat: true, patriot: PATRIA.test(name), id: `p${Date.now().toString(36)}`, active: false, title: ['', '', ''], sub: ['', '', ''], pct: 20, from: (dates || nextOn(1, 1))[0], to: (dates || nextOn(1, 1))[1], image: null, idea, scene: '' });

export default function Promos() {
  const [list, setList] = useState(null);
  const [ai, setAi] = useState(true);
  const [draft, setDraft] = useState(null);
  const [lang, setLang] = useState(0);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [state, run] = useSave();

  const load = () => admin.promos().then((r) => { setList(r.promos); setAi(r.ai); });
  useEffect(() => { load(); }, []);
  if (!list) return null;

  const clean = (p) => { const { idea, scene, opts, hat, patriot, ...rest } = p; return { ...rest, pct: Math.round(Number(rest.pct)) || 1 }; }; // eslint-disable-line no-unused-vars
  const persist = async (next) => { await admin.savePromos(next.map(clean)); setList(next.map(clean)); };
  const upsert = (p) => (list.some((x) => x.id === p.id) ? list.map((x) => (x.id === p.id ? clean(p) : x)) : [...list, clean(p)]);
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const setOpt = (k, v) => setDraft((d) => ({ ...d, opts: { ...d.opts, [k]: v } }));
  const setAt = (k, i, v) => setDraft((d) => ({ ...d, [k]: d[k].map((x, j) => (j === i ? v : x)) }));
  const err = (e) => setMsg(e.message === 'ai_off' ? 'La IA no está activada: falta cargar OPENAI_API_KEY en el servidor.' : e.message === 'ai_error' ? 'OpenAI rechazó el pedido. Revisá la clave y el saldo de la cuenta.' : e.message === 'rate' ? 'Muchas solicitudes seguidas. Esperá un rato.' : 'No se pudo completar. Revisá los datos.');

  const copy = async () => {
    setBusy('copy'); setMsg('');
    try {
      const r = await admin.promoCopy({ idea: draft.idea, pct: Number(draft.pct), from: draft.from, to: draft.to });
      set({ title: r.title, sub: r.sub, scene: r.scene });
    } catch (e) { err(e); } finally { setBusy(''); }
  };
  const image = async () => {
    setBusy('img'); setMsg('');
    try {
      await persist(upsert(draft));
      const r = await admin.promoImage(draft.id, { scene: draft.scene, opts: draft.opts || DEFAULTS, hat: draft.hat !== false, patriot: !!draft.patriot });
      set({ image: r.image });
      setList((l) => l.map((x) => (x.id === draft.id ? { ...x, image: r.image } : x)));
    } catch (e) { err(e); } finally { setBusy(''); }
  };
  const upload = async (file) => {
    if (!file) return;
    setBusy('up'); setMsg('');
    try {
      await persist(upsert(draft));
      const r = await admin.promoUpload(draft.id, await shrinkImage(file, 1600));
      set({ image: r.image });
      setList((l) => l.map((x) => (x.id === draft.id ? { ...x, image: r.image } : x)));
    } catch (e) { err(e); } finally { setBusy(''); }
  };
  const save = () => run(async () => { await persist(upsert(draft)); setDraft(null); }).catch(() => {});
  const toggle = (p) => run(() => persist(list.map((x) => (x.id === p.id ? { ...x, active: !x.active } : x)))).catch(() => {});
  const remove = async (p) => { if (confirm(`¿Eliminar la promoción «${p.title[0] || 'sin título'}»?`)) await persist(list.filter((x) => x.id !== p.id)); };

  const imgUrl = (p) => (p.image ? `/api/promos/${p.id}/image?v=${p.image}` : '');
  const ready = draft && draft.title.every((x) => x.trim()) && draft.sub.every((x) => x.trim());

  if (draft) {
    return (
      <section className="admin-sec">
        <div className="row-between"><h3>{list.some((x) => x.id === draft.id) ? 'Editar promoción' : 'Nueva promoción'}</h3><button className="btn sm" onClick={() => { setDraft(null); setMsg(''); }}>Volver</button></div>
        {!ai && <p className="err">La IA no está activada: falta cargar OPENAI_API_KEY en el servidor. Podés cargar los textos y subir una foto a mano.</p>}

        <div className="card">
          <label className="field"><span>Idea de la promoción</span>
            <textarea style={{ minHeight: 90 }} value={draft.idea} onChange={(e) => set({ idea: e.target.value })} placeholder="Ej.: Día de Reyes, los tres reyes comiendo mis platos." /></label>
          <div className="fee-row wide">
            <label className="field"><span>Descuento (%)</span><input type="number" min="1" max="90" value={draft.pct} onChange={(e) => set({ pct: e.target.value })} /></label>
            <label className="field"><span>Servicios desde</span><input type="date" value={draft.from} onChange={(e) => set({ from: e.target.value, to: draft.to < e.target.value ? e.target.value : draft.to })} /></label>
            <label className="field"><span>Servicios hasta</span><input type="date" value={draft.to} min={draft.from} onChange={(e) => set({ to: e.target.value })} /></label>
          </div>
          <p className="mute">El descuento se aplica al honorario, solo en reservas hechas desde la web, para servicios en esas fechas. No se suma al de recomendación: rige el mayor.</p>
          <button className="btn gold" disabled={!ai || busy || draft.idea.trim().length < 3} onClick={copy}>{busy === 'copy' ? 'Escribiendo…' : 'Crear textos con IA'}</button>
        </div>

        <div className="card">
          <div className="tabs">{LANGS.map((l, i) => <button key={l} aria-pressed={lang === i} onClick={() => setLang(i)}>{l}</button>)}</div>
          <label className="field"><span>Título · {LANGS[lang]}</span><input value={draft.title[lang]} maxLength={160} onChange={(e) => setAt('title', lang, e.target.value)} /></label>
          <label className="field"><span>Bajada · {LANGS[lang]}</span><textarea style={{ minHeight: 70 }} value={draft.sub[lang]} maxLength={160} onChange={(e) => setAt('sub', lang, e.target.value)} /></label>
          <p className="mute">El banner se muestra en el idioma que tenga la web. Completá los tres idiomas.</p>
        </div>

        <div className="card">
          <label className="field"><span>Escena de la imagen (en inglés)</span>
            <textarea style={{ minHeight: 110 }} value={draft.scene} onChange={(e) => set({ scene: e.target.value })} placeholder="La IA la propone al crear los textos; podés ajustarla." /></label>
          <div className="photo-dir">
            <p className="label">Dirección de la foto</p>
            {GROUPS.map((g) => (
              <div className="dir-row" key={g.key}>
                <span className="dir-name">{g.label}</span>
                <div className="chips">
                  {[['auto', 'Al azar'], ...g.values.map((v) => [v[0], v[1]])].map(([id, label]) => (
                    <button type="button" key={id} className="chip" aria-pressed={(draft.opts?.[g.key] || 'auto') === id} onClick={() => setOpt(g.key, id)}>{label}</button>
                  ))}
                </div>
              </div>
            ))}
            <label className="field inline"><input type="checkbox" checked={draft.hat !== false} onChange={(e) => set({ hat: e.target.checked })} /><span>Con mi sombrero negro de chef</span></label>
            <label className="field inline"><input type="checkbox" checked={!!draft.patriot} onChange={(e) => set({ patriot: e.target.checked })} /><span>Fiesta patria (escarapela y banderas)</span></label>
          </div>
          <p className="mute">La imagen sale con calidad de foto gastronómica, tomando tus fotos de la web como referencia, y siempre sin letras: el texto va aparte, en el idioma del visitante. Cada imagen se cobra en tu cuenta de OpenAI (calidad alta: cuesta algo más que antes).</p>
          <div className="actions">
            <button className="btn gold" disabled={!ai || busy || (draft.scene || '').trim().length < 20} onClick={image}>{busy === 'img' ? 'Generando…' : draft.image ? 'Generar otra imagen' : 'Generar imagen con IA'}</button>
            <label className="btn">Sacar foto<input type="file" accept="image/*" capture="environment" hidden onChange={(e) => { upload(e.target.files[0]); e.target.value = ''; }} /></label>
            <label className="btn">Elegir de la galería<input type="file" accept="image/*" hidden onChange={(e) => { upload(e.target.files[0]); e.target.value = ''; }} /></label>
          </div>
          <Progress active={busy === 'img'} seconds={70} />
          {msg && <p className="err" role="alert">{msg}</p>}
        </div>

        <div className="promo">
          {draft.image ? <img src={imgUrl(draft)} alt="" /> : <span className="promo-bg" />}
          <div className="promo-body">
            <span className="promo-off">{draft.pct} % de descuento</span>
            <h3>{draft.title[lang] || 'Título de la promoción'}</h3>
            <p>{draft.sub[lang] || 'Bajada con las condiciones.'}</p>
          </div>
        </div>

        <label className="field inline"><input type="checkbox" checked={draft.active} onChange={(e) => set({ active: e.target.checked })} /><span>Mostrar en la web y aplicar el descuento</span></label>
        <div className="save-bar"><button className="btn gold" disabled={!ready || busy} onClick={save}>Guardar promoción</button><SaveNote state={state} />{!ready && <span className="mute">Faltan títulos o bajadas.</span>}</div>
      </section>
    );
  }

  return (
    <section className="admin-sec">
      <div className="row-between"><h3>Promociones</h3><button className="btn gold sm" onClick={() => setDraft(blank())}>Nueva promoción</button></div>
      <div className="card">
        <p className="label">Ideas listas (fechas y texto de partida)</p>
        <div className="idea-chips">{IDEAS.map(([name, dates, idea]) => <button key={name} className="btn sm" onClick={() => setDraft(blank(idea, dates(), name))}>{name}</button>)}</div>
      </div>
      {list.length === 0 && <p className="mute">Todavía no hay promociones. Elegí una idea o creá una nueva.</p>}
      {list.map((p) => (
        <article className="card promo-row" key={p.id}>
          {p.image ? <img src={imgUrl(p)} alt="" loading="lazy" /> : <span className="promo-bg" />}
          <div>
            <strong>{p.title[0] || 'Sin título'}</strong>
            <span className="mute">{p.pct} % · {p.from} al {p.to}</span>
            <span className={`badge ${p.active ? 'paid' : ''}`}>{p.active ? 'Activa' : 'Pausada'}</span>
            <div className="actions">
              <button className="btn sm" onClick={() => setDraft({ ...p, idea: '', scene: '', opts: { ...DEFAULTS }, hat: true, patriot: false })}>Editar</button>
              <button className="btn sm" onClick={() => toggle(p)}>{p.active ? 'Pausar' : 'Activar'}</button>
              <button className="btn sm danger" onClick={() => remove(p)}>Eliminar</button>
            </div>
          </div>
        </article>
      ))}
      <SaveNote state={state} />
    </section>
  );
}
