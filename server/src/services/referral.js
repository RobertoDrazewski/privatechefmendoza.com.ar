import { store } from '../db.js';

export const REFERRAL_PCT = 20;

/**
 * Descuento aplicable a un cliente:
 *  - referred: cliente nuevo que indica el código de reserva (pagada) de otra persona.
 *  - credit:   cliente que ya recomendó a alguien y todavía no usó ese beneficio.
 */
export function discountFor(email, referral) {
  const code = String(referral || '').trim().toUpperCase();
  let referralInvalid = false;

  if (code) {
    const ref = store.bookingByCode(code);
    const valid = ref && ['paid', 'done'].includes(ref.status) && ref.client.email !== email && store.paidByEmail(email) === 0;
    if (valid) return { pct: REFERRAL_PCT, reason: 'referred', referrer: ref.code, referralInvalid };
    referralInvalid = true;
  }
  if (email && store.creditsAvailable(email) > 0) return { pct: REFERRAL_PCT, reason: 'credit', referralInvalid };
  return { pct: 0, reason: null, referralInvalid };
}
