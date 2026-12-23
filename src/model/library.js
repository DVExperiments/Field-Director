/* Practice sessions, editing records and portfolio planning. Stored in the shapes v15–v42 wrote,
 * so older backups restore unchanged. */
import { uid, str, isRecord, num } from './util.js';
import { STYLES, EXERCISES } from '../data/practice.js';
import { RECIPES, REVIEW_CHECKS, REVIEW_OUTCOMES } from '../data/editing.js';
import { STAGES, CHANNELS } from '../data/portfolio.js';
import { lensSpec, mountWarning } from './gear.js';

/* ---------- practice ---------- */
export const emptyLab = () => ({ sessions: [], checks: {}, notes: {}, saved: [], recipeReviews: {}, recipeRevision: 17 });
export function normaliseLab(raw) {
  const d = emptyLab();
  if (!isRecord(raw)) return d;
  d.sessions = (Array.isArray(raw.sessions) ? raw.sessions : []).filter(isRecord).map(s => ({
    id: str(s.id) || uid(), name: str(s.name, 'Practice', 300), location: str(s.location, '', 300), camera: str(s.camera, '', 200), lens: str(s.lens, '', 200), reflection: str(s.reflection),
    items: (Array.isArray(s.items) ? s.items : []).filter(a => isRecord(a) && EXERCISES[a.i]).map(a => ({ i: a.i, done: a.done === true, note: str(a.note), ...(isRecord(a.guidance) ? { guidance: { setting: str(a.guidance.setting), notes: (Array.isArray(a.guidance.notes) ? a.guidance.notes : []).filter(n => typeof n === 'string') } } : {}) })),
  }));
  // Checklists from before v17 describe different steps, so they are archived, not shown.
  const checks = isRecord(raw.checks) ? raw.checks : {};
  if (raw.recipeRevision !== 17 && Object.keys(checks).length) d.previousRecipeChecks = checks;
  else for (const [k, v] of Object.entries(checks)) if (RECIPES[k] && Array.isArray(v)) d.checks[k] = v.filter(n => Number.isInteger(n) && n >= 0 && n < RECIPES[k].steps.length);
  if (raw.previousRecipeChecks) d.previousRecipeChecks = raw.previousRecipeChecks;
  d.recipeRevision = 17;
  for (const [k, v] of Object.entries(isRecord(raw.notes) ? raw.notes : {})) if (RECIPES[k] && typeof v === 'string') d.notes[k] = v;
  d.saved = (Array.isArray(raw.saved) ? raw.saved : []).filter(i => RECIPES[i]);
  for (const [k, r] of Object.entries(isRecord(raw.recipeReviews) ? raw.recipeReviews : {})) if (RECIPES[k] && isRecord(r)) d.recipeReviews[k] = normaliseReview(r);
  return d;
}
export const REVIEW_FIELDS = [['version', 'darktable version'], ['camera', 'Camera and lens'], ['file', 'RAW filename'], ['transform', 'Display transform'], ['second', 'Result on a second RAW']];
export function normaliseReview(r = {}) {
  const out = { notes: str(r.notes, '', 4000), outcome: REVIEW_OUTCOMES.includes(r.outcome) ? r.outcome : REVIEW_OUTCOMES[0], checks: (Array.isArray(r.checks) ? r.checks : []).filter(n => Number.isInteger(n) && n >= 0 && n < REVIEW_CHECKS.length) };
  for (const [k] of REVIEW_FIELDS) out[k] = str(r[k], '', 4000);
  return out;
}

