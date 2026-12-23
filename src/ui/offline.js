/* Service worker registration, updates, and the optional offline photo pack. */
import { changed } from '../store/store.js';
import { PHOTOS } from '../data/photos.js';
export const worker = { supported: typeof navigator !== 'undefined' && 'serviceWorker' in navigator && location.protocol.startsWith('http'), ready: false, update: null };
const PHOTO_CACHE = 'field-director-photos-1';
let reloading = false;

export async function registerWorker() {
  if (!worker.supported) return;
  try {
    const had = !!navigator.serviceWorker.controller, reg = await navigator.serviceWorker.register('sw.js');
    const watch = w => w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) { worker.update = w; changed(); } });
    if (reg.waiting && had) { worker.update = reg.waiting; changed(); }
    watch(reg.installing); reg.addEventListener('updatefound', () => watch(reg.installing));
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloading) location.reload(); });
    navigator.serviceWorker.ready.then(() => { worker.ready = true; changed(); });
  } catch { /* the app works without it, just not offline */ }
}
export function applyUpdate() { reloading = true; worker.update?.postMessage('SKIP_WAITING'); }

const urls = () => Object.keys(PHOTOS).map(id => new URL(`assets/photos/${id}.jpg`, document.baseURI).href);
export const PHOTO_MB = 6.1;
export async function offlinePhotos() { if (!('caches' in self)) return { have: 0, total: urls().length }; const c = await caches.open(PHOTO_CACHE), all = urls(), hits = await Promise.all(all.map(u => c.match(u))); return { have: hits.filter(Boolean).length, total: all.length }; }
/** Save every bundled photo. Reports real counts and leaves out anything that failed. */
export async function savePhotos(onProgress) {
  const c = await caches.open(PHOTO_CACHE), all = urls(); let failed = 0, done = 0;
  const work = all.slice(), run = async () => { for (let u; (u = work.shift());) { try { if (!(await c.match(u))) { const r = await fetch(u); if (!r.ok) throw 0; await c.put(u, r); } } catch { failed++; } onProgress?.(++done, all.length); } };
  await Promise.all([run(), run(), run(), run()]);
  return failed;
}
export const removePhotos = () => caches.delete(PHOTO_CACHE);
