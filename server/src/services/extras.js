// Traducción automática (a los 9 idiomas que no se escriben a mano) de los textos que el chef carga desde el panel:
// nombres y descripciones de platos y promociones. Se pide una sola vez al guardar. Si la IA no está disponible o
// falla, esos idiomas muestran el inglés (nunca queda un texto vacío).
import { chatJson, aiEnabled } from './openai.js';
import { EXTRA_LANGS } from '../../../shared/dataLangs.js';
import { LANG_EN } from '../../../shared/langs.js';

/** texts: [[es, en, it], ...] → [[12 textos], ...] en el orden de LANGS. */
export async function expandTo12(texts) {
  const fallback = () => texts.map((t) => [...t.slice(0, 3), ...EXTRA_LANGS.map(() => t[1])]);
  if (!aiEnabled() || !texts.length) return fallback();
  try {
    const out = await chatJson(
      `You translate short restaurant and promotion copy for a premium private chef in Mendoza, Argentina. Input: {"texts":[{"es":"...","en":"..."}]}. Return JSON {"texts":[{${EXTRA_LANGS.map((l) => `"${l}":"..."`).join(',')}}]} with the same number of items, in the same order. Languages: ${EXTRA_LANGS.map((l) => `${l}=${LANG_EN[l]}`).join('; ')}. Natural, appetising wording a native speaker would use; keep the tone, any humour and any numbers or percentages; keep well-known dish and wine names (chimichurri, provoleta, Malbec) as used in that language; no explanations.`,
      JSON.stringify({ texts: texts.map((t) => ({ es: t[0], en: t[1] })) }),
    );
    const list = Array.isArray(out?.texts) ? out.texts : [];
    return texts.map((t, i) => [...t.slice(0, 3), ...EXTRA_LANGS.map((l) => (typeof list[i]?.[l] === 'string' && list[i][l].trim() ? list[i][l].trim().slice(0, 600) : t[1]))]);
  } catch (e) {
    console.error('extras', e.message);
    return fallback();
  }
}