export const DEFAULT_PREFS = { minutes: 60, setting: 'any', light: 'daylight', support: false, people: false, night: false, goal: 'variety' };
const GOALS = { action: [0, 3, 4, 18, 21], light: [1, 5, 9, 17, 22, 25], composition: [2, 6, 7, 8, 10, 11, 12, 13, 14, 15, 19, 20, 23] };
export function eligible(p) {
  return EXERCISES.map((x, i) => i).filter(i => {
    const x = EXERCISES[i], n = x.needs;
    return x.minutes <= p.minutes && (p.setting === 'any' || n.includes(p.setting)) && (!n.includes('tripod') || p.support) && (!n.includes('people') || p.people) && (!n.includes('night') || p.night)
      && (!GOALS[p.goal] || GOALS[p.goal].includes(i)) && (!['technical', 'creative'].includes(p.goal) || x.focus === p.goal);
  });
}
/** Fill the time budget, preferring styles not used yet. */
export function buildPlan(p, random = Math.random) {
  let pool = eligible(p), left = p.minutes; const out = [], styles = new Set();
  for (;;) {
    pool = pool.filter(i => !out.includes(i) && EXERCISES[i].minutes <= left);
    if (!pool.length) return out;
    const fresh = pool.filter(i => !styles.has(EXERCISES[i].style)), from = fresh.length ? fresh : pool, i = from[Math.floor(random() * from.length)];
    out.push(i); styles.add(EXERCISES[i].style); left -= EXERCISES[i].minutes;
  }
}
export function practised(lab) { const n = STYLES.map(() => 0); for (const s of lab.sessions) for (const a of s.items) if (a.done) n[EXERCISES[a.i].style]++; return n; }
/** One exercise, biased to styles practised least and avoiding recent draws. */
export function drawChallenge(p, lab, recent = [], random = Math.random) {
  const all = eligible(p); if (!all.length) return -1;
  let pool = all.filter(i => !recent.includes(i)); if (!pool.length) pool = all;
  const n = practised(lab), min = Math.min(...pool.map(i => n[EXERCISES[i].style]));
  pool = pool.filter(i => n[EXERCISES[i].style] === min);
  return pool[Math.floor(random() * pool.length)];
}
/** Adapt an exercise's settings to the lens actually chosen. */
export function advise(i, camera, lens, p = DEFAULT_PREFS) {
  const l = lensSpec(lens), notes = []; let setting = EXERCISES[i].settings;
  const mount = mountWarning(camera, lens); if (mount) notes.push(mount);
  if (l.ap) {
    setting = setting.replace(/f\/(\d+(?:\.\d+)?)(?:[–-](\d+(?:\.\d+)?))?/g, (m, a, b) => { const lo = Math.max(+a, l.ap), hi = Math.max(b ? +b : +a, lo); return 'f/' + lo + (hi > lo ? '–' + hi : ''); });
    if (l.variable) notes.push('Your lens gets slower as you zoom in, so this uses its slower limit.');
  }
  if ([5, 16].includes(i) && l.min > 35) notes.push('Not a wide lens: step back, or compose tighter details.');
  if (i === 18 && l.max && l.max < 150) notes.push('Short reach for wildlife: show the animal in its habitat instead of approaching.');
  if ([2, 8, 14].includes(i)) notes.push('Mind the minimum focus distance. A modest crop beats a soft frame.');
  if (p.light === 'dim') notes.push('Dim light: open the aperture and raise ISO. Keep the shutter fast if the subject moves.');
  if (p.setting === 'gym') notes.push('Shoot a test frame for LED flicker and banding.');
  return { setting, notes };
}

/* ---------- portfolio ---------- */
export const emptyPortfolio = () => ({ goal: '', collections: [], posts: [], entries: [] });
export function normalisePortfolio(raw) {
  const d = emptyPortfolio();
  if (!isRecord(raw)) return d;
  const S = (o, keys) => Object.fromEntries(keys.map(k => [k, str(o[k])]));
  d.goal = str(raw.goal);
  d.collections = (Array.isArray(raw.collections) ? raw.collections : []).filter(isRecord).map(c => ({ ...S(c, ['name', 'brief', 'location', 'deliverables', 'notes']), id: str(c.id) || uid(), style: Number.isInteger(c.style) && STYLES[c.style] ? c.style : -1, status: STAGES.includes(c.status) ? c.status : STAGES[0], mood: (Array.isArray(c.mood) ? c.mood : []).filter(m => isRecord(m) && (typeof m.photo === 'string' || num(m.photo, 0) > 0)).slice(0, 12).map(m => ({ photo: m.photo, note: str(m.note) })) }));
  d.posts = (Array.isArray(raw.posts) ? raw.posts : []).filter(isRecord).map(p => ({ ...S(p, ['collection', 'title', 'date', 'caption', 'files']), id: str(p.id) || uid(), channel: CHANNELS.includes(p.channel) ? p.channel : CHANNELS[0], status: STAGES.includes(p.status) ? p.status : STAGES[0] }));
  d.entries = (Array.isArray(raw.entries) ? raw.entries : []).filter(isRecord).map(e => ({ ...S(e, ['date', 'title', 'notes', 'next']), id: str(e.id) || uid() }));
  return d;
}

/* ---------- darktable styles ---------- */
export function parseStyle(xml) {
  if (typeof xml !== 'string' || xml.length > 500000 || /<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error('This style file is too large or uses features that are not allowed.');
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.querySelector('parsererror') || doc.documentElement.localName !== 'darktable_style') throw new Error('This is not a darktable style file.');
  const name = doc.querySelector('darktable_style > info > name')?.textContent.trim(), plugins = [...doc.querySelectorAll('darktable_style > style > plugin')];
  if (!name || !plugins.length || plugins.some(p => !p.querySelector('operation')?.textContent.trim())) throw new Error('This style has no name or no modules.');
  return { name: name.slice(0, 160), modules: plugins.map(p => p.querySelector('operation').textContent.trim()).slice(0, 100) };
}
export const normaliseStyles = raw => (Array.isArray(raw) ? raw : []).filter(s => isRecord(s) && typeof s.xml === 'string' && typeof s.name === 'string').slice(0, 100).map(s => ({ id: str(s.id) || uid(), name: str(s.name, '', 160), file: str(s.file, 'style.dtstyle', 200), xml: s.xml, recipe: RECIPES[s.recipe] ? s.recipe : -1, modules: (Array.isArray(s.modules) ? s.modules : []).filter(m => typeof m === 'string') }));
