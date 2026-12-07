import { BRAND } from '../../../shared/constants.js';
import { env } from '../config.js';
import { store } from '../db.js';
import { notifyPaid } from './mailer.js';

const API = 'https://api.mercadopago.com';
const call = async (path, init = {}) => {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${env.mpToken}`, 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error(`mercadopago_${res.status}`);
  return res.json();
};

/** Crea la preferencia de Checkout Pro y devuelve la URL de pago. */
export async function createCheckout(booking) {
  const back = `${env.siteUrl}/reserva/${booking.code}`;
  const pref = await call('/checkout/preferences', {
    method: 'POST',
    body: JSON.stringify({
      items: [{
        title: `${BRAND} · servicio del ${booking.date}`,
        quantity: 1,
        currency_id: booking.quote.currency,
        unit_price: booking.quote.total,
      }],
      payer: { email: booking.client.email },
      external_reference: booking.code,
      back_urls: { success: back, failure: back, pending: back },
      ...(env.siteUrl.startsWith('https') && { auto_return: 'approved' }),
      ...(env.webhookUrl && { notification_url: `${env.webhookUrl}/api/payments/webhook` }),
    }),
  });
  return pref.init_point;
}

/** Confirma un pago consultándolo en Mercado Pago (nunca confía en lo que manda el navegador). */
export async function confirmPayment(code, paymentId) {
  const booking = store.bookingByCode(code);
  if (!booking) return null;
  if (booking.status === 'paid') return booking;
  const p = await call(`/v1/payments/${encodeURIComponent(paymentId)}`);
  const ok = p.status === 'approved' && p.external_reference === code && Number(p.transaction_amount) >= booking.quote.total;
  if (ok) {
    store.markPaid(code, p.id);
    notifyPaid(code);
  }
  return store.bookingByCode(code);
}

export async function paymentCode(paymentId) {
  return (await call(`/v1/payments/${encodeURIComponent(paymentId)}`)).external_reference;
}
