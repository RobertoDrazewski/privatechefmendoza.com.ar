import { Link } from 'react-router-dom';
import { BRAND } from '@shared/constants.js';
import { useT } from '../i18n/index.jsx';
import { INFO, INFO_LINKS } from '../i18n/info.js';
import { useInstall } from '../hooks/useInstall.js';
import Icon from './Icon.jsx';

export default function Footer() {
  const { t, lang } = useT();
  const { canInstall, install } = useInstall();
  const links = (INFO[lang] || INFO.es).links;
  return (
    <footer className="footer thin">
      <div className="wrap footer-grid">
        <div className="footer-seal">
          <img src="/sello.svg" alt={BRAND} width="220" height="220" loading="lazy" />
        </div>
        <div className="footer-side">
          <span className="lockup" aria-label={BRAND}>
            <small>Private Chef</small>
            <b>Robert Drążewski Abad</b>
            <small className="est">Est. Mendoza 2026</small>
            <small>{t('footer.note')}</small>
          </span>
        </div>
        <div className="footer-side end">
          <nav className="footer-links" aria-label="info">
            {INFO_LINKS.map((id) => <Link key={id} to={{ pathname: '/informacion', hash: `#${id}` }}>{links[id]}</Link>)}
          </nav>
          <Link to="/admin" className="footer-admin"><Icon name="lock" />{t('footer.admin')}</Link>
          {canInstall && <button type="button" className="btn sm" onClick={install}>{t('footer.install')}</button>}
        </div>
      </div>
      <p className="footer-powered">powered by <a href="https://puma-code.com" target="_blank" rel="noreferrer">puma-code.com</a></p>
    </footer>
  );
}
