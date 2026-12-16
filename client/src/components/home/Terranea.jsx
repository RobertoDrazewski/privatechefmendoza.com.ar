import { useT } from '../../i18n/index.jsx';
import Carousel from '../Carousel.jsx';

const IG = 'https://www.instagram.com/terraneacasarural/';
const PHOTOS = ['casa', 'laguna', 'atardecer', 'comedor', 'estar', 'olivar', 'vinedo'];

function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="4.500" />
      <circle cx="12" cy="12" r="3.600" />
      <path d="M16.800 7.200h.01" />
    </svg>
  );
}

export default function Terranea() {
  const { t } = useT();
  return (
    <section id="terranea" className="sec wrap">
      <div className="sec-head">
        <h2>{t('terranea.title')}</h2>
      </div>
      <div className="ter">
        <Carousel always className="ter-track">
          {PHOTOS.map((p, i) => (
            <div key={p} className="ter-slide">
              <img src={`/terranea/${p}.jpg`} alt={t('terranea.alt')} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
            </div>
          ))}
        </Carousel>
        <article className="rc ter-card">
          <a href={IG} target="_blank" rel="noopener noreferrer" className="sup-logo light ter-logo" aria-label="Terranea Casa Rural - Instagram">
            <img src="/terranea/logo.png" alt="Terranea Casa Rural" loading="lazy" />
          </a>
          <span className="tag">{t('terranea.badge')}</span>
          <p>{t('terranea.bio')}</p>
          <p>{t('terranea.coop')}</p>
          <a href={IG} target="_blank" rel="noopener noreferrer" className="chip sup-link">
            <InstagramGlyph />
            {t('suppliers.ig')}
          </a>
        </article>
      </div>
    </section>
  );
}
