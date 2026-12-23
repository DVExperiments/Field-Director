/*
 * Templates and presets: things a person saves once and uses again.
 *
 *   project, scene, set, shot   hold `content`, a small project in the ordinary project shape. They differ
 *                               only in how much was saved and where it goes, so one capture() and one
 *                               insert() serve all four.
 *   camera                      holds `preset`, a handful of settings.
 *
 * A template is a starting point, not a link. Everything inserted gets new ids, and nothing here ever
 * reaches back into a project. Pictures are shared by id because a stored picture never changes; the
 * clean-up in the store counts templates as well as projects.
 */
import { uid, clone, isRecord, str, num, oneOf, safeId, nowISO, plural, uniqueName, isImageData } from './util.js';
import { normaliseProject, normaliseSettings, normaliseShot, blankProject, pictureIds, setCover, sortShots } from './schema.js';
import { addScene, addTemplate, addToKit, ensureGear, findGear, settingsSummary, shutterText } from './project.js';
import { separate } from './shooting.js';
import { MOVES, SCENE_TEMPLATES, shotType } from '../data/shots.js';

export const KINDS = { project: 'Project', scene: 'Scene', set: 'Shot set', shot: 'Shot', camera: 'Camera preset' };
export const KIND_PLURAL = { project: 'Projects', scene: 'Scenes', set: 'Shot sets', shot: 'Shots', camera: 'Camera presets' };

/* ---------- what a template can include ---------- */
const ALL = ['project', 'scene', 'set', 'shot'];
/** Anything tied to one client, person, place or day is off until someone asks for it. */
export const INCLUDE = [
  ['deliverables', 'Deliverables, format and length', ['project'], true],
  ['notes', 'Descriptions and notes', ALL, true],
  ['settings', 'Camera settings', ALL, true],
  ['gear', 'Equipment', ALL, true],
  ['lighting', 'Lighting', ALL, true],
  ['pictures', 'Reference pictures', ALL, true],
  ['order', 'Shooting order', ['project', 'scene', 'set'], true],
  ['tasks', 'Checklist', ['project'], true],
  ['questions', 'Interview questions', ['project'], true],
  ['brief', 'Purpose, audience and must-haves. These may name the client', ['project'], false],
  ['places', 'Locations', ALL, false],
  ['people', 'Subjects, outfits and poses', ALL, false],
  ['dates', 'Dates and call times', ['project', 'scene'], false],
];
export const includeFor = kind => INCLUDE.filter(([, , kinds]) => kinds.includes(kind));
export const defaultInclude = kind => includeFor(kind).filter(x => x[3]).map(x => x[0]);

