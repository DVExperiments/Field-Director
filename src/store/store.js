/*
 * Application state. One object, one way to change it, one way to save it.
 *
 *   edit(fn)          change the open project (undoable, saved automatically)
 *   editGear(fn) …    change a library record
 *   saveResource(r)   add or change a template or preset
 *   subscribe(fn)     be told when anything changed
 *
 * The UI never writes to storage and never mutates state directly.
 */
import * as db from './db.js';
import { clone, uid, nowISO } from '../model/util.js';
import { normaliseProject, blankProject, pictureIds } from '../model/schema.js';
import { normaliseGearStore, emptyGear } from '../model/gear.js';
import { normaliseLab, emptyLab, normalisePortfolio, emptyPortfolio, normaliseStyles } from '../model/library.js';
import { normaliseResource, resourcePictures, insert, startFrom, planImport } from '../model/resources.js';
import { readLegacyRecords, asCopy, LEGACY_KEYS } from '../model/transfer.js';
import { DEFAULT_PREFS } from '../model/library.js';

export const DEFAULT_SETTINGS = { activeId: null, theme: 'auto', plannerView: 'list', plannerOrder: 'edit', shootOrder: 'shoot', shootGroup: 'location', open: { camera: false, details: false, lighting: false, gear: false, more: false }, practice: DEFAULT_PREFS, lastBackup: null, defaultMode: 'video' };
const JOURNAL = 'field-director-unsaved', TRASH_DAYS = 30, UNDO_LIMIT = 60;

export const state = { ready: false, projects: [], settings: { ...DEFAULT_SETTINGS }, gear: emptyGear(), lab: emptyLab(), portfolio: emptyPortfolio(), styles: [], resources: [], images: {}, save: 'saved', saveError: '', persistent: true, notice: null, undo: [], redo: [], toast: null };

/* ---------- subscription ---------- */
const listeners = new Set();
let queued = false;
export const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export function changed() { if (queued) return; queued = true; queueMicrotask(() => { queued = false; for (const fn of listeners) fn(); }); }

export const liveProjects = () => state.projects.filter(p => !p.deletedAt);
export const active = () => state.projects.find(p => p.id === state.settings.activeId && !p.deletedAt) || null;

/* ---------- saving ---------- */
const dirty = new Map(), bases = new Map(), dirtyKV = new Set(), dirtyResources = new Set();   // project id → timer; project or template id → rev in storage
const waiting = () => dirty.size || dirtyKV.size || dirtyResources.size;
let timer = null, flushing = null;
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('field-director') : null;

function schedule() { state.save = 'saving'; clearTimeout(timer); timer = setTimeout(flush, 120); changed(); }
function markProject(id) { dirty.set(id, true); schedule(); }
function markKV(key) { dirtyKV.add(key); schedule(); }

export function flush() {
  clearTimeout(timer);
  flushing = (flushing || Promise.resolve()).then(write);
  return flushing;
}
async function write() {
  if (!waiting()) return;
  const ids = [...dirty.keys()], keys = [...dirtyKV], saved = [...dirtyResources]; dirty.clear(); dirtyKV.clear(); dirtyResources.clear();
  if (!state.persistent) { state.save = 'error'; return changed(); }
  try {
    for (const id of ids) {
      const p = state.projects.find(x => x.id === id); if (!p) continue;
      const base = bases.get(id) ?? p.rev, next = { ...p, rev: base + 1 };
      const newer = await db.putProject(next, base);
      if (newer) await keepBoth(p, newer);
      else { bases.set(id, next.rev); channel?.postMessage({ type: 'project', id }); }
    }
    for (const k of keys) { await db.putKV(k, state[k]); channel?.postMessage({ type: 'kv', key: k }); }
    for (const id of saved) {
      const r = state.resources.find(x => x.id === id); if (!r) { await db.putMany({ removeKV: [db.RESOURCE + id] }); bases.delete(id); channel?.postMessage({ type: 'resource', id }); continue; }
      const base = bases.get(id) ?? 0, theirs = await db.putResource({ ...r, rev: base + 1 }, base);
      if (theirs) await keepBothResources(r, theirs); else { bases.set(id, base + 1); channel?.postMessage({ type: 'resource', id }); }
    }
    try { localStorage.removeItem(JOURNAL); } catch { /* storage may be disabled */ }
    if (!waiting()) { state.save = 'saved'; state.saveError = ''; }
  } catch (e) {
    ids.forEach(id => dirty.set(id, true)); keys.forEach(k => dirtyKV.add(k)); saved.forEach(id => dirtyResources.add(id));
    state.save = 'error'; state.saveError = e?.name === 'QuotaExceededError' ? 'This device is out of storage space.' : 'The browser refused to save.';
  }
  changed();
}
/** Two tabs changed the same project. Neither version is thrown away. */
async function keepBoth(mine, theirs) {
  const copy = { ...clone(mine), id: uid(), rev: 1, name: mine.name + ' (edited in another tab)' };
  await db.putMany({ projects: [copy] });
  replaceProject(normaliseProject(theirs)); bases.set(theirs.id, theirs.rev);
  state.projects.push(copy); bases.set(copy.id, 1);
  if (state.settings.activeId === theirs.id) { state.settings.activeId = copy.id; dirtyKV.add('settings'); schedule(); }
  state.undo = []; state.redo = [];
  toast('This project was changed in another tab. Both versions were kept.');
}
async function keepBothResources(mine, theirs) {
  const copy = { ...clone(mine), id: uid(), rev: 1, name: mine.name + ' (edited in another tab)' };
  await db.putResource(copy, 0); bases.set(copy.id, 1); bases.set(theirs.id, theirs.rev);
  setResources([...state.resources.filter(r => r.id !== theirs.id), normaliseResource(theirs), copy]);
  toast(`“${mine.name}” was also changed in another tab. Both versions were kept.`);
}
const setResources = list => { state.resources = list.filter(Boolean); };
const replaceProject = p => { const i = state.projects.findIndex(x => x.id === p.id); if (i < 0) state.projects.push(p); else state.projects[i] = p; };

