import test from 'node:test'; import assert from 'node:assert/strict';
import { blankProject, normaliseProject } from '../../src/model/schema.js'; import * as M from '../../src/model/project.js'; import * as S from '../../src/model/shooting.js'; import * as T from '../../src/model/transfer.js';
const names = l => l.map(s => s.title).join(''), edit = p => names(p.shots), shoot = p => names(S.shootingShots(p)), id = (p, t) => p.shots.find(s => s.title === t).id;
const make = () => { const p = blankProject('P'); const [one] = p.scenes, two = M.addScene(p, 'Two'); for (const t of 'ABC') M.addShot(p, { title: t, sceneId: one.id }); for (const t of 'DEF') M.addShot(p, { title: t, sceneId: two.id }); return p; };

test('follows the edit until changed, then neither order moves the other', () => {
  const p = make(); assert.equal(S.followsEdit(p), true); M.moveShot(p, id(p, 'A'), p.scenes[0].id, 2); assert.equal(shoot(p), 'BCADEF', 'still following');
  S.moveShooting(p, [id(p, 'F')], id(p, 'B'), false); assert.equal(shoot(p), 'FBCADE'); assert.equal(edit(p), 'BCADEF'); assert.equal(p.shots.at(-1).sceneId, p.scenes[1].id, 'the scene is unchanged');
  M.moveShot(p, id(p, 'B'), p.scenes[1].id, 0); M.moveScene(p, p.scenes[1].id, -1); assert.equal(edit(p), 'BDEFCA'); assert.equal(shoot(p), 'FBCADE');
});
test('adding, duplicating and removing keep both orders complete', () => {
  const p = make(); S.shootFirst(p, [id(p, 'E'), id(p, 'B')]); assert.equal(shoot(p), 'BEACDF');
  M.addShot(p, { title: 'x', sceneId: p.scenes[0].id }); assert.equal(edit(p), 'ABCxDEF'); assert.equal(shoot(p), 'BEACxDF', 'after the shot it follows in its scene');
  M.addShot(p, { title: 'y', sceneId: p.scenes[1].id, after: id(p, 'B') }); assert.equal(shoot(p), 'ByEACxDF', 'an unplanned shot comes straight after the current one'); assert.equal(edit(p), 'ABCxDEFy');
  M.duplicateShot(p, id(p, 'A')); M.removeShots(p, [id(p, 'E')]); const s = M.addScene(p, 'New'); M.addShot(p, { title: 'z', sceneId: s.id }); assert.equal(shoot(p), 'ByAA (copy)CxDFz'); M.duplicateScene(p, p.scenes[0].id); M.removeScene(p, p.scenes[0].id);
  assert.equal(p.shootOrder.length, p.shots.length); assert.deepEqual([...p.shootOrder].sort(), p.shots.map(s => s.id).sort());
});
test('one shot record: a change or a tick shows in both', () => { const p = make(); S.shootLast(p, [id(p, 'A')]); M.updateShot(p, id(p, 'A'), { done: true, notes: 'new' }); assert.equal(S.shootingShots(p).at(-1), p.shots[0]); assert.equal(S.shootingShots(p).at(-1).notes, 'new'); });
test('resetting either way', () => {
  const p = make(); S.moveShooting(p, [id(p, 'F')], id(p, 'A'), false); S.moveShooting(p, [id(p, 'C')], id(p, 'A'), false); assert.equal(shoot(p), 'FCABDE'); assert.equal(S.splitsScenes(p), true);
  S.editFollowsShooting(p); assert.equal(edit(p), 'FDECAB', 'scenes in the order first shot, shots kept in their scenes'); assert.equal(shoot(p), 'FCABDE'); S.followEdit(p); assert.equal(shoot(p), 'FDECAB');
});
test('keyboard steps and whole groups', () => {
  const p = make(); S.nudgeShooting(p, id(p, 'C'), 1); assert.equal(shoot(p), 'ABDCEF'); assert.equal(S.canNudgeShooting(p, id(p, 'A'), -1), false);
  const r = S.runs(p, S.shootingShots(p), 'scene'); assert.deepEqual(r.map(x => names(x.shots) + (x.again ? '*' : '')), ['AB', 'D', 'C*', 'EF*']); S.moveRun(p, 'scene', r[3].key, -1); assert.equal(shoot(p), 'ABDEFC');
});
test('suggestions use only what the plan says, and change nothing', () => {
  const p = make(); assert.deepEqual(S.suggestable(p).filter(x => x.state !== 'none'), []); assert.equal(S.groupState(p, 'location'), 'none');
  const set = (t, x) => M.updateShot(p, id(p, t), x); set('A', { location: 'Pier' }); set('B', { location: 'Gym', lighting: 'Soft' }); set('C', { location: 'pier ', lighting: 'Soft' }); set('D', { location: 'Gym', lighting: 'Hard' }); set('E', { essential: true });
  const before = JSON.stringify(p), ids = S.suggestOrder(p, { by: ['location', 'lighting'] }); assert.equal(JSON.stringify(p), before); const say = ids.map(i => M.findShot(p, i).title).join('');
  assert.equal(say, 'CABDEF'.replace('CA', 'CA')); assert.equal(S.changesNeeded(p, p.shots.map(s => s.id), 'location'), 3); assert.equal(S.changesNeeded(p, ids, 'location'), 1);
  set('F', { done: true }); assert.equal(M.findShot(p, S.suggestOrder(p, { by: ['location'] })[0]).title, 'F', 'captured shots stay in front'); assert.equal(p.shootOrder, null);
});
test('dates run in order and undated shots come last', () => { const p = make(); p.scenes[0].date = '2027-02-02'; p.scenes[1].date = '2027-02-01'; const u = M.addScene(p, 'U'); M.addShot(p, { title: 'u', sceneId: u.id, essential: true }); assert.equal(S.suggestOrder(p, { by: ['when'] }).map(i => M.findShot(p, i).title).join(''), 'DEFABCu'); });
test('saved, copied and imported with the project; older projects follow the edit', () => {
  const p = make(); S.shootFirst(p, [id(p, 'F')]); M.updateShot(p, id(p, 'A'), { subject: 'Ana', outfit: 'Blue', pose: 'Seated', location: 'Pier' }); const back = T.readFile(JSON.parse(JSON.stringify(T.planFile(p, {}, {})))).entries[0]; assert.equal(shoot(back.project), 'FABCDE'); assert.equal(back.project.shots[0].pose, 'Seated'); assert.equal(shoot(T.asCopy(back).project), 'FABCDE');
  const old = JSON.parse(JSON.stringify(p)); old.schema = 10; delete old.shootOrder; const n = normaliseProject(old); assert.equal(n.schema, 11); assert.equal(n.shootOrder, null); assert.equal(shoot(n), 'ABCDEF');
  const bad = normaliseProject({ ...JSON.parse(JSON.stringify(p)), shootOrder: ['nope', id(p, 'C'), id(p, 'C'), 7] }); assert.equal(shoot(bad).length, 6); assert.equal(new Set(bad.shootOrder).size, 6);
});
test('exports say which order they are in', () => {
  const p = make(); S.shootFirst(p, [id(p, 'F')]); const csv = o => T.shotCSV(p, o).split('\r\n'); assert.match(csv('edit')[0], /^"Editing order","Shooting order"/); assert.match(csv('edit')[1], /^"1","2"/); assert.match(csv('shoot')[1], /^"6","1"/);
  assert.match(T.shotListText(p, 'edit'), /EDITING ORDER/); assert.doesNotMatch(T.shotListText(p, 'edit'), /SHOOTING ORDER/); assert.match(T.shotListText(p, 'shoot'), /SHOOTING ORDER[\s\S]*1\. \[ \] F[\s\S]*6 in the edit/); const both = T.shotListText(p, 'both'); assert.ok(both.indexOf('EDITING ORDER') < both.indexOf('SHOOTING ORDER')); M.setMode(p, 'photo'); assert.match(T.shotListText(p, 'both'), /PLAN ORDER/);
});
