import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { useT } from '../i18n/index.jsx';

/** Chat flotante con el asistente del chef. Responde en el idioma en que se le escribe. */
export default function ChatWidget() {
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState([]); // { role: 'user' | 'assistant', content, error? }
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs, open, busy]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const send = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || busy) return;
    const next = [...msgs.filter((m) => !m.error), { role: 'user', content }];
    setMsgs(next); setText(''); setBusy(true);
    try {
      const { reply } = await api.chat(lang, next.slice(-10).map(({ role, content: c }) => ({ role, content: c })));
      setMsgs([...next, { role: 'assistant', content: reply }]);
    } catch {
      setMsgs([...next, { role: 'assistant', content: t('chat.err'), error: true }]);
    } finally { setBusy(false); }
  };

  return (
    <div className="chat">
      {open && (
        <section className="chat-panel" role="dialog" aria-label={t('chat.title')}>
          <header>
            <img src="/chef-head.jpg" alt="" width="40" height="40" />
            <strong>{t('chat.title')}</strong>
            <button type="button" className="chat-x" onClick={() => setOpen(false)} aria-label={t('chat.close')}>×</button>
          </header>
          <div className="chat-log" aria-live="polite">
            <p className="msg bot">{t('chat.hello')}</p>
            {msgs.map((m, k) => <p key={k} className={`msg ${m.role === 'user' ? 'me' : 'bot'}`}>{m.content}</p>)}
            {busy && <p className="msg bot typing" aria-label="…"><i /><i /><i /></p>}
            <span ref={end} />
          </div>
          <form onSubmit={send}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('chat.ph')} maxLength={800} aria-label={t('chat.ph')} />
            <button className="btn gold sm" disabled={busy || !text.trim()}>{t('chat.send')}</button>
          </form>
          <small>{t('chat.note')}</small>
        </section>
      )}
      {!open && (
        <button type="button" className="chat-fab" onClick={() => setOpen(true)} aria-label={t('chat.title')}>
          <img src="/chef-head.jpg" alt="" width="52" height="52" />
          <span>{t('chat.title')}</span>
        </button>
      )}
    </div>
  );
}