/** Lift part of a project out as template content. Never carries progress, takes, people or packing. */
export function capture(p, kind, { sceneId, shotIds, include = defaultInclude(kind) } = {}) {
  const has = k => include.includes(k), src = clone(p), pick = shotIds && new Set(shotIds), loose = kind === 'set' || kind === 'shot';
  let shots = src.shots.filter(s => (kind === 'project' ? true : kind === 'scene' ? s.sceneId === sceneId : pick.has(s.id)));
  const scenes = loose ? [{ id: uid(), name: 'Shots' }] : src.scenes.filter(s => kind === 'project' || s.id === sceneId).map(s => ({ ...s, location: has('places') ? s.location : '', date: has('dates') ? s.date : '', time: has('dates') ? s.time : '', notes: has('notes') ? s.notes : '' }));
  shots = shots.map(s => {
    s.done = false; delete s.doneAt; if (loose) s.sceneId = scenes[0].id;
    if (!has('notes')) s.notes = '';
    if (!has('settings')) Object.assign(s, { settings: {}, focal: '', fps: src.brief.timeline });
    for (const m of ['video', 'photo']) if (s.settings[m]) { delete s.settings[m].ev; delete s.settings[m].source; }
    if (!has('gear')) Object.assign(s, { cameraId: '', lensId: '', gearIds: [] });
    if (!has('lighting')) s.lighting = '';
    if (!has('pictures')) { delete s.imageId; delete s.photo; }
    if (!has('places')) s.location = '';
    if (!has('people')) Object.assign(s, { subject: '', outfit: '', pose: '' });
    return s;
  });
  const extra = kind === 'project' && has('gear') ? src.kit.extra : [], used = new Set([...extra, ...shots.flatMap(s => [s.cameraId, s.lensId, ...s.gearIds])]), b = src.brief;
  if (kind === 'project' && has('gear')) used.add(src.defaultCameraId);
  const ids = new Set(shots.map(s => s.id)), order = src.shootOrder?.filter(id => ids.has(id)), whole = kind === 'project';
  const cover = whole && (src.cover !== 'own' || has('pictures')) ? { cover: src.cover, coverImageId: src.coverImageId } : {};
  return normaliseProject({
    schema: src.schema, name: whole ? 'Template' : 'Part', mode: src.mode, defaultMedia: src.defaultMedia, colourBy: whole ? src.colourBy : 'none', ...cover, scenes, shots,
    shootOrder: has('order') && order?.length && order.some((id, i) => id !== shots[i].id) ? order : null,
    brief: { timeline: b.timeline, ...(whole && has('deliverables') ? { deliverables: b.deliverables, format: b.format, targetSeconds: b.targetSeconds } : {}), ...(whole && has('brief') ? { objectives: b.objectives, audience: b.audience, requirements: b.requirements } : {}), ...(whole && has('places') ? { location: b.location } : {}) },
    gear: src.gear.filter(g => used.has(g.id)), defaultCameraId: whole && has('gear') ? src.defaultCameraId : '', kit: { extra, packed: {} },
    interviews: { questions: whole && has('questions') ? src.interviews.questions : undefined, people: [] }, tasks: whole && has('tasks') ? src.tasks.map(t => ({ title: t.title })) : [],
  });
}

/* ---------- camera presets ---------- */
export function normalisePreset(raw) {
  const r = isRecord(raw) ? raw : {}, settings = normaliseSettings(r.settings); delete settings.ev; delete settings.source;
  const fps = num(r.fps, null, 1, 1000);
  return { media: oneOf(r.media, ['video', 'photo'], ''), settings, fps: fps && Math.round(fps), focal: str(r.focal, '', 40).trim(), move: oneOf(r.move, MOVES, ''), camera: str(r.camera, '', 160), lens: str(r.lens, '', 160) };
}
export const capturePreset = (p, s) => normalisePreset({ media: s.media, settings: s.settings[s.media], focal: s.focal, ...(s.media === 'video' ? { fps: s.fps } : {}), camera: findGear(p, s.cameraId)?.name, lens: findGear(p, s.lensId)?.name });
/** Only what the preset sets and the shot can use. Everything else on the shot is left alone. */
export function presetPatch(s, preset) {
  const video = s.media === 'video', out = {};
  if (Object.keys(preset.settings).length) out.settings = { ...preset.settings };
  if (preset.focal) out.focal = preset.focal;
  if (video && preset.fps) out.fps = preset.fps;
  if (video && preset.move) out.move = preset.move;
  return out;
}
export const presetFits = (preset, media) => !preset.media || preset.media === media;
export const presetEmpty = preset => !Object.keys(preset.settings).length && !preset.fps && !preset.focal && !preset.move;
const NAMES = { aperture: 'aperture', shutter: 'shutter', iso: 'ISO', nd: 'ND filter', wb: 'white balance', focal: 'focal length', fps: 'frame rate', move: 'movement' };
/** "aperture, ISO and frame rate" */
export function presetChanges(s, preset) { const { settings = {}, ...rest } = presetPatch(s, preset), n = [...Object.keys(settings), ...Object.keys(rest)].map(k => NAMES[k]); return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n.at(-1) : n[0] || ''; }
export function presetSummary(x) {
  const e = x.settings; return [e.shutter && shutterText(e.shutter), e.aperture && `f/${e.aperture}`, e.iso && `ISO ${e.iso}`, x.focal && (/mm/i.test(x.focal) ? x.focal : x.focal + 'mm'), x.fps && x.fps + ' fps', e.nd && plural(e.nd, 'stop') + ' ND', e.wb, x.move].filter(Boolean).join(' · ') || 'No settings yet';
}
/** Reasons to look twice, drawn only from facts we have. */
export function presetWarnings(p, s, preset) {
  const cam = findGear(p, s.cameraId), out = [], eq = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
  if (preset.camera && cam && !eq(preset.camera, cam.name)) out.push(`it was saved for ${preset.camera}`);
  if (s.media === 'video' && preset.fps && cam?.rates?.length && !cam.rates.includes(preset.fps)) out.push(`${cam.name} is not listed for ${preset.fps} fps`);
  return out;
}