/** Last-chance synchronous copy if the page closes before storage has finished. */
function journal() {
  if (!dirty.size && state.save !== 'saving') return;
  const p = active(); if (!p) return void flush();
  try { localStorage.setItem(JOURNAL, JSON.stringify({ at: Date.now(), base: bases.get(p.id) ?? p.rev, project: p })); } catch { /* too large: the async write is still in flight */ }
  flush();
}
if (typeof addEventListener === 'function') {
  addEventListener('pagehide', journal);
  document.addEventListener('visibilitychange', () => { if (document.hidden) journal(); });
}
channel && (channel.onmessage = async ({ data }) => {
  if (data.type === 'project' && !dirty.has(data.id)) {
    const p = await db.getProject(data.id); if (!p) return;
    replaceProject(normaliseProject(p)); bases.set(p.id, p.rev);
    if (p.id === state.settings.activeId) { state.undo = []; state.redo = []; await loadImages(p); }
    changed();
  } else if (data.type === 'resource' && !dirtyResources.has(data.id)) {
    const r = normaliseResource(await db.getKV(db.RESOURCE + data.id)); setResources([...state.resources.filter(x => x.id !== data.id), r]); if (r) bases.set(r.id, r.rev); else bases.delete(data.id); changed();
  } else if (data.type === 'kv' && !dirtyKV.has(data.key) && data.key !== 'settings') { const { kv } = await db.readAll(); adoptKV({ [data.key]: kv[data.key] }); changed(); }
});

/* ---------- editing ---------- */
let coalesce = null;
/**
 * Change the open project. Pass a `key` for typing in one field, so a sentence is one undo step.
 * Returns whatever fn returns.
 */
export function edit(fn, { key = null } = {}) {
  const before = active(); if (!before) return undefined;
  const draft = clone(before), result = fn(draft);
  draft.updated = nowISO();
  if (draft.status === 'draft' && draft.shots.some(s => s.done)) draft.status = 'active';
  if (!key || !coalesce || coalesce.key !== key || Date.now() - coalesce.at > 1500) { state.undo.push(before); if (state.undo.length > UNDO_LIMIT) state.undo.shift(); }
  coalesce = key ? { key, at: Date.now() } : null;
  state.redo = [];
  replaceProject(draft); markProject(draft.id);
  return result;
}
function step(from, to) {
  const target = state[from].pop(), now = active(); if (!target || !now) return;
  state[to].push(now); coalesce = null;
  replaceProject({ ...target, rev: now.rev, updated: nowISO() }); markProject(target.id); state.toast = null;
}
export const undo = () => step('undo', 'redo');
export const redo = () => step('redo', 'undo');

const editKV = key => fn => { const draft = clone(state[key]), result = fn(draft); state[key] = draft; markKV(key); return result; };
export const editGear = editKV('gear'), editLab = editKV('lab'), editPortfolio = editKV('portfolio'), editStyles = editKV('styles'), editSettings = editKV('settings');

