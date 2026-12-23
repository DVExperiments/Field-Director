import test from 'node:test'; import assert from 'node:assert/strict';
import { blankProject, normaliseProject, SCHEMA } from '../../src/model/schema.js';
import * as M from '../../src/model/project.js';
import { SCENE_TEMPLATES, SHOT_TYPES, inferType } from '../../src/data/shots.js';

const sample = (mode = 'video') => { const p = blankProject('Test', mode); p.scenes = []; M.addScene(p, 'One'); M.addScene(p, 'Two'); for (const t of ['A', 'B', 'C']) M.addShot(p, { title: t, sceneId: p.scenes[0].id }); for (const t of ['D', 'E']) M.addShot(p, { title: t, sceneId: p.scenes[1].id }); return p; };
const order = p => p.shots.map(s => s.title).join('');
const id = (p, t) => p.shots.find(s => s.title === t).id;

test('a new project is valid and survives saving and loading unchanged', () => { const p = sample(); assert.equal(p.schema, SCHEMA); assert.deepEqual(normaliseProject(JSON.parse(JSON.stringify(p))), p); });
test('an unnamed project gets a name', () => assert.equal(blankProject('  ').name, 'Untitled production'));
test('shots stay in scene order when added to an earlier scene', () => { const p = sample(); M.addShot(p, { title: 'X', sceneId: p.scenes[0].id }); assert.equal(order(p), 'ABCXDE'); });
test('the shot type is worked out from the words', () => { for (const [text, type] of [['Close-up of hands', 'detail'], ['Wide of the harbour', 'wide'], ['Over the shoulder', 'ots'], ['Something', 'medium']]) assert.equal(inferType(text), type, text); });
test('reorder within a scene, to another scene, and past the ends', () => {
  const p = sample(); M.moveShot(p, id(p, 'C'), p.scenes[0].id, 0); assert.equal(order(p), 'CABDE');
  M.moveShot(p, id(p, 'A'), p.scenes[1].id, 1); assert.equal(order(p), 'CBDAE'); assert.equal(p.shots[3].sceneId, p.scenes[1].id);
  M.moveShot(p, id(p, 'E'), p.scenes[0].id, Infinity); assert.equal(order(p), 'CBEDA'); M.moveShot(p, id(p, 'E'), 'nowhere', 0); assert.equal(order(p), 'CBEDA');
});
test('nudging crosses scene boundaries and stops at the ends', () => {
  const p = sample(); M.nudgeShot(p, id(p, 'C'), 1); assert.equal(order(p), 'ABCDE'); assert.equal(M.findShot(p, id(p, 'C')).sceneId, p.scenes[1].id);
  M.nudgeShot(p, id(p, 'C'), -1); assert.equal(M.findShot(p, id(p, 'C')).sceneId, p.scenes[0].id); assert.equal(M.canNudge(p, id(p, 'A'), -1), false); M.nudgeShot(p, id(p, 'A'), -1); assert.equal(order(p), 'ABCDE');
});
test('editing: settings merge, clear, and changing type follows only default movement', () => {
  const p = sample(), a = id(p, 'A'); M.updateShot(p, a, { settings: { iso: 400, aperture: 2.8 } }); M.updateShot(p, a, { settings: { iso: null } }); assert.deepEqual(M.findShot(p, a).settings.video, { aperture: 2.8 });
  M.updateShot(p, a, { type: 'track' }); assert.equal(M.findShot(p, a).move, 'Track'); M.updateShot(p, a, { move: 'Orbit' }); M.updateShot(p, a, { type: 'wide' }); assert.equal(M.findShot(p, a).move, 'Orbit');
});
test('completion records when, and undoing it clears that', () => { const p = sample(), a = id(p, 'A'); M.updateShot(p, a, { done: true }); assert.ok(p.shots[0].doneAt); M.updateShot(p, a, { done: false }); assert.equal('doneAt' in p.shots[0], false); });
test('duplicate, bulk edit and remove', () => {
  const p = sample(); M.updateShot(p, id(p, 'A'), { done: true }); const c = M.duplicateShot(p, id(p, 'A')); assert.equal(c.done, false); assert.notEqual(c.id, p.shots[0].id); assert.equal(p.shots[1], c);
  M.bulkUpdate(p, [id(p, 'B'), id(p, 'D')], { essential: true }); assert.equal(M.stats(p.shots).essential, 2); M.removeShots(p, [c.id, id(p, 'E')]); assert.equal(order(p), 'ABCD');
});
test('scenes: unique names, reorder moves their shots, duplicate, remove, last one stays', () => {
  const p = sample(); assert.equal(M.addScene(p, 'One').name, 'One 2'); M.moveScene(p, p.scenes[1].id, -1); assert.equal(order(p), 'DEABC');
  const d = M.duplicateScene(p, p.scenes[0].id); assert.equal(M.sceneShots(p, d.id).length, 2); M.removeScene(p, d.id); assert.equal(order(p), 'DEABC');
  while (p.scenes.length > 1) assert.equal(M.removeScene(p, p.scenes[0].id), true); assert.equal(M.removeScene(p, p.scenes[0].id), false);
});
test('every template makes valid shots and reuses an empty first scene', () => { for (const t of SCENE_TEMPLATES) { const p = blankProject('x'); M.addTemplate(p, t); assert.equal(p.scenes.length, 1); assert.equal(p.scenes[0].name, t.name); assert.equal(p.shots.length, t.shots.length); M.addTemplate(p, t); assert.equal(p.scenes.length, 2); } });
test('changing production type never erases settings', () => { const p = sample('hybrid'), a = id(p, 'A'); M.updateShot(p, a, { settings: { iso: 800 } }); M.setMode(p, 'photo'); assert.equal(p.shots.every(s => s.media === 'photo'), true); M.setMode(p, 'video'); assert.equal(M.settingsOf(p.shots[0]).iso, 800); });
test('pacing compares the planned edit with the brief and leaves photographs out', () => {
  const p = sample('hybrid'); assert.equal(M.pacing(p).status, 'unset'); p.brief.targetSeconds = 15; assert.equal(M.pacing(p).status, 'match'); M.updateShot(p, id(p, 'A'), { edit: 10 }); assert.equal(M.pacing(p).delta, 7); M.updateShot(p, id(p, 'A'), { media: 'photo' }); assert.equal(M.pacing(p).status, 'short'); assert.equal(M.timeline(p).items.length, 4); assert.equal(M.timeline(p).items[1].start, 3);
});
test('shoot queue: next remaining wraps round and ends', () => { const p = sample(); M.updateShot(p, id(p, 'E'), { done: true }); assert.equal(M.nextRemaining(p.shots, id(p, 'D')).title, 'A'); p.shots.forEach(s => { s.done = true; }); assert.equal(M.nextRemaining(p.shots, id(p, 'A')), null); });
test('search and filters', () => { const p = sample(); M.updateShot(p, id(p, 'B'), { notes: 'golden rope', essential: true }); const f = o => p.shots.filter(s => M.matches(p, s, o)).map(s => s.title).join(''); assert.equal(f({ q: 'rope gold' }), 'B'); assert.equal(f({ q: 'two' }), 'DE'); assert.equal(f({ show: 'essential' }), 'B'); assert.equal(f({ q: 'nope' }), ''); });
test('shutter speeds read the way people write them', () => { for (const [t, v] of [['1/50', 50], ['50', 50], ['2s', 0.5], ['1 / 125', 125], ['0.5s', 2], ['abc', null], ['0', null]]) assert.equal(M.parseShutter(t), v, t); assert.equal(M.shutterText(0.5), '2s'); assert.equal(M.shutterText(50), '1/50'); });
test('project kit knows what is owned, used, packed and missing; removing clears shots', () => {
  const p = sample(), cam = { id: 'c1', kind: 'camera', name: 'Sony FX3' }; M.updateShot(p, id(p, 'A'), { cameraId: M.ensureGear(p, cam) }); M.addToKit(p, { id: 't1', kind: 'support', name: 'Tripod' });
  let kit = M.projectKit(p, [{ id: 'other', kind: 'support', name: 'tripod' }]); assert.deepEqual(kit.map(g => [g.name, g.shots, g.owned]), [['Sony FX3', 1, false], ['Tripod', 0, true]]); M.removeFromKit(p, 'c1'); assert.equal(p.shots[0].cameraId, ''); assert.equal(M.projectKit(p).length, 1);
});
test('next steps point somewhere real and finish when the work does', () => { const p = blankProject('x'); assert.deepEqual(M.nextSteps(p).map(s => s.id), ['brief', 'shots', 'target']); M.addShot(p, {}); p.shots[0].done = true; assert.ok(M.nextSteps(p).some(s => s.id === 'finish')); });
test('every shot type has complete guidance and three examples', async () => { const { PHOTOS } = await import('../../src/data/photos.js'); const fs = await import('node:fs'); for (const t of SHOT_TYPES) { for (const k of ['what', 'how', 'use', 'name']) assert.ok(t[k], t.id + k); assert.equal(t.photos.length, 3); for (const [ph, note] of t.photos) { assert.ok(PHOTOS[ph], ph); assert.ok(note); } } for (const [k, p] of Object.entries(PHOTOS)) { assert.ok(p.author && p.source.startsWith('https://') && p.alt, k); assert.ok(fs.existsSync(new URL(`../../assets/photos/${k}.jpg`, import.meta.url)), k); } });
