import { useEffect, useState } from 'react';
import { admin, token } from '../lib/adminApi.js';
import { BRAND } from '@shared/constants.js';
import Accounting from '../pages/admin/Accounting.jsx';
import Bookings from '../pages/admin/Bookings.jsx';
import Clients from '../pages/admin/Clients.jsx';
import Menus from '../pages/admin/Menus.jsx';
import Prices from '../pages/admin/Prices.jsx';
import Recipes from '../pages/admin/Recipes.jsx';
import Supplies from '../pages/admin/Supplies.jsx';
import Reviews from '../pages/admin/Reviews.jsx';
import CalendarSync from '../pages/admin/CalendarSync.jsx';

// Mismas secciones, en el mismo orden que el panel de la web.
const TABS = [
  ['bookings', 'Reservas', Bookings],
  ['calendar', 'Calendario', CalendarSync],
  ['accounting', 'Contabilidad', Accounting],
  ['clients', 'Clientes', Clients],
  ['menus', 'Menús', Menus],
  ['recipes', 'Recetas', Recipes],
  ['supplies', 'Insumos', Supplies],
  ['prices', 'Tarifas', Prices],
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
    <main className="login">
      <form className="card" onSubmit={submit}>
        <p className="kicker">Panel privado · iPad</p>
        <h2>{BRAND}</h2>
        <label className="field">
          <span>Clave de administrador</span>
          <input type="password" autoComplete="current-password" value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
        {error && <p className="err">Clave incorrecta.</p>}
        <button className="btn gold" disabled={!value}>Entrar</button>
      </form>
    </main>
  );
}

export default function IpadAdmin() {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(!!token.get());
  const [tab, setTab] = useState(() => { try { return sessionStorage.getItem('chef-ipad-tab') || 'bookings'; } catch { return 'bookings'; } });

  useEffect(() => {
    document.title = `Admin · ${BRAND}`;
    if (token.get()) admin.check().then(() => setAuthed(true)).catch(() => token.clear()).finally(() => setChecking(false));
  }, []);

  const go = (k) => { setTab(k); try { sessionStorage.setItem('chef-ipad-tab', k); } catch { /* sin storage */ } window.scrollTo(0, 0); };

  if (checking) return null;
  if (!authed) return <Login onOk={() => setAuthed(true)} />;

  const found = TABS.filter(([k]) => k === tab)[0] || TABS[0];
  const Panel = found[2];
  return (
    <div className="shell">
      <aside className="side">
        <div className="side-brand"><p className="kicker">Panel de control</p><h2>{BRAND}</h2></div>
        <nav className="side-nav" aria-label="Secciones">
          {TABS.map(([k, label]) => <button key={k} aria-pressed={found[0] === k} onClick={() => go(k)}>{label}</button>)}
        </nav>
        <button className="btn sm side-out" onClick={() => { token.clear(); setAuthed(false); }}>Salir</button>
      </aside>
      <main className="main admin">
        <h1 className="page-title">{found[1]}</h1>
        <Panel key={found[0]} />
      </main>
    </div>
  );
}
