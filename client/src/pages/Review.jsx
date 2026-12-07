import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useT } from '../i18n/index.jsx';
import { api } from '../lib/api.js';
import { Stars } from '../components/ui.jsx';
import Captcha, { useCaptcha } from '../components/Captcha.jsx';

export default function Review() {
  const { t } = useT();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ code: params.get('code') || '', email: '', name: '', anon: false, rating: 5, text: '' });
  const [state, setState] = useState({ status: 'idle', error: '' });
  const cap = useCaptcha();
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setState({ status: 'sending', error: '' });
    try {
      await api.sendReview({ ...form, code: form.code.trim().toUpperCase(), name: form.anon ? '' : form.name.trim().split(/\s+/)[0], captcha: cap.token });
      setState({ status: 'done', error: '' });
    } catch (err) {
      cap.reset();
      setState({ status: 'idle', error: ['not_client', 'too_early', 'already'].includes(err.code) ? err.code : 'generic' });
    }
  };

  if (state.status === 'done') {
    return (
      <main className="narrow reserve">
        <section className="panel">
          <h2 className="ok">{t('rv.thanks')}</h2>
          <Link to="/" className="btn">{t('nav.back')}</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="narrow reserve">
      <form className="panel" onSubmit={submit}>
        <h2>{t('rv.title')}</h2>
        <p className="lead">{t('rv.sub')}</p>
        <div className="fields two">
          <label className="field"><span>{t('rv.code')}</span><input type="text" required maxLength={8} autoCapitalize="characters" value={form.code} onChange={set('code')} /></label>
          <label className="field"><span>{t('f.email')}</span><input type="email" required value={form.email} onChange={set('email')} /></label>
        </div>
        <label className="field"><span>{t('rv.name')}</span><input type="text" required={!form.anon} disabled={form.anon} maxLength={24} autoComplete="given-name" value={form.anon ? '' : form.name} onChange={set('name')} /></label>
        <label className="check"><input type="checkbox" checked={form.anon} onChange={(e) => setForm({ ...form, anon: e.target.checked })} /><span>{t('rv.anon.pick')}</span></label>
        <div className="field"><span>{t('rv.rating')}</span><Stars value={form.rating} onChange={(rating) => setForm({ ...form, rating })} /></div>
        <label className="field"><span>{t('rv.text')}</span><textarea required minLength={10} maxLength={600} value={form.text} onChange={set('text')} /></label>
        <Captcha cap={cap} />
        {state.error && <p className="error" role="alert">{t(`err.${state.error}`)}</p>}
        <button type="submit" className="btn gold" disabled={state.status === 'sending' || !cap.ok}>{t('rv.send')}</button>
      </form>
    </main>
  );
}
