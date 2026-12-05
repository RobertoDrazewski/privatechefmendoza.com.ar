import { useState } from 'react';
import { useT } from '../../i18n/index.jsx';
import { api } from '../../lib/api.js';
import Icon from '../Icon.jsx';
import Captcha, { useCaptcha } from '../Captcha.jsx';

const EMPTY = { name: '', email: '', phone: '', message: '', website: '' };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const { t } = useT();
  const [f, setF] = useState(EMPTY);
  const [state, setState] = useState('idle'); // idle | sending | sent | error
  const cap = useCaptcha();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ok = f.name.trim().length >= 2 && EMAIL.test(f.email.trim()) && f.message.trim().length >= 10 && cap.ok;

  const send = async (e) => {
    e.preventDefault();
    if (!ok || state === 'sending') return;
    setState('sending');
    try {
      await api.contact({ ...f, captcha: cap.token });
      setF(EMPTY);
      setState('sent');
    } catch {
      cap.reset();
      setState('error');
    }
  };

  return (
    <section id="contact" className="sec wrap">
      <div className="sec-head">
        <h2>{t('contact.title')}</h2>
        <p className="lead">{t('contact.sub')}</p>
      </div>
      {state === 'sent' ? (
        <p className="notice ok" role="status"><Icon name="check" /><span>{t('contact.sent')}</span></p>
      ) : (
        <form className="contact-form" onSubmit={send} noValidate>
          <div className="fields two">
            <label className="field"><span>{t('contact.name')}</span><input type="text" autoComplete="name" maxLength={80} value={f.name} onChange={set('name')} /></label>
            <label className="field"><span>{t('contact.email')}</span><input type="email" autoComplete="email" maxLength={120} value={f.email} onChange={set('email')} /></label>
          </div>
          <label className="field"><span>{t('contact.phone')}</span><input type="tel" autoComplete="tel" maxLength={30} value={f.phone} onChange={set('phone')} /></label>
          <label className="field"><span>{t('contact.message')}</span><textarea style={{ minHeight: 130 }} maxLength={1500} value={f.message} onChange={set('message')} /></label>
          {/* Campo oculto: solo los programas automáticos lo completan. */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" value={f.website} onChange={set('website')} />
          <Captcha cap={cap} />
          {state === 'error' && <p className="error" role="alert">{t('contact.error')}</p>}
          <button type="submit" className="btn gold" disabled={!ok || state === 'sending'}>
            <Icon name="mail" />{state === 'sending' ? t('contact.sending') : t('contact.send')}
          </button>
          <p className="note">{t('contact.note')}</p>
        </form>
      )}
    </section>
  );
}
