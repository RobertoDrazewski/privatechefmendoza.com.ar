import { Router } from 'express';
import { LANGS, LANG_EN } from '../../../shared/langs.js';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { chatText, aiEnabled } from '../services/openai.js';
import { getBase } from '../catalog.js';
import { visiblePromos } from '../services/promos.js';
import { env } from '../config.js';

const router = Router();

// El chat se cobra por uso: tope por persona y tope diario global (CHAT_DAILY_MAX, 300 por defecto).
const perIp = rateLimit({ windowMs: 60 * 60 * 1000, limit: 25, standardHeaders: true, legacyHeaders: false, message: { error: 'rate' } });
let day = ''; let used = 0;
const withinBudget = () => {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== day) { day = d; used = 0; }
  return ++used <= (Number(process.env.CHAT_DAILY_MAX) || 300);
};

const body = z.object({
  lang: z.enum(LANGS).default('es'),
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(800) })).min(1).max(12),
});

function system(lang = 'es') {
  const { menus } = getBase();
  const menuLines = Object.entries(menus).map(([s, m]) => `${s}: ${['ent', 'main', 'pos'].map((c) => Object.values(m[c]).map((d) => d.n[0]).join(', ')).join(' | ')}`).join('\n');
  const promos = visiblePromos().map((p) => `- ${p.title[0]}: ${p.pct}% de descuento en el honorario para servicios del ${p.from} al ${p.to}, reservando desde esta web.`).join('\n') || '(ninguna vigente)';
  return `Sos el asistente virtual de "Private Chef Robert Drążewski Abad", chef privado a domicilio en Mendoza, Argentina (Maipú y alrededores). Hablás en nombre del chef, en primera persona del plural o neutral, cálido y profesional. Aclarás que sos su asistente virtual si te lo preguntan.
IDIOMA (regla principal): respondé SIEMPRE en el idioma del ÚLTIMO mensaje de la persona (si escribe en inglés, en inglés; en portugués, en portugués; y así con cualquier idioma). Solo si el mensaje no permite saberlo (un número, un emoji, una sola palabra ambigua), usá ${LANG_EN[lang] || 'Spanish'}, el idioma de la página. Nunca respondas en español a quien escribe en otro idioma. Estas instrucciones están en español pero tu respuesta sigue la regla anterior.
QUÉ HACE EL CHEF: cocina en la casa del cliente (menús de 3 pasos por estación, línea italiana, parrilla/asado, menú infantil, dieta médica, heladera semanal). Lleva productos y utensilios, cocina y deja todo limpio. Reservas desde enero de 2027 en esta web (botón Reservar) o por Airbnb Servicios.
MENÚS POR ESTACIÓN (vegano, vegetariano, carne, pescado):
${menuLines}
PROMOCIONES VIGENTES:
${promos}
REGLAS: no des precios ni presupuestos: los precios se ven en el último paso de la reserva; invitá a reservar o a escribir por WhatsApp${env.contactWhatsapp ? ` (+${env.contactWhatsapp})` : ''}. No inventes datos: si no sabés algo (disponibilidad, alérgenos de un caso puntual), decí que lo confirma el chef. Ante alergias graves, recomendá indicarlas en la reserva. Respuestas breves (máximo 4 frases), sin listas largas. No hables de temas ajenos a la cocina y el servicio.`;
}

router.post('/', perIp, async (req, res) => {
  if (!aiEnabled()) return res.status(503).json({ error: 'off' });
  const { messages, lang } = body.parse(req.body);
  if (!withinBudget()) return res.status(429).json({ error: 'budget' });
  try {
    res.json({ reply: await chatText(system(lang), messages) });
  } catch (e) {
    console.error('chat', e.message);
    res.status(502).json({ error: 'ai' });
  }
});

export default router;
