import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-ext-500.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/cormorant-garamond/latin-ext-500-italic.css';
import '@fontsource/cormorant-garamond/latin-600-italic.css';
import '@fontsource/cormorant-garamond/latin-ext-600-italic.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-ext-400.css';
import '@fontsource/inter/latin-500.css';
import './styles/global.css';
import { LangProvider, loadDict } from './i18n/index.jsx';
import { DEFAULT_LANG, LANGS, langFromPath, langPrefix } from '@shared/langs.js';
import { CatalogProvider } from './catalog.jsx';
import App from './App.jsx';
import { startMetrics } from './lib/metrics.js';

// En la raíz (español): quien ya eligió otro idioma, o navega en otro idioma, pasa a su versión. Los buscadores se quedan en español.
let lang = langFromPath(window.location.pathname);
let leaving = false;
try {
  const path = window.location.pathname;
  if (lang === DEFAULT_LANG && !path.startsWith('/admin') && !path.startsWith('/ipad') && !/\.[a-z0-9]+$/i.test(path) && !/bot|crawl|spider|google|bing|lighthouse|facebookexternalhit/i.test(navigator.userAgent)) {
    const saved = localStorage.getItem('lang');
    const nav = (navigator.language || '').slice(0, 2).toLowerCase();
    const want = saved || (nav === 'nb' || nav === 'nn' ? 'no' : nav);
    if (want && want !== DEFAULT_LANG && LANGS.includes(want)) {
      leaving = true;
      window.location.replace(`${langPrefix(want)}${path}${window.location.search}${window.location.hash}`);
    }
  }
} catch { /* sin almacenamiento */ }

if (!leaving) loadDict(lang).catch(() => loadDict('en')).then((dict) => {
  startMetrics();
  createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <BrowserRouter basename={langPrefix(lang)}>
        <LangProvider lang={lang} dict={dict}>
          <CatalogProvider>
            <App />
          </CatalogProvider>
        </LangProvider>
      </BrowserRouter>
    </React.StrictMode>,
  );
});
