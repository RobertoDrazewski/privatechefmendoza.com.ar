// Al compilar, deja en el HTML el contenido real del sitio (en español) para los buscadores y
// asistentes que no ejecutan JavaScript. React lo reemplaza al cargar; no incluye precios.
import es from './src/i18n/es.js';
import { MENUS } from '../shared/menus.js';
import { CUTS } from '../shared/grill.js';
import { WINES } from '../shared/wines.js';
import { INGREDIENTS } from '../shared/ingredients.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const SEASONS = ['ver', 'oto', 'inv', 'pri'];
const STYLE = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';

function content() {
  const t = (k) => esc(es[k] || '');
  const menus = SEASONS.map((s) => {
    const m = MENUS[s];
    const names = (course) => [...new Set(Object.values(m[course]).map((d) => d.n[0]))].map((n) => `<li>${esc(n)}</li>`).join('');
    return `<h3>${t(`season.${s}`)}</h3><h4>${t('menus.starters')}</h4><ul>${names('ent')}</ul><h4>${t('menus.mains')}</h4><ul>${names('main')}</ul><h4>${t('menus.dessert')}</h4><ul>${names('pos')}</ul>`;
  }).join('');
  const cuts = CUTS.map((c) => `<li>${esc(INGREDIENTS[c.key]?.[0] || c.key)}</li>`).join('');
  const wines = WINES.map((w) => `<li><b>${esc(w.n[0])}</b> (${esc(w.z[0])}): ${esc(w.d[0])}</li>`).join('');
  const how = ['choose', 'pay', 'shop', 'cook', 'dessert', 'clean'].map((k) => `<li><b>${t(`how.${k}.t`)}</b>: ${t(`how.${k}.d`)}</li>`).join('');
  return `<div class="seo" style="${STYLE}">
<header><p>Private Chef · Est. Mendoza 2026</p><h1>Private Chef Robert Drążewski Abad · Chef privado a domicilio en Mendoza</h1>
<p>${t('about.p1')}</p><p>${t('about.p2')}</p><p>${t('about.p3')}</p><p>${t('about.p4')}</p>
<p>Chef privado a domicilio en Mendoza, Maipú, Godoy Cruz, Luján de Cuyo y Valle de Uco. Private chef in Mendoza, Argentina. Chef privato a Mendoza. Servicio en español, inglés e italiano.</p></header>
<main><section><h2>${t('menus.title')}</h2><p>${t('menus.sub')}</p>${menus}</section>
<section><h2>${t('grill.title')}</h2><p>${t('grill.sub')}</p><p>${t('grill.p1')}</p><p>${t('grill.p2')}</p><p>${t('grill.p3')}</p><h3>${t('grill.cuts')}</h3><ul>${cuts}</ul></section>
<section><h2>${t('wines.title')}</h2><p>${t('wines.sub')}</p><ul>${wines}</ul></section>
<section><h2>${t('how.title')}</h2><p>${t('how.sub')}</p><ul>${how}</ul></section>
<section><h2>${t('special.title')}</h2><p>${t('special.sub')}</p><p><b>${t('special.diet.t')}</b>: ${t('special.diet.d')}</p><p><b>${t('special.fridge.t')}</b>: ${t('special.fridge.d')}</p></section>
<section><h2>${t('contact.title')}</h2><p>${t('contact.sub')}</p><p><a href="/reservar">${t('nav.book')}</a></p></section></main></div>`;
}

export default function seoPrerender() {
  return {
    name: 'seo-prerender',
    apply: 'build',
    transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<div id="root"></div>', `<div id="root">${content()}</div>`) },
  };
}