/* ---------- records ---------- */
export function normaliseResource(raw) {
  if (!isRecord(raw) || !KINDS[raw.kind] || !str(raw.name).trim()) return null;
  const r = { id: safeId(raw.id) ? raw.id : uid(), rev: num(raw.rev, 0, 0), kind: raw.kind, name: str(raw.name).trim().slice(0, 160), category: str(raw.category, '', 80).trim(), notes: str(raw.notes, '', 2000), fav: raw.fav === true, used: str(raw.used, '', 40), created: str(raw.created, nowISO(), 40), updated: str(raw.updated, nowISO(), 40) };
  if (r.kind === 'camera') { r.preset = normalisePreset(raw.preset); return r; }
  try { r.content = normaliseProject(raw.content); } catch { return null; }
  if (r.kind !== 'project' && !r.content.shots.length) return null;
  r.kits = (Array.isArray(raw.kits) ? raw.kits : []).filter(k => isRecord(k) && str(k.name).trim()).slice(0, 50).map(k => ({ id: safeId(k.id) ? k.id : '', name: str(k.name, '', 160) }));
  return r;
}
export const newResource = (kind, name, rest) => normaliseResource({ kind, name, ...rest, id: uid(), rev: 0 });
export const resourcePictures = r => (r.content ? pictureIds(r.content) : []);
export function copyResource(r, taken = []) { return { ...clone(r), id: uid(), rev: 0, builtin: undefined, used: '', name: uniqueName(r.name + ' (copy)', taken), created: nowISO(), updated: nowISO() }; }

/** The scenes that come with the app, shown beside your own. They cannot be changed, only copied. */
export const BUILT_IN = SCENE_TEMPLATES.map((t, i) => ({ id: 'builtin-' + i, builtin: true, kind: 'scene', name: t.name, category: '', notes: '', fav: false, used: '', kits: [], template: t }));
export function editableCopy(r, taken) {
  if (!r.builtin) return copyResource(r, taken);
  const p = blankProject('x'); p.shots = []; const scene = addTemplate(p, r.template);
  return newResource('scene', uniqueName(r.name + ' (copy)', taken), { content: capture(p, 'scene', { sceneId: scene.id }) });
}

