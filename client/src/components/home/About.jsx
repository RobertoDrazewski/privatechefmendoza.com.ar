import { useT } from '../../i18n/index.jsx';
import { Card } from '../ui.jsx';

// Cada fila alterna texto y foto. Las fotos van en orden cronológico,
// de la más antigua a la más reciente.
const ROWS = [
  { photo: 'chef-brigada', cap: 'ph1', pos: '22% 50%', paras: ['p1', 'p2'] },
  { photo: 'chef-cocina', cap: 'ph2', pos: '50% 50%', paras: ['p3', 'p4'] },
  { photo: 'chef-hoy', cap: 'ph3', pos: '50% 50%', paras: ['p5', 'p6'] },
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

export default function About() {
  const { t } = useT();
  return (
    <section id="about" className="sec wrap aboutme">
      <div className="sec-head">
        <h2>{t('aboutme.title')}</h2>
        <p className="lead">{t('aboutme.sub')}</p>
      </div>

      {ROWS.map((row, i) => (
        <article key={row.photo} className={`aboutme-row${i % 2 ? ' rev' : ''}`}>
          <div className="aboutme-text">
            {row.paras.map((k) => <p key={k} className={k === 'p1' ? 'lead-p' : undefined}>{t(`aboutme.${k}`)}</p>)}
          </div>
          <figure className="aboutme-fig">
            <img src={`/about/${row.photo}.jpg`} alt={t(`aboutme.${row.cap}`)} width="1000" height="1000" loading="lazy" style={{ objectPosition: row.pos }} />
            <figcaption>{t(`aboutme.${row.cap}`)}</figcaption>
          </figure>
        </article>
      ))}

      <h3 className="aboutme-h">{t('aboutme.cv')}</h3>
      <ul className="aboutme-jobs">
        {JOBS.map(([key, icon]) => (
          <Card as="li" key={key} icon={icon} title={t(`aboutme.${key}.t`)}>
            <small className="role">{t(`aboutme.${key}.r`)}</small>
            <p>{t(`aboutme.${key}.d`)}</p>
          </Card>
        ))}
      </ul>
    </section>
  );
}
