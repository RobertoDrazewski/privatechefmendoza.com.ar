import { Link } from 'react-router-dom';
import { BRAND } from '@shared/constants.js';
import { useT } from '../i18n/index.jsx';
import { useInstall } from '../hooks/useInstall.js';
import Icon from './Icon.jsx';

export default function Footer() {
  const { t } = useT();
  const { canInstall, install } = useInstall();
  return (
    <footer className="footer thin">
      <div className="wrap footer-row">
        <img src="/icon.svg" alt="RD" width="44" height="44" className="footer-mark" />
        <span className="lockup" aria-label={BRAND}>
          <small>Private Chef</small>
          <b>Robert Drążewski Abad</b>
          <small className="est">Est. Mendoza 2026</small>
          <small>{t('footer.note')}</small>
        </span>
      </div>
      <div className="wrap footer-mid">
        <Link to="/admin" className="footer-admin"><Icon name="lock" />{t('footer.admin')}</Link>
        {canInstall && <button type="button" className="btn sm" onClick={install}>{t('footer.install')}</button>}
      </div>
      <p className="footer-powered">powered by <a href="https://puma-code.com" target="_blank" rel="noreferrer">puma-code.com</a></p>
    </footer>
  );
}
