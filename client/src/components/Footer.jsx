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
    <footer className="footer ft">
      <div className="wrap ft-grid">
        <div className="ft-seal">
          <img src="/sello.svg" alt={BRAND} width="220" height="220" loading="lazy" />
          <small className="ft-note">{t('footer.note')}</small>
        </div>
        <nav className="ft-links" aria-label="info">
          {INFO_LINKS.map((id) => <Link key={id} to={{ pathname: '/informacion', hash: `#${id}` }}>{links[id]}</Link>)}
        </nav>
        <div className="ft-actions">
          <Link to="/admin" className="ft-admin"><Icon name="lock" />{t('footer.admin')}</Link>
          {canInstall && <button type="button" className="btn sm" onClick={install}>{t('footer.install')}</button>}
        </div>
      </div>
      <p className="wrap ft-powered">powered by <a href="https://puma-code.com" target="_blank" rel="noreferrer">puma-code.com</a></p>
    </footer>
  );
}
