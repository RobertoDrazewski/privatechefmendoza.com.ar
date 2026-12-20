import { useCallback, useEffect, useState } from 'react';
import { Mail, MessageCircle, Pencil, Phone, Search, Store, Trash2, UserRound } from 'lucide-react';
import { admin } from '../../lib/adminApi.js';

const blank = { name: '', trade: '', contact: '', whatsapp: '', phone: '', email: '', note: '' };
const TRADES = ['Baños químicos', 'Mesas y sillas', 'Equipo de cocina', 'Mozos y ayudantes'];
const tel = (p) => p.replace(/[^\d+]/g, '');

/** Agenda de proveedores para los eventos: baños, mesas y sillas, cocina y mozos. */
export default function Providers() {
  const [list, setList] = useState(null);
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState(blank);
  const [err, setErr] = useState('');
  const reload = useCallback(() => admin.providers().then(setList).catch(() => setErr('No se pudo cargar la agenda.')), []);
  useEffect(() => { reload(); }, [reload]);
  if (!list) return <p className="mute">{err || 'Cargando…'}</p>;
  const shown = list.filter((p) => `${p.name} ${p.trade} ${p.contact} ${p.note}`.toLowerCase().includes(q.toLowerCase()));
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const start = (p) => { setEdit(p.id); setForm({ ...blank, ...p }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const save = async (e) => {
    e.preventDefault();
    try { await admin.saveProvider(edit, form); setEdit(null); setForm(blank); setErr(''); reload(); } catch { setErr('No se pudo guardar. Revisá los datos.'); }
  };
  return (
    <section className="admin-sec">
      <div className="row-between"><h3 className="sh-title">Proveedores</h3>
        <label className="sh-search"><Search size={20} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o rubro" aria-label="Buscar proveedor" /></label>
      </div>
      <div className="tabs">
        <button type="button" aria-pressed={!q} onClick={() => setQ('')}>Todos</button>
        {TRADES.map((t) => <button key={t} type="button" aria-pressed={q === t} onClick={() => setQ(t)}>{t}</button>)}
      </div>
      <form className="card" onSubmit={save}>
        <h3>{edit ? 'Editar proveedor' : 'Nuevo proveedor'}</h3>
        <label className="field"><span>Nombre</span><input required maxLength="120" value={form.name} onChange={set('name')} /></label>
        <label className="field"><span>Rubro</span><input maxLength="120" placeholder="Baños químicos, mesas y sillas, mozos" value={form.trade} onChange={set('trade')} /></label>
        <label className="field"><span>Persona de contacto o dirección</span><input maxLength="160" value={form.contact} onChange={set('contact')} /></label>
        <div className="prov-two"><label className="field"><span>WhatsApp</span><input type="tel" maxLength="30" placeholder="261 555 1234" value={form.whatsapp} onChange={set('whatsapp')} /></label><label className="field"><span>Teléfono fijo</span><input type="tel" maxLength="120" value={form.phone} onChange={set('phone')} /></label></div>
        <label className="field"><span>Correo</span><input type="email" maxLength="120" value={form.email} onChange={set('email')} /></label>
        <label className="field"><span>Notas</span><textarea rows="2" maxLength="1000" placeholder="Precios, días de entrega, condiciones" value={form.note} onChange={set('note')} /></label>
        {err && <p className="err">{err}</p>}
        <button className="btn gold">{edit ? 'Guardar cambios' : 'Agregar proveedor'}</button>
        {edit ? <button type="button" className="btn" onClick={() => { setEdit(null); setForm(blank); }}>Cancelar edición</button> : null}
      </form>
      {!shown.length && <p className="mute">{q ? 'Ningún proveedor coincide con la búsqueda.' : 'Todavía no hay proveedores cargados.'}</p>}
      {shown.map((p) => (
        <article key={p.id} className="card prov">
          <Store size={30} className="prov-ico" />
          <div>
            <strong>{p.name}</strong>
            {p.trade && <p>{p.trade}</p>}
            {p.contact && <p className="mute"><UserRound size={15} /> {p.contact}</p>}
            {p.phone && <p><Phone size={15} /> <a href={`tel:${tel(p.phone)}`}>{p.phone}</a></p>}
            {p.email && <p><Mail size={15} /> <a href={`mailto:${p.email}`}>{p.email}</a></p>}
            {p.note && <p className="mute">{p.note}</p>}
            <p className="prov-actions">
              {p.whatsapp && <a className="btn gold sm" href={`https://wa.me/${p.whatsapp}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> WhatsApp</a>}
              {p.phone && <a className="btn sm" href={`tel:${tel(p.phone)}`}><Phone size={18} /> Llamar</a>}
            </p>
          </div>
          <div className="prov-tools">
            <button type="button" className="icon-btn" aria-label="Editar proveedor" onClick={() => start(p)}><Pencil size={20} /></button>
            <button type="button" className="icon-btn" aria-label="Borrar proveedor" onClick={() => window.confirm(`¿Borrar a ${p.name}?`) && admin.delProvider(p.id).then(reload).catch(() => setErr('No se pudo borrar.'))}><Trash2 size={20} /></button>
          </div>
        </article>
      ))}
    </section>
  );
}
