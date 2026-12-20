import { useEffect, useState } from 'react';
import { BookOpen, ChartColumn, ChefHat, ClipboardList, CalendarDays, Eye, Globe, House, LogOut, Megaphone, ShoppingBasket, Star, Store, Tag, Users } from 'lucide-react';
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
import ClockWeather, { useWeather } from './admin/ClockWeather.jsx';
import Overview from './admin/Overview.jsx';
import Providers from './admin/Providers.jsx';

// id, nombre, ícono, nombre corto para la barra de abajo del celular, pantalla
const TABS = [
  ['home', 'INICIO', House, 'INICIO', null],
  ['bookings', 'RESERVAS', ClipboardList, 'RESERVAS', Bookings],
  ['calendar', 'CALENDARIO', CalendarDays, 'CALEND.', CalendarSync],
  ['accounting', 'NÚMEROS', ChartColumn, 'NÚMEROS', Accounting],
  ['visits', 'VISITAS', Eye, 'VISITAS', Visits],
  ['clients', 'CLIENTES', Users, 'CLIENTES', Clients],
  ['menus', 'MENÚS', ChefHat, 'MENÚS', Menus],
  ['recipes', 'RECETAS', BookOpen, 'RECETAS', Recipes],
  ['supplies', 'INSUMOS', ShoppingBasket, 'INSUMOS', Supplies],
  ['providers', 'PROVEEDORES', Store, 'PROVEED.', Providers],
  ['prices', 'TARIFAS', Tag, 'TARIFAS', Prices],
  ['promos', 'PROMOCIONES', Megaphone, 'PROMOS', Promos],
  ['reviews', 'RESEÑAS', Star, 'RESEÑAS', Reviews],
];

function Login({ onOk }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    token.set(value.trim().replace(/^(['"])(.*)\1$/, '$2').trim());
    try { await admin.check(); onOk(); } catch (err) { token.clear(); setError(err.status === 429 ? 'Demasiados intentos. Probá en unos minutos.' : err.status === 404 ? 'Clave incorrecta.' : 'No se pudo conectar con el servidor. Probá de nuevo.'); }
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
        {error && <p className="err">{error}</p>}
        <button className="btn gold" disabled={!value}>Entrar</button>
        <a className="btn" href="/">Volver a la web</a>
      </form>
    </main>
  );
}

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(!!token.get());
  const [tab, setTab] = useState('home');
  const weather = useWeather();

  useEffect(() => {
    document.title = `Admin · ${BRAND}`;
    if (token.get()) admin.check().then(() => setAuthed(true)).catch(() => token.clear()).finally(() => setChecking(false));
  }, []);

  if (checking) return null;
  if (!authed) return <Login onOk={() => setAuthed(true)} />;

  const Panel = TABS.find(([k]) => k === tab)[4];
  const go = (k) => { setTab(k); window.scrollTo(0, 0); };
  return (
    <div className="admin shell">
      <header className="sh-head">
        <span className="sh-brand"><img src="/sello.svg" alt="" width="36" height="36" />Private Chef Mendoza</span>
        <ClockWeather weather={weather} />
        <div className="sh-actions">
          <span className="sh-me"><span className="sh-avatar">C</span><span className="sh-name">Chef</span></span>
          <a className="sh-icon" href="/" aria-label="Volver a la web"><Globe size={24} /><span>VOLVER A LA WEB</span></a>
          <button type="button" className="sh-icon" aria-label="Salir" onClick={() => { token.clear(); window.location.assign('/'); }}><LogOut size={24} /><span>SALIR</span></button>
        </div>
      </header>
      <nav className="sh-nav" aria-label="Herramientas">
        {TABS.map(([k, label, Ico, short]) => (
          <button key={k} type="button" className={tab === k ? 'on' : ''} aria-current={tab === k ? 'page' : undefined} aria-label={label} onClick={() => go(k)}>
            <Ico size={24} /><span className="n-long">{label}</span><span className="n-short">{short}</span>
          </button>
        ))}
      </nav>
      <main className="sh-main"><div className="sh-wrap">{tab === 'home' ? <Overview weather={weather} go={go} /> : <Panel />}</div></main>
    </div>
  );
}
