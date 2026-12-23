/* Everything the app can do to a project, and every number it reports about one.
 * Operations mutate the draft they are given (the store passes a clone). Selectors are pure. */
import { uid, clone, sum, uniqueName, nowISO, num } from './util.js';
import { shotType, inferType, MOVES } from '../data/shots.js';
import { sortShots, normaliseShot, normaliseGear } from './schema.js';

/* ---------- lookups ---------- */
export const findShot = (p, id) => p.shots.find(s => s.id === id);
export const findScene = (p, id) => p.scenes.find(s => s.id === id);
export const findGear = (p, id) => (id ? p.gear.find(g => g.id === id) : undefined);
export const sceneShots = (p, id) => p.shots.filter(s => s.sceneId === id);
export const settingsOf = shot => shot.settings[shot.media];

/* ---------- shots ---------- */
/** `after` places it straight after that shot in the shooting order. In the edit it joins the end of its scene. */
export function addShot(p, { title = '', type, sceneId, photo, media, after, ...rest } = {}) {
  const kind = type || inferType(title), t = shotType(kind), camera = findGear(p, p.defaultCameraId);
  const fps = !camera?.rates?.length || camera.rates.includes(p.brief.timeline) ? p.brief.timeline : camera.rates[0];
  const shot = normaliseShot({ title: title || t.name, type: kind, sceneId: sceneId || p.scenes.at(-1).id, media: media || p.defaultMedia, move: t.move, record: t.record, edit: 3, fps, cameraId: p.defaultCameraId, photo, ...rest, id: uid() }, p);
  p.shots.push(shot);
  if (p.shootOrder && p.shootOrder.includes(after)) p.shootOrder.splice(p.shootOrder.indexOf(after) + 1, 0, shot.id);
  sortShots(p);
  return shot;
}

export function updateShot(p, id, patch) {
  const s = findShot(p, id);
  if (!s) return;
  if (patch.type && patch.type !== s.type) {
    // Follow the new type's movement only if the old one was still on its default.
    if (s.move === shotType(s.type).move && !patch.move) patch = { ...patch, move: shotType(patch.type).move };
    if (!('photo' in patch)) delete s.photo;
  }
  const { settings, ...plain } = patch;
  Object.assign(s, plain);
  if (settings) {
    const target = s.settings[s.media];
    for (const [k, v] of Object.entries(settings)) if (v === null || v === '' || v === undefined) delete target[k]; else target[k] = v;
  }
  if ('done' in patch) { if (patch.done) s.doneAt = nowISO(); else delete s.doneAt; }
  if ('sceneId' in patch) sortShots(p);
}

export function duplicateShot(p, id) {
  const i = p.shots.findIndex(s => s.id === id);
  if (i < 0) return null;
  const copy = { ...clone(p.shots[i]), id: uid(), title: p.shots[i].title + ' (copy)', done: false };
  delete copy.doneAt;
  p.shots.splice(i + 1, 0, copy);
  sortShots(p);
  return copy;
}

export function removeShots(p, ids) {
  const gone = new Set(ids);
  p.shots = p.shots.filter(s => !gone.has(s.id));
  sortShots(p);
}

/** Put a shot at `index` within a scene. The single reorder primitive used by every view. */
export function moveShot(p, id, sceneId, index) {
  const from = p.shots.findIndex(s => s.id === id);
  if (from < 0 || !findScene(p, sceneId)) return;
  const [shot] = p.shots.splice(from, 1);
  shot.sceneId = sceneId;
  const siblings = sceneShots(p, sceneId), at = Math.max(0, Math.min(index, siblings.length));
  if (at < siblings.length) p.shots.splice(p.shots.indexOf(siblings[at]), 0, shot);
  else p.shots.push(shot);
  sortShots(p);
}

