import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { blankProject, normaliseProject, fromLegacy } from '../../src/model/schema.js';
import * as T from '../../src/model/transfer.js'; import * as M from '../../src/model/project.js';
const fixture = n => JSON.parse(fs.readFileSync(new URL(`../fixtures/${n}.json`, import.meta.url), 'utf8'));
const pic = 'data:image/jpeg;base64,/9j/4AAQ';
/* v42-*.json were written by the real v42 app, driven in a browser. */

const checkSailing = ({ project: p, images }) => {
  assert.equal(p.name, 'Sailing club film'); assert.equal(p.mode, 'hybrid'); assert.deepEqual(p.scenes.map(s => s.name), ['Dawn', 'On the water', 'Clubhouse']);
  assert.deepEqual(p.shots.map(s => s.title), ['Fleet at anchor', 'Follow the skipper', 'Crew portrait', 'Hands on rope', '=SUM(A1) laughing']);
  const [wide, track, port, detail] = p.shots;
  assert.equal(wide.essential, true); assert.equal(wide.edit, 6); assert.equal(wide.record, 20); assert.equal(wide.notes, 'Hold for the gull'); assert.ok(images[wide.imageId].startsWith('data:image/jpeg'));
  assert.equal(track.done, true); assert.equal(M.findGear(p, track.cameraId).name, 'Sony A7 IV'); assert.equal(M.findGear(p, track.lensId).mount, 'Sony E'); assert.equal(track.gearIds.length, 1); assert.deepEqual(track.settings.video, { aperture: 4, iso: 200, shutter: 100, nd: 3, ev: 12, wb: 'Daylight', source: 'Manual estimate' });
  assert.equal(port.media, 'photo'); assert.equal(port.images, 4); assert.equal(port.orientation, 'Portrait'); assert.deepEqual(port.settings.photo, { aperture: 2.8, iso: 400, shutter: 500 }); assert.equal(port.lighting, 'Open shade'); assert.equal(port.photo, 8875075); assert.equal(detail.colour, '#80b8ee');
  assert.equal(p.brief.objectives, 'Recruit junior sailors'); assert.equal(p.brief.targetSeconds, 30); assert.equal(p.brief.timeline, 25); assert.equal(p.brief.location, 'Harbour'); assert.equal(p.colourBy, 'lens');
  assert.deepEqual(p.interviews.questions, ['Why sailing?', 'Best day out?']); assert.equal(p.interviews.people[0].note, 'Great laugh'); assert.equal(p.interviews.people[0].done[0], true); assert.equal(p.log.notes, 'Tide turns at 11:40'); assert.equal(p.log.takes[0].clip, 'C0012');
};
test('v42 browser storage moves across completely', () => {
  const raw = fixture('v42-storage'), r = T.readLegacyRecords(Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, JSON.parse(v)]))); assert.equal(r.entries.length, 1); checkSailing(r.entries[0]); assert.deepEqual(r.skipped, []);
  assert.deepEqual(r.gear.items.map(g => g.name).slice(-3), ['Sony A7 IV', 'Tamron 28–75mm f/2.8 Di III VXD G2', 'RODE VideoMic Pro+']); assert.equal(r.gear.kits[0].itemIds.length, 3); assert.deepEqual(r.gear.wishlist, ['Sony FX3']);
  assert.equal(r.lab.sessions[0].items[0].note, 'Sharp'); assert.deepEqual(r.lab.checks[3], [0, 1]); assert.equal(r.portfolio.posts[0].title, 'First light'); assert.equal(r.portfolio.collections[0].mood[0].photo, 8875075);
});
test('v42 plan file with progress', () => { const r = T.readFile(fixture('v42-plan')); assert.equal(r.kind, 'projects'); checkSailing(r.entries[0]); });
test('v42 plan file without progress or pictures', () => { const { project: p, images } = T.readFile(fixture('v42-plan-clean')).entries[0]; assert.equal(p.shots.length, 5); assert.equal(p.shots.some(s => s.done), false); assert.deepEqual(images, {}); });
test('v42 device backup', () => { const r = T.readFile(fixture('v42-backup')); assert.equal(r.kind, 'backup'); checkSailing(r.entries[0]); assert.ok(r.gear.items.length >= 3); assert.equal(r.portfolio.goal, 'Sea stories'); });
test('the original’s raw project export and a pre-v9 checklist project', () => {
  checkSailing(T.readFile(fixture('v42-plan').data).entries[0]);
  const { project: p } = fromLegacy({ template: 'nas-v2', project: 'Old brief', done: { 0: true, 3: true }, custom: ['Flag shot'], notes: 'n', takes: [] }); assert.equal(p.shots.filter(s => s.done).length, 2); assert.ok(p.shots.some(s => s.title === 'Flag shot')); assert.equal(p.log.notes, 'n');
});
test('fields this version does not know are kept, not dropped', () => { const { project: p } = fromLegacy({ project: 'x', board: [], tone: 'Bold', somethingNew: { a: 1 } }); assert.equal(p.legacy.tone, 'Bold'); assert.deepEqual(p.legacy.somethingNew, { a: 1 }); assert.deepEqual(normaliseProject(p).legacy, p.legacy); });
test('a numeric length in an old plan is kept (v42 dropped it)', () => { assert.equal(fromLegacy({ project: 'x', board: [], duration: 90 }).project.brief.targetSeconds, 90); assert.equal(fromLegacy({ project: 'x', board: [], duration: 'about a minute' }).project.brief.targetSeconds, null); });

