import { IDX } from '@shared/langs.js';
import { useEffect, useState } from 'react';
import { slotTime } from '@shared/constants.js';
import { useT } from '../../i18n/index.jsx';
import { api } from '../../lib/api.js';
import Icon from '../Icon.jsx';
import Captcha, { useCaptcha } from '../Captcha.jsx';

export default function StepPay({ b, config, goTo }) {
  const { t, lang } = useT();
  const { s, selection } = b;
  const [q, setQ] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState('mp'); // mp: pesos con Mercado Pago · usd: dólares por transferencia
  const cap = useCaptcha();

  useEffect(() => {
    let live = true;
    api.quote(selection, s.zone, s.client.email.trim(), s.client.referral.trim(), s.date).then((r) => live && setQ(r)).catch(() => live && setError('generic'));
    return () => { live = false; };
  }, [selection, s.zone, s.client.email, s.client.referral, s.date]);

  const money = (n) => new Intl.NumberFormat(lang === 'es' ? 'es-AR' : lang, { style: 'currency', currency: q.currency, maximumFractionDigits: 0 }).format(n);
  const zone = config.zones.find((z) => z.id === s.zone)?.name;
  const when = `${new Intl.DateTimeFormat(lang, { dateStyle: 'full' }).format(new Date(`${s.date}T00:00`))} · ${slotTime(s.slot)}`;
  const grill = s.format === 'grill';
  const usd = config.usdPayments && q?.usd ? q.usd : null;
  const usdMoney = (n) => `US$ ${new Intl.NumberFormat(lang === 'es' ? 'es-AR' : lang).format(n)}`;
  const inUsd = method === 'usd' && usd;

  const pay = async () => {
    setBusy(true);
    setError('');
    try {
      const { code } = await api.book({ selection, zone: s.zone, date: s.date, slot: s.slot, client: { ...s.client, lang }, referral: s.client.referral.trim(), accepts: true, utensils: true, captcha: cap.token });
      if (inUsd) {
        await api.payUsd(code);
        window.location.href = `/reserva/${code}`;
        return;
      }
      const { url } = await api.checkout(code);
      window.location.href = url;
    } catch (e) {
      setError(e.code || 'generic');
      setBusy(false);
      cap.reset();
      if (['slot_taken', 'date', 'season'].includes(e.code)) goTo('date');
    }
  };

  return (
    <>
      <h2>{t('pay.title')}</h2>
      <dl className="sum">
        <div><dt>{t('pay.service')}</dt><dd>{t(`format.${s.format}.t`)}</dd></div>
        <div><dt>{t('pay.guests')}</dt><dd>{s.persons}</dd></div>
        <div><dt>{t('pay.when')}</dt><dd>{when}</dd></div>
        <div><dt>{t('pay.where')}</dt><dd>{s.client.address}, {zone}</dd></div>
        {q ? (
          <>
            <div><dt>{t(grill ? 'pay.fee.grill' : 'pay.fee')}</dt><dd>{money(q.fee)}</dd></div>
            {q.teamCharge > 0 && <div><dt>{t('pay.team')}</dt><dd>{money(q.teamCharge)}</dd></div>}
            {q.materials > 0 && <div><dt>{t('pay.materials')}</dt><dd>{money(q.materials)}</dd></div>}
            {q.kids > 0 && <div><dt>{t('pay.kids')}</dt><dd>{money(q.kids)}</dd></div>}
            {q.wines > 0 && <div><dt>{t('pay.wines')}</dt><dd>{money(q.wines)}</dd></div>}
            {q.beers > 0 && <div><dt>{t('pay.beers')}</dt><dd>{money(q.beers)}</dd></div>}
            {q.discount > 0 && <div><dt>{q.discountReason === 'promo' && q.promoTitle ? `${t('pay.discount.promo')} · ${q.promoTitle[IDX[lang] ?? 0]}` : t(`pay.discount.${q.discountReason}`)}</dt><dd>− {money(q.discount)}</dd></div>}
            <div><dt>{t('pay.travel')}</dt><dd>{money(q.travel)}</dd></div>
            <div className="total"><dt>{t('pay.total')}</dt><dd>{money(q.total)}</dd></div>
            {inUsd && <div className="total"><dt>{t('pay.usd.total')}</dt><dd>{usdMoney(usd.total)}</dd></div>}
          </>
        ) : (
          <div><dt>{t('pay.loading')}</dt><dd /></div>
        )}
      </dl>
      {q?.referralInvalid && <p className="note">{t('pay.referral.invalid')}</p>}
      {grill && <p className="note">{t('pay.grill.note')}</p>}
      <p className="note">{t('pay.note')}</p>
      {usd && (
        <div className="opts" role="group" aria-label={t('pay.method.t')}>
          <button type="button" className="rc" aria-pressed={method === 'mp'} onClick={() => setMethod('mp')}>
            <span className="ico"><Icon name="card" /></span>
            <span><h3>{t('pay.method.mp.t')}</h3><p>{t('pay.method.mp.d')}</p></span>
          </button>
          <button type="button" className="rc" aria-pressed={method === 'usd'} onClick={() => setMethod('usd')}>
            <span className="ico"><Icon name="dollar" /></span>
            <span><h3>{t('pay.method.usd.t')}</h3><p>{t('pay.method.usd.d')}</p></span>
          </button>
        </div>
      )}
      {inUsd && <p className="note">{t('pay.usd.note', { r: new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(usd.rate) })}</p>}
      <Captcha cap={cap} />
      {error && <p className="error" role="alert">{t(`err.${error}`)}</p>}
      <button type="button" className="btn gold" disabled={!q || busy || !cap.ok} onClick={pay}>
        <Icon name={inUsd ? 'dollar' : 'card'} />{busy ? t('pay.sending') : t(inUsd ? 'pay.btn.usd' : 'pay.btn')}
      </button>
    </>
  );
}
