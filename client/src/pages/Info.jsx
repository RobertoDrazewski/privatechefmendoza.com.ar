import { Link } from 'react-router-dom';
import { useT } from '../i18n/index.jsx';
import { INFO, INFO_LINKS } from '../i18n/info.js';
import { Card } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';

export default function Info() {
  const { lang } = useT();
  const d = INFO[lang] || INFO.es;
  return (
    <main className="narrow info">
      <header className="info-head">
        <h1>{d.title}</h1>
        <p className="lead">{d.sub}</p>
        <nav className="info-nav" aria-label={d.title}>
          {INFO_LINKS.map((id) => <Link key={id} className="chip" to={{ pathname: '/informacion', hash: `#${id}` }}>{d.links[id]}</Link>)}
        </nav>
      </header>

      {d.sections.map((s) => (
        <section key={s.id} id={s.id} className="info-sec">
          <h2>{s.title}</h2>
          <div className="info-list">
            {s.items.map((it) => (
              <Card key={it.t} icon={it.i} title={it.t}>
                <p>{it.d}</p>
                {it.link && <Link className="info-link" to={it.link}>{d.links.arrepentimiento}</Link>}
              </Card>
            ))}
          </div>
        </section>
      ))}

      <section id="faq" className="info-sec">
        <h2>{d.faqTitle}</h2>
        <div className="info-list">
          {d.faq.map((f) => (
            <details key={f.q} className="faq">
              <summary>
                <span className="ico"><Icon name="star" /></span>
                <span>{f.q}</span>
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
