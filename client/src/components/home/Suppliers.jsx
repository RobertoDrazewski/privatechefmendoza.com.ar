import { useT } from '../../i18n/index.jsx';

const SUPPLIERS = [
  { key: 'wine', name: 'La Casa del Vino', group: 'drinks', logo: '/suppliers/casa-del-vino.png', ig: 'https://www.instagram.com/lacasadelvinomendoza/' },
  { key: 'greens', name: 'Giokana', group: 'greens', logo: '/suppliers/giokana.png', ig: 'https://www.instagram.com/giokanamicrogreens/' },
];

function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="4.500" />
      <circle cx="12" cy="12" r="3.600" />
      <path d="M16.800 7.200h.01" />
    </svg>
  );
}

export default function Suppliers() {
  const { t } = useT();
  return (
    <section id="suppliers" className="sec wrap">
      <div className="sec-head">
        <h2>{t('suppliers.title')}</h2>
        <p className="lead">{t('suppliers.sub')}</p>
      </div>
      <div className="origin-grid">
        {SUPPLIERS.map((s) => (
          <article key={s.key} className="rc sup">
            <a href={s.ig} target="_blank" rel="noopener noreferrer" className="sup-logo" aria-label={`${s.name} - Instagram`}>
              <img src={s.logo} alt={s.name} width="72" height="72" loading="lazy" />
            </a>
            <span>
              <span className="tag">{t(`suppliers.${s.group}`)}</span>
              <h3>{s.name}</h3>
              <p>{t(`suppliers.${s.key}.d`)}</p>
              <a href={s.ig} target="_blank" rel="noopener noreferrer" className="chip sup-link">
                <InstagramGlyph />
                {t('suppliers.ig')}
              </a>
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}
