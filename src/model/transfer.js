/* Files in and out. Reading never writes anything: it returns a description the UI can show before importing. */
import { isRecord, clone, uid, nowISO, isImageData, clock, plural } from './util.js';
import { normaliseProject, fromLegacy, looksLegacy, STATUSES, pictureIds, setCover } from './schema.js';
import { findGear, findScene, settingsOf, shutterText, stats, projectKit, settingsSummary, percent } from './project.js';
import { normaliseGearStore } from './gear.js';
import { normaliseLab, normalisePortfolio, normaliseStyles } from './library.js';
import { shotType } from '../data/shots.js';
import { readResources, RESOURCE_FORMAT, RESOURCE_VERSION } from './resources.js';
import { shootingShots, followsEdit, orderName, positions, locationOf, runs } from './shooting.js';

export const PLAN_FORMAT = 'field-director-plan', PLAN_VERSION = 5;
export const BACKUP_FORMAT = 'field-director-device-backup', BACKUP_VERSION = 3;
export const MAX_FILE = 64 * 1024 * 1024;

/* ---------- writing ---------- */
const withImages = (project, images) => { const p = clone(project), used = {}; for (const id of pictureIds(p)) if (images[id]) used[id] = images[id]; return { project: p, images: used }; };

/** Plan file for another person or device. */
export function planFile(project, images = {}, { progress = false, pictures = true } = {}) {
  const out = withImages(project, pictures ? images : {}), p = out.project;
  if (!pictures) { for (const s of p.shots) delete s.imageId; if (p.coverImageId) setCover(p, 'auto'); }
  if (!progress) {
    for (const s of p.shots) { s.done = false; delete s.doneAt; }
    p.log = { notes: '', takes: [] }; p.interviews.people = []; p.kit.packed = {}; p.tasks.forEach(t => { t.done = false; }); p.status = 'draft';
    delete p.legacy.done; delete p.legacy.custom;
  }
  return { format: PLAN_FORMAT, version: PLAN_VERSION, exportedAt: nowISO(), includesProgress: progress, ...out };
}
/** Everything on this device. */
export function backupFile({ projects, images, gear, lab, portfolio, styles, settings, resources = [] }) {
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, created: nowISO(), projects, images, gear, lab, portfolio, styles, settings, resources };
}
export const fileSlug = name => String(name).normalize('NFKD').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70).toLowerCase() || 'production';

/* ---------- reading ---------- */
/**
 * @param {unknown} raw parsed JSON
 * @returns {{kind:'projects', entries:{project,images}[]} | {kind:'backup', entries, gear?, lab?, portfolio?, styles?, settings?, skipped:string[]} | {kind:'lab'|'portfolio'|'resources', data}}
 */
export function readFile(raw) {
  if (!isRecord(raw)) throw new Error('This is not a Field Director file.');
  if (raw.format === PLAN_FORMAT) {
    if (!(raw.version >= 1 && raw.version <= PLAN_VERSION)) throw new Error('This plan was made by a newer version of Field Director. Update the app, then import it again.');
    return { kind: 'projects', entries: [raw.version >= 4 ? current(raw.project, raw.images) : fromLegacy(raw.data)] };
  }
  if (raw.format === RESOURCE_FORMAT) {
    if (!(raw.version >= 1 && raw.version <= RESOURCE_VERSION)) throw new Error('These templates were made by a newer version of Field Director. Update the app, then import them again.');
    const data = readResources(raw.items, raw.images); if (!data.items.length) throw new Error('No readable templates in this file.');
    return { kind: 'resources', data, skipped: data.skipped };
  }
  if (raw.format === BACKUP_FORMAT) {
    if (raw.version === 1) return readBackupV1(raw);
    if (!(raw.version >= 2 && raw.version <= BACKUP_VERSION)) throw new Error('This backup was made by a newer version of Field Director.');
    const skipped = [], saved = readResources(raw.resources, raw.images, skipped);
    return { kind: 'backup', ...(saved.items.length ? { resources: saved } : {}), entries: collect(raw.projects, p => current(p, raw.images), p => p?.name, skipped), skipped, gear: normaliseGearStore(raw.gear), lab: normaliseLab(raw.lab), portfolio: normalisePortfolio(raw.portfolio), styles: normaliseStyles(raw.styles), settings: isRecord(raw.settings) ? raw.settings : {} };
  }
  if (raw.version === 1 && Array.isArray(raw.projects)) {
    const skipped = [], entries = collect(raw.projects, p => fromLegacy(p.data, meta(p)), p => p?.data?.project, skipped);
    if (!entries.length) throw new Error('No readable projects in this file.');
    return { kind: 'projects', entries, skipped };
  }
  if (looksLegacy(raw)) return { kind: 'projects', entries: [fromLegacy(raw)] };
  if (Array.isArray(raw.sessions)) return { kind: 'lab', data: normaliseLab(raw) };
  if (Array.isArray(raw.collections) && Array.isArray(raw.posts)) return { kind: 'portfolio', data: normalisePortfolio(raw) };
  if (Array.isArray(raw.shots)) return { kind: 'projects', entries: [current(raw, raw.images)] };
  throw new Error('This is not a Field Director file.');
}
function current(p, images) {
  const project = normaliseProject(p), kept = {};
  if (project.coverImageId) { if (isImageData(images?.[project.coverImageId])) kept[project.coverImageId] = images[project.coverImageId]; else setCover(project, 'auto'); }
  for (const s of project.shots) if (s.imageId) { if (isImageData(images?.[s.imageId])) kept[s.imageId] = images[s.imageId]; else delete s.imageId; }
  return { project, images: kept };
}
/** One bad project must not block the others, but it must be reported. */
function collect(list, read, label, skipped) {
  const out = [];
  for (const p of Array.isArray(list) ? list : []) try { out.push(read(p)); } catch { skipped.push(String(label(p) || 'Unnamed project')); }
  return out;
}
export const meta = p => ({ id: p.id, status: STATUSES.includes(p.status) ? p.status : 'draft', created: p.created, updated: p.updated });

