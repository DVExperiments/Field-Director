/* Reusable equipment: inventory, kits, catalogue search and compatibility hints. */
import { uid, str, isRecord, httpsUrl, safeId } from './util.js';
import { normaliseGear, GEAR_KINDS } from './schema.js';
import { CATALOGUE, COMMONS_PHOTOS } from '../data/catalogue.js';
import { CAMERA_PROFILES, LENS_PROFILES } from '../data/profiles.js';

export const GEAR_SCHEMA = 2;
export const PALETTE = ['#ff916e', '#80b8ee', '#91d4b0', '#bba5eb', '#f6c46c', '#e38cb7', '#78cbd1', '#b7bbc5'];
export const KIND_LABEL = { camera: 'Camera', lens: 'Lens', audio: 'Audio', lighting: 'Lighting', support: 'Support', other: 'Other' };
export const KIND_PLURAL = { camera: 'Cameras', lens: 'Lenses', audio: 'Audio', lighting: 'Lighting', support: 'Support', other: 'Other' };
const CATEGORY_KIND = { Lenses: 'lens', Audio: 'audio', Lighting: 'lighting', Stabilisation: 'support', 'Rigs & accessories': 'support' };
export const kindOf = category => (/cameras$/.test(category) ? 'camera' : CATEGORY_KIND[category] || 'other');

/** "+" is meaningful: VideoMic Pro and VideoMic Pro+ are different products. */
export const nameKey = name => String(name).normalize('NFKD').toLowerCase().replace(/α/g, 'a').replace(/\+/g, 'plus').replace(/[^a-z0-9]+/g, '');
const words = s => String(s).toLowerCase().replace(/\+/g, 'plus').replace(/(\d)\s*-\s*(\d)/g, '$1 $2').replace(/[^a-z0-9.]+/g, ' ').trim();

export const emptyGear = () => ({ schema: GEAR_SCHEMA, items: [], kits: [], wishlist: [], custom: [], photos: {} });

export function normaliseGearStore(raw) {
  const g = emptyGear();
  if (!isRecord(raw)) return g;
  // v11–v42 kept cameras apart from everything else.
  const legacy = Array.isArray(raw.cameras);
  const items = legacy ? [...raw.cameras.map(c => ({ ...c, kind: 'camera' })), ...(Array.isArray(raw.items) ? raw.items : [])] : raw.items;
  const seen = new Set();
  g.items = (Array.isArray(items) ? items : []).map(i => normaliseGear(i)).filter(i => i && !seen.has(i.id) && seen.add(i.id));
  g.items.forEach((item, i) => { item.colour ||= PALETTE[i % PALETTE.length]; });
  g.kits = (Array.isArray(raw.kits) ? raw.kits : []).filter(k => isRecord(k) && str(k.name)).map(k => ({ id: safeId(k.id) ? k.id : uid(), name: str(k.name, '', 160), itemIds: (Array.isArray(k.itemIds) ? k.itemIds : []).filter(id => seen.has(id)) }));
  g.wishlist = [...new Set((Array.isArray(raw.wishlist) ? raw.wishlist : []).filter(x => typeof x === 'string'))];
  g.custom = (Array.isArray(raw.custom) ? raw.custom : []).map(cleanRecord).filter(Boolean);
  g.photos = Object.fromEntries(Object.entries(isRecord(raw.photos) ? raw.photos : {}).map(([k, v]) => [k, cleanPhoto(v)]).filter(([, v]) => v));
  return g;
}
export function cleanPhoto(v) {
  if (!isRecord(v)) return null;
  const src = httpsUrl(v.src || v.image);
  return src ? { src, source: httpsUrl(v.source || v.photoSource), credit: str(v.credit || v.photoCredit, '', 200), licence: httpsUrl(v.licence || v.photoLicense) } : null;
}
/** One row of an imported catalogue file. Accepts the v12–v42 import format. */
export function cleanRecord(x) {
  if (!isRecord(x) || !str(x.name).trim()) return null;
  const kind = GEAR_KINDS.includes(x.kind) ? x.kind : kindOf(str(x.category));
  return { name: str(x.name).trim().slice(0, 160), brand: str(x.brand, '', 80) || str(x.name).split(' ')[0], category: str(x.category, '', 80) || 'Other', kind, mount: str(x.mount, '', 80), spec: str(x.spec, '', 300), rates: Array.isArray(x.rates) ? x.rates.map(Number).filter(Number.isFinite) : [], photo: cleanPhoto(x.photo || x) , custom: true };
}