/** One step earlier or later, crossing into the neighbouring scene at the ends. */
export function nudgeShot(p, id, delta) {
  const s = findShot(p, id);
  if (!s) return;
  const list = sceneShots(p, s.sceneId), i = list.indexOf(s), scene = p.scenes.findIndex(x => x.id === s.sceneId);
  if (i + delta >= 0 && i + delta < list.length) moveShot(p, id, s.sceneId, i + delta);
  else { const next = p.scenes[scene + delta]; if (next) moveShot(p, id, next.id, delta < 0 ? Infinity : 0); }
}
export const canNudge = (p, id, delta) => { const i = p.shots.findIndex(s => s.id === id); if (i < 0) return false; const si = p.scenes.findIndex(s => s.id === p.shots[i].sceneId); return p.shots[i + delta]?.sceneId === p.shots[i].sceneId || !!p.scenes[si + delta]; };

/** Shots a camera can be chosen for at once: those waiting without one, those still to shoot, or all. */
export const cameraScope = (p, scope) => p.shots.filter(s => scope === 'all' || (!s.done && (scope === 'left' || !s.cameraId))).map(s => s.id);
export function setCamera(p, ids, item, makeMain) { const id = ensureGear(p, item); bulkUpdate(p, ids, { cameraId: id }); if (makeMain) p.defaultCameraId = id; return id; }
export function bulkUpdate(p, ids, patch) { for (const id of ids) updateShot(p, id, clone(patch)); }

/* ---------- scenes ---------- */
export function addScene(p, name = '', at = p.scenes.length) {
  const scene = { id: uid(), name: uniqueName(name.trim() || `Scene ${p.scenes.length + 1}`, p.scenes.map(s => s.name)), location: '', date: '', time: '', notes: '' };
  p.scenes.splice(at, 0, scene);
  sortShots(p);
  return scene;
}
export function moveScene(p, id, delta) {
  const i = p.scenes.findIndex(s => s.id === id), j = i + delta;
  if (i < 0 || j < 0 || j >= p.scenes.length) return;
  [p.scenes[i], p.scenes[j]] = [p.scenes[j], p.scenes[i]];
  sortShots(p);
}
export function duplicateScene(p, id) {
  const i = p.scenes.findIndex(s => s.id === id);
  if (i < 0) return null;
  const src = p.scenes[i], shots = sceneShots(p, id), scene = addScene(p, src.name + ' (copy)', i + 1);
  Object.assign(scene, { location: src.location, notes: src.notes });
  for (const s of shots) { const c = { ...clone(s), id: uid(), sceneId: scene.id, done: false }; delete c.doneAt; p.shots.push(c); }
  sortShots(p);
  return scene;
}
export function removeScene(p, id) {
  if (p.scenes.length < 2) return false;
  p.shots = p.shots.filter(s => s.sceneId !== id);
  p.scenes = p.scenes.filter(s => s.id !== id);
  sortShots(p);
  return true;
}
export function addTemplate(p, template) {
  const empty = p.scenes.length === 1 && !p.shots.length ? p.scenes[0] : null;
  const scene = empty || addScene(p, template.name);
  if (empty) empty.name = template.name;
  for (const [type, title] of template.shots) addShot(p, { type, title, sceneId: scene.id });
  return scene;
}

/* ---------- mode ---------- */
export function setMode(p, mode) {
  p.mode = mode;
  p.defaultMedia = mode === 'photo' ? 'photo' : 'video';
  // Settings for each medium live side by side, so changing type never erases them.
  if (mode !== 'hybrid') for (const s of p.shots) s.media = mode;
}

