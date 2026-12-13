// Traduce a los idiomas nuevos los textos de los correos al cliente y del comprobante en PDF.
// Uso: OPENAI_API_KEY=sk-... npm run translate:mail            (todos)
//      OPENAI_API_KEY=sk-... npm run translate:mail -- ja zh   (solo esos)
// Completa solo lo que falta en server/src/services/textTr.json; no pisa lo ya traducido ni corregido a mano.
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGS, LANG_EN } from '../shared/langs.js';
import { MAIL } from '../server/src/services/mailText.js';
import { T } from '../server/src/services/receiptText.js';
import { flatten } from '../server/src/services/langText.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(root, 'server/src/services/textTr.json');
const KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_TEXT_MODEL || 'gpt-5.4-mini';
if (!KEY) { console.error('Falta OPENAI_API_KEY en el entorno.'); process.exit(1); }

const SETS = { mail: MAIL, receipt: T };
const table = existsSync(FILE) ? JSON.parse(await readFile(FILE, 'utf8')) : {};
const holes = (s) => [...String(s).matchAll(/\{\d\}/g)].map((m) => m[0]).sort().join('|');
const nums = (s) => [...String(s).matchAll(/\d+\s?%/g)].map((m) => m[0].replace(/\s/g, '')).join('|');
const wanted = process.argv.slice(2).filter((l) => LANGS.includes(l) && !['es', 'en', 'it'].includes(l));
const langs = wanted.length ? wanted : LANGS.filter((l) => !['es', 'en', 'it'].includes(l));

async function ask(lang, batch, kind) {
  const what = kind === 'mail' ? 'transactional emails sent to the client of a premium private chef (booking confirmation, service completed, tip, referral)' : 'a PDF booking receipt of a premium private chef';
  const system = `You translate ${what} into ${LANG_EN[lang]}. The chef speaks in first person, formal and warm. Input: JSON object id -> {"en": english, "es": spanish original}. Return ONLY a JSON object id -> translated string. Rules: keep every {0}, {1} placeholder exactly as is and in a sensible position; keep numbers, percentages, currency symbols, "US$", "ARS", brand names (Mercado Pago, Uber, ARCA, DNI, Food Safety Level 3, CV) and punctuation like "·" and "−"; natural wording a native speaker would use; formal register; do not add or drop information.`;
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

for (const [kind, base] of Object.entries(SETS)) {
  const en = flatten(base.en);
  const es = flatten(base.es);
  for (const lang of langs) {
    const have = ((table[kind] ||= {})[lang] ||= {});
    const missing = Object.keys(en).filter((k) => !have[k]);
    console.log(`${kind} ${lang}: ${missing.length} por traducir`);
    for (let i = 0; i < missing.length; i += 25) {
      let pending = Object.fromEntries(missing.slice(i, i + 25).map((k, n) => [`k${n}`, { key: k, en: en[k], es: es[k] ?? en[k] }]));
      for (let attempt = 1; attempt <= 3 && Object.keys(pending).length; attempt++) {
        try {
          const out = await ask(lang, Object.fromEntries(Object.entries(pending).map(([id, v]) => [id, { en: v.en, es: v.es }])), kind);
          for (const [id, v] of Object.entries(pending)) {
            const t = out[id];
            if (typeof t === 'string' && t.trim() && holes(t) === holes(v.en) && nums(t) === nums(v.en)) { have[v.key] = t.trim(); delete pending[id]; }
          }
        } catch (e) { console.warn(`  reintento ${attempt}: ${e.message}`); }
      }
      if (Object.keys(pending).length) console.warn(`  ${Object.keys(pending).length} textos quedaron sin traducir (se envían en inglés)`);
      await writeFile(FILE, `${JSON.stringify(table, null, 1)}\n`);
    }
  }
}
console.log('Listo: server/src/services/textTr.json actualizado.');
