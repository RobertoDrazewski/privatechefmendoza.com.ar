import { Link } from 'react-router-dom';
import { useT } from '../../i18n/index.jsx';
import { Card } from '../ui.jsx';
import Icon from '../Icon.jsx';

// Fotos en orden cronológico, de la más antigua a la más reciente.
const PHOTOS = [
  ['chef-brigada', 'ph1', '22% 50%'],
  ['chef-cocina', 'ph2', '50% 50%'],
  ['chef-hoy', 'ph3', '50% 50%'],
];

// Trayectoria, del puesto más reciente al más antiguo.
const JOBS = [
  ['cote', 'hat'],
  ['harbour', 'flame'],
  ['forno', 'wheat'],
  ['canteen', 'hat'],
  ['brace', 'knife'],
  ['social', 'knife'],
  ['iguanas', 'knife'],
];

const SKILLS = ['s1', 's2', 's3', 's4', 's5'];

export default function About() {
  const { t, lang } = useT();
  return (
    <section id="about" className="sec wrap aboutme">
      <div className="sec-head">
        <h2>{t('aboutme.title')}</h2>
        <p className="lead">{t('aboutme.sub')}</p>
      </div>

      <ul className="aboutme-photos" aria-label={t('aboutme.photos')}>
        {PHOTOS.map(([file, key, pos]) => (
          <li key={file}>
            <figure>
              <img src={`/about/${file}.jpg`} alt={t(`aboutme.${key}`)} width="1000" height="1000" loading="lazy" style={{ objectPosition: pos }} />
              <figcaption>{t(`aboutme.${key}`)}</figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <h3 className="aboutme-h">{t('aboutme.cv')}</h3>
      <ul className="aboutme-jobs">
        {JOBS.map(([key, icon]) => (
          <Card as="li" key={key} icon={icon} title={t(`aboutme.${key}.t`)}>
            <small className="role">{t(`aboutme.${key}.r`)}</small>
            <p>{t(`aboutme.${key}.d`)}</p>
          </Card>
        ))}
      </ul>

      <ul className="aboutme-skills" aria-label={t('aboutme.skills')}>
        {SKILLS.map((k) => <li key={k}>{t(`aboutme.${k}`)}</li>)}
      </ul>

      <div className="actions aboutme-actions">
        <a className="btn gold" href={`/cv/cv-${lang}.pdf`} download>
          <Icon name="download" />{t('aboutme.dl')}
        </a>
        <Link to="/reservar" className="btn">{t('hero.cta')}</Link>
      </div>
    </section>
  );
}
