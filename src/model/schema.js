/*
 * The one project data model, and the only way anything becomes a project.
 *
 * normaliseProject() accepts current data; fromLegacy() accepts every shape written by v9–v42.
 * Both return a complete, valid record. Unknown legacy fields are kept in project.legacy so a
 * migration can never silently discard something.
 */
import { uid, isRecord, str, num, oneOf, safeId, colour, httpsUrl, isImageData, nowISO, uniqueName } from './util.js';
import { MOVES, RATES, TIMELINES, ORIENTATIONS, COVERS, shotType, isShotType } from '../data/shots.js';
import { LEGACY_BRIEF_SHOTS, LEGACY_ESSENTIAL, LEGACY_QUESTIONS } from '../data/legacy-brief.js';

/* 10: version 43. 11: version 44 added shootOrder, and subject, outfit, pose and location on shots. */
export const SCHEMA = 11;
export const MODES = ['video', 'photo', 'hybrid'];
export const STATUSES = ['draft', 'active', 'completed'];
export const GEAR_KINDS = ['camera', 'lens', 'audio', 'lighting', 'support', 'other'];
export const COLOUR_MODES = ['camera', 'lens', 'manual', 'none'];
export const DEFAULT_QUESTIONS = ['Tell us about yourself and your experience.', 'What matters most to you about this?', 'What would you like viewers to know?'];
export const LIMITS = { shots: 5000, scenes: 500, gear: 500, people: 1000, takes: 5000, tasks: 1000 };

const EXPOSURE_FIELDS = { aperture: [0.7, 64], iso: [25, 409600], shutter: [0.1, 32000], nd: [0, 20], ev: [-10, 25] };

export function normaliseSettings(raw) {
  const out = {};
  if (!isRecord(raw)) return out;
  for (const [k, [min, max]] of Object.entries(EXPOSURE_FIELDS)) {
    const v = num(raw[k], null, min, max);
    if (v !== null) out[k] = v;
  }
  if (raw.wb) out.wb = str(raw.wb, '', 60);
  if (raw.source) out.source = str(raw.source, '', 160);
  return out;
}

export function normaliseGear(raw, { newId = false } = {}) {
  if (!isRecord(raw) || !str(raw.name).trim()) return null;
  const kind = oneOf(raw.kind === 'accessory' ? 'other' : raw.kind, GEAR_KINDS, Array.isArray(raw.rates) && raw.rates.length ? 'camera' : 'other');
  const g = { id: !newId && safeId(raw.id) ? raw.id : uid(), kind, name: str(raw.name).trim().slice(0, 160), spec: str(raw.spec, '', 300), mount: str(raw.mount, '', 80), notes: str(raw.notes, '', 2000), colour: colour(raw.colour || raw.color) };
  if (kind === 'camera') {
    g.rates = [...new Set((Array.isArray(raw.rates) ? raw.rates : []).map(Number).filter(r => RATES.includes(r)))].sort((a, b) => a - b);
    g.resolution = str(raw.resolution, '', 160);
  }
  const src = httpsUrl(raw.photo?.src || raw.image);
  if (src) g.photo = { src, credit: str(raw.photo?.credit || raw.photoCredit, '', 200), source: httpsUrl(raw.photo?.source || raw.photoSource), licence: httpsUrl(raw.photo?.licence || raw.photoLicense) };
  return g;
}

export function blankProject(name, mode = 'video') {
  const now = nowISO();
  return {
    schema: SCHEMA, id: uid(), rev: 0, status: 'draft', created: now, updated: now,
    name: str(name).trim().slice(0, 160) || 'Untitled production', mode: oneOf(mode, MODES, 'video'), defaultMedia: mode === 'photo' ? 'photo' : 'video', cover: 'auto', colourBy: 'none',
    brief: { objectives: '', audience: '', deliverables: '', requirements: '', format: mode === 'photo' ? 'Digital photographs' : '16:9', location: '', targetSeconds: null, timeline: 30 },
    scenes: [{ id: uid(), name: 'Scene 1', location: '', date: '', time: '', notes: '' }],
    shots: [], shootOrder: null, gear: [], defaultCameraId: '',
    kit: { extra: [], packed: {} },
    interviews: { questions: DEFAULT_QUESTIONS.slice(), people: [] },
    tasks: [], log: { notes: '', takes: [] }, legacy: {},
  };
}

