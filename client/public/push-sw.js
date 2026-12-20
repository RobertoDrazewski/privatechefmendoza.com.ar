// Se suma al service worker de la app (importScripts): muestra las notificaciones y marca el ícono de la app con lo pendiente.
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { title: 'Private Chef Mendoza', body: e.data ? e.data.text() : '' }; }
  const n = Number(d.pending) || 0;
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'Private Chef Mendoza', {
      body: d.body || '',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: 'chef-aviso',
      renotify: true,
      vibrate: [200, 100, 200],
      data: { url: d.url || '/admin' },
    }),
    n && self.navigator.setAppBadge ? self.navigator.setAppBadge(n).catch(() => {}) : Promise.resolve(),
  ]));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = e.notification.data?.url || '/admin';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
    const open = wins.find((w) => w.url.includes('/admin'));
    return open ? open.focus() : self.clients.openWindow(target);
  }));
});
