import { useState } from 'react';
import { admin } from '../../lib/adminApi.js';
import { useLoad } from './hooks.jsx';

const KIND = {
  web: { label: 'Web', bg: '#c9a24b', fg: '#0a0908' },
  external: { label: 'Airbnb / otros', bg: '#3b6ea5', fg: '#fff' },
  block: { label: 'Bloqueado por mí', bg: '#6d6558', fg: '#fff' },
};
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

function Month({ year, month, byDate }) {
  const first = (new Date(year, month, 1).getDay() + 6) % 7; // semana desde el lunes
  const total = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  return (
    <section className="card" style={{ marginBottom: 14 }}>
      <h3 style={{ textTransform: 'capitalize' }}>{MONTHS[month]} {year}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, fontSize: 13 }}>
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <b key={i} className="mute" style={{ textAlign: 'center' }}>{d}</b>)}
        {cells.map((d, i) => {
          const list = d ? byDate[iso(year, month, d)] || [] : [];
          const k = list[0] && KIND[list[0].kind];
          return (
            <div key={i} title={list.map((e) => e.label).join('\n')} style={{ textAlign: 'center', padding: '8px 0', borderRadius: 6, background: k ? k.bg : 'transparent', color: k ? k.fg : 'inherit', outline: list.length > 1 ? '2px solid #d9534f' : 'none' }}>
              {d || ''}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function CalendarSync() {
  const { data, error, reload } = useLoad(admin.calendar);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  if (error) return <p className="err">No se pudo cargar el calendario.</p>;
  if (!data) return null;

  const sync = async () => { setBusy(true); try { await admin.syncCalendar(); await reload(); } finally { setBusy(false); } };
  const copy = async () => { try { await navigator.clipboard.writeText(data.feedUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* sin portapapeles */ } };

  const shown = data.entries.filter((e) => e.kind !== 'ignored');
  const byDate = {};
  shown.forEach((e) => { (byDate[e.date] ||= []).push(e); });
  const clashes = Object.entries(byDate).filter(([, l]) => new Set(l.map((e) => e.kind === 'external' ? 'x' : 'm')).size > 1 || l.filter((e) => e.kind === 'web').length > 1).map(([d]) => d).sort();
  const today = new Date();
  const months = [0, 1, 2, 3].map((n) => { const d = new Date(today.getFullYear(), today.getMonth() + n, 1); return [d.getFullYear(), d.getMonth()]; });
  const last = data.status;

  return (
    <div className="stack">
      <section className="card">
        <h3>Sincronización con Airbnb</h3>
        {!data.configured && <p className="mute">Todavía no hay un calendario de Airbnb conectado (variable ICAL_IMPORT_URLS). La web igual publica sus reservas.</p>}
        {data.configured && last && (
          <ul className="mute">
            <li>Última revisión: {new Date(last.at).toLocaleString('es-AR')} (se repite cada 15 minutos y antes de confirmar cada reserva).</li>
            {last.results.map((r) => <li key={r.name} className={r.ok ? '' : 'err'}>{r.name}: {r.ok ? `${r.events} eventos, ${r.days} días ocupados` : `error (${r.error}); se mantiene lo último que se leyó`}</li>)}
          </ul>
        )}
        {data.configured && !data.google?.configured && <button className="btn gold sm" disabled={busy} onClick={sync}>{busy ? 'Revisando…' : 'Revisar ahora'}</button>}
        {clashes.length > 0 && <p className="err">Atención: hay fechas con dos reservas o con reserva y bloqueo a la vez: {clashes.join(', ')}.</p>}
      </section>

      <section className="card">
        <h3>Escritura en Google Calendar (Airbnb)</h3>
        {!data.google?.configured && <p className="mute">Todavía no está conectada (GOOGLE_CALENDAR_ID y GOOGLE_SERVICE_ACCOUNT_JSON).</p>}
        {data.google?.configured && !data.google.status && <p className="mute">Conectada. Todavía no corrió; tocá «Revisar ahora».</p>}
        {data.google?.status && (data.google.status.ok
          ? <p className="mute">Última escritura: {new Date(data.google.status.at).toLocaleString('es-AR')} · {data.google.status.total} días ocupados por la web ({data.google.status.created} nuevos, {data.google.status.removed} quitados).</p>
          : <p className="err">Error al escribir en Google: {data.google.status.error}</p>)}
        {data.google?.configured && <button className="btn gold sm" disabled={busy} onClick={sync}>{busy ? 'Revisando…' : 'Revisar ahora'}</button>}
      </section>

      <section className="card">
        <h3>Calendario de la web para Airbnb y Google</h3>
        {data.feedUrl ? (
          <>
            <p className="mute">Pegá este link en Airbnb (importar calendario) y en Google Calendar (agregar por URL). Trae las reservas y los bloqueos de la web, sin datos de clientes.</p>
            <input readOnly value={data.feedUrl} onFocus={(e) => e.target.select()} style={{ width: '100%' }} />
            <button className="btn sm" onClick={copy}>{copied ? 'Copiado ✓' : 'Copiar link'}</button>
          </>
        ) : <p className="mute">Falta definir CALENDAR_TOKEN para publicar el calendario.</p>}
      </section>

      <p className="mute" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {Object.values(KIND).map((k) => <span key={k.label}><i style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 3, background: k.bg, marginRight: 6 }} />{k.label}</span>)}
      </p>
      {months.map(([y, m]) => <Month key={`${y}-${m}`} year={y} month={m} byDate={byDate} />)}
    </div>
  );
}
