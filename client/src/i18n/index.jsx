import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LANG, LANGS, LANG_NAME, langPrefix } from '@shared/langs.js';
import es from './es.js';
import en from './en.js';

export { LANGS, LANG_NAME };
const Ctx = createContext(null);

// Español e inglés van en el paquete principal (el inglés es el respaldo); el resto se baja al entrar a ese idioma.
const loaders = {
  it: () => import('./it.js'), pt: () => import('./pt.js'), de: () => import('./de.js'), ca: () => import('./ca.js'),
  ru: () => import('./ru.js'), pl: () => import('./pl.js'), sv: () => import('./sv.js'), no: () => import('./no.js'),
  ja: () => import('./ja.js'), zh: () => import('./zh.js'),
};
export const loadDict = async (lang) => (lang === 'es' ? es : lang === 'en' ? en : (await loaders[lang]()).default);

/** El idioma sale de la dirección (/en, /pt, ...) y `dict` ya viene descargado desde main.jsx. */
export function LangProvider({ lang, dict, children }) {
  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem('lang', lang); } catch { /* sin almacenamiento */ }
  }, [lang]);

  const t = useCallback((key, vars) => {
    let s = dict[key] ?? en[key] ?? es[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
    return s;
  }, [dict]);

  // Cambiar de idioma es ir a la misma página con el prefijo del otro idioma.
  const setLang = useCallback((l) => {
    if (l === lang) return;
    try { localStorage.setItem('lang', l); } catch { /* sin almacenamiento */ }
    const base = langPrefix(lang);
    const rest = window.location.pathname.startsWith(base) ? window.location.pathname.slice(base.length) : window.location.pathname;
    window.location.assign(`${langPrefix(l)}${rest || '/'}${window.location.search}${window.location.hash}`);
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useT = () => useContext(Ctx);
export { DEFAULT_LANG };
