import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BRAND } from '@shared/constants.js';
import { LANGS, useT } from '../i18n/index.jsx';

const LINKS = ['about', 'menus', 'italian', 'grill', 'special', 'how', 'referral', 'contact'];
// En estas pantallas el botón fijo de reserva no corresponde.
const NO_BAR = /^\/(reservar|admin|reserva|resena|informacion)/;

export default function Header() {
  const { t, lang, setLang } = useT();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [bar, setBar] = useState(false);
  useEffect(() => {
    const on = () => setBar(window.scrollY > 520);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const langs = (cls) => (
    <div className={cls} role="group" aria-label="idioma">
      {LANGS.map((l) => (
        <button key={l} type="button" aria-pressed={l === lang} onClick={() => setLang(l)}>{l}</button>
      ))}
    </div>
  );

  return (
    <>
      <header className={`site${open ? ' menu-open' : ''}`}>
        <div className="wrap">
          <Link to="/" className="brand" aria-label={BRAND}>
            <img src="/sello.svg" alt="" width="44" height="44" />
            <span className="lockup">
              <small>Private Chef</small>
              <b>Robert Drążewski Abad</b>
              <small className="est">Est. Mendoza 2026</small>
            </span>
          </Link>
          <nav className="nav" aria-label="principal">
            {LINKS.map((k) => (
              <Link key={k} to={`/#${k}`}>{t(`nav.${k}`)}</Link>
            ))}
          </nav>
          <div className="tools">
            {langs('lang')}
            <Link to="/reservar" className="btn gold sm">{t('nav.book')}</Link>
            <button type="button" className="menu-btn" aria-expanded={open} aria-controls="mobile-menu" aria-label="Menú" onClick={() => setOpen((v) => !v)}>
              <span /><span /><span />
            </button>
          </div>
        </div>
        <div id="mobile-menu" className="mobile-menu" hidden={!open}>
          <nav className="wrap" aria-label="menú">
            {LINKS.map((k) => (
              <Link key={k} to={`/#${k}`} onClick={() => setOpen(false)}>{t(`nav.${k}`)}</Link>
            ))}
            {langs('lang in-menu')}
          </nav>
        </div>
      </header>
      {!NO_BAR.test(pathname) && (
        <div className={`book-bar${bar ? ' show' : ''}`}>
          <Link to="/reservar" className="btn gold">{t('nav.book')}</Link>
        </div>
      )}
    </>
  );
}
