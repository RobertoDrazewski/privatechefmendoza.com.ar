import { Link } from 'react-router-dom';
import { BRAND } from '@shared/constants.js';
import { useT } from '../i18n/index.jsx';
import { useInstall } from '../hooks/useInstall.js';
import Icon from './Icon.jsx';

export default function Footer() {
  const { t } = useT();
  const { canInstall, install } = useInstall();
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <span className="lockup" aria-label={BRAND}>
          <small>Private Chef</small>
          <b>Robert Drążewski Abad</b>
          <small className="est">Est. Mendoza 2026</small>
        </span>
        <span>{t('footer.note')}</span>
        {canInstall && <button type="button" className="btn sm" onClick={install}>{t('footer.install')}</button>}
        <Link to="/admin" className="footer-admin"><Icon name="lock" />{t('footer.admin')}</Link>
      </div>
    </footer>
  );
}
