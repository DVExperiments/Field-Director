/* What you make or open must appear where you can see it. */
import test, { before, after } from 'node:test'; import assert from 'node:assert/strict';
import { launch, device, project, state, go, create, titles, field, PHONE } from './helpers.js';
let app; before(async () => { app = await launch(); }); after(() => app.close());
const run = (name, options, fn) => test(name, { timeout: 60000 }, async () => { const d = await device(app, { reducedMotion: 'reduce', ...options }); try { await fn(await d.open(), d); assert.deepEqual(d.errors, []); assert.deepEqual(d.outside, []); } finally { await d.close(); } });
/** The top of the element is on screen, clear of the header and the phone navigation bar. */
const seen = async (p, loc, what) => { await loc.waitFor(); await p.waitForTimeout(150); const r = await loc.evaluate(e => { const r = e.getBoundingClientRect(); return { top: r.top, end: e.closest('dialog') || innerWidth >= 800 ? innerHeight : innerHeight - 60, header: e.closest('dialog') ? 0 : document.querySelector('.top').getBoundingClientRect().bottom }; }); assert.ok(r.top >= r.header - 1 && r.top < r.end - 40, `${what} is out of view: ${JSON.stringify(r)}`); };
const top = async p => { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(50); };
const menu = async (p, name) => { await p.getByRole('button', { name: 'Planner options' }).click(); await p.locator('.menu-list button', { hasText: name }).click(); };
const addGear = async (p, name, kind = 'support') => { await p.getByLabel('Item name').fill(name); await p.locator('.inline select').first().selectOption(kind); await p.locator('.inline').first().getByRole('button').click(); };