export function normaliseShot(raw, project) {
  if (!isRecord(raw)) return null;
  const type = isShotType(raw.type) ? raw.type : 'medium', t = shotType(type);
  const gearIds = new Set(project.gear.map(g => g.id));
  const isKind = (id, kind) => project.gear.some(g => g.id === id && g.kind === kind);
  const shot = {
    id: safeId(raw.id) ? raw.id : uid(),
    sceneId: project.scenes.some(s => s.id === raw.sceneId) ? raw.sceneId : project.scenes[0].id,
    title: str(raw.title, '', 300).trim() || t.name, type,
    media: project.mode === 'photo' ? 'photo' : project.mode === 'video' ? 'video' : oneOf(raw.media, ['photo', 'video'], 'video'),
    move: oneOf(raw.move, MOVES, t.move), notes: str(raw.notes),
    record: Math.round(num(raw.record, t.record, 0, 36000)), edit: num(raw.edit, 3, 0, 36000), fps: Math.round(num(raw.fps, project.brief.timeline, 1, 1000)),
    images: Math.round(num(raw.images, 1, 1, 10000)), orientation: oneOf(raw.orientation, ORIENTATIONS, 'Flexible'),
    focal: str(raw.focal, '', 40), lighting: str(raw.lighting, '', 2000),
    subject: str(raw.subject, '', 160), outfit: str(raw.outfit, '', 160), pose: str(raw.pose, '', 160), location: str(raw.location, '', 300),
    settings: { video: normaliseSettings(raw.settings?.video), photo: normaliseSettings(raw.settings?.photo) },
    cameraId: isKind(raw.cameraId, 'camera') ? raw.cameraId : '', lensId: isKind(raw.lensId, 'lens') ? raw.lensId : '',
    gearIds: [...new Set(Array.isArray(raw.gearIds) ? raw.gearIds.filter(id => gearIds.has(id)) : [])],
    essential: raw.essential === true, done: raw.done === true, colour: colour(raw.colour),
  };
  if (raw.doneAt && raw.done) shot.doneAt = str(raw.doneAt, '', 40);
  if (safeId(raw.imageId)) shot.imageId = raw.imageId;
  if (typeof raw.photo === 'string' ? safeId(raw.photo) : Number.isSafeInteger(raw.photo) && raw.photo > 0) shot.photo = raw.photo;
  return shot;
}