test('plan file round trip keeps everything; the clean version drops progress', () => {
  const p = blankProject('Round trip', 'hybrid'); M.addShot(p, { title: 'A', imageId: 'img1' }); p.shots[0].done = true; p.log.notes = 'secret'; const json = JSON.parse(JSON.stringify(T.planFile(p, { img1: pic }, { progress: true }))), back = T.readFile(json).entries[0];
  assert.deepEqual(back.project, p); assert.deepEqual(back.images, { img1: pic }); const clean = T.readFile(T.planFile(p, { img1: pic }, {})).entries[0]; assert.equal(clean.project.shots[0].done, false); assert.equal(clean.project.log.notes, ''); assert.equal(p.shots[0].done, true);
});
test('an imported copy gets its own identity', () => { const p = blankProject('x'); M.addShot(p, { imageId: 'img1' }); const c = T.asCopy({ project: p, images: { img1: pic } }); assert.notEqual(c.project.id, p.id); assert.notEqual(c.project.shots[0].imageId, 'img1'); assert.equal(c.images[c.project.shots[0].imageId], pic); });
test('bad files are refused with a reason and never crash', () => {
  for (const bad of [null, 7, 'x', [], {}, { format: 'field-director-plan', version: 99 }, { format: 'field-director-plan', version: 3 }, { format: 'field-director-plan', version: 4, project: { shots: 'no' } }, { format: 'field-director-device-backup', version: 1 }, { format: 'field-director-device-backup', version: 9 }, { version: 1, projects: [{}] }, { shots: [], scenes: [], schema: 99 }]) assert.throws(() => T.readFile(bad), e => e.message.length > 15 && !/undefined|null|not a function/.test(e.message), JSON.stringify(bad));
});
test('hostile values are cleaned', () => {
  const p = normaliseProject({ name: 5, scenes: [{ id: '<x>', name: '<img onerror=1>' }, { id: 'a' }, { id: 'a' }], shots: [{ id: 's', sceneId: 'gone', edit: 'NaN', record: -5, fps: 1e9, type: 'zzz', cameraId: 'ghost', colour: 'red;x', photo: '../../etc', settings: { video: { iso: 'lots', aperture: 2 } } }, { id: 's' }, null], gear: [{ name: 'ok', photo: { src: 'javascript:1' } }, 3], kit: { packed: { ghost: true } } });
  assert.equal(new Set(p.scenes.map(s => s.id)).size, 3); const s = p.shots[0]; assert.equal(s.sceneId, p.scenes[0].id); assert.equal(s.edit, 3); assert.equal(s.record, 0); assert.equal(s.fps, 1000); assert.equal(s.type, 'medium'); assert.equal(s.cameraId, ''); assert.equal(s.colour, ''); assert.equal('photo' in s, false); assert.deepEqual(s.settings.video, { aperture: 2 }); assert.notEqual(p.shots[1].id, 's'); assert.equal('photo' in p.gear[0], false); assert.deepEqual(p.kit.packed, {});
});
test('one damaged project in a backup is reported, the rest restored', () => { const b = T.backupFile({ projects: [blankProject('Good'), { name: 'Bad one' }], images: {}, gear: {}, lab: {}, portfolio: {}, styles: [], settings: {} }), r = T.readFile(b); assert.equal(r.entries.length, 1); assert.deepEqual(r.skipped, ['Bad one']); });
test('spreadsheet export escapes quotes and disarms formulas', () => { const p = blankProject('x'); M.addShot(p, { title: '=SUM(A1)', notes: 'He said "go"' }); const csv = T.shotCSV(p); assert.ok(csv.includes(`"'=SUM(A1)"`)); assert.ok(csv.includes('He said ""go""')); assert.equal(csv.split('\r\n').length, 2); });
test('text report covers what is missing', () => { const p = blankProject('Shoot'); M.addShot(p, { title: 'Hero', essential: true }); const r = T.reportText(p); assert.match(r, /1 essential remaining/); assert.match(r, /NOT CAPTURED\n\[ \] Hero \*/); });
test('your own cover travels with the project, and a missing one falls back', () => {
  const p = blankProject('Cover', 'video'); p.cover = 'own'; p.coverImageId = 'cov1'; const read = f => T.readFile(JSON.parse(JSON.stringify(f))).entries[0];
  const back = read(T.planFile(p, { cov1: pic, stray: pic })); assert.equal(back.project.cover, 'own'); assert.deepEqual(back.images, { cov1: pic });
  const copy = T.asCopy(back); assert.notEqual(copy.project.coverImageId, 'cov1'); assert.deepEqual(copy.images, { [copy.project.coverImageId]: pic });
  for (const f of [T.planFile(p, { cov1: pic }, { pictures: false }), T.planFile(p, {})]) { const x = read(f); assert.equal(x.project.cover, 'auto'); assert.equal(x.project.coverImageId, undefined); assert.deepEqual(x.images, {}); }
});