/* ---------- equipment ---------- */
/** Copy an item into the project so the plan stays complete when shared. */
export function ensureGear(p, item) {
  if (!item) return '';
  if (!findGear(p, item.id)) p.gear.push(normaliseGear(item));
  return item.id;
}
export function addToKit(p, item) { const id = ensureGear(p, item); if (!p.kit.extra.includes(id)) p.kit.extra.push(id); return id; }
export function removeFromKit(p, id) {
  p.kit.extra = p.kit.extra.filter(x => x !== id); delete p.kit.packed[id];
  for (const s of p.shots) { if (s.cameraId === id) s.cameraId = ''; if (s.lensId === id) s.lensId = ''; s.gearIds = s.gearIds.filter(x => x !== id); }
  if (p.defaultCameraId === id) p.defaultCameraId = '';
}
export const usesGear = (s, id) => s.cameraId === id || s.lensId === id || s.gearIds.includes(id);
/** What this production needs, whether you own it, and whether it is packed. */
export function projectKit(p, inventory = []) {
  const owned = new Set(inventory.map(g => g.id)), names = new Set(inventory.map(g => g.name.toLowerCase()));
  return p.gear.map(g => ({ ...g, shots: p.shots.filter(s => usesGear(s, g.id)).length, extra: p.kit.extra.includes(g.id), packed: !!p.kit.packed[g.id], owned: owned.has(g.id) || names.has(g.name.toLowerCase()) })).filter(g => g.shots || g.extra);
}

/* ---------- numbers ---------- */
export function stats(shots) {
  const video = shots.filter(s => s.media === 'video'), photo = shots.filter(s => s.media === 'photo');
  return {
    total: shots.length, done: shots.filter(s => s.done).length, essential: shots.filter(s => s.essential).length, essentialLeft: shots.filter(s => s.essential && !s.done).length,
    video: video.length, photo: photo.length, edit: sum(video, s => s.edit), record: sum(video, s => s.record), recordLeft: sum(video.filter(s => !s.done), s => s.record), images: sum(photo, s => s.images),
  };
}
export const percent = (a, b) => (b ? Math.round((a / b) * 100) : 0);

/** Planned edit against the brief. status: unset | empty | short | match | over */
export function pacing(p) {
  const { edit, video } = stats(p.shots), target = p.brief.targetSeconds;
  const delta = target ? edit - target : 0;
  return { edit, target, delta, status: !target ? 'unset' : !video ? 'empty' : Math.abs(delta) < 1 ? 'match' : delta < 0 ? 'short' : 'over' };
}

/** Video shots with their start times in the planned edit. */
export function timeline(p) {
  let at = 0;
  const items = p.shots.filter(s => s.media === 'video').map(shot => { const start = at; at += shot.edit; return { shot, start, end: at }; });
  const scenes = p.scenes.map(scene => { const list = items.filter(i => i.shot.sceneId === scene.id); return { scene, items: list, start: list[0]?.start ?? null, length: sum(list, i => i.shot.edit) }; }).filter(s => s.items.length);
  return { items, scenes, length: at };
}

/** Problems worth fixing on one shot. */
export function shotIssues(p, s) {
  const out = [], camera = findGear(p, s.cameraId);
  if (!camera) out.push('No camera');
  if (s.media === 'video') {
    if (camera?.rates?.length && !camera.rates.includes(s.fps)) out.push(`${camera.name} is not set up for ${s.fps} fps`);
    if (!s.edit) out.push('No screen time');
  }
  return out;
}

/** What to do next, most useful first. `to` is a route. */
export function nextSteps(p, inventory = []) {
  const s = stats(p.shots), pace = pacing(p), kit = projectKit(p, inventory), steps = [];
  const add = (id, text, to) => steps.push({ id, text, to });
  if (!p.brief.objectives.trim()) add('brief', 'Write down what this production is for', 'plan/brief?at=purpose');
  if (!s.total) add('shots', 'Add your first shots', 'plan/shots');
  if (p.mode !== 'photo' && pace.status === 'unset') add('target', 'Set the target length of the final video', 'plan/brief?at=length');
  if (s.total && !s.essential) add('essential', 'Mark the shots you cannot leave without', 'plan/shots');
  const noCamera = p.shots.filter(x => !x.cameraId && !x.done).length;
  if (noCamera) add('camera', `Choose a camera for ${noCamera === 1 ? '1 shot' : noCamera + ' shots'}`, 'plan/shots?camera=1');
  const mismatch = p.shots.filter(x => !x.done && shotIssues(p, x).some(i => i.includes('fps'))).length;
  if (mismatch) add('fps', `Check the frame rate on ${mismatch === 1 ? '1 shot' : mismatch + ' shots'}`, 'plan/shots');
  const missing = kit.filter(g => !g.owned && !g.packed).length;
  if (missing) add('missing', `Source ${missing === 1 ? '1 item' : missing + ' items'} you don’t own`, 'gear/project');
  if (s.total && s.done < s.total) add('shoot', s.done ? `${s.total - s.done} shots still to capture` : 'Start shooting', 'shoot');
  if (s.total && s.done === s.total && p.status !== 'completed') add('finish', 'Everything is captured. Review and finish', 'plan/review');
  return steps;
}

