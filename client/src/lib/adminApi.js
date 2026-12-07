const KEY = 'chef-admin-token';
export const token = {
  get: () => { try { return sessionStorage.getItem(KEY) || ''; } catch { return ''; } },
  set: (v) => { try { sessionStorage.setItem(KEY, v); } catch { /* sin storage */ } },
  clear: () => { try { sessionStorage.removeItem(KEY); } catch { /* sin storage */ } },
};

async function call(path, method = 'GET', body) {
  const res = await fetch(`/api/admin${path}`, {
    method,
    headers: { 'x-admin-token': token.get(), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'error'), { status: res.status, fields: data.fields });
  return data;
}

export const admin = {
  check: () => call('/check'),
  bookings: () => call('/bookings'),
  setStatus: (code, status) => call(`/bookings/${code}`, 'PATCH', { status }),
  editBooking: (code, body) => call(`/bookings/${code}`, 'PUT', body),
  delBooking: (code) => call(`/bookings/${code}`, 'DELETE'),
  blocks: () => call('/blocks'),
  addBlock: (date, slot) => call('/blocks', 'POST', { date, slot }),
  delBlock: (date, slot) => call('/blocks', 'DELETE', { date, slot }),
  clients: () => call('/clients'),
  accounting: () => call('/accounting'),
  expenses: () => call('/expenses'),
  addExpense: (e) => call('/expenses', 'POST', e),
  delExpense: (id) => call(`/expenses/${id}`, 'DELETE'),
  pricing: () => call('/pricing'),
  savePricing: (p) => call('/pricing', 'PUT', p),
  resetPricing: () => call('/pricing', 'DELETE'),
  supplier: () => call('/supplier'),
  uploadSupplier: (data) => call('/supplier', 'POST', { data }),
  catalog: () => call('/catalog'),
  saveCatalog: (c) => call('/catalog', 'PUT', c),
  resetCatalog: () => call('/catalog', 'DELETE'),
  dishinfo: () => call('/dishinfo'),
  saveDishinfo: (i) => call('/dishinfo', 'PUT', i),
  resetDishinfo: () => call('/dishinfo', 'DELETE'),
  costs: () => call('/costs'),
  saveCosts: (c) => call('/costs', 'PUT', c),
  resetCosts: () => call('/costs', 'DELETE'),
  simulate: (body) => call('/simulate', 'POST', body),
  reviews: () => call('/reviews'),
  hideReview: (id, hidden) => call(`/reviews/${id}`, 'PATCH', { hidden }),
};

export const money = (n, cur = 'ARS') => `${cur} ${Math.round(n).toLocaleString('es-AR')}`;

/** «desde – hasta» o un solo valor si coinciden. */
export const range = (a, b, cur = 'ARS') => (Math.round(a) === Math.round(b) ? money(a, cur) : `${money(a, cur)} – ${money(b, cur)}`);

/** Minutos a «3 h 20 min». */
export const hours = (min) => `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`;

export function downloadCSV(name, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const blob = new Blob(['﻿' + rows.map((r) => r.map(esc).join(';')).join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  a.click();
  URL.revokeObjectURL(a.href);
}