/* ---------- using ---------- */
const sameItem = (a, b) => a.kind === b.kind && a.name.trim().toLowerCase() === b.name.trim().toLowerCase();
export const ownedVersion = (g, inventory) => inventory.find(x => x.id === g.id && x.kind === g.kind) || inventory.find(x => sameItem(x, g));
/** The kits a template asks for, as they are now, and any that no longer exist. */
export function kitsFor(r, kits) { const found = [], missing = []; for (const k of r.kits || []) { const x = kits.find(y => y.id === k.id) || kits.find(y => y.name.toLowerCase() === k.name.toLowerCase()); if (x) found.push(x); else missing.push(k.name); } return { found, missing }; }
/** What you have and what you would still need to find. */
export function equipmentFor(r, gear) {
  const list = r.content?.gear || [], owned = [], source = []; for (const g of list) (ownedVersion(g, gear.items) ? owned : source).push(g.name);
  const kits = kitsFor(r, gear.kits); for (const k of kits.found) for (const id of k.itemIds) { const g = gear.items.find(x => x.id === id); if (g && !owned.includes(g.name)) owned.push(g.name); }
  return { owned, source, missingKits: kits.missing };
}
export function describe(r) {
  if (r.kind === 'camera') return presetSummary(r.preset);
  const shots = r.builtin ? r.template.shots.length : r.content.shots.length;
  if (r.kind === 'shot') { const s = r.content.shots[0]; return [shotType(s.type).name, settingsSummary(s)].filter(Boolean).join(' · '); }
  return [r.kind === 'project' && plural(r.content.scenes.length, 'scene'), plural(shots, 'shot'), r.content?.shootOrder && 'own shooting order'].filter(Boolean).join(' · ');
}
export const shotNames = r => (r.builtin ? r.template.shots.map(t => t[1]) : r.content?.shots.map(s => s.title) || []);

/**
 * Add template content to a project. Existing scenes, shots and equipment are never replaced.
 * `into` puts loose shots in that scene. Returns what was added.
 */
export function insert(p, r, { into, inventory = [], kits = [] } = {}) {
  const empty = p.scenes.length === 1 && !p.shots.length ? p.scenes[0] : null, report = { sceneIds: [], shotIds: [], missingKits: [] };
  if (r.builtin) { const scene = addTemplate(p, r.template); return { ...report, sceneIds: [scene.id], shotIds: p.shots.filter(s => s.sceneId === scene.id).map(s => s.id) }; }
  const c = r.content, loose = r.kind === 'set' || r.kind === 'shot', sceneMap = new Map(), shotMap = new Map();
  const gear = id => { const g = c.gear.find(x => x.id === id); if (!g) return ''; const here = p.gear.find(x => x.id === id && x.kind === g.kind) || p.gear.find(x => sameItem(x, g)); if (here) return here.id; const mine = ownedVersion(g, inventory); return ensureGear(p, mine || (p.gear.some(x => x.id === g.id) ? { ...g, id: uid() } : g)); };
  if (loose) { const scene = p.scenes.find(s => s.id === into) || p.scenes.at(-1); c.scenes.forEach(s => sceneMap.set(s.id, scene.id)); }
  else c.scenes.forEach((s, i) => {
    const name = r.kind === 'scene' ? r.name : s.name, scene = !i && empty ? empty : addScene(p, name);
    if (scene === empty) scene.name = name;
    Object.assign(scene, { location: s.location, date: s.date, time: s.time, notes: s.notes }); sceneMap.set(s.id, scene.id); report.sceneIds.push(scene.id);
  });
  for (const s of c.shots) {
    const shot = normaliseShot({ ...clone(s), id: uid(), sceneId: sceneMap.get(s.sceneId), cameraId: gear(s.cameraId), lensId: gear(s.lensId), gearIds: s.gearIds.map(gear) }, p);
    p.shots.push(shot); shotMap.set(s.id, shot.id); report.shotIds.push(shot.id);
  }
  sortShots(p);
  // Inside the project's shooting order the new shots keep the order they were saved in.
  if (p.shootOrder || c.shootOrder) { const mine = (c.shootOrder || c.shots.map(s => s.id)).map(id => shotMap.get(id)), set = new Set(mine); separate(p); p.shootOrder = p.shootOrder.map(id => (set.has(id) ? mine.shift() : id)); }
  for (const id of c.kit.extra) { const x = gear(id); if (x && !p.kit.extra.includes(x)) p.kit.extra.push(x); }
  const k = kitsFor(r, kits); report.missingKits = k.missing;
  for (const kit of k.found) for (const id of kit.itemIds) { const g = inventory.find(x => x.id === id); if (g) addToKit(p, p.gear.find(x => x.id === g.id || sameItem(x, g)) || g); }
  if (r.kind === 'project') { const cam = gear(c.defaultCameraId); if (cam) p.defaultCameraId = cam; }
  return report;
}
/** Fill a brand new project from a project template. */
export function startFrom(p, r, ctx) {
  const c = r.content, b = c.brief;
  for (const k of ['objectives', 'audience', 'deliverables', 'requirements', 'location']) if (b[k]) p.brief[k] = b[k];
  if (p.mode === c.mode && b.format) p.brief.format = b.format;
  p.brief.targetSeconds = p.mode === 'photo' ? null : b.targetSeconds; p.brief.timeline = b.timeline; p.colourBy = c.colourBy; p.defaultMedia = p.mode === 'hybrid' ? c.defaultMedia : p.mode;
  p.interviews.questions = c.interviews.questions.slice(); p.tasks = c.tasks.map(t => ({ id: uid(), title: t.title, done: false }));
  if (p.cover === 'auto') setCover(p, c.cover, c.coverImageId);
  return insert(p, r, ctx);
}

