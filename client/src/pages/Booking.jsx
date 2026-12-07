import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { slotTime } from '@shared/constants.js';
import { useT } from '../i18n/index.jsx';
import { api } from '../lib/api.js';
import Icon from '../components/Icon.jsx';

export default function Booking() {
  const { t, lang } = useT();
  const { code } = useParams();
  const [params] = useSearchParams();
  const [booking, setBooking] = useState(null);
  const [config, setConfig] = useState(null);
  const [missing, setMissing] = useState(false);

  const load = useCallback(() => api.booking(code).then(setBooking).catch(() => setMissing(true)), [code]);

  useEffect(() => {
    api.config().then(setConfig).catch(() => {});
    // Al volver de Mercado Pago se verifica el pago contra su API antes de mostrar el estado.
    const paymentId = params.get('payment_id') || params.get('collection_id');
    (paymentId ? api.confirmPayment(code, paymentId).catch(() => {}) : Promise.resolve()).then(load);
  }, [code, params, load]);

  const simulate = async () => { await api.devConfirm(code); load(); };

  if (missing) return <main className="narrow reserve"><p className="error">{t('bk.notfound')}</p><Link to="/" className="btn">{t('bk.home')}</Link></main>;
  if (!booking) return <main className="narrow reserve"><p className="note">{t('common.loading')}</p></main>;

  const paid = booking.status === 'paid';
  const when = `${new Intl.DateTimeFormat(lang, { dateStyle: 'full' }).format(new Date(`${booking.date}T00:00`))} · ${slotTime(booking.slot)}`;
  const prep = booking.format === 'menu' || booking.format === 'grill' ? 'bk.prep' : 'bk.menu';

  return (
    <main className="narrow reserve">
      <section className="panel">
        <p className="kicker">{t('bk.title')}</p>
        <h2 className={paid ? 'ok' : ''}>{paid ? t('bk.paid') : t('bk.pending')}</h2>
        <p className="lead">{paid ? t('bk.paid.d') : t('bk.pending.d')}</p>
        <div className="field">
          <span>{t('bk.code')}</span>
          <p className="code">{booking.code}</p>
        </div>
        <dl className="sum">
          <div><dt>{t('pay.service')}</dt><dd>{t(`format.${booking.format}.t`)}</dd></div>
          <div><dt>{t('pay.guests')}</dt><dd>{booking.persons}</dd></div>
          <div><dt>{t('pay.when')}</dt><dd>{when}</dd></div>
        </dl>
        {paid && booking.chef && (
          <div className="rc">
            <span className="ico"><Icon name="lock" /></span>
            <span>
              <h3>{t('bk.gate.t')}</h3>
              <p>{t('bk.gate.d')}</p>
              <dl className="sum">
                <div><dt>{t('bk.gate.name')}</dt><dd>{booking.chef.name}</dd></div>
                <div><dt>{t('bk.gate.dni')}</dt><dd>{booking.chef.dni}</dd></div>
              </dl>
            </span>
          </div>
        )}
        {paid && <p className="note">{t('bk.contact')}</p>}
        {paid && <div className="share"><h3>{t('bk.share.t')}</h3><p className="note">{t('bk.share.d')}</p></div>}
        {paid && <p className="note">{t(prep)}</p>}
        {!paid && config?.devPayments && <button type="button" className="btn gold" onClick={simulate}>{t('bk.dev')}</button>}
        {paid && <Link to={`/resena?code=${booking.code}`} className="btn">{t('bk.review')}</Link>}
        <Link to="/" className="btn">{t('bk.home')}</Link>
      </section>
    </main>
  );
}
