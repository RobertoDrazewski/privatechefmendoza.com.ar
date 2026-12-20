import { useState } from 'react';
import { admin } from '../../lib/adminApi.js';
import { useLoad } from './hooks.jsx';

const KIND = {
  web: { label: 'Reserva de la web', cls: 'web' },
  external: { label: 'Reservado en Airbnb', cls: 'external' },
  block: { label: 'Bloqueado por mí', cls: 'block' },
  terranea: { label: 'Huéspedes en Terranea', cls: 'terranea' },
  terraneaEvent: { label: 'Evento en Terranea', cls: 'terraneaEvent' },
};
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const longDate = (s) => new Date(`${s}T12:00:00`).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
const todayIso = () => { const d = new Date(); return iso(d.getFullYear(), d.getMonth(), d.getDate()); };

export default function CalendarSync() {
  const { data, error, reload } = useLoad(admin.calendar);
  const now = new Date();
  const [cur, setCur] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [sel, setSel] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  if (error) return <p className="err">No se pudo cargar el calendario.</p>;
  if (!data) return null;

  const run = async (fn) => { setBusy(true); try { await fn(); await reload(); } finally { setBusy(false); } };
  const copy = async () => { try { await navigator.clipboard.writeText(data.feedUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* sin portapapeles */ } };

  const byDate = {};
  data.entries.filter((e) => e.kind !== 'ignored').forEach((e) => { (byDate[e.date] ||= []).push(e); });
  Object.values(byDate).forEach((l) => l.sort((a, b) => (a.kind === 'terranea') - (b.kind === 'terranea')));
  const today = todayIso();
  const move = (n) => { const d = new Date(cur.y, cur.m + n, 1); setCur({ y: d.getFullYear(), m: d.getMonth() }); setSel(''); };

  const first = (new Date(cur.y, cur.m, 1).getDay() + 6) % 7; // semana desde el lunes
  const total = new Date(cur.y, cur.m + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];

  const list = sel ? byDate[sel] || [] : [];
  const real = list.filter((e) => e.kind !== 'terranea');
  const onlyMine = real.length > 0 && real.every((e) => e.kind === 'block');
  const last = data.status;
  const g = data.google;

  return (
    <div className="stack cal">
      <section className="card">
        <div className="cal-head">
          <h3>{MONTHS[cur.m]} {cur.y}</h3>
          <div className="cal-nav">
            <button type="button" aria-label="Mes anterior" onClick={() => move(-1)}>‹</button>
            <button type="button" aria-label="Mes siguiente" onClick={() => move(1)}>›</button>
          </div>
        </div>
        <div className="cal-grid" role="grid">
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i} className="cal-dow">{d}</span>)}
          {cells.map((d, i) => {
            if (!d) return <span key={i} />;
            const date = iso(cur.y, cur.m, d);
            const l = byDate[date] || [];
            const kinds = new Set(l.map((e) => e.kind).filter((k) => k !== 'terranea'));
            const cls = ['cal-day', l[0] ? KIND[l[0].kind].cls : '', date < today ? 'past' : '', date === today ? 'today' : '', kinds.size > 1 || l.filter((e) => e.kind === 'web').length > 1 ? 'clash' : ''].join(' ');
            return <button key={i} type="button" className={cls} aria-pressed={sel === date} onClick={() => setSel(sel === date ? '' : date)}>{d}</button>;
          })}
        </div>
        <p className="cal-legend">
          <span><i className="dot web" />Web</span>
          <span><i className="dot external" />Airbnb</span>
          <span><i className="dot terranea" />Huéspedes de Terranea</span>
          <span><i className="dot terraneaEvent" />Evento Terranea</span>
          <span><i className="dot block" />Bloqueado por mí</span>
        </p>
      </section>

      {sel && (
        <section className="card cal-detail">
          <h3 style={{ textTransform: 'capitalize' }}>{longDate(sel)}</h3>
          {list.length === 0 && <p className="mute">Día libre.</p>}
          {list.map((e, i) => <p key={i} className="cal-entry"><i className={`dot ${KIND[e.kind].cls}`} />{e.kind === 'external' || e.kind === 'terranea' || e.kind === 'terraneaEvent' ? `${KIND[e.kind].label}${e.label ? ` · ${e.label.split(' · ').slice(1).join(' · ')}` : ''}` : KIND[e.kind].label}{e.code ? ` · ${e.code}` : ''}</p>)}
          {real.length === 0 && <button className="btn gold" disabled={busy} onClick={() => run(() => admin.addBlock(sel, 'all'))}>{busy ? 'Bloqueando…' : 'Bloquear este día'}</button>}
          {onlyMine && <button className="btn" disabled={busy} onClick={() => run(() => admin.delBlock(sel, 'all'))}>{busy ? 'Liberando…' : 'Liberar este día'}</button>}
          {list.some((e) => e.kind === 'web') && <p className="mute">Esta reserva se gestiona en la pestaña Reservas.</p>}
          {list.some((e) => e.kind === 'external') && <p className="mute">Viene de Airbnb: se libera desde Airbnb.</p>}
          {(real.length === 0 || onlyMine) && <p className="mute">El cambio le llega a Airbnb en unos minutos (Airbnb puede tardar algunas horas más en mostrarlo).</p>}
        </section>
      )}

      <section className="card">
        <h3>Estado de la sincronización</h3>
        {!data.configured && <p className="mute">Todavía no hay un calendario conectado.</p>}
        {data.configured && last && (
          <ul className="mute cal-status">
            <li>Última revisión: {new Date(last.at).toLocaleString('es-AR')}. Se repite cada 15 minutos y antes de confirmar cada reserva.</li>
            {last.results.map((r) => <li key={r.name} className={r.ok ? '' : 'err'}>{r.name === 'google' ? 'Google Calendar' : r.name}: {r.ok ? `${r.days} días ocupados que vienen de afuera` : `error (${r.error}); se mantiene lo último que se leyó`}</li>)}
          </ul>
        )}
        {g?.configured && g.status && (g.status.ok
          ? <p className="mute">Última escritura hacia Airbnb: {new Date(g.status.at).toLocaleString('es-AR')}. La web ocupa {g.status.total} días.</p>
          : <p className="err">Error al escribir en Google: {g.status.error}</p>)}
        {data.configured && <button className="btn sm" disabled={busy} onClick={() => run(() => admin.syncCalendar())}>{busy ? 'Revisando…' : 'Sincronizar ahora'}</button>}
      </section>

      {data.feedUrl && (
        <section className="card">
          <h3>Link del calendario de la web</h3>
          <p className="mute">Trae las reservas y los bloqueos de la web, sin datos de clientes.</p>
          <input readOnly value={data.feedUrl} onFocus={(e) => e.target.select()} />
          <button className="btn sm" onClick={copy}>{copied ? 'Copiado ✓' : 'Copiar link'}</button>
        </section>
      )}
    </div>
  );
}
