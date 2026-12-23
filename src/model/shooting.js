/*
 * Shooting order: the same shots as the editing order, in the sequence you will capture them.
 *
 * p.shots is always the editing order. p.shootOrder is a list of shot ids, or null while shooting simply
 * follows the edit. It becomes a list the first time someone changes it, and from then on neither order
 * moves the other. sortShots() in schema.js keeps the list complete whenever shots come and go.
 */
import { findShot, findScene, findGear } from './project.js';
import { sortShots } from './schema.js';

export const followsEdit = p => !p.shootOrder;
/** Shots in the order they will be captured. */
export function shootingShots(p) {
  if (!p.shootOrder) return p.shots;
  const byId = new Map(p.shots.map(s => [s.id, s]));
  return p.shootOrder.map(id => byId.get(id)).filter(Boolean);
}
export const inOrder = (p, order) => (order === 'shoot' ? shootingShots(p) : p.shots);
/** Shot id → position from 1, in either order. */
export const positions = (p, order) => new Map(inOrder(p, order).map((s, i) => [s.id, i + 1]));
/** What each order is called. A set of photographs has no edit, so it has a plan. */
export const orderName = (p, order) => (order === 'shoot' ? 'Shooting order' : p.mode === 'photo' ? 'Plan order' : 'Editing order');

/* ---------- changing it ---------- */
/** From here on the shooting order is the person's own. */
export const separate = p => (p.shootOrder ||= p.shots.map(s => s.id));
/** Put shots before or after another one. Their scenes, and the edit, stay as they are. */
export function moveShooting(p, ids, target, after) {
  const moving = new Set(ids); if (moving.has(target) || !findShot(p, target)) return;
  const block = separate(p).filter(id => moving.has(id)), rest = p.shootOrder.filter(id => !moving.has(id));
  rest.splice(rest.indexOf(target) + (after ? 1 : 0), 0, ...block); p.shootOrder = rest;
}
export function shootFirst(p, ids) { const s = new Set(ids), o = separate(p); p.shootOrder = [...o.filter(id => s.has(id)), ...o.filter(id => !s.has(id))]; }
export function shootLast(p, ids) { const s = new Set(ids), o = separate(p); p.shootOrder = [...o.filter(id => !s.has(id)), ...o.filter(id => s.has(id))]; }
export function nudgeShooting(p, id, delta) { const o = inOrder(p, 'shoot').map(s => s.id), to = o[o.indexOf(id) + delta]; if (to) moveShooting(p, [id], to, delta > 0); }
export const canNudgeShooting = (p, id, delta) => { const o = shootingShots(p), i = o.findIndex(s => s.id === id); return i >= 0 && !!o[i + delta]; };
/** Shoot in the same order as the edit again. */
export const followEdit = p => { p.shootOrder = null; };
/** Rearrange the edit to match the shoot. Shots stay in their scenes, so scenes run in the order they are first shot. */
export function editFollowsShooting(p) {
  const at = positions(p, 'shoot'), first = new Map(); separate(p);
  for (const s of p.shots) first.set(s.sceneId, Math.min(first.get(s.sceneId) ?? Infinity, at.get(s.id)));
  p.scenes = p.scenes.map((s, i) => [s, i]).sort(([a, i], [b, j]) => (first.get(a.id) ?? Infinity) - (first.get(b.id) ?? Infinity) || i - j).map(x => x[0]);
  p.shots.sort((a, b) => at.get(a.id) - at.get(b.id)); sortShots(p);
}
/** True when the shoot leaves a scene and comes back to it, so the edit cannot copy it exactly. */
export function splitsScenes(p) { const seen = new Set(); let last = null; for (const s of shootingShots(p)) { if (s.sceneId !== last && seen.has(s.sceneId)) return true; seen.add(s.sceneId); last = s.sceneId; } return false; }