/** Remove or replace something in a library record and offer to take it back. */
export function removable(key, fn, text) { const before = state[key]; editKV(key)(fn); const after = state[key]; toast(text, { label: 'Undo', run: () => { if (state[key] !== after) return toast('Something else changed since, so it could not be undone.'); state[key] = before; markKV(key); } }); }

/* ---------- projects ---------- */
export async function openProject(id) {
  if (state.settings.activeId !== id) { state.undo = []; state.redo = []; coalesce = null; editSettings(s => { s.activeId = id; }); }
  const p = active(); if (p) await loadImages(p);
  changed();
}
export function createProject(name, mode, setup) {
  const p = blankProject(name, mode), cams = state.gear.items.filter(g => g.kind === 'camera');
  if (cams.length === 1) { p.gear.push(clone(cams[0])); p.defaultCameraId = cams[0].id; }
  setup?.(p);
  state.projects.push(p); markProject(p.id); bases.set(p.id, 0); openProject(p.id);
  return p;
}
export function updateProject(id, fn) { if (id === state.settings.activeId) return edit(fn); const p = state.projects.find(x => x.id === id); if (!p) return; const d = clone(p); fn(d); d.updated = nowISO(); replaceProject(d); markProject(id); }
export async function duplicateProject(id) {
  const src = state.projects.find(p => p.id === id); if (!src) return null;
  const { project: p, images } = asCopy({ project: src, images: await db.getImages(imageIds(src)) });
  Object.assign(p, { name: src.name + ' (copy)', status: 'draft', created: nowISO(), updated: nowISO(), log: { notes: '', takes: [] } });
  p.shots.forEach(s => { s.done = false; delete s.doneAt; }); p.interviews.people = []; p.kit.packed = {}; p.tasks.forEach(t => { t.done = false; });
  await addProjects([{ project: p, images }]);
  return p;
}
export function deleteProject(id) { updateProject(id, p => { p.deletedAt = nowISO(); }); if (state.settings.activeId === id) editSettings(s => { s.activeId = null; }); }
export function restoreProject(id) { updateProject(id, p => { delete p.deletedAt; }); }
export async function purgeProject(id) { dirty.delete(id); await db.putMany({ removeProjects: [id] }); state.projects = state.projects.filter(p => p.id !== id); channel?.postMessage({ type: 'reload' }); changed(); }

/* ---------- templates and presets ---------- */
/** Add or replace one. Saved by itself, so nothing else is rewritten. */
export function saveResource(r) { const clean = normaliseResource({ ...r, updated: nowISO() }); if (!clean) throw new Error('This template has nothing in it to save.'); setResources([...state.resources.filter(x => x.id !== clean.id), clean]); dirtyResources.add(clean.id); schedule(); return clean; }
export function removeResource(id) {
  const old = state.resources.find(r => r.id === id); if (!old) return;
  setResources(state.resources.filter(r => r.id !== id)); dirtyResources.add(id); schedule();
  toast(`Deleted “${old.name}”`, { label: 'Undo', run: () => { setResources([...state.resources.filter(r => r.id !== id), old]); dirtyResources.add(id); schedule(); } });
}
const markUsed = r => { if (r.builtin) return; const now = state.resources.find(x => x.id === r.id); if (!now) return; setResources(state.resources.map(x => (x === now ? { ...now, used: nowISO() } : x))); dirtyResources.add(r.id); schedule(); };
const context = () => ({ inventory: state.gear.items, kits: state.gear.kits });
/** Add a template to the open project, as one undo step. Returns what was added. */
export function useResource(r, options = {}) { const report = edit(p => insert(p, r, { ...context(), ...options })); markUsed(r); const p = active(); if (p) loadImages(p); return report; }
/** Presets change a shot through the ordinary edit(); this only notes that one was used. */
export const usedResource = markUsed;
export function projectFrom(r, name, mode, setup) { let report; const p = createProject(name, mode, d => { setup?.(d); report = r.kind === 'project' ? startFrom(d, r, context()) : insert(d, r, context()); }); markUsed(r); return { project: p, report }; }
/** Bring templates in from a file or backup. Exact repeats are skipped and yours are never replaced. */
export async function importResources({ items, images }) {
  const { add, same } = planImport(items, state.resources), used = new Set(add.flatMap(resourcePictures)), pictures = Object.fromEntries(Object.entries(images).filter(([id]) => used.has(id)));
  if (state.persistent) await db.putMany({ images: pictures, kv: Object.fromEntries(add.map(r => [db.RESOURCE + r.id, { ...r, rev: 1 }])) });
  for (const r of add) { bases.set(r.id, 1); channel?.postMessage({ type: 'resource', id: r.id }); }
  Object.assign(state.images, pictures); setResources([...state.resources, ...add]); changed();
  return { added: add.length, same: same.length };
}
export async function loadPictures(ids) { const need = ids.filter(id => !state.images[id]); if (!need.length || !state.persistent) return; Object.assign(state.images, await db.getImages(need)); changed(); }
export const resourceImages = items => { const ids = items.flatMap(resourcePictures); return state.persistent ? db.getImages(ids) : Promise.resolve(state.images); };

