import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';

let siteKeyPromise;
const loadSiteKey = () => (siteKeyPromise ||= api.config().then((c) => c.turnstileSiteKey || '').catch(() => ''));

let scriptPromise;
const loadScript = () => (scriptPromise ||= new Promise((resolve, reject) => {
  if (window.turnstile) return resolve();
  const s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  s.async = true;
  s.onload = resolve;
  s.onerror = () => { scriptPromise = undefined; reject(new Error('turnstile')); };
  document.head.appendChild(s);
}));

/** Estado del captcha de Cloudflare. Sin clave configurada en el servidor, no se exige. */
export function useCaptcha() {
  const [siteKey, setSiteKey] = useState(null); // null = todavía no se sabe
  const [token, setToken] = useState('');
  const [round, setRound] = useState(0);
  useEffect(() => { loadSiteKey().then(setSiteKey); }, []);
  return {
    required: Boolean(siteKey),
    ok: siteKey === '' || Boolean(token),
    siteKey,
    token,
    setToken,
    round,
    reset: () => { setToken(''); setRound((n) => n + 1); },
  };
}

export default function Captcha({ cap }) {
  const box = useRef(null);
  const { siteKey, setToken, round } = cap;
  useEffect(() => {
    if (!siteKey) return undefined;
    let id;
    let gone = false;
    loadScript().then(() => {
      if (gone || !box.current) return;
      id = window.turnstile.render(box.current, {
        sitekey: siteKey,
        theme: 'dark',
        callback: setToken,
        'expired-callback': () => setToken(''),
        'error-callback': () => setToken(''),
      });
    }).catch(() => {});
    return () => { gone = true; if (id !== undefined) window.turnstile?.remove(id); };
  }, [siteKey, round, setToken]);
  return siteKey ? <div ref={box} className="captcha" /> : null;
}