/** v31–v42 device backup: raw localStorage records. */
function readBackupV1(raw) {
  if (!isRecord(raw.records)) throw new Error('This backup is damaged: it has no records.');
  return { kind: 'backup', ...readLegacyRecords(raw.records) };
}
export const LEGACY_KEYS = { projects: 'field-director-projects-v9', single: 'field-director-nas-v2', gear: 'field-director-gear-v11', lab: 'field-director-creative-v1', portfolio: 'field-director-portfolio-v1', styles: 'fd-darktable-styles-v1', extra: 'fd-catalog-extra', photos: 'fd-catalog-photos', wishlist: 'fd-gear-wishlist' };
export function readLegacyRecords(r) {
  const K = LEGACY_KEYS, skipped = [], out = { entries: [], skipped };
  if (Array.isArray(r[K.projects]?.projects)) { out.entries = collect(r[K.projects].projects, p => fromLegacy(p.data, meta(p)), p => p?.data?.project, skipped); out.active = r[K.projects].active; }
  else if (looksLegacy(r[K.single])) out.entries = collect([r[K.single]], p => fromLegacy(p, { status: 'active' }), p => p.project, skipped);
  if (r[K.gear] || r[K.extra] || r[K.photos] || r[K.wishlist]) out.gear = normaliseGearStore({ cameras: [], ...r[K.gear], custom: r[K.extra], photos: r[K.photos], wishlist: r[K.wishlist] });
  if (r[K.lab]) out.lab = normaliseLab(r[K.lab]);
  if (r[K.portfolio]) out.portfolio = normalisePortfolio(r[K.portfolio]);
  if (r[K.styles]) out.styles = normaliseStyles(r[K.styles]);
  return out;
}
/** Give an imported project its own identity. */
export function asCopy({ project, images }) {
  const p = clone(project), map = {}, out = {};
  p.id = uid(); p.rev = 0; delete p.deletedAt;
  for (const id of pictureIds(p)) { map[id] = uid(); out[map[id]] = images[id]; }
  if (p.coverImageId) p.coverImageId = map[p.coverImageId];
  for (const s of p.shots) if (s.imageId) s.imageId = map[s.imageId];
  return { project: p, images: out };
}