/** Store projects that already have their own ids. All or nothing. */
export async function addProjects(entries) {
  const projects = entries.map(e => ({ ...e.project, rev: 1 })), images = Object.assign({}, ...entries.map(e => e.images));
  if (state.persistent) await db.putMany({ projects, images });
  for (const p of projects) { bases.set(p.id, 1); replaceProject(p); }
  Object.assign(state.images, images); changed();
}
/** Restore sections of a backup. Projects are added beside existing ones unless they are the same project and older. */
export async function restore(file, sections) {
  const kv = {}, notes = { added: 0, updated: 0, kept: 0 };
  await flush();
  if (sections.projects) {
    const put = [], images = {};
    for (const e of file.entries) {
      const mine = state.projects.find(p => p.id === e.project.id);
      if (mine && !mine.deletedAt && mine.updated >= e.project.updated) { notes.kept++; continue; }
      if (mine && !mine.deletedAt) notes.updated++; else notes.added++;
      const rev = (bases.get(e.project.id) ?? mine?.rev ?? 0) + 1;
      put.push({ ...e.project, rev }); Object.assign(images, e.images);
    }
    await db.putMany({ projects: put, images });
    for (const p of put) { replaceProject(p); bases.set(p.id, p.rev); }
    Object.assign(state.images, images); state.undo = []; state.redo = [];
  }
  for (const k of ['gear', 'lab', 'portfolio', 'styles']) if (sections[k] && file[k]) kv[k] = file[k];
  if (Object.keys(kv).length) { await db.putMany({ kv }); adoptKV(kv); }
  if (sections.resources && file.resources) notes.templates = await importResources(file.resources);
  changed();
  return notes;
}

/* ---------- images ---------- */
export const imageIds = pictureIds;
export async function loadImages(p) {
  const need = imageIds(p).filter(id => !state.images[id]); if (!need.length || !state.persistent) return;
  Object.assign(state.images, await db.getImages(need)); changed();
}
/** Shrink a picked file and store it. Returns its id. */
export async function addImage(file, max = 1280) {
  const bitmap = await decode(file), scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bitmap.width * scale)); c.height = Math.max(1, Math.round(bitmap.height * scale));
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bitmap, 0, 0, c.width, c.height);
  const data = c.toDataURL('image/jpeg', 0.8), id = uid();
  if (state.persistent) await db.putMany({ images: { [id]: data } });
  state.images[id] = data; return id;
}
const decode = file => new Promise((ok, no) => { const url = URL.createObjectURL(file), img = new Image(); img.onload = () => { ok(img); setTimeout(() => URL.revokeObjectURL(url), 5000); }; img.onerror = () => { URL.revokeObjectURL(url); no(new Error('This image could not be opened. Try a JPEG or PNG.')); }; img.src = url; });
export const everything = async () => { await flush(); return { projects: state.projects, images: state.persistent ? await db.allImages() : state.images, gear: state.gear, lab: state.lab, portfolio: state.portfolio, styles: state.styles, settings: state.settings, resources: state.resources }; };

/* ---------- messages ---------- */
let toastTimer = null;
export function toast(text, action = null) { clearTimeout(toastTimer); state.toast = { text, action, id: uid() }; toastTimer = setTimeout(() => { state.toast = null; changed(); }, action ? 8000 : 4000); changed(); }

/* ---------- start-up ---------- */
function adoptKV(kv) {
  if (kv.settings) { const s = kv.settings; state.settings = { ...DEFAULT_SETTINGS, ...s, open: { ...DEFAULT_SETTINGS.open, ...s.open }, practice: { ...DEFAULT_PREFS, ...s.practice } }; }
  if (kv.gear) state.gear = normaliseGearStore(kv.gear);
  if (kv.lab) state.lab = normaliseLab(kv.lab);
  if (kv.portfolio) state.portfolio = normalisePortfolio(kv.portfolio);
  if (kv.styles) state.styles = normaliseStyles(kv.styles);
}
export function legacyRecords() {
  const records = {}, unreadable = [];
  try { for (const key of Object.values(LEGACY_KEYS)) { const raw = localStorage.getItem(key); if (raw === null) continue; try { records[key] = JSON.parse(raw); } catch { unreadable.push(key); } } } catch { /* storage disabled */ }
  return { records, unreadable };
}
const fingerprint = r => (r[LEGACY_KEYS.projects]?.projects || []).map(p => p.id + p.updated).join() || (r[LEGACY_KEYS.single] ? 'single' : '');