/** Turn any object that claims to be a current project into a valid one. Throws when it is not a project at all. */
export function normaliseProject(raw) {
  if (!isRecord(raw) || !Array.isArray(raw.shots) || !Array.isArray(raw.scenes)) throw new Error('This file does not contain a Field Director project.');
  if (num(raw.schema, 0) > SCHEMA) throw new Error('This project was saved by a newer version of Field Director. Update the app, then import it again.');
  if (raw.shots.length > LIMITS.shots || raw.scenes.length > LIMITS.scenes) throw new Error('This project is larger than Field Director supports.');
  const p = blankProject(raw.name, raw.mode);
  if (safeId(raw.id)) p.id = raw.id;
  p.rev = num(raw.rev, 0, 0);
  p.status = oneOf(raw.status, STATUSES, 'draft');
  p.created = str(raw.created, p.created, 40); p.updated = str(raw.updated, p.updated, 40);
  if (raw.deletedAt) p.deletedAt = str(raw.deletedAt, '', 40);
  p.defaultMedia = p.mode === 'hybrid' ? oneOf(raw.defaultMedia, ['photo', 'video'], 'video') : p.mode;
  p.cover = oneOf(raw.cover, COVERS.map(c => c[0]), 'auto');
  if (raw.cover === 'own' && safeId(raw.coverImageId)) setCover(p, 'own', raw.coverImageId);
  p.colourBy = oneOf(raw.colourBy, COLOUR_MODES, 'none');
  const b = isRecord(raw.brief) ? raw.brief : {};
  for (const k of ['objectives', 'audience', 'deliverables', 'requirements', 'format', 'location']) p.brief[k] = str(b[k], p.brief[k]);
  p.brief.targetSeconds = num(b.targetSeconds, null, 1, 86400);
  p.brief.timeline = oneOf(num(b.timeline, 30), TIMELINES, 30);
  const ids = new Set();
  p.scenes = raw.scenes.filter(isRecord).map(s => {
    let id = safeId(s.id) && !ids.has(s.id) ? s.id : uid(); ids.add(id);
    return { id, name: str(s.name, '', 160).trim() || 'Scene', location: str(s.location, '', 300), date: /^\d{4}-\d\d-\d\d$/.test(s.date) ? s.date : '', time: /^\d\d:\d\d$/.test(s.time) ? s.time : '', notes: str(s.notes) };
  });
  if (!p.scenes.length) p.scenes = blankProject('x').scenes;
  const gearSeen = new Set();
  p.gear = (Array.isArray(raw.gear) ? raw.gear : []).slice(0, LIMITS.gear).map(g => normaliseGear(g)).filter(g => g && !gearSeen.has(g.id) && gearSeen.add(g.id));
  p.defaultCameraId = p.gear.some(g => g.id === raw.defaultCameraId && g.kind === 'camera') ? raw.defaultCameraId : '';
  const shotSeen = new Set();
  p.shots = raw.shots.map(s => normaliseShot(s, p)).filter(Boolean).map(s => { if (shotSeen.has(s.id)) s.id = uid(); shotSeen.add(s.id); return s; });
  p.shootOrder = Array.isArray(raw.shootOrder) ? raw.shootOrder.slice(0, LIMITS.shots) : null;
  sortShots(p);
  p.kit = {
    extra: [...new Set((Array.isArray(raw.kit?.extra) ? raw.kit.extra : []).filter(id => gearSeen.has(id)))],
    packed: Object.fromEntries(Object.entries(isRecord(raw.kit?.packed) ? raw.kit.packed : {}).filter(([id, v]) => gearSeen.has(id) && v === true)),
  };
  const questions = Array.isArray(raw.interviews?.questions) ? raw.interviews.questions.map(q => str(q, '', 2000)).slice(0, 50) : p.interviews.questions;
  p.interviews = { questions, people: (Array.isArray(raw.interviews?.people) ? raw.interviews.people : []).slice(0, LIMITS.people).filter(m => isRecord(m) && str(m.name)).map(m => ({ id: safeId(m.id) ? m.id : uid(), name: str(m.name, '', 300), note: str(m.note), done: Object.fromEntries(questions.map((_, i) => [i, m.done?.[i] === true])) })) };
  p.tasks = (Array.isArray(raw.tasks) ? raw.tasks : []).slice(0, LIMITS.tasks).filter(t => isRecord(t) && str(t.title).trim()).map(t => ({ id: safeId(t.id) ? t.id : uid(), title: str(t.title, '', 300), done: t.done === true }));
  p.log = { notes: str(raw.log?.notes), takes: (Array.isArray(raw.log?.takes) ? raw.log.takes : []).slice(0, LIMITS.takes).filter(isRecord).map(t => ({ id: safeId(t.id) ? t.id : uid(), clip: str(t.clip, '', 300), note: str(t.note), at: str(t.at, '', 100), ...(shotSeen.has(t.shotId) ? { shotId: t.shotId } : {}) })) };
  p.legacy = isRecord(raw.legacy) ? raw.legacy : {};
  return p;
}

/**
 * Shots are stored in one flat list, always grouped in scene order. Stable within a scene.
 * Call this after anything that adds, removes or moves shots: it also keeps the shooting order complete.
 */
export function sortShots(p) {
  const order = new Map(p.scenes.map((s, i) => [s.id, i]));
  p.shots.sort((a, b) => order.get(a.sceneId) - order.get(b.sceneId));
  if (p.shootOrder) completeShootOrder(p);
  return p;
}

/** Every shot once. A new one goes after the shot it follows in its scene, or last. */
function completeShootOrder(p) {
  const all = new Set(p.shots.map(s => s.id)), have = new Set(), out = [];
  for (const id of p.shootOrder) if (all.has(id) && !have.has(id)) { have.add(id); out.push(id); }
  if (have.size < all.size) p.shots.forEach((s, i) => { if (have.has(s.id)) return; const before = p.shots[i - 1]; if (before?.sceneId === s.sceneId) out.splice(out.indexOf(before.id) + 1, 0, s.id); else out.push(s.id); have.add(s.id); });
  p.shootOrder = out;
}

/* ---------- v9–v42 ---------- */

/** A project's cover: one of COVERS, or 'own' with the id of a stored picture. */
export function setCover(p, cover, imageId) { p.cover = cover; if (cover === 'own') p.coverImageId = imageId; else delete p.coverImageId; }
/** Every stored picture a project uses. Anything not listed here is cleaned up. */
export const pictureIds = p => [...new Set([p.coverImageId, ...p.shots.map(s => s.imageId)].filter(Boolean))];
const LEGACY_KNOWN = new Set(['project', 'board', 'stages', 'cameras', 'gear', 'productionMode', 'defaultMedia', 'goal', 'format', 'location', 'duration', 'timeline', 'activeCamera', 'colorMode', 'cover', 'interviewQuestions', 'members', 'takes', 'notes', 'filter', 'fcDay']);
const VAGUE_LOCATIONS = ['Mixed', 'Outdoor / unknown'];

