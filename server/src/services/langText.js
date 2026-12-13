// Arma los textos de los correos y del PDF para los idiomas que no están escritos a mano (es, en, it):
// se parte de la estructura en inglés y se reemplaza cada texto por su traducción de textTr.json (generada con
// `npm run translate:mail`). Lo que todavía no esté traducido se muestra en inglés. Las funciones (asunto, saludo...)
// se guardan como plantillas con {0}, {1} y se vuelven a armar acá.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const FILE = fileURLToPath(new URL('./textTr.json', import.meta.url));
let TR = null;
const table = () => (TR ||= existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {});

const fill = (tpl, args) => tpl.replace(/\{(\d)\}/g, (_m, i) => args[Number(i)] ?? '');
const ALT = '#alt';

/** Convierte un diccionario en { "ruta.a.texto": "plantilla" } (las funciones se evalúan con {0}, {1}). */
export function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out[key] = v;
    else if (typeof v === 'function') {
      const args = Array.from({ length: v.length }, (_x, i) => `{${i}}`);
      out[key] = v(...args);
      if (v.length > 1) { // variante con el último dato vacío (p. ej. sin alias en dólares)
        const alt = v(...args.slice(0, -1), '');
        if (alt !== out[key]) out[key + ALT] = alt;
      }
    } else if (Array.isArray(v)) v.forEach((s, i) => { out[`${key}.${i}`] = s; });
    else if (v && typeof v === 'object') flatten(v, key, out);
  }
  return out;
}

function build(base, tr, prefix = '') {
  const out = Array.isArray(base) ? [] : {};
  for (const [k, v] of Object.entries(base)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out[k] = tr[key] || v;
    else if (typeof v === 'function') {
      const main = tr[key], alt = tr[key + ALT];
      out[k] = main ? (...args) => fill(alt && !args[args.length - 1] ? alt : main, args) : v;
    } else if (v && typeof v === 'object') out[k] = build(v, tr, key);
    else out[k] = v;
  }
  return out;
}

const cache = {};
/** `kind`: 'mail' | 'receipt'. `base`: { es, en, it, ... }. */
export function expand(kind, base, lang) {
  if (base[lang]) return base[lang];
  const key = `${kind}:${lang}`;
  return (cache[key] ||= build(base.en, table()[kind]?.[lang] || {}));
}