/* ---------- grouping ---------- */
const day = d => new Date(d + 'T12:00').toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
export const locationOf = (p, s) => (s.location || findScene(p, s.sceneId)?.location || p.brief.location || '').trim();
const same = v => v.trim().toLowerCase();
/** value: what makes shots belong together, '' when the plan does not say. */
export const GROUPS = {
  when: { name: 'Date and call time', none: 'No date set', value: (p, s) => { const c = findScene(p, s.sceneId); return c?.date ? `${c.date} ${c.time || '~'}` : c?.time ? `~ ${c.time}` : ''; }, label: (p, s) => { const c = findScene(p, s.sceneId); return [c.date && day(c.date), c.time].filter(Boolean).join(', '); } },
  location: { name: 'Location', none: 'No location given', value: (p, s) => same(locationOf(p, s)), label: locationOf },
  scene: { name: 'Scene', none: '', value: (p, s) => s.sceneId, label: (p, s) => findScene(p, s.sceneId)?.name || '' },
  subject: { name: 'Subject', none: 'No subject given', value: (p, s) => same(s.subject || ''), label: (p, s) => s.subject },
  outfit: { name: 'Outfit', none: 'No outfit given', value: (p, s) => same(s.outfit || ''), label: (p, s) => s.outfit },
  pose: { name: 'Pose', none: 'No pose given', value: (p, s) => same(s.pose || ''), label: (p, s) => s.pose },
  lighting: { name: 'Lighting', none: 'No lighting given', value: (p, s) => same(s.lighting), label: (p, s) => s.lighting },
  camera: { name: 'Camera', none: 'No camera chosen', value: (p, s) => s.cameraId, label: (p, s) => findGear(p, s.cameraId)?.name },
  lens: { name: 'Lens', none: 'No lens chosen', value: (p, s) => s.lensId, label: (p, s) => findGear(p, s.lensId)?.name },
  media: { name: 'Photo or video', none: '', value: (p, s) => s.media, label: (p, s) => (s.media === 'photo' ? 'Photographs' : 'Video') },
  essential: { name: 'Essential', none: 'Optional', value: (p, s) => (s.essential ? 'yes' : ''), label: () => 'Essential' },
};
/** 'none': nothing filled in. 'same': one value throughout, so grouping changes nothing. */
export function groupState(p, by) { const v = new Set(p.shots.map(s => GROUPS[by].value(p, s))), known = [...v].filter(Boolean).length; return !known ? 'none' : v.size < 2 ? 'same' : 'ok'; }
/** Consecutive shots that belong together. `again` marks a return to somewhere already visited. */
export function runs(p, list, by) {
  const g = GROUPS[by]; if (!g) return [{ key: 'all', label: '', shots: list }];
  const out = [], seen = new Set();
  for (const s of list) { const v = g.value(p, s), last = out.at(-1); if (last?.value === v) last.shots.push(s); else { out.push({ key: s.id, value: v, label: v ? g.label(p, s) : g.none, again: !!v && seen.has(v), shots: [s] }); seen.add(v); } }
  return out;
}
/** Move a whole run past its neighbour. */
export function moveRun(p, by, key, delta) {
  const all = runs(p, shootingShots(p), by), i = all.findIndex(r => r.key === key), other = all[i + delta];
  if (i >= 0 && other) moveShooting(p, all[i].shots.map(s => s.id), (delta < 0 ? other.shots[0] : other.shots.at(-1)).id, delta > 0);
}

/* ---------- suggesting ---------- */
/** What can be kept together, most disruptive to change first. */
export const SUGGEST_BY = ['when', 'location', 'subject', 'outfit', 'lighting', 'camera', 'lens'];
export const suggestable = p => SUGGEST_BY.map(by => ({ by, state: groupState(p, by) }));
/**
 * A shooting order that keeps like with like, using only what the plan says. Returns ids and changes nothing.
 * Captured shots stay first. Dates run in order. Otherwise groups keep the sequence they already have, except
 * that a group carries on with whatever is already set up from the one before.
 */
export function suggestOrder(p, { by = [], essential = true } = {}) {
  const now = shootingShots(p), keys = SUGGEST_BY.filter(k => by.includes(k)), done = now.filter(s => s.done);
  const arrange = (list, [k, ...rest], before) => {
    if (!k) return essential ? [...list.filter(s => s.essential), ...list.filter(s => !s.essential)] : list;
    const value = GROUPS[k].value, groups = new Map(); for (const s of list) { const v = value(p, s); groups.has(v) ? groups.get(v).push(s) : groups.set(v, [s]); }
    let order = [...groups.keys()];
    if (k === 'when') order.sort((a, b) => (!a - !b) || (a < b ? -1 : a > b ? 1 : 0));
    else { order = [...order.filter(Boolean), ...order.filter(v => !v)]; const carry = before && value(p, before); if (carry && groups.has(carry)) order = [carry, ...order.filter(v => v !== carry)]; }
    const out = []; for (const v of order) out.push(...arrange(groups.get(v), rest, out.at(-1) || before)); return out;
  };
  return [...done, ...arrange(now.filter(s => !s.done), keys, done.at(-1))].map(s => s.id);
}
/** How often you would have to change something, counting only shots that say what they need. */
export function changesNeeded(p, ids, by) { let last = '', n = 0; for (const id of ids) { const s = findShot(p, id), v = s.done ? '' : GROUPS[by].value(p, s); if (!v) continue; if (last && v !== last) n++; last = v; } return n; }