/** Shoot-mode queue, taken from whichever list of shots it is given. */
export function queue(p, { sceneId = 'all', show = 'all', shots = p.shots } = {}) {
  return shots.filter(s => (sceneId === 'all' || s.sceneId === sceneId) && (show === 'all' || (show === 'left' ? !s.done : show === 'essential' ? s.essential && !s.done : s.done)));
}
/** The next uncaptured shot after `id`, wrapping round. */
export function nextRemaining(list, id) {
  const i = list.findIndex(s => s.id === id);
  return [...list.slice(i + 1), ...list.slice(0, Math.max(0, i))].find(s => !s.done && s.id !== id) || null;
}

export function matches(p, s, { q = '', show = 'all', sceneId = 'all' } = {}) {
  if (sceneId !== 'all' && s.sceneId !== sceneId) return false;
  if (show === 'left' && s.done || show === 'done' && !s.done || show === 'essential' && !s.essential || show === 'issues' && !shotIssues(p, s).length) return false;
  if (!q.trim()) return true;
  const hay = [s.title, s.notes, s.lighting, s.subject, s.outfit, s.pose, s.location, findScene(p, s.sceneId)?.location, shotType(s.type).name, findScene(p, s.sceneId)?.name, findGear(p, s.cameraId)?.name, findGear(p, s.lensId)?.name].join(' ').toLowerCase();
  return q.toLowerCase().trim().split(/\s+/).every(w => hay.includes(w));
}

export function shotColour(p, s) {
  if (p.colourBy === 'manual') return s.colour;
  if (p.colourBy === 'camera') return findGear(p, s.cameraId)?.colour || '';
  if (p.colourBy === 'lens') return findGear(p, s.lensId)?.colour || '';
  return '';
}

/** Plain-language summary of settings, empty when nothing is set. */
export function settingsSummary(s) {
  const e = settingsOf(s);
  return [e.shutter && shutterText(e.shutter), e.aperture && `f/${e.aperture}`, e.iso && `ISO ${e.iso}`, s.focal && (/mm/i.test(s.focal) ? s.focal : s.focal + 'mm')].filter(Boolean).join(' · ');
}
/** Shutter is stored as a denominator: 50 means 1/50 s. */
export const shutterText = d => (d < 1 ? `${+(1 / d).toFixed(1)}s` : `1/${+(+d).toFixed(1)}`);
/** Accepts "1/50", "50", "2s" or '2"'. Returns a denominator or null. */
export function parseShutter(text) {
  const t = String(text).trim().toLowerCase();
  if (!t) return null;
  let m = t.match(/^1\s*\/\s*(\d+(?:\.\d+)?)\s*s?$/); if (m) return num(m[1], null, 1, 32000);
  m = t.match(/^(\d+(?:\.\d+)?)\s*(?:s|sec|")$/); if (m) return +m[1] > 0 ? 1 / Math.min(+m[1], 10) : null;
  m = t.match(/^\d+(?:\.\d+)?$/); return m && +t >= 1 ? num(t, null, 1, 32000) : null;
}
export { MOVES };
