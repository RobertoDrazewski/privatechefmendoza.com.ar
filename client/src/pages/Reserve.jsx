import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useT } from '../i18n/index.jsx';
import { api } from '../lib/api.js';
import { STEPS, STEP_ICONS, useBooking } from '../hooks/useBooking.js';
import Icon from '../components/Icon.jsx';
import StepWho from '../components/reserve/StepWho.jsx';
import StepFormat from '../components/reserve/StepFormat.jsx';
import StepChoose from '../components/reserve/StepChoose.jsx';
import StepDate from '../components/reserve/StepDate.jsx';
import StepDetails from '../components/reserve/StepDetails.jsx';
import StepPay from '../components/reserve/StepPay.jsx';

const VIEWS = { who: StepWho, format: StepFormat, choose: StepChoose, date: StepDate, details: StepDetails, pay: StepPay };

export default function Reserve() {
  const { t } = useT();
  const [params] = useSearchParams();
  const b = useBooking(params.get('f'));
  const [config, setConfig] = useState(null);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const ref = (params.get('ref') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (ref) b.dispatch({ type: 'client', field: 'referral', value: ref });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { api.config().then(setConfig).catch(() => setFailed(true)); }, []);

  const goTo = (name) => setIndex(STEPS.indexOf(name));
  // Se puede abrir un paso solo si todos los anteriores están completos.
  const canOpen = (i) => STEPS.slice(0, i).every((name) => b.valid[name]);
  const current = STEPS[index];
  const View = VIEWS[current];

  return (
    <main className="wrap reserve">
      <h1 style={{ fontSize: 'clamp(2rem, 7vw, 3rem)' }}>{t('book.title')}</h1>

      <nav className="stepper" aria-label={t('book.title')}>
        {STEPS.map((name, i) => (
          <button key={name} type="button" disabled={!canOpen(i)} className={i === index ? 'on' : i < index ? 'done' : ''} aria-current={i === index ? 'step' : undefined} onClick={() => setIndex(i)}>
            <span className="ico"><Icon name={i < index && b.valid[name] ? 'check' : STEP_ICONS[name]} /></span>
            {t(`step.${name}`)}
          </button>
        ))}
      </nav>

      <section className="panel">
        {failed && <p className="error" role="alert">{t('err.generic')}</p>}
        {!config && !failed && <p className="note">{t('common.loading')}</p>}
        {config && <View b={b} config={config} goTo={goTo} />}
      </section>

      <div className="nav-row">
        <button type="button" className="btn" disabled={index === 0} onClick={() => setIndex(index - 1)}><Icon name="left" />{t('nav.back')}</button>
        {current !== 'pay' && (
          <button type="button" className="btn gold" disabled={!b.valid[current]} onClick={() => setIndex(index + 1)}>{t('nav.next')}<Icon name="right" /></button>
        )}
      </div>
    </main>
  );
}
