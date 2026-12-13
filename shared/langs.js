// Única fuente de verdad de los idiomas del sitio (los mismos 12 que puma-code.com).
// Español (idioma por defecto) vive en "/" y el resto en "/<idioma>" (/en, /pt, /de, ...).
// El orden fija la posición de cada idioma en los textos de los platos: los tres primeros no cambian.
export const SITE_URL = 'https://privatechefmendoza.com.ar';
export const DEFAULT_LANG = 'es';
export const LANGS = ['es', 'en', 'it', 'pt', 'de', 'ca', 'ru', 'pl', 'sv', 'no', 'ja', 'zh'];
// Posición de cada idioma en los textos de platos/ingredientes: es, en, it por posición y el resto por nombre
// (ver dataLangs.js), de modo que `arr[IDX[lang]]` sirve para los 12 idiomas.
import { DATA_LANGS } from './dataLangs.js';
export { DATA_LANGS };
export const IDX = Object.fromEntries(LANGS.map((l) => [l, DATA_LANGS.includes(l) ? DATA_LANGS.indexOf(l) : l]));
export const LANG_NAME = { es: 'Español', en: 'English', it: 'Italiano', pt: 'Português', de: 'Deutsch', ca: 'Català', ru: 'Русский', pl: 'Polski', sv: 'Svenska', no: 'Norsk', ja: '日本語', zh: '中文' };
// Nombre en inglés, para pedirle traducciones a la IA.
export const LANG_EN = { es: 'Spanish (Argentina)', en: 'English', it: 'Italian', pt: 'Portuguese (Brazil)', de: 'German', ca: 'Catalan', ru: 'Russian', pl: 'Polish', sv: 'Swedish', no: 'Norwegian (Bokmål)', ja: 'Japanese', zh: 'Simplified Chinese' };
export const OG_LOCALE = { es: 'es_AR', en: 'en_US', it: 'it_IT', pt: 'pt_BR', de: 'de_DE', ca: 'ca_ES', ru: 'ru_RU', pl: 'pl_PL', sv: 'sv_SE', no: 'nb_NO', ja: 'ja_JP', zh: 'zh_CN' };

export const isLang = (l) => LANGS.includes(l);
export const langPrefix = (l) => (l === DEFAULT_LANG ? '' : `/${l}`);
export const langUrl = (l) => (l === DEFAULT_LANG ? `${SITE_URL}/` : `${SITE_URL}/${l}/`);
// Código hreflang de cada idioma (chino simplificado = zh-Hans).
export const hreflang = (l) => (l === 'zh' ? 'zh-Hans' : l);
/** Idioma de una ruta: «/pt/reservar» → pt; sin prefijo, español. */
export const langFromPath = (path) => {
  const m = /^\/([a-z]{2})(?:\/|$)/.exec(path || '');
  return m && m[1] !== DEFAULT_LANG && isLang(m[1]) ? m[1] : DEFAULT_LANG;
};
/** Textos de 12 idiomas: si falta el idioma pedido, el inglés y después el español. */
export const pick = (arr, lang) => (arr && (arr[IDX[lang]] || arr[1] || arr[0])) || '';
