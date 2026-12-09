import { Link } from 'react-router-dom';
import { BRAND } from '@shared/constants.js';
import { LANGS, useT } from '../i18n/index.jsx';

const LINKS = ['about', 'menus', 'grill', 'special', 'how', 'referral', 'contact'];

export default function Header() {
  const { t, lang, setLang } = useT();
  return (
    <header className="site">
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
          <div className="lang" role="group" aria-label="idioma">
            {LANGS.map((l) => (
              <button key={l} type="button" aria-pressed={l === lang} onClick={() => setLang(l)}>{l}</button>
            ))}
          </div>
          <Link to="/reservar" className="btn gold sm">{t('nav.book')}</Link>
        </div>
      </div>
    </header>
  );
}