for (const [size, options] of [['phone', PHONE], ['desktop', {}]]) {
  run(`gear: details open in place, from the item or straight after adding it (${size})`, options, async p => {
    await create(p, 'Kit test'); await go(p, 'gear/mine'); for (let i = 0; i < 16; i++) await addGear(p, 'Item ' + i, i % 2 ? 'lens' : 'camera'); await addGear(p, 'Slider');
    await p.getByRole('button', { name: 'Edit details' }).click(); await seen(p, field(p, 'Name'), 'Name'); await seen(p, field(p, 'Notes'), 'Notes'); assert.equal(await field(p, 'Name').inputValue(), 'Slider'); await p.getByRole('button', { name: 'Done' }).click();
    const item = p.locator('.gear-grid button', { hasText: 'Item 14' }); await item.scrollIntoViewIfNeeded(); const y = await p.evaluate(() => scrollY); await item.click(); await seen(p, field(p, 'Name'), 'Name'); await field(p, 'Details').fill('Checked'); await p.getByRole('button', { name: 'Done' }).click(); assert.equal(await p.evaluate(() => scrollY), y, 'the list has not moved');
    await go(p, 'gear/project'); await p.locator('.picks button', { hasText: 'Slider' }).click(); await p.getByRole('button', { name: 'Actions for Slider' }).click(); await p.getByRole('button', { name: 'Edit details' }).click(); assert.equal(await field(p, 'Name').inputValue(), 'Slider'); await p.getByRole('button', { name: 'Done' }).click(); assert.match(p.url(), /gear\/project$/, 'still in the project');
    await go(p, 'gear/catalogue'); await p.getByLabel('Search the catalogue').fill('Zorblatt 9000'); await p.getByRole('button', { name: /^Add “Zorblatt/ }).click(); await seen(p, field(p, 'Kind'), 'Kind'); assert.equal(await field(p, 'Name').inputValue(), 'Zorblatt 9000');
  });
  run(`scenes and shots appear where you can see them (${size})`, options, async p => {
    await create(p, 'Long', { shots: ['Opening'] }); for (const t of ['Interview', 'Product study']) { await menu(p, 'Add a scene'); await p.getByRole('button', { name: 'Add ' + t }).click(); await seen(p, p.locator('section.scene').last(), t); await top(p); }
    await menu(p, 'Add a scene'); await p.locator('dialog input').fill('Finale'); await p.locator('dialog input').press('Enter'); await seen(p, p.locator('section.scene').last(), 'new scene');
    await top(p); await p.getByRole('link', { name: 'Add shot', exact: true }).click(); await p.locator('dialog input').fill('Drone reveal'); await p.locator('dialog input').press('Enter'); await p.locator('dialog footer .btn').click(); await seen(p, p.locator('.shot-row', { hasText: 'Drone reveal' }), 'new shot');
    await p.getByRole('button', { name: 'Actions for Finale' }).click(); await p.getByRole('button', { name: 'Duplicate', exact: true }).click(); await seen(p, p.locator('section.scene').last(), 'duplicated scene');
    await top(p); await p.locator('.quick input').first().click(); for (let i = 0; i < 12; i++) await p.keyboard.type('Quick ' + i + '\n'); await seen(p, p.locator('.quick input').first(), 'entry box'); assert.ok((await titles(p)).includes('Quick 11'));
    await p.locator('.views').getByRole('button', { name: 'Storyboard' }).click(); await top(p); await menu(p, 'Add a scene'); await p.locator('dialog input').fill('Empty one'); await p.locator('dialog input').press('Enter'); await seen(p, p.locator('.story section', { hasText: 'Empty one' }), 'empty scene in the storyboard');
  });
  run(`kits, questions, checklist and practice (${size})`, options, async p => {
    await create(p, 'Mixed'); await go(p, 'gear/mine'); for (let i = 0; i < 12; i++) await addGear(p, 'Thing ' + i);
    await go(p, 'gear/kits'); for (const k of ['One', 'Two', 'Three', 'Four']) { await top(p); await p.getByRole('button', { name: 'New kit' }).click(); await p.locator('dialog input').fill(k); await p.locator('dialog input').press('Enter'); await p.waitForTimeout(100); assert.equal(await p.locator('dialog').count(), 0, 'Enter closes the dialog and does not open it again'); await seen(p, p.locator('.kit-grid section', { hasText: k }), 'kit ' + k); } assert.equal((await state(p)).gear.kits.length, 4);
    await go(p, 'plan/interviews'); for (let i = 0; i < 8; i++) await p.getByRole('button', { name: 'Add question' }).click(); await seen(p, p.locator('.questions textarea').last(), 'new question'); await p.keyboard.type('What next?'); assert.equal((await project(p)).interviews.questions.at(-1), 'What next?');
    await go(p, 'projects'); await p.getByRole('link', { name: /Set the target length/ }).click(); await p.waitForTimeout(200); await seen(p, p.getByLabel('Target length'), 'target length'); await p.keyboard.type('90'); await p.keyboard.press('Enter'); assert.equal((await project(p)).brief.targetSeconds, 90);
    await p.getByLabel('New checklist item').click(); for (let i = 0; i < 12; i++) await p.keyboard.type('Item ' + i + '\n'); await seen(p, p.getByLabel('New checklist item'), 'checklist box');
    await go(p, 'library/practice'); await p.getByRole('button', { name: 'Surprise me' }).click(); await seen(p, p.locator('[data-at="drawn"]'), 'drawn exercise'); await p.getByRole('button', { name: 'Build a session' }).click(); await seen(p, p.locator('details.disclosure').first(), 'new session'); assert.equal(await p.locator('details.disclosure').first().evaluate(e => e.open), true);
  });
}
run('projects: duplicate, finish and restore say what happened and can be followed', PHONE, async p => {
  for (const n of ['A', 'B', 'C', 'D', 'E', 'F']) await create(p, 'Film ' + n); await go(p, 'projects'); await p.getByRole('button', { name: 'Actions for Film A' }).click(); await p.getByRole('button', { name: 'Duplicate as a new plan' }).click(); await seen(p, p.locator('.current'), 'the copy');
  await p.getByRole('button', { name: 'Actions for Film B' }).click(); await p.getByRole('button', { name: 'Mark as finished' }).click(); await p.locator('.toast button').click(); assert.notEqual((await state(p)).projects.find(x => x.name === 'Film B').status, 'completed');
  await p.getByRole('button', { name: 'Actions for Film C' }).click(); await p.getByRole('button', { name: 'Delete', exact: true }).click(); await p.getByRole('button', { name: /Recently deleted/ }).click(); await seen(p, p.locator('[data-at="bin"]'), 'deleted projects'); await p.getByRole('button', { name: 'Restore', exact: true }).click(); await p.locator('.toast button', { hasText: 'Open' }).click(); await p.waitForURL(/plan\/shots/);
});