export const looksLegacy = v => isRecord(v) && typeof v.project === 'string' && (Array.isArray(v.board) || v.template === 'nas-v2' || isRecord(v.done));

/**
 * @returns {{project: object, images: Record<string,string>}} images holds data URLs lifted out of shots.
 */
export function fromLegacy(old, meta = {}) {
  if (!looksLegacy(old)) throw new Error('This file does not contain a Field Director project.');
  if ((old.board?.length || 0) > LIMITS.shots) throw new Error('This project is larger than Field Director supports.');
  const images = {}, src = { ...old };
  if (!Array.isArray(src.board)) expandPreStoryboard(src);
  const mode = oneOf(src.productionMode, MODES, 'video');
  const names = [];
  for (const s of (Array.isArray(src.stages) ? src.stages : []).concat(src.board.map(x => x?.stage))) if (typeof s === 'string' && s.trim() && !names.includes(s)) names.push(s);
  if (!names.length) names.push('Scene 1');
  const scenes = names.map(name => ({ id: uid(), name }));
  const sceneFor = name => scenes[Math.max(0, names.indexOf(name))].id;
  // 'other' was a stand-in for "no camera chosen", not equipment.
  const cameras = (src.cameras || []).filter(c => isRecord(c) && c.id !== 'other').map(c => ({ ...c, kind: 'camera' }));
  const shots = src.board.filter(isRecord).map(x => {
    const e = isRecord(x.exposure) ? x.exposure : {}, out = {
      id: x.id, sceneId: sceneFor(x.stage), title: x.title, type: x.type, media: mode === 'hybrid' ? (x.media === 'photo' ? 'photo' : 'video') : mode, move: x.move, notes: x.notes,
      record: x.record, edit: x.edit, fps: x.fps, images: x.photoTarget, orientation: x.orientation, lighting: x.lightingIntent,
      settings: { video: { aperture: e.ap, iso: e.iso, shutter: e.shutter, nd: e.nd, ev: e.ev, wb: e.wb, source: e.source }, photo: { aperture: x.stillAperture, iso: x.stillISO, shutter: x.stillShutter } },
      cameraId: x.camera === 'other' ? '' : x.camera, lensId: x.lens, gearIds: x.gearIds, essential: x.priority === true, done: x.done === true, colour: x.color, photo: x.photo,
    };
    if (isImageData(x.ref)) { out.imageId = uid(); images[out.imageId] = x.ref; }
    return out;
  });
  const legacy = Object.fromEntries(Object.entries(old).filter(([k]) => !LEGACY_KNOWN.has(k)));
  const project = normaliseProject({
    schema: SCHEMA, id: meta.id, status: meta.status, created: meta.created, updated: meta.updated, name: src.project, mode, defaultMedia: src.defaultMedia,
    cover: src.cover || (src.kind === 'nas' ? 'fitness' : 'auto'), colourBy: src.colorMode || 'camera',
    brief: { objectives: src.goal, format: src.format, location: VAGUE_LOCATIONS.includes(src.location) ? '' : src.location, targetSeconds: src.duration, timeline: src.timeline },
    scenes, shots, gear: [...cameras, ...(Array.isArray(src.gear) ? src.gear : [])], defaultCameraId: src.activeCamera === 'other' ? '' : src.activeCamera,
    interviews: { questions: src.interviewQuestions || (src.kind === 'nas' || !old.kind ? LEGACY_QUESTIONS : undefined), people: src.members },
    log: { notes: src.notes, takes: src.takes }, legacy,
  });
  return { project, images };
}

/** Before v9 a project was a fixed checklist with ticks by position. Rebuild its shots. */
function expandPreStoryboard(src) {
  const custom = Array.isArray(src.custom) ? src.custom.filter(c => typeof c === 'string') : [], done = isRecord(src.done) ? src.done : {};
  const rows = [...LEGACY_BRIEF_SHOTS, ...custom.map(c => [c, 'Custom', 'medium', ''])];
  src.stages = [...new Set(rows.map(r => r[1]))];
  src.board = rows.map(([title, stage, type, notes], i) => ({ id: uid(), title, stage, type, notes, edit: 3, priority: LEGACY_ESSENTIAL.includes(i), done: !!done[i] }));
}

export { uniqueName };
