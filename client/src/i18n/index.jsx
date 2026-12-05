import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import es from './es.js';
import en from './en.js';
import it from './it.js';

const dicts = { es, en, it };
export const LANGS = Object.keys(dicts);
const Ctx = createContext(null);

const initial = () => {
  try {
    const saved = localStorage.getItem('lang');
    if (dicts[saved]) return saved;
  } catch { /* sin almacenamiento */ }
  const nav = (navigator.language || 'es').slice(0, 2);
  return dicts[nav] ? nav : 'es';
};

export function LangProvider({ children }) {
  const [lang, setLang] = useState(initial);

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem('lang', lang); } catch { /* sin almacenamiento */ }
  }, [lang]);

  const t = useCallback((key, vars) => {
    let s = dicts[lang][key] ?? es[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
    return s;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useT = () => useContext(Ctx);
