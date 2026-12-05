import { Link } from 'react-router-dom';
import { BRAND } from '@shared/constants.js';
import { LANGS, useT } from '../i18n/index.jsx';

const LINKS = ['menus', 'grill', 'wines', 'how', 'special', 'reviews', 'contact'];

export default function Header() {
  const { t, lang, setLang } = useT();
  return (
    <header className="site">
      <div className="wrap">
        <Link to="/" className="brand" aria-label={BRAND}>
          <img src="/logo.svg" alt="" width="40" height="40" />
          <span><small>Private Chef</small>Robert Drążewski Abad</span>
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
