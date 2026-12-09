import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../i18n/index.jsx';
import { api } from '../lib/api.js';
import { Stars } from '../components/ui.jsx';
import Captcha, { useCaptcha } from '../components/Captcha.jsx';

export default function Review() {
  const { t, lang } = useT();
  const [form, setForm] = useState({ name: '', anon: false, rating: 5, text: '', website: '' });
  const [state, setState] = useState({ status: 'idle', error: '' });
  const cap = useCaptcha();
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setState({ status: 'sending', error: '' });
    try {
      await api.sendReview({ rating: form.rating, text: form.text, website: form.website, lang, name: form.anon ? '' : form.name.trim().split(/\s+/)[0], captcha: cap.token });
      setState({ status: 'done', error: '' });
    } catch {
      cap.reset();
      setState({ status: 'idle', error: 'generic' });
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
        <div className="field"><span>{t('rv.rating')}</span><Stars value={form.rating} onChange={(rating) => setForm({ ...form, rating })} /></div>
        <label className="field"><span>{t('rv.name')}</span><input type="text" required={!form.anon} disabled={form.anon} maxLength={24} autoComplete="given-name" value={form.anon ? '' : form.name} onChange={set('name')} /></label>
        <label className="check"><input type="checkbox" checked={form.anon} onChange={(e) => setForm({ ...form, anon: e.target.checked })} /><span>{t('rv.anon.pick')}</span></label>
        <label className="field"><span>{t('rv.text')}</span><textarea maxLength={600} value={form.text} onChange={set('text')} /></label>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />
        <Captcha cap={cap} />
        {state.error && <p className="error" role="alert">{t(`err.${state.error}`)}</p>}
        <button type="submit" className="btn gold" disabled={state.status === 'sending' || !cap.ok}>{t('rv.send')}</button>
      </form>
    </main>
  );
}
