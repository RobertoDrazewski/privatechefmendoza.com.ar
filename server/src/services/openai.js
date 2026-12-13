// Cliente mínimo de OpenAI (sin dependencias). La clave se lee del entorno: OPENAI_API_KEY (nunca va al repositorio).
// Cada llamada se cobra a la cuenta de OpenAI: por eso solo se usa desde el panel de administración, a pedido.
import { readFile } from 'node:fs/promises';

const BASE = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
const TEXT_MODEL = () => process.env.OPENAI_TEXT_MODEL || 'gpt-5.4-mini';
const IMAGE_MODEL = () => process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2';
const IMAGE_QUALITY = () => process.env.OPENAI_IMAGE_QUALITY || 'medium';

export const aiEnabled = () => Boolean(process.env.OPENAI_API_KEY);

const fail = (code, message) => Object.assign(new Error(message || code), { status: 502, code });

async function post(path, init, ms) {
  if (!aiEnabled()) throw Object.assign(new Error('ai_off'), { status: 503, code: 'ai_off' });
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    ...init,
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, ...(init.headers || {}) },
    signal: AbortSignal.timeout(ms),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw fail('ai_error', data?.error?.message || `OpenAI ${res.status}`);
  return data;
}

/** Pide una respuesta en JSON. `image`: JPEG en base64 (opcional). */
export async function chatJson(system, user, image) {
  const content = [{ type: 'text', text: user }];
  if (image) content.push({ type: 'image_url', image_url: { url: `data:image/jpeg;base64,${image}` } });
  const data = await post('/chat/completions', {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: TEXT_MODEL(),
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: system }, { role: 'user', content }],
    }),
  }, 90_000);
  try { return JSON.parse(data.choices[0].message.content); } catch { throw fail('ai_format'); }
}

/** Genera un banner tomando como referencia las fotos del chef. Devuelve un Buffer JPEG. */
export async function makeImage(prompt, refFiles, quality) {
  const refs = [];
  for (const f of refFiles) { try { refs.push(await readFile(f)); } catch { /* foto ausente */ } }
  const attempt = async (full) => {
    const fd = new FormData();
    fd.set('model', IMAGE_MODEL());
    fd.set('prompt', prompt);
    fd.set('size', '1536x1024');
    if (full) { fd.set('quality', quality || IMAGE_QUALITY()); fd.set('output_format', 'jpeg'); fd.set('output_compression', '85'); }
    refs.forEach((b, i) => fd.append('image[]', new Blob([b], { type: 'image/jpeg' }), `ref${i}.jpg`));
    return post(refs.length ? '/images/edits' : '/images/generations', refs.length ? { body: fd } : {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: IMAGE_MODEL(), prompt, size: '1536x1024', ...(full ? { quality: quality || IMAGE_QUALITY(), output_format: 'jpeg', output_compression: 85 } : {}) }),
    }, 240_000);
  };
  let data;
  try { data = await attempt(true); } catch (e) { if (e.code !== 'ai_error') throw e; data = await attempt(false); }
  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) throw fail('ai_format');
  return Buffer.from(b64, 'base64');
}

/** Conversación de texto libre (chat de la web). Devuelve la respuesta como texto. */
export async function chatText(system, messages) {
  const data = await post('/chat/completions', {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: TEXT_MODEL(), max_completion_tokens: 1200, messages: [{ role: 'system', content: system }, ...messages] }),
  }, 60_000);
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw fail('ai_format');
  return String(text).trim();
}
