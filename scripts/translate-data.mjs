// Traduce a los idiomas nuevos los textos de los datos (platos, descripciones, ingredientes, alérgenos, vinos...).
// Uso: OPENAI_API_KEY=sk-... npm run translate:data            (todos los idiomas)
//      OPENAI_API_KEY=sk-... npm run translate:data -- ja zh   (solo esos)
// Lee los textos en inglés de /shared, completa solo lo que falta en shared/dataTr.js y no pisa lo ya traducido.
import { readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { EXTRA_LANGS } from '../shared/dataLangs.js';
import { LANG_EN } from '../shared/langs.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_TEXT_MODEL || 'gpt-5.4-mini';
if (!KEY) { console.error('Falta OPENAI_API_KEY en el entorno.'); process.exit(1); }

// 1. Reúne los textos: cada lista [es, en, it, ...] aporta su versión en inglés (es la clave) y la española (contexto).
const found = new Map();
const walk = (v) => {
  if (Array.isArray(v)) {
    if (v.length >= 3 && [0, 1, 2].every((i) => typeof v[i] === 'string') && v[1].trim() && /[A-Za-z]/.test(v[1]) && v[1].length > 1) found.set(v[1], v[0]);
    v.forEach(walk);
  } else if (v && typeof v === 'object') Object.values(v).forEach(walk);
};
for (const f of (await readdir(join(root, 'shared'))).filter((x) => x.endsWith('.js') && !['langs.js', 'dataLangs.js', 'dataTr.js'].includes(x))) {
  const m = await import(pathToFileURL(join(root, 'shared', f)).href);
  Object.values(m).forEach(walk);
}
const table = (await import(`${pathToFileURL(join(root, 'shared/dataTr.js')).href}?t=${Date.now()}`)).default;
const wanted = process.argv.slice(2).filter((l) => EXTRA_LANGS.includes(l));
const langs = wanted.length ? wanted : EXTRA_LANGS;
console.log(`${found.size} textos de datos`);

async function ask(lang, batch) {
  const system = `You translate menu and food data for a premium private-chef service in Mendoza, Argentina into ${LANG_EN[lang]}. Input: a JSON object whose keys are ids and whose values are {"en": english text, "es": original Spanish text}. Return ONLY a JSON object with the same ids and the translated text as a plain string. Rules: natural culinary wording a native chef or diner would use in that language; keep proper names and well-known dish names that are not translated in that language (e.g. chimichurri, empanadas, provoleta, Malbec); keep numbers, units, parentheses and punctuation style; keep it short like the source; never add explanations.`;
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

const save = () => writeFile(join(root, 'shared/dataTr.js'), `// Traducciones de los datos (platos, ingredientes, alérgenos, vinos...) a los idiomas nuevos.\n// Se genera con \`npm run translate:data\`: la clave es el texto en inglés y el valor, sus traducciones.\nexport default ${JSON.stringify(table, null, 1)};\n`);

for (const lang of langs) {
  const missing = [...found.keys()].filter((en) => !table[en]?.[lang]);
  console.log(`${lang}: ${missing.length} por traducir`);
  for (let i = 0; i < missing.length; i += 50) {
    const chunk = missing.slice(i, i + 50);
    let pending = Object.fromEntries(chunk.map((en, n) => [`k${n}`, { en, es: found.get(en) }]));
    for (let attempt = 1; attempt <= 3 && Object.keys(pending).length; attempt++) {
      try {
        const out = await ask(lang, pending);
        for (const [id, v] of Object.entries(pending)) {
          const t = out[id];
          if (typeof t === 'string' && t.trim() && t.length < v.en.length * 4 + 40) { (table[v.en] ||= {})[lang] = t.trim(); delete pending[id]; }
        }
      } catch (e) { console.warn(`  reintento ${attempt}: ${e.message}`); }
    }
    if (Object.keys(pending).length) console.warn(`  ${Object.keys(pending).length} textos quedaron sin traducir (se ven en inglés)`);
    await save();
    process.stdout.write(`  ${Math.min(i + 50, missing.length)}/${missing.length}\r`);
  }
  console.log();
}
console.log('Listo: shared/dataTr.js actualizado.');