/* ---------- catalogue ---------- */
let built = null, builtFrom = null;
/** Bundled index plus the user's imported rows, de-duplicated and pre-indexed for search. */
export function catalogue(custom = []) {
  if (built && builtFrom === custom) return built;
  const seen = new Set(), rows = [];
  const push = r => { const key = nameKey(r.name); if (!key || seen.has(key)) return; seen.add(key); rows.push({ ...r, key, hay: ' ' + words([r.name, r.brand, r.category, r.mount, r.spec, r.kind === 'lens' ? 'lens' : ''].join(' ')) + ' ' }); };
  custom.forEach(push);
  for (const [category, brand, mount, names] of CATALOGUE) for (const name of names) push({ name, brand, category, kind: kindOf(category), mount, spec: '', rates: [] });
  rows.sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name, undefined, { numeric: true }));
  builtFrom = custom;
  return (built = rows);
}
/** Every word must appear. Whole-word and name-start matches rank first. */
export function searchCatalogue(rows, { q = '', category = 'All', brand = 'All', mount = 'All' } = {}) {
  const terms = words(q).split(' ').filter(Boolean), out = [];
  for (const r of rows) {
    if (category !== 'All' && r.category !== category || brand !== 'All' && r.brand !== brand || mount !== 'All' && r.mount !== mount) continue;
    let score = 0, ok = true;
    for (const t of terms) { const i = r.hay.indexOf(t); if (i < 0) { ok = false; break; } if (r.hay.includes(' ' + t + ' ')) score += 3; else if (r.hay.includes(' ' + t)) score += 1; }
    if (ok) out.push([score, r]);
  }
  return (terms.length ? out.sort((a, b) => b[0] - a[0]) : out).map(x => x[1]);
}
export const facet = (rows, key) => [...new Set(rows.map(r => r[key]).filter(Boolean))].sort();
export const photoFor = (name, photos = {}) => photos[nameKey(name)] || COMMONS_PHOTOS[String(name).toLowerCase()] || null;

/** Inventory entry from a catalogue row. Rates come only from a sourced profile or the imported row. */
export function fromCatalogue(row, count = 0, photos = {}) {
  const profile = row.kind === 'camera' ? cameraProfile(row) : null, photo = row.photo || photoFor(row.name, photos);
  return normaliseGear({ kind: row.kind, name: row.name, mount: row.mount, spec: row.spec, rates: profile ? [...new Set(profile.modes.flatMap(m => m.fps))] : row.rates, resolution: profile ? [...new Set(profile.modes.map(m => m.res))].join(', ') : '', colour: PALETTE[count % PALETTE.length], ...(photo ? { photo } : {}) });
}

/* ---------- hints ---------- */
export const cameraProfile = g => { const k = nameKey(g?.name || ''); return CAMERA_PROFILES.find(p => p.aliases.some(a => nameKey(a) === k)) || null; };
export const lensProfile = g => { const k = nameKey(`${g?.name || ''} ${g?.spec || ''}`); return /tamron/.test(k) && (/a063/.test(k) || (/2875/.test(k) && /g2/.test(k))) ? LENS_PROFILES[0] : null; };

/** Focal range and the slowest maximum aperture, read from the product name. */
export function lensSpec(g) {
  const p = lensProfile(g);
  if (p) return { min: p.min, max: p.max, ap: p.ap, variable: false };
  const t = `${g?.name || ''} ${g?.spec || ''}`;
  const f = t.match(/(\d+(?:\.\d+)?)\s*(?:[-–—]\s*(\d+(?:\.\d+)?))?\s*mm\b/i), a = t.match(/\bf\s*\/?\s*(\d+(?:\.\d+)?)(?:\s*[-–—]\s*(\d+(?:\.\d+)?))?/i);
  return { min: f ? +f[1] : null, max: f ? +(f[2] || f[1]) : null, ap: a ? Math.max(+a[1], +(a[2] || a[1])) : null, variable: !!a?.[2] };
}
export function mountOf(g) {
  if (!g) return '';
  return g.mount || cameraProfile(g)?.mount || `${g.name} ${g.spec}`.match(/\b(?:Sony E|Nikon [FZ]|Canon (?:RF|EF-M|EF-S|EF)|Fujifilm X|Micro Four Thirds|L-mount)\b/i)?.[0] || '';
}
/** null when there is nothing useful to say. */
export function mountWarning(camera, lens) {
  const a = mountOf(camera).toLowerCase(), b = mountOf(lens).toLowerCase();
  if (!a || !b || a === b || a === 'canon ef-s' && b === 'canon ef') return null;
  if (a === 'canon ef' && b === 'canon ef-s') return 'EF-S lenses only fit Canon’s APS-C bodies.';
  return `${mountOf(lens)} lens on a ${mountOf(camera)} body: you’ll need an adapter.`;
}
/** Is the focal length typed on a shot possible with the lens? */
export function focalWarning(shot, lens) {
  const n = parseFloat(shot.focal), l = lensSpec(lens);
  return lens && n && l.min !== null && (n < l.min - 0.5 || n > l.max + 0.5) ? `This lens covers ${l.min === l.max ? l.min : `${l.min}–${l.max}`}mm.` : null;
}
