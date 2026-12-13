// Al compilar deja en el HTML el contenido real del sitio, una versión por idioma (/ en español, /en, /pt, ...),
// con hreflang, canonical, sitemap.xml y robots.txt. React lo reemplaza al cargar; no incluye precios.
import { LANGS, DEFAULT_LANG, SITE_URL, OG_LOCALE, hreflang, langUrl, pick } from '../shared/langs.js';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import es from './src/i18n/es.js';
import en from './src/i18n/en.js';
import { MENUS } from '../shared/menus.js';
import { CUTS } from '../shared/grill.js';
import { INGREDIENTS } from '../shared/ingredients.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => esc(s).replace(/"/g, '&quot;');
const SEASONS = ['ver', 'oto', 'inv', 'pri'];
const STYLE = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
const pageUrl = langUrl;

function content(lang, dict) {
  const t = (k) => esc(dict[k] || en[k] || es[k] || '');
  const prefix = lang === DEFAULT_LANG ? '' : `/${lang}`;
  const menus = SEASONS.map((s) => {
    const m = MENUS[s];
    const names = (course) => [...new Set(Object.values(m[course]).map((d) => pick(d.n, lang)))].map((n) => `<li>${esc(n)}</li>`).join('');
    return `<h3>${t(`season.${s}`)}</h3><h4>${t('menus.starters')}</h4><ul>${names('ent')}</ul><h4>${t('menus.mains')}</h4><ul>${names('main')}</ul><h4>${t('menus.dessert')}</h4><ul>${names('pos')}</ul>`;
  }).join('');
  const cuts = CUTS.map((c) => `<li>${esc(pick(INGREDIENTS[c.key], lang) || c.key)}</li>`).join('');
  const how = ['choose', 'pay', 'shop', 'cook', 'dessert', 'clean'].map((k) => `<li><b>${t(`how.${k}.t`)}</b>: ${t(`how.${k}.d`)}</li>`).join('');
  return `<!--seo--><div class="seo" style="${STYLE}">
<header><p>Private Chef · Est. Mendoza 2026</p><h1>${t('meta.h1')}</h1>
<p>${t('about.p1')}</p><p>${t('about.p2')}</p><p>${t('about.p3')}</p>
<p>${t('meta.lead')}</p></header>
<main><section><h2>${t('menus.title')}</h2><p>${t('menus.sub')}</p>${menus}</section>
<section><h2>${t('grill.title')}</h2><p>${t('grill.sub')}</p><p>${t('grill.p1')}</p><p>${t('grill.p2')}</p><p>${t('grill.p3')}</p><h3>${t('grill.cuts')}</h3><ul>${cuts}</ul></section>
<section><h2>${t('how.title')}</h2><p>${t('how.sub')}</p><ul>${how}</ul></section>
<section><h2>${t('special.title')}</h2><p>${t('special.sub')}</p><p><b>${t('special.diet.t')}</b>: ${t('special.diet.d')}</p><p><b>${t('special.fridge.t')}</b>: ${t('special.fridge.d')}</p></section>
<section><h2>${t('contact.title')}</h2><p>${t('contact.sub')}</p><p><a href="${prefix}/reservar">${t('nav.book')}</a></p></section></main></div><!--/seo-->`;
}

// Solo se publican (hreflang, sitemap) los idiomas que ya tienen su traducción completa.
const ready = (lang, dict) => lang === 'es' || lang === 'en' || lang === 'it' || Object.keys(dict).length > 100;

async function dictOf(lang) {
  if (lang === 'es') return es;
  if (lang === 'en') return en;
  try { return (await import(`./src/i18n/${lang}.js`)).default; } catch { return {}; }
}

const alternates = (langs) => [
  ...langs.map((l) => `<link rel="alternate" hreflang="${hreflang(l)}" href="${pageUrl(l)}" />`),
  `<link rel="alternate" hreflang="x-default" href="${pageUrl(langs.includes('en') ? 'en' : DEFAULT_LANG)}" />`,
].join('\n    ');

/** Arma el HTML de un idioma a partir del español ya procesado. */
function variant(html, lang, dict, langs) {
  const t = (k) => dict[k] || en[k] || es[k] || '';
  const url = pageUrl(lang);
  let out = html
    .replace('<html lang="es">', `<html lang="${lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(t('meta.title'))}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${attr(t('meta.desc'))}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${attr(t('meta.title'))}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${attr(t('meta.desc'))}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${attr(t('meta.title'))}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${attr(t('meta.desc'))}$2`)
    .replace(/(<meta property="og:locale" content=")[^"]*(")/, `$1${OG_LOCALE[lang]}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`);
  out = out.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, content(lang, dict));
  return out;
}

export default function seoPrerender() {
  let langs = ['es'];
  let outDir = '';
  const dicts = {};
  return {
    name: 'seo-prerender',
    apply: 'build',
    async buildStart() {
      for (const l of LANGS) dicts[l] = await dictOf(l);
      langs = LANGS.filter((l) => ready(l, dicts[l]));
    },
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html
        .replace('<div id="root"></div>', `<div id="root">${content('es', es)}</div>`)
        .replace('</head>', `  ${alternates(langs)}\n  </head>`),
    },
    configResolved(cfg) { outDir = resolve(cfg.root, cfg.build.outDir); },
    closeBundle() {
      const file = join(outDir, 'index.html');
      if (!existsSync(file)) return;
      const base = readFileSync(file, 'utf8');
      const put = (name, source) => { mkdirSync(dirname(join(outDir, name)), { recursive: true }); writeFileSync(join(outDir, name), source); };
      for (const l of langs.filter((x) => x !== DEFAULT_LANG)) put(`${l}/index.html`, variant(base, l, dicts[l], langs));
      const today = new Date().toISOString().slice(0, 10);
      const urls = [['', 'weekly', '1.0'], ['reservar', 'monthly', '0.8']].flatMap(([page, freq, prio]) => {
        const loc = (l) => (page ? `${SITE_URL}${l === DEFAULT_LANG ? '' : `/${l}`}/${page}` : pageUrl(l));
        const alts = `${langs.map((x) => `    <xhtml:link rel="alternate" hreflang="${hreflang(x)}" href="${loc(x)}" />`).join('\n')}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${loc(langs.includes('en') ? 'en' : DEFAULT_LANG)}" />`;
        return langs.map((l) => `  <url>\n    <loc>${loc(l)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${l === 'es' || l === 'en' ? prio : (Number(prio) - 0.2).toFixed(1)}</priority>\n${alts}\n  </url>`);
      }).join('\n');
      put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`);
      put('robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /ipad\nDisallow: /api\nDisallow: /reserva/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
    },
  };
}