/* ---------- readable exports ---------- */
/** Quote a CSV cell and stop spreadsheets treating text as a formula. */
export const csvCell = v => { let s = String(v ?? ''); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
export const toCSV = rows => rows.map(r => r.map(csvCell).join(',')).join('\r\n');

/** Both positions are always there. `order` only decides how the rows are sorted. */
export function shotCSV(p, order = 'edit') {
  const head = [orderName(p, 'edit'), 'Shooting order', 'Scene', 'Location', 'Shoot date', 'Call time', 'Shot', 'Type', 'Media', 'Description', 'Subject', 'Outfit', 'Pose', 'Movement', 'Camera', 'Lens', 'Other gear', 'Focal length', 'FPS', 'Shutter', 'Aperture', 'ISO', 'ND stops', 'White balance', 'Record seconds', 'Edit seconds', 'Images', 'Orientation', 'Lighting', 'Essential', 'Captured'], editAt = positions(p, 'edit'), shootAt = positions(p, 'shoot');
  return toCSV([head, ...(order === 'shoot' ? shootingShots(p) : p.shots).map(s => {
    const scene = findScene(p, s.sceneId), e = settingsOf(s), v = s.media === 'video';
    return [editAt.get(s.id), shootAt.get(s.id), scene.name, locationOf(p, s), scene.date, scene.time, s.title, shotType(s.type).name, v ? 'Video' : 'Photo', s.notes, s.subject, s.outfit, s.pose, v ? s.move : '', findGear(p, s.cameraId)?.name, findGear(p, s.lensId)?.name, s.gearIds.map(id => findGear(p, id)?.name).join('; '), s.focal, v ? s.fps : '', e.shutter ? shutterText(e.shutter) : '', e.aperture ?? '', e.iso ?? '', e.nd ?? '', e.wb ?? '', v ? s.record : '', v ? s.edit : '', v ? '' : s.images, v ? '' : s.orientation, s.lighting, s.essential ? 'Yes' : 'No', s.done ? 'Yes' : 'No'];
  })]);
}
export function shotLine(p, s) {
  return [`${s.done ? '[x]' : '[ ]'} ${s.title}${s.essential ? ' *' : ''}`, shotType(s.type).name, findGear(p, s.cameraId)?.name, findGear(p, s.lensId)?.name, s.media === 'video' ? `${s.fps} fps, record ${s.record}s, edit ${s.edit}s` : plural(s.images, 'image'), settingsSummary(s)].filter(Boolean).join(' | ');
}
const noteLines = s => (s.notes ? ['      ' + s.notes.replace(/\n/g, '\n      ')] : []);
const editList = p => { const at = positions(p, 'edit'); return p.scenes.flatMap(sc => [[sc.name, sc.date, sc.time, sc.location].filter(Boolean).join(' · '), ...p.shots.filter(s => s.sceneId === sc.id).flatMap(s => [`  ${at.get(s.id)}. ${shotLine(p, s)}`, ...noteLines(s)]), '']); };
const shootList = p => { const at = positions(p, 'shoot'), was = positions(p, 'edit'); return runs(p, shootingShots(p), 'location').flatMap(r => [r.again ? `${r.label} (back again)` : r.label, ...r.shots.flatMap(s => [`  ${at.get(s.id)}. ${[shotLine(p, s), findScene(p, s.sceneId).name, s.subject, s.outfit, s.pose, s.lighting].filter(Boolean).join(' | ')}${followsEdit(p) || p.mode === 'photo' ? '' : ` | ${was.get(s.id)} in the edit`}`, ...noteLines(s)]), '']); };
/** order: 'edit', 'shoot' or 'both'. Each part says which it is. */
export function shotListText(p, order = 'edit') {
  const st = stats(p.shots), edit = [`${orderName(p, 'edit').toUpperCase()}${p.mode === 'photo' ? '' : ': how the finished piece plays'}`, '', ...editList(p)], shoot = ['SHOOTING ORDER: how it will be captured', '', ...shootList(p)];
  return [p.name, `${st.done}/${st.total} captured. * = essential`, '', ...(order === 'shoot' ? shoot : order === 'both' ? [...edit, ...shoot] : edit)].join('\n');
}
export function reportText(p, inventory = [], order = 'edit') {
  const list = order === 'shoot' ? shootingShots(p) : p.shots;
  const st = stats(p.shots), kit = projectKit(p, inventory), b = p.brief;
  const sec = (t, lines) => (lines.length ? ['', t.toUpperCase(), ...lines] : []);
  return [p.name, `Shoot report, ${new Date().toLocaleDateString()}`, `${st.done}/${st.total} shots captured (${percent(st.done, st.total)}%), ${st.essentialLeft} essential remaining`, ...(st.video ? [`Planned edit ${clock(st.edit)}${b.targetSeconds ? ` of ${clock(b.targetSeconds)} target` : ''}`] : []),
    ...sec('Brief', [b.objectives, b.audience && 'Audience: ' + b.audience, b.deliverables && 'Deliverables: ' + b.deliverables, b.requirements && 'Requirements: ' + b.requirements, b.location && 'Location: ' + b.location].filter(Boolean)),
    ...(order === 'both' ? sec('Shooting order', shootingShots(p).map((s, i) => `${i + 1}. ${s.title}`)) : []), ...sec(followsEdit(p) ? 'Not captured' : `Not captured, in ${orderName(p, order === 'shoot' ? 'shoot' : 'edit').toLowerCase()}`, list.filter(s => !s.done).map(s => `${shotLine(p, s)} | ${findScene(p, s.sceneId).name}`)),
    ...sec('Captured', list.filter(s => s.done).map(s => `${shotLine(p, s)} | ${findScene(p, s.sceneId).name}`)),
    ...sec('Tasks', p.tasks.map(t => `${t.done ? '[x]' : '[ ]'} ${t.title}`)),
    ...sec('Interviews', p.interviews.people.flatMap(m => [m.name, ...p.interviews.questions.map((q, i) => `  ${m.done[i] ? '[x]' : '[ ]'} ${q}`), ...(m.note ? ['  ' + m.note] : [])])),
    ...sec('Production notes', p.log.notes ? [p.log.notes] : []),
    ...sec('Takes', p.log.takes.map(t => [t.clip, t.shotId && p.shots.find(s => s.id === t.shotId)?.title, t.note, t.at].filter(Boolean).join(' | '))),
    ...sec('Equipment', kit.map(g => `${g.packed ? '[x]' : '[ ]'} ${g.name}${g.owned ? '' : ' (to source)'}`))].join('\n');
}
