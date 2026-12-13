async function request(url, body, method = body ? 'POST' : 'GET') {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'generic'), { code: data.error || 'generic', status: res.status });
  return data;
}

export const api = {
  config: () => request('/api/config'),
  catalog: () => request('/api/catalog'),
  availability: (month) => request(`/api/availability?month=${month}`),
  quote: (selection, zone, email, referral, date) => request('/api/bookings/quote', { selection, zone, email, referral, date }),
  promos: () => request('/api/promos'),
  chat: (lang, messages) => request('/api/chat', { lang, messages }),
  book: (payload) => request('/api/bookings', payload),
  booking: (code) => request(`/api/bookings/${code}`),
  checkout: (code) => request('/api/payments/checkout', { code }),
  payUsd: (code) => request('/api/payments/usd', { code }),
  confirmPayment: (code, paymentId) => request('/api/payments/confirm', { code, paymentId }),
  devConfirm: (code) => request('/api/payments/dev-confirm', { code }),
  contact: (payload) => request('/api/contact', payload),
  reviews: () => request('/api/reviews'),
  sendReview: (payload) => request('/api/reviews', payload),
};
