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
  const half = Math.ceil(INFO_LINKS.length / 2);
  const list = (ids) => ids.map((id) => <Link key={id} to={{ pathname: '/informacion', hash: `#${id}` }}>{links[id]}</Link>);
  return (
    <footer className="footer thin">
      <div className="wrap footer-grid">
        <div className="footer-seal">
          <img src="/sello.svg" alt={BRAND} width="220" height="220" loading="lazy" />
          <small className="footer-note">{t('footer.note')}</small>
        </div>
        <div className="footer-side">
          <nav className="footer-links" aria-label="info">{list(INFO_LINKS.slice(0, half))}</nav>
        </div>
        <div className="footer-side end">
          <nav className="footer-links" aria-label="info">{list(INFO_LINKS.slice(half))}</nav>
          <Link to="/admin" className="footer-admin"><Icon name="lock" />{t('footer.admin')}</Link>
          {canInstall && <button type="button" className="btn sm" onClick={install}>{t('footer.install')}</button>}
        </div>
      </div>
      <p className="footer-powered">powered by <a href="https://puma-code.com" target="_blank" rel="noreferrer">puma-code.com</a></p>
    </footer>
  );
}