/* ---------- finding ---------- */
export function searchResources(list, { q = '', kind = 'all', category = 'all' } = {}) {
  const words = q.toLowerCase().trim().split(/\s+/);
  return list.filter(r => (kind === 'all' || r.kind === kind) && (category === 'all' || (category === 'built-in' ? r.builtin : category === 'mine' ? !r.builtin : category === 'fav' ? r.fav : r.category === category)) && words.every(w => `${r.name} ${r.category} ${r.notes} ${KINDS[r.kind]} ${r.preset ? `${r.preset.camera} ${r.preset.lens} ${presetSummary(r.preset)}` : shotNames(r).join(' ')}`.toLowerCase().includes(w)))
    .sort((a, b) => !!a.builtin - !!b.builtin || b.fav - a.fav || (b.used || '').localeCompare(a.used || '') || a.name.localeCompare(b.name));
}

/* ---------- files ---------- */
export const RESOURCE_FORMAT = 'field-director-templates', RESOURCE_VERSION = 1;
export const resourceFile = (items, images) => ({ format: RESOURCE_FORMAT, version: RESOURCE_VERSION, exportedAt: nowISO(), items: items.map(({ rev, used, ...r }) => r), images: Object.fromEntries(items.flatMap(resourcePictures).filter(id => images[id]).map(id => [id, images[id]])) });
/** Read templates from a file or backup. Pictures that are missing or unsafe are dropped, not the template. */
export function readResources(list, images, skipped = []) {
  const items = [], kept = {}, seen = new Set();
  for (const raw of Array.isArray(list) ? list.slice(0, 5000) : []) {
    const r = normaliseResource(raw); if (!r || seen.has(r.id)) { skipped.push(str(raw?.name, '', 160) || 'Unnamed template'); continue; } seen.add(r.id);
    if (r.content) { const ok = id => { const v = images?.[id]; if (!isImageData(v)) return false; kept[id] = v; return true; }; for (const s of r.content.shots) if (s.imageId && !ok(s.imageId)) delete s.imageId; if (r.content.coverImageId && !ok(r.content.coverImageId)) setCover(r.content, 'auto'); }
    items.push(r);
  }
  return { items, images: kept, skipped };
}
/** The same thing twice is not two templates. A changed one is kept beside yours. */
export function planImport(items, mine) {
  const add = [], same = [], names = mine.map(r => r.name), body = r => JSON.stringify([r.kind, r.name, r.category, r.notes, r.preset || [strip(r.content), r.kits]]);
  for (const r of items) { const old = mine.find(x => x.id === r.id); if (mine.some(x => body(x) === body(r))) { same.push(r); continue; } const copy = { ...clone(r), rev: 0 }; if (old) { copy.id = uid(); copy.name = uniqueName(r.name + ' (imported)', names); } names.push(copy.name); add.push(copy); }
  return { add, same };
}
const strip = ({ id, rev, created, updated, ...c }) => c;
