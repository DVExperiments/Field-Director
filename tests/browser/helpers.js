/* Shared set-up. Needs a Chromium: `npx playwright install chromium`, or set CHROMIUM_PATH. */
import { chromium } from 'playwright'; import fs from 'node:fs'; import { serve } from '../../tools/build.mjs';
export const fixture = n => fs.readFileSync(new URL(`../fixtures/${n}.json`, import.meta.url), 'utf8');
export async function launch({ base, args = [] } = {}) {
  const server = await serve(0, base ? { base } : {}), url = `http://127.0.0.1:${server.address().port}/`, browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args });
  return { url, browser, server, close: async () => { await browser.close(); server.closeAllConnections(); server.close(); } };
}
export const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
/** A fresh device. Fails the test on any page error, and never reaches the internet. */
export async function device(app, options = {}) {
  const { storage, workers = false, ...rest } = options, ctx = await app.browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: workers ? 'allow' : 'block', acceptDownloads: true, ...rest }), errors = [], outside = [];
  await ctx.route(u => !u.href.startsWith(app.url) && /^https?:/.test(u.href), r => { outside.push(r.request().url()); r.abort(); });
  if (storage) await ctx.addInitScript(s => { if (!sessionStorage.seeded) { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); sessionStorage.seeded = 1; } }, storage);
  const open = async (hash = '') => { const p = await ctx.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => errors.push(e.message)); await p.goto(app.url + hash); await p.waitForSelector('main'); return p; };
  return { ctx, open, errors, outside, close: () => ctx.close() };
}
export const state = p => p.evaluate(() => { const s = fieldDirector.state; return JSON.parse(JSON.stringify({ ...s, toast: s.toast?.text, undo: s.undo.length, redo: s.redo.length, images: Object.keys(s.images) })); });
export const project = async p => { const s = await state(p); return s.projects.find(x => x.id === s.settings.activeId); };
export const saved = async p => { await p.evaluate(() => fieldDirector.flush()); await p.waitForFunction(() => fieldDirector.state.save === 'saved'); };
export const go = async (p, hash) => { await p.evaluate(h => { location.hash = '#/' + h; }, hash); await p.waitForTimeout(120); };
export async function create(p, name, { mode, start, shots = [] } = {}) {
  await go(p, 'projects?new=1'); await p.getByLabel('Name', { exact: true }).fill(name); if (mode) await p.locator('dialog').getByRole('button', { name: mode, exact: true }).click(); if (start) await p.getByLabel('Start with').selectOption({ label: start });
  await p.getByRole('button', { name: 'Create project' }).click(); await p.waitForSelector('.quick'); for (const s of shots) await quick(p, s);
}
export async function quick(p, text, scene = 0) { const i = p.locator('.quick input').nth(scene); await i.fill(text); await i.press('Enter'); }
export const titles = async p => (await project(p)).shots.map(s => s.title);
export const field = (p, name) => p.locator('dialog').getByLabel(name, { exact: true });
/** Picks up `from` by its handle and drops it on `to`. Works with mouse, or touch through raw touch events. */
export async function drag(p, from, to, { after = true, touch = false, axis = 'y' } = {}) {
  const a = await p.locator(`[data-shot="${from}"] .grip`).boundingBox(), b = await p.locator(`[data-shot="${to}"]`).boundingBox(), start = [a.x + a.width / 2, a.y + a.height / 2], end = axis === 'y' ? [b.x + b.width / 2, b.y + b.height * (after ? 0.8 : 0.2)] : [b.x + b.width * (after ? 0.8 : 0.2), b.y + b.height / 2], mid = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2];
  if (!touch) { await p.mouse.move(...start); await p.mouse.down(); await p.mouse.move(...mid); await p.mouse.move(...end); await p.mouse.up(); }
  else { const c = await p.context().newCDPSession(p), at = ([x, y]) => [{ x, y }]; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(start) }); for (const pt of [mid, end, end]) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(pt) }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
  await p.waitForTimeout(80);
}
