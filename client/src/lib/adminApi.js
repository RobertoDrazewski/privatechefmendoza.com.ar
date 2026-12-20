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
  weather: () => call('/weather'),
  providers: () => call('/providers'),
  saveProvider: (id, body) => call(id ? `/providers/${id}` : '/providers', id ? 'PUT' : 'POST', body),
  delProvider: (id) => call(`/providers/${id}`, 'DELETE'),
  pushKey: () => call('/push/key'),
  pushSubscribe: (sub) => call('/push/subscribe', 'POST', sub),
  pushUnsubscribe: (endpoint) => call('/push/unsubscribe', 'POST', { endpoint }),
  pushTest: () => call('/push/test', 'POST'),
  pushPending: () => call('/push/pending'),
  bookings: () => call('/bookings'),
  usdRate: () => call('/usd-rate'),
  setUsdRate: (manual) => call('/usd-rate', 'PUT', { manual }),
  setStatus: (code, status) => call(`/bookings/${code}`, 'PATCH', { status }),
  editBooking: (code, body) => call(`/bookings/${code}`, 'PUT', body),
  delBooking: (code) => call(`/bookings/${code}`, 'DELETE'),
  calendar: () => call('/calendar'),
  syncCalendar: () => call('/calendar/sync', 'POST'),
  blocks: () => call('/blocks'),
  addBlock: (date, slot) => call('/blocks', 'POST', { date, slot }),
  delBlock: (date, slot) => call('/blocks', 'DELETE', { date, slot }),
  addBlocks: (dates) => call('/blocks/bulk', 'POST', { dates }),
  delBlocks: (dates) => call('/blocks/bulk', 'DELETE', { dates }),
  clients: () => call('/clients'),
  accounting: () => call('/accounting'),
  metrics: (days) => call(`/metrics?days=${days}`),
  integration: () => call('/integration'),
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
  promos: () => call('/promos'),
  savePromos: (list) => call('/promos', 'PUT', list),
  promoCopy: (body) => call('/promos/copy', 'POST', body),
  promoImage: (id, body) => call(`/promos/${id}/image`, 'POST', body),
  promoUpload: (id, data) => call(`/promos/${id}/upload`, 'POST', { data }),
  aiRecipe: (body) => call('/ai/recipe', 'POST', body),
  publishRecipe: (body) => call('/ai/recipe/publish', 'POST', body),
  restoreRecipe: (slot) => call('/ai/recipe/restore', 'POST', slot),
  recipePhoto: (slot, photo) => call('/ai/recipe/photo', 'POST', { ...slot, photo }),
  reviews: () => call('/reviews'),
  hideReview: (id, hidden) => call(`/reviews/${id}`, 'PATCH', { hidden }),
  setStage: (code, stage) => call(`/bookings/${code}/stage`, 'PATCH', { stage }),
  uploadPhoto: (code, data) => call(`/photo/${code}`, 'POST', { data }),
  deletePhoto: (code) => call(`/photo/${code}`, 'DELETE'),
  closeService: (code) => call(`/close/${code}`, 'POST'),
  /** La foto se pide con el token, así que se baja como archivo y se muestra con una URL temporal. */
  photoUrl: async (code) => {
    const res = await fetch(`/api/admin/photo/${code}`, { headers: { 'x-admin-token': token.get() } });
    if (!res.ok) throw new Error('photo');
    return URL.createObjectURL(await res.blob());
  },
};

/** Achica la foto del celular a un JPEG liviano (máx. 1600 px) y la devuelve en base64, sin el prefijo. */
export async function shrinkImage(file, max = 1600) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close?.();
  return canvas.toDataURL('image/jpeg', 0.82).split(',')[1];
}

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
