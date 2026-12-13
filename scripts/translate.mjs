// Traduce los textos de la web a los idiomas que falten, partiendo del español.
// Uso (una vez, en tu computadora, con tu clave de OpenAI):
//   OPENAI_API_KEY=sk-... npm run translate            → todos los idiomas con claves faltantes
//   OPENAI_API_KEY=sk-... npm run translate -- pt de   → solo esos idiomas
// Solo completa lo que falta: lo ya traducido (o corregido a mano) no se toca. Cada traducción se valida
// (mismas claves, mismos {marcadores}, sin texto vacío) y, si no pasa, se reintenta.
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LANGS, LANG_EN } from '../shared/langs.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'client/src/i18n');
const KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_TEXT_MODEL || 'gpt-5.4-mini';
if (!KEY) { console.error('Falta OPENAI_API_KEY en el entorno.'); process.exit(1); }

const load = async (l) => (await import(`${pathToFileURL(join(dir, `${l}.js`)).href}?t=${Date.now()}`)).default;
const holes = (s) => [...String(s).matchAll(/\{[a-zA-Z0-9_]+\}/g)].map((m) => m[0]).sort().join('|');
const urls = (s) => [...String(s).matchAll(/https?:\/\/\S+|[\w.+-]+@[\w-]+\.[\w.-]+/g)].map((m) => m[0]).sort().join('|');

async function ask(lang, batch) {
  const system = `You are a professional translator for a premium private-chef service in Mendoza, Argentina (website, booking flow, emails). Translate the JSON values from Spanish into ${LANG_EN[lang]}. Rules: return ONLY a JSON object with exactly the same keys; keep every {placeholder} unchanged and untranslated; keep URLs, emails, phone numbers, brand names (Puma Code, Airbnb, WhatsApp, Mercado Pago), currency codes and HTML/markdown unchanged; keep the warm, professional, elegant tone; use natural wording a native speaker would use, formal "you" where the language distinguishes; dish and wine names keep their usual name in that language; do not add or remove sentences.`;
  const res = await fetch(`${process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: JSON.stringify(batch) }] }),
    signal: AbortSignal.timeout(180000),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || `OpenAI ${res.status}`);
  return JSON.parse(data.choices[0].message.content);
}

const valid = (src, out) => Object.keys(src).every((k) => typeof out[k] === 'string' && out[k].trim() && holes(out[k]) === holes(src[k]) && urls(out[k]) === urls(src[k]));

async function translate(lang, es) {
  const have = await load(lang);
  const missing = Object.keys(es).filter((k) => typeof have[k] !== 'string' || !have[k].trim());
  if (!missing.length) { console.log(`${lang}: completo`); return; }
  console.log(`${lang}: ${missing.length} textos por traducir`);
  const result = { ...have };
  const SIZE = 40;
  for (let i = 0; i < missing.length; i += SIZE) {
    const batch = Object.fromEntries(missing.slice(i, i + SIZE).map((k) => [k, es[k]]));
    let pending = batch;
    for (let attempt = 1; attempt <= 3 && Object.keys(pending).length; attempt++) {
      try {
        const out = await ask(lang, pending);
        const next = {};
        for (const [k, v] of Object.entries(pending)) {
          if (valid({ [k]: v }, out)) result[k] = out[k]; else next[k] = v;
        }
        pending = next;
      } catch (e) { console.warn(`  reintento ${attempt}: ${e.message}`); }
    }
    if (Object.keys(pending).length) console.warn(`  ${lang}: ${Object.keys(pending).length} textos quedaron sin traducir (se verán en inglés): ${Object.keys(pending).slice(0, 5).join(', ')}…`);
    process.stdout.write(`  ${Math.min(i + SIZE, missing.length)}/${missing.length}\r`);
  }
  // Se guarda en el mismo orden que el español.
  const ordered = Object.fromEntries([...Object.keys(es), ...Object.keys(result).filter((k) => !(k in es))].filter((k) => k in result).map((k) => [k, result[k]]));
  const body = Object.entries(ordered).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n');
  await writeFile(join(dir, `${lang}.js`), `export default {\n${body}\n};\n`);
  console.log(`\n${lang}: guardado`);
}

const es = await load('es');
const wanted = process.argv.slice(2).filter((l) => LANGS.includes(l) && l !== 'es');
for (const l of wanted.length ? wanted : LANGS.filter((x) => x !== 'es')) await translate(l, es);
console.log('Listo. Revisá los cambios con git diff y subilos.');
