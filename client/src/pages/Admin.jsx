import { useEffect, useState } from 'react';
import { admin, token } from '../lib/adminApi.js';
import { BRAND } from '@shared/constants.js';
import Accounting from './admin/Accounting.jsx';
import Bookings from './admin/Bookings.jsx';
import Clients from './admin/Clients.jsx';
import Menus from './admin/Menus.jsx';
import Prices from './admin/Prices.jsx';
import Recipes from './admin/Recipes.jsx';
import Supplies from './admin/Supplies.jsx';
import Reviews from './admin/Reviews.jsx';
import CalendarSync from './admin/CalendarSync.jsx';
import Promos from './admin/Promos.jsx';
import Visits from './admin/Visits.jsx';
import PushToggle from './admin/PushToggle.jsx';

const TABS = [
  ['bookings', 'Reservas', Bookings],
  ['calendar', 'Calendario', CalendarSync],
  ['accounting', 'Contabilidad', Accounting],
  ['visits', 'Visitas', Visits],
  ['clients', 'Clientes', Clients],
  ['menus', 'Menús', Menus],
  ['recipes', 'Recetas', Recipes],
  ['supplies', 'Insumos', Supplies],
  ['prices', 'Tarifas', Prices],
  ['promos', 'Promociones', Promos],
  ['reviews', 'Reseñas', Reviews],
];

function Login({ onOk }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    token.set(value.trim());
    try { await admin.check(); onOk(); } catch { token.clear(); setError(true); }
  };
  return (
    <main className="wrap admin-login">
      <form className="card" onSubmit={submit}>
        <p className="kicker">Panel privado</p>
        <h2>{BRAND}</h2>
        <label className="field">
          <span>Clave de administrador</span>
          <input type="password" autoComplete="current-password" value={value} onChange={(e) => setValue(e.target.value)} autoFocus />
        </label>
        {error && <p className="err">Clave incorrecta.</p>}
        <button className="btn gold" disabled={!value}>Entrar</button>
        <a className="btn" href="/">Volver a la web</a>
      </form>
    </main>
  );
}

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(!!token.get());
  const [tab, setTab] = useState('bookings');

  useEffect(() => {
    document.title = `Admin · ${BRAND}`;
    if (token.get()) admin.check().then(() => setAuthed(true)).catch(() => token.clear()).finally(() => setChecking(false));
  }, []);

  if (checking) return null;
  if (!authed) return <Login onOk={() => setAuthed(true)} />;

  const Panel = TABS.find(([k]) => k === tab)[2];
  return (
    <main className="wrap admin">
      <header className="admin-top">
        <div><p className="kicker">Panel de control</p><h2>{BRAND}</h2></div>
        <div className="admin-actions">
          <PushToggle />
          <a className="btn sm" href="/">Volver a la web</a>
          <button className="btn sm" onClick={() => { token.clear(); window.location.assign('/'); }}>Salir</button>
        </div>
      </header>
      <nav className="admin-nav" aria-label="Secciones">
        {TABS.map(([k, label]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{label}</button>)}
      </nav>
      <Panel />
    </main>
  );
}