/** Copy data from v9–v42 out of localStorage. The originals are left exactly as they were. */
export async function migrateLegacy({ again = false } = {}) {
  const { records, unreadable } = legacyRecords();
  if (!Object.keys(records).length && !unreadable.length) return null;
  const old = readLegacyRecords(records), entries = again ? old.entries.map(asCopy).map(e => ({ ...e, project: { ...e.project, name: e.project.name + ' (from previous version)' } })) : old.entries;
  const projects = entries.map(e => ({ ...e.project, rev: 1 })), images = Object.assign({}, ...entries.map(e => e.images));
  const kv = { migration: { at: nowISO(), projects: projects.length, skipped: [...old.skipped, ...unreadable], fingerprint: fingerprint(records) } };
  if (!again) {
    for (const k of ['gear', 'lab', 'portfolio', 'styles']) if (old[k]) kv[k] = old[k];
    kv.settings = { ...DEFAULT_SETTINGS, activeId: projects.some(p => p.id === old.active) ? old.active : projects[0]?.id || null };
  }
  await db.putMany({ projects, images, kv });
  if (again) { projects.forEach(p => { replaceProject(p); bases.set(p.id, 1); }); changed(); }
  return kv.migration;
}

export async function start() {
  try {
    let stored = await db.readAll(), migrated = null;
    if (!stored.kv.migration && !stored.projects.length) { migrated = await migrateLegacy(); if (migrated) stored = await db.readAll(); }
    const damaged = [];
    state.projects = stored.projects.map(p => { try { return normaliseProject(p); } catch { damaged.push(p); return null; } }).filter(Boolean);
    state.projects.forEach(p => bases.set(p.id, p.rev));
    adoptKV(stored.kv);
    const saved = Object.entries(stored.kv).filter(([k]) => k.startsWith(db.RESOURCE)).map(([, v]) => v); let unreadable = 0;
    setResources(saved.map(v => { const r = normaliseResource(v); if (r) bases.set(r.id, r.rev); else unreadable++; return r; }));
    if (unreadable) toast(`${unreadable === 1 ? '1 template' : unreadable + ' templates'} could not be read. Nothing was deleted.`);
    if (migrated?.projects || migrated?.skipped.length) state.notice = { kind: 'migrated', ...migrated };
    else if (damaged.length) state.notice = { kind: 'damaged', items: damaged };
    else if (stored.kv.migration) { const f = fingerprint(legacyRecords().records); if (f && f !== stored.kv.migration.fingerprint) state.notice = { kind: 'legacy-changed' }; }
    recoverJournal();
    const cutoff = new Date(Date.now() - TRASH_DAYS * 864e5).toISOString(), expired = state.projects.filter(p => p.deletedAt && p.deletedAt < cutoff).map(p => p.id);
    if (expired.length) { await db.putMany({ removeProjects: expired }); state.projects = state.projects.filter(p => !expired.includes(p.id)); }
    // Pictures belong to templates as well as projects. If anything could not be read, delete nothing.
    if (!damaged.length && !unreadable) db.sweepImages([...state.projects.flatMap(imageIds), ...state.resources.flatMap(resourcePictures)]).catch(() => {});
    const p = active(); if (p) await loadImages(p);
    navigator.storage?.persist?.().catch(() => {});
  } catch (e) {
    console.error(e);
    state.persistent = false; state.save = 'error'; state.saveError = 'This browser is blocking storage, so nothing will be kept after you close the page.';
  }
  state.ready = true; changed();
}
function recoverJournal() {
  let j; try { j = JSON.parse(localStorage.getItem(JOURNAL)); } catch { return; }
  if (!j?.project) return;
  try {
    const p = normaliseProject(j.project), stored = state.projects.find(x => x.id === p.id);
    if (stored ? stored.rev === j.base && stored.updated < p.updated : !j.base) { replaceProject({ ...p, rev: j.base }); bases.set(p.id, j.base); markProject(p.id); }
    else localStorage.removeItem(JOURNAL);
  } catch { /* unreadable journal: the stored copy stands */ }
}
