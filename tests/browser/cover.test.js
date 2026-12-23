/* Project covers: easy to find, your own photo allowed, and never lost. */
import test, { before, after } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { launch, device, project, state, saved, go, create, PHONE } from './helpers.js';
let app; before(async () => { app = await launch(); }); after(() => app.close());
const run = (name, options, fn) => test(name, { timeout: 60000 }, async () => { const d = await device(app, options); try { await fn(await d.open(), d); assert.deepEqual(d.errors, []); assert.deepEqual(d.outside, []); } finally { await d.close(); } });
const photo = { name: 'c.jpg', mimeType: 'image/jpeg', buffer: fs.readFileSync(new URL('../../assets/photos/fox.jpg', import.meta.url)) }, own = '.current-cover img[src^="data:"]';
const upload = p => p.locator('dialog input[type=file]').setInputFiles(photo), menu = async (p, name, item) => { await p.getByRole('button', { name: 'Actions for ' + name, exact: true }).click(); await p.locator('.menu-list').getByRole('button', { name: item, exact: true }).click(); };
const download = async (p, click) => { const [d] = await Promise.all([p.waitForEvent('download'), click()]); return fs.readFileSync(await d.path()); };

for (const [size, options] of [['phone', PHONE], ['desktop', {}]]) run(`change the cover from Projects, with undo (${size})`, options, async p => {
  await create(p, 'Other'); await create(p, 'Main', { shots: ['A'] }); await go(p, 'projects');
  await p.locator('.current-cover').getByRole('button', { name: 'Change cover' }).click(); await p.locator('dialog').getByRole('button', { name: 'Wildlife' }).click(); await p.locator('dialog').waitFor({ state: 'detached' }); await p.locator('.current-cover img[src*="fox"]').waitFor();
  await p.locator('.toast button').click(); assert.equal((await project(p)).cover, 'auto');
  await menu(p, 'Other', 'Change cover'); await upload(p); await p.locator('.project img[src^="data:"]').waitFor(); assert.equal((await state(p)).projects.find(x => x.name === 'Other').cover, 'own'); assert.equal((await project(p)).cover, 'auto', 'only the chosen project changes');
  await saved(p); await p.reload(); await p.locator('.project img[src^="data:"]').waitFor();
  await menu(p, 'Other', 'Change cover'); await p.locator('dialog').getByRole('button', { name: 'None' }).click(); await p.locator('.project img').waitFor({ state: 'detached' }); await p.locator('.toast button').click(); await p.locator('.project img[src^="data:"]').waitFor();
});
run('choose a cover while creating a project', PHONE, async p => {
  await go(p, 'projects?new=1'); await p.getByLabel('Name', { exact: true }).fill('With photo'); await p.getByRole('button', { name: 'Choose a cover' }).click(); await upload(p); await p.locator('dialog .project-cover img[src^="data:"]').waitFor(); await p.getByRole('button', { name: 'Create project' }).click(); await saved(p); await p.reload(); await go(p, 'projects'); await p.locator(own).waitFor(); assert.equal((await project(p)).name, 'With photo');
  await create(p, 'Plain'); assert.equal((await project(p)).cover, 'auto', 'the cover stays optional');
});
run('your photo survives duplicate, export, import and backup', {}, async (p, d) => {
  await create(p, 'Keep', { shots: ['A'] }); await go(p, 'plan/brief'); await p.getByRole('button', { name: 'Change cover' }).click(); await upload(p); await p.locator('.cover-row img[src^="data:"]').waitFor(); assert.match(p.url(), /plan\/brief$/); await saved(p);
  await go(p, 'projects'); await menu(p, 'Keep', 'Duplicate as a new plan'); await p.locator('.current', { hasText: 'Keep (copy)' }).locator('img[src^="data:"]').waitFor(); const ids = (await state(p)).projects.map(x => x.coverImageId); assert.equal(new Set(ids).size, 2, 'the copy has its own picture');
  const plan = await download(p, () => menu(p, 'Keep', 'Export plan')); await go(p, 'settings'); const backup = await download(p, () => p.getByRole('button', { name: /back ?up/i }).first().click());
  const other = await device(app), q = await other.open(); await q.locator('.page-head input[type=file]').setInputFiles({ name: 'plan.json', mimeType: 'application/json', buffer: plan }); await q.locator(own).waitFor(); await saved(q); await q.reload(); await q.locator(own).waitFor(); assert.deepEqual(other.errors, []); await other.close();
  assert.equal(Object.keys(JSON.parse(backup).images).length, 2); assert.ok(JSON.parse(backup).projects.every(x => x.cover === 'own'));
});
run('a file that is not a picture changes nothing', {}, async p => { await create(p, 'Bad'); await go(p, 'projects'); await p.locator('.current-cover .btn').click(); await p.locator('dialog input[type=file]').setInputFiles({ ...photo, buffer: Buffer.from('nope') }); await p.getByText('This image could not be opened').waitFor(); assert.equal((await project(p)).cover, 'auto'); });
