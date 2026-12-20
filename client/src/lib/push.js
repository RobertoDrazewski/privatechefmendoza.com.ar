import { admin } from './adminApi.js';

const toBytes = (b64) => {
  const s = atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const register = () => navigator.serviceWorker.register('/sw.js', { scope: '/' }).then(() => navigator.serviceWorker.ready);

/** 'unsupported' | 'blocked' | 'off' | 'on' */
export async function pushState() {
  if (!pushSupported()) return 'unsupported';
  if (Notification.permission === 'denied') return 'blocked';
  const reg = await register();
  return (await reg.pushManager.getSubscription()) && Notification.permission === 'granted' ? 'on' : 'off';
}

export async function pushEnable() {
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') return perm === 'denied' ? 'blocked' : 'off';
  const reg = await register();
  const { key } = await admin.pushKey();
  const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(key) }));
  await admin.pushSubscribe(sub.toJSON());
  const { pending } = await admin.pushPending().catch(() => ({ pending: 0 }));
  setBadge(pending);
  return 'on';
}

export async function pushDisable() {
  const reg = await register();
  const sub = await reg.pushManager.getSubscription();
  if (sub) { await admin.pushUnsubscribe(sub.endpoint); await sub.unsubscribe(); }
  setBadge(0);
  return 'off';
}

export const setBadge = (n) => {
  try { if (navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } catch { /* sin soporte */ }
};
