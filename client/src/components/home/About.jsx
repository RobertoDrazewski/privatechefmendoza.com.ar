import { Link } from 'react-router-dom';
import { useT } from '../../i18n/index.jsx';
import { Card } from '../ui.jsx';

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

const STORY = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
const SKILLS = ['s1', 's2', 's3', 's4', 's5'];

export default function About() {
  const { t } = useT();
  return (
    <section id="about" className="sec wrap aboutme">
      <div className="sec-head">
        <h2>{t('aboutme.title')}</h2>
        <p className="lead">{t('aboutme.sub')}</p>
      </div>

      <div className="aboutme-story">
        {STORY.map((k) => <p key={k}>{t(`aboutme.${k}`)}</p>)}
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
        <Link to="/reservar" className="btn gold">{t('hero.cta')}</Link>
      </div>
    </section>
  );
}
