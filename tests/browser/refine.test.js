/* 43.1: editing from Shoot, one camera for many shots, Review order, finding your own gear. */
import test, { before, after } from 'node:test'; import assert from 'node:assert/strict';
import { launch, device, project, state, go, create, field, PHONE } from './helpers.js';
let app; before(async () => { app = await launch(); }); after(() => app.close());
const run = (name, options, fn) => test(name, { timeout: 60000 }, async () => { const d = await device(app, options); try { await fn(await d.open(), d); assert.deepEqual(d.errors, []); assert.deepEqual(d.outside, []); } finally { await d.close(); } });
const addGear = async (p, name, kind) => { await p.getByLabel('Item name').fill(name); await p.locator('.inline select').first().selectOption(kind); await p.locator('.inline').first().getByRole('button').click(); };

for (const [size, options] of [['phone', PHONE], ['desktop', {}]]) {
  run(`editing from Shoot returns to the same shot (${size})`, options, async p => {
    await create(p, 'S', { shots: ['A', 'B', 'C'] }); await go(p, 'shoot'); await p.getByRole('button', { name: 'Next shot' }).click(); const h = p.locator('.shoot-info h2'); assert.equal(await h.textContent(), 'B');
    await p.getByRole('link', { name: 'Edit shot' }).click(); await field(p, 'Name').fill('B, closer'); await p.locator('dialog').getByRole('button', { name: 'Done' }).click(); await p.locator('dialog').waitFor({ state: 'detached' }); assert.match(p.url(), /#\/shoot/); assert.equal(await h.textContent(), 'B, closer');
    await p.getByRole('link', { name: 'Edit shot' }).click(); await p.locator('dialog').getByRole('button', { name: 'Next shot' }).click(); assert.equal(await field(p, 'Name').inputValue(), 'C'); await p.keyboard.press('Escape'); await p.locator('dialog').waitFor({ state: 'detached' }); assert.equal(await h.textContent(), 'C', 'follows the shot you ended on');
    await p.locator('.capture').click(); assert.equal((await project(p)).shots[2].done, true);
    await go(p, 'shoot'); await p.getByRole('link', { name: 'Edit shot' }).click();
    const more = p.locator('dialog .disclosure summary', { hasText: 'More' }); await more.click(); for (let n = 0; n < 3; n++) await p.locator('dialog').getByRole('button', { name: 'Remove shot' }).click(); await p.getByText('No shots to capture yet').waitFor(); await p.locator('.toast button').click(); assert.equal((await project(p)).shots.length, 1);
  });
  run(`finishing and exporting are near the top of Review (${size})`, options, async p => {
    await create(p, 'R', { shots: ['1', '2', '3', '4', '5', '6'] }); await p.locator('.views').getByRole('button', { name: 'Scenes' }).click(); for (const s of await p.locator('.card .star').all()) await s.click(); await go(p, 'plan/review'); const y = async l => (await l.boundingBox()).y; const finish = p.getByRole('button', { name: 'Finish project' });
    assert.equal(await p.locator('.verdict ~ ul li').count(), 4); assert.ok(await y(finish) < (options.viewport?.height || 800) - 60, `Finish at ${await y(finish)}`); await p.getByRole('button', { name: 'Show all 6' }).click(); assert.equal(await p.locator('.verdict ~ ul li').count(), 6);
    if (size === 'phone') assert.ok(await y(p.locator('.export')) < await y(p.getByText('Coverage by scene')));
  });
  run(`gear can be searched when adding it to a project (${size})`, options, async p => {
    await create(p, 'G'); await go(p, 'gear/mine'); for (let i = 0; i < 9; i++) await addGear(p, 'Lens ' + i, 'lens'); await addGear(p, 'RODE Wireless', 'audio');
    await go(p, 'gear/project'); const box = p.getByLabel('Search gear to add'); await box.fill('audio'); assert.deepEqual(await p.locator('.picks li').allInnerTexts(), ['RODE Wireless']); await box.fill('zzz'); await p.getByText('None of your other gear matches').waitFor(); await box.fill('rode'); await box.press('Enter'); await p.locator('.rows li', { hasText: 'RODE Wireless' }).waitFor(); assert.equal(await box.inputValue(), ''); assert.equal(await p.locator('.picks li').count(), 9);
  });
}
run('one camera for many shots, from the reminder, in one undo', PHONE, async p => {
  await go(p, 'gear/mine'); await addGear(p, 'Sony A7 IV', 'camera'); await addGear(p, 'Nikon D5600', 'camera'); await create(p, 'Cam', { shots: ['A', 'B', 'C', 'D'] });
  await p.locator('.tick input').first().check({ force: true }); await go(p, 'plan/brief'); await p.getByRole('link', { name: 'Choose a camera for 3 shots' }).click();
  await field(p, 'Camera').selectOption({ label: 'Sony A7 IV' }); await p.getByRole('button', { name: 'Set for 3 shots' }).click(); let x = await project(p); const sony = x.gear.find(g => g.name === 'Sony A7 IV').id; assert.deepEqual(x.shots.map(s => s.cameraId), ['', sony, sony, sony]); assert.equal(x.defaultCameraId, sony);
  await p.locator('.toast button').click(); assert.ok((await project(p)).shots.every(s => !s.cameraId), 'one undo clears them all');
  await p.getByRole('button', { name: 'Planner options' }).click(); await p.getByRole('button', { name: 'Choose a camera for many shots' }).click(); await field(p, 'Camera').selectOption('new'); await p.getByLabel('Make and model').fill('Borrowed FX3'); await p.getByLabel('Make and model').press('Enter'); await p.waitForTimeout(150); await field(p, 'Use it for').selectOption('all'); await p.getByRole('button', { name: 'Set for 4 shots' }).click(); x = await project(p); assert.equal(new Set(x.shots.map(s => s.cameraId)).size, 1); assert.equal(x.gear.find(g => g.id === x.shots[0].cameraId).name, 'Borrowed FX3');
});
