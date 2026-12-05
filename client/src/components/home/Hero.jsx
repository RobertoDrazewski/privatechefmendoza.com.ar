import { Link } from 'react-router-dom';
import { BRAND } from '@shared/constants.js';
import { useT } from '../../i18n/index.jsx';
import Icon from '../Icon.jsx';

const CREDENTIALS = [['fr', 'hat'], ['en', 'clock'], ['it', 'leaf'], ['ha', 'check']];

export default function Hero() {
  const { t } = useT();
  return (
    <>
      <section className="wrap hero">
        <div className="hero-text">
          <p className="kicker">{t('hero.kicker')}</p>
          <h1>{t('about.p1')}</h1>
          <p className="hero-bio">{t('about.p2')}</p>
          <p className="hero-bio">{t('about.p3')}</p>
          <p className="hero-bio">{t('about.p4')}</p>
          <div className="actions">
            <Link to="/reservar" className="btn gold">{t('hero.cta')}</Link>
            <a href="#menus" className="btn">{t('hero.cta2')}</a>
          </div>
        </div>
        <figure className="hero-photo">
          <img src="/chef.jpg" alt={BRAND} width="1100" height="1100" fetchpriority="high" />
        </figure>
      </section>
      <ul className="wrap creds hs">
        {CREDENTIALS.map(([key, icon]) => (
          <li key={key}>
            <span className="ico"><Icon name={icon} /></span>
            <span>
              <strong>{t(`about.${key}.t`)}</strong>
              <small>{t(`about.${key}.d`)}</small>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
