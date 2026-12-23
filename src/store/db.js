/* IndexedDB, one record per project, so saving one shot never rewrites the whole library.
 * stores: projects {id}, images {id, data, at}, kv {key, value} */
const NAME = 'field-director', VERSION = 1;
let opening = null;

const promise = req => new Promise((ok, no) => { req.onsuccess = () => ok(req.result); req.onerror = () => no(req.error); });
const done = tx => new Promise((ok, no) => { tx.oncomplete = () => ok(); tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error || new Error('Storage was interrupted')); });

export function open() {
  return (opening ||= new Promise((ok, no) => {
    let req;
    try { req = indexedDB.open(NAME, VERSION); } catch (e) { return no(e); }
    req.onupgradeneeded = () => { const db = req.result; db.createObjectStore('projects', { keyPath: 'id' }); db.createObjectStore('images', { keyPath: 'id' }); db.createObjectStore('kv', { keyPath: 'key' }); };
    req.onsuccess = () => { req.result.onversionchange = () => req.result.close(); ok(req.result); };
    req.onerror = () => no(req.error);
    req.onblocked = () => no(new Error('Storage is blocked by another tab'));
  }));
}

export async function readAll() {
  const db = await open(), tx = db.transaction(['projects', 'kv']);
  const [projects, kv] = await Promise.all([promise(tx.objectStore('projects').getAll()), promise(tx.objectStore('kv').getAll())]);
  return { projects, kv: Object.fromEntries(kv.map(r => [r.key, r.value])) };
}
export async function getProject(id) { return promise((await open()).transaction('projects').objectStore('projects').get(id)); }

/**
 * Save one project if nobody else has saved it since we read it.
 * @returns the newer stored copy when there is a conflict, else null.
 */
export async function putProject(project, baseRev) {
  const db = await open(), tx = db.transaction('projects', 'readwrite', { durability: 'strict' }), store = tx.objectStore('projects');
  const existing = await promise(store.get(project.id));
  const conflict = existing && existing.rev !== baseRev;
  if (!conflict) store.put(project);
  await done(tx);
  return conflict ? existing : null;
}
/** Templates are kept one to a record, under kv keys, so two tabs saving different ones cannot collide. */
export const RESOURCE = 'resource:';
export async function putResource(value, baseRev) {
  const tx = (await open()).transaction('kv', 'readwrite', { durability: 'strict' }), store = tx.objectStore('kv'), key = RESOURCE + value.id;
  const existing = (await promise(store.get(key)))?.value, conflict = existing && existing.rev !== baseRev;
  if (!conflict) store.put({ key, value });
  await done(tx);
  return conflict ? existing : null;
}
export async function getKV(key) { return (await promise((await open()).transaction('kv').objectStore('kv').get(key)))?.value; }
export async function putKV(key, value) { const tx = (await open()).transaction('kv', 'readwrite'); tx.objectStore('kv').put({ key, value }); await done(tx); }

export async function getImages(ids) {
  const store = (await open()).transaction('images').objectStore('images');
  const rows = await Promise.all(ids.map(id => promise(store.get(id))));
  return Object.fromEntries(rows.filter(Boolean).map(r => [r.id, r.data]));
}
export async function allImages() { const rows = await promise((await open()).transaction('images').objectStore('images').getAll()); return Object.fromEntries(rows.map(r => [r.id, r.data])); }

/** All-or-nothing write used by migration, import and restore. */
export async function putMany({ projects = [], images = {}, kv = {}, removeProjects = [], removeKV = [] }) {
  const tx = (await open()).transaction(['projects', 'images', 'kv'], 'readwrite');
  for (const id of removeProjects) tx.objectStore('projects').delete(id);
  for (const key of removeKV) tx.objectStore('kv').delete(key);
  for (const p of projects) tx.objectStore('projects').put(p);
  for (const [id, data] of Object.entries(images)) tx.objectStore('images').put({ id, data, at: Date.now() });
  for (const [key, value] of Object.entries(kv)) tx.objectStore('kv').put({ key, value });
  await done(tx);
}
/** Drop images nothing refers to. Recent ones are left alone: undo, or another tab, may still need them. */
export async function sweepImages(usedIds, olderThan = 24 * 3600e3) {
  const used = new Set(usedIds), tx = (await open()).transaction('images', 'readwrite'), store = tx.objectStore('images');
  const req = store.openCursor();
  req.onsuccess = () => { const c = req.result; if (!c) return; if (!used.has(c.key) && Date.now() - c.value.at > olderThan) c.delete(); c.continue(); };
  await done(tx);
}
