// Avisos al celular (Web Push): gratis y sin servicios de terceros más que el del propio navegador.
import * as webpush from 'web-push';
import { store } from '../db.js';
import { env } from '../config.js';

let publicKey = null;
function init() {
  if (publicKey) return publicKey;
  let keys = store.getSetting('vapid');
  if (!keys?.publicKey || !keys?.privateKey) {
    keys = webpush.generateVAPIDKeys();
    store.putSetting('vapid', keys);
  }
  webpush.setVapidDetails(`mailto:${env.contactEmail || 'info@privatechefmendoza.com.ar'}`, keys.publicKey, keys.privateKey);
  publicKey = keys.publicKey;
  return publicKey;
}

export const vapidPublicKey = init;

export function saveSubscription(sub) {
  if (!/^https:\/\//.test(sub?.endpoint || '') || !sub?.keys?.p256dh || !sub?.keys?.auth) return false;
  store.addPushSub(sub.endpoint, sub.keys.p256dh, sub.keys.auth);
  return true;
}

export const dropSubscription = (endpoint) => store.delPushSub(endpoint);

/** Envía el aviso a todos los dispositivos con avisos activos. Nunca hace fallar a quien lo llama. */
export async function pushNotify({ title, body, url = '/admin' }) {
  const subs = store.pushSubs();
  if (!subs.length) return 0;
  init();
  const payload = JSON.stringify({ title, body, url, pending: store.pendingCount() });
  let sent = 0;
  await Promise.allSettled(subs.map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86400, urgency: 'high' });
      sent += 1;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) store.delPushSub(s.endpoint);
      else console.warn('push', e.statusCode || e.message);
    }
  }));
  return sent;
}

export const notifySafe = (msg) => { pushNotify(msg).catch((e) => console.warn('push', e.message)); };
