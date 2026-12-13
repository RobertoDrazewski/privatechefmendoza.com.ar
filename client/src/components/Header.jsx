import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BRAND } from '@shared/constants.js';
import { LANGS, LANG_NAME, useT } from '../i18n/index.jsx';
import { langPrefix } from '@shared/langs.js';

const LINKS = ['about', 'menus', 'italian', 'grill', 'special', 'how', 'referral', 'contact'];
// En estas pantallas el botón fijo de reserva no corresponde.
const NO_BAR = /^\/(reservar|admin|reserva|resena|informacion)/;

export default function Header() {
  const { t, lang, setLang } = useT();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [bar, setBar] = useState(false);
  const [menuLang, setMenuLang] = useState(false);
  useEffect(() => {
    const on = () => setBar(window.scrollY > 520);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setOpen(false); setMenuLang(false); }, [pathname]);
  useEffect(() => {
    if (!menuLang) return undefined;
    const off = (e) => { if (!e.target.closest?.('.lang-pop')) setMenuLang(false); };
    document.addEventListener('click', off);
    return () => document.removeEventListener('click', off);
  }, [menuLang]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Cada idioma es un enlace real (/en, /pt, ...): los buscadores lo siguen y quien elige queda con esa preferencia.
  const here = () => {
    const base = langPrefix(lang);
    const p = window.location.pathname;
    return (p.startsWith(base) ? p.slice(base.length) : p) || '/';
  };
  const href = (l) => `${langPrefix(l)}${here()}${typeof window === 'undefined' ? '' : window.location.search}`;
  const pick = (e, l) => { e.preventDefault(); setMenuLang(false); setLang(l); };
  const langs = (cls, inline) => (
    <div className={`${cls}${inline ? ' lang-grid' : ' lang-pop'}`} role="group" aria-label="idioma">
      {inline ? LANGS.map((l) => (
        <a key={l} href={href(l)} hrefLang={l} lang={l} aria-current={l === lang ? 'true' : undefined} onClick={(e) => pick(e, l)}>{LANG_NAME[l]}</a>
      )) : (
        <>
          <button type="button" className="lang-cur" aria-expanded={menuLang} aria-haspopup="true" onClick={() => setMenuLang((v) => !v)}>
            {lang.toUpperCase()}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </button>
          {menuLang && (
            <ul className="lang-list">
              {LANGS.map((l) => (
                <li key={l}><a href={href(l)} hrefLang={l} lang={l} aria-current={l === lang ? 'true' : undefined} onClick={(e) => pick(e, l)}>{LANG_NAME[l]}</a></li>
              ))}
            </ul>
          )}
        </>
      )}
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
            {langs('lang in-menu', true)}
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
