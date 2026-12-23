/* Templates and presets: saving from where you are, using where you need them, and one place to look after them. */
import { html, useState, useEffect } from '../ui/html.js';
import { go } from '../ui/router.js';
import { Button, FileButton, Menu, Sheet, Field, Text, Num, Select, Check, Empty, ShotImage, download, confirm } from '../ui/parts.js';
import { Icon } from '../ui/icons.js';
import { reveal } from '../ui/reveal.js';
import { state, edit, undo, toast, changed, saveResource, removeResource, useResource, usedResource, importResources, loadPictures, resourceImages } from '../store/store.js';
import * as M from '../model/project.js';
import * as R from '../model/resources.js';
import { blankProject } from '../model/schema.js';
import { readFile, fileSlug, MAX_FILE } from '../model/transfer.js';
import { SHOT_TYPES, RATES, WHITE_BALANCE, MOVES, inferType } from '../data/shots.js';
import { clone, uid, plural, nowISO } from '../model/util.js';

const names = () => state.resources.map(r => r.name), categories = () => [...new Set(state.resources.map(r => r.category).filter(Boolean))].sort();
export const everyResource = () => [...state.resources, ...R.BUILT_IN];
const Category = ({ value, onValue }) => html`<${Field} label="Category" hint="Optional, for example Weddings"><${Text} value=${value} maxlength="80" list="template-categories" onValue=${onValue} /><//><datalist id="template-categories">${categories().map(c => html`<option value=${c} />`)}</datalist>`;
const toSource = r => R.equipmentFor(r, state.gear);
/** "Uses your Sony A7 IV. To source: Slider." */
export function EquipmentLine({ r }) { const e = toSource(r); return html`${e.owned.length > 0 && html`<small>You own ${e.owned.join(', ')}</small>`}${e.source.length > 0 && html`<small class="warn-text">To source: ${e.source.join(', ')}</small>`}${e.missingKits.length > 0 && html`<small class="warn-text">Kit no longer saved: ${e.missingKits.join(', ')}</small>`}`; }

/* ---------- using ---------- */
export const added = (r, report) => { const n = toSource(r).source.length; return `Added “${r.name}”: ${plural(report.shotIds.length, 'shot')}${n ? `. ${plural(n, 'item')} to source` : ''}${report.missingKits.length ? `. Kit not found: ${report.missingKits.join(', ')}` : ''}`; };
/** Add to the open project and say what happened. */
export function apply(r, options) { const report = useResource(r, options); if (report) toast(added(r, report), { label: 'Undo', run: undo }); return report; }
export function applyPreset(p, all, r, { quiet } = {}) {
  const ids = all.filter(id => R.presetFits(r.preset, M.findShot(p, id).media)); if (!ids.length) { toast(`“${r.name}” is for ${r.preset.media === 'photo' ? 'photographs' : 'video'}, so nothing changed.`); return ''; }
  const s = M.findShot(p, ids[0]), what = R.presetChanges(s, r.preset), warn = [...new Set(ids.flatMap(id => R.presetWarnings(p, M.findShot(p, id), r.preset)))];
  edit(d => ids.forEach(id => M.updateShot(d, id, R.presetPatch(M.findShot(d, id), r.preset)))); usedResource(r);
  const text = `“${r.name}” set ${what}${all.length > 1 ? ` on ${plural(ids.length, 'shot')}` : ''}${warn.length ? `. Check: ${warn.join('; ')}` : ''}`;
  if (!quiet) toast(text, { label: 'Undo', run: undo }); return text;
}
const presets = media => R.searchResources(state.resources, { kind: 'camera' }).filter(r => (!media || R.presetFits(r.preset, media)) && !R.presetEmpty(r.preset));
/** Presets for this kind of shot (or any, without `media`), with those saved for the chosen camera first. */
export function PresetSelect({ media, camera = '', placeholder = 'Apply a preset', onPick, ...rest }) {
  const list = presets(media), other = r => r.preset.camera && camera && r.preset.camera.toLowerCase() !== camera.toLowerCase(), line = r => [r.id, `${r.name} (${R.presetSummary(r.preset)})`]; if (!list.length) return null;
  const mine = list.filter(r => !other(r)), rest2 = list.filter(other);
  return html`<select aria-label="Apply a camera preset" ...${rest} value="" onChange=${e => { const r = list.find(x => x.id === e.currentTarget.value); e.currentTarget.value = ''; if (r) onPick(r); }}><option value="">${placeholder}</option>${mine.map(line).map(([v, l]) => html`<option key=${v} value=${v}>${l}</option>`)}${rest2.length > 0 && html`<optgroup label="Saved for another camera">${rest2.map(line).map(([v, l]) => html`<option key=${v} value=${v}>${l}</option>`)}</optgroup>`}</select>`;
}
/** A list to pick from inside another window. */
export function TemplateRows({ list, onPick, verb = 'Add' }) {
  return html`<ul class="rows templates">${list.map(r => html`<li key=${r.id}><button type="button" class="grow plainbtn" aria-label=${`${verb} ${r.name}`} onClick=${() => onPick(r)}><b>${r.fav && html`<${Icon} name="star" filled />`}${r.name}</b><small>${[r.builtin ? 'Built in' : r.category, R.describe(r)].filter(Boolean).join(' · ')}</small><${EquipmentLine} r=${r} /></button></li>`)}</ul>`;
}

/* ---------- saving from context ---------- */
let saving = null, opened = 0;
/** openSave({ kind, p, sceneId, shotIds, name }) or openSave({ kind: 'camera', preset, name }) */
export function openSave(o) { saving = { ...o, key: ++opened }; changed(); }
export const SaveHost = () => (saving ? html`<${SaveSheet} key=${saving.key} o=${saving} />` : null);
function SaveSheet({ o }) {
  const camera = o.kind === 'camera', [name, setName] = useState(o.name || ''), [category, setCategory] = useState(''), [include, setInclude] = useState(R.defaultInclude(o.kind)), [kits, setKits] = useState([]), [replace, setReplace] = useState(''), [sceneId, setScene] = useState(o.sceneId || o.p?.scenes[0].id);
  const close = () => { saving = null; changed(); }, old = state.resources.filter(r => r.kind === o.kind), target = old.find(r => r.id === replace), content = camera ? null : R.capture(o.p, o.kind, { sceneId, shotIds: o.shotIds, include }), empty = !camera && o.kind !== 'project' && !content.shots.length;
  const save = async () => {
    if (!name.trim() || empty) return;
    if (target && !await confirm(`Replace “${target.name}”?`, 'Its contents are swapped for what you are saving now. Projects already made from it stay as they are.', 'Replace', true)) return;
    const kitRefs = state.gear.kits.filter(k => kits.includes(k.id)).map(k => ({ id: k.id, name: k.name })), body = camera ? { preset: o.preset } : { content, kits: kitRefs };
    const r = saveResource(target ? { ...target, name, category: category || target.category, ...body } : R.newResource(o.kind, name, { category, ...body })); close();
    toast(`Saved “${r.name}”`, { label: 'Open', run: () => go('library/templates', { edit: r.id }) });
  };
  return html`<${Sheet} title=${{ project: 'Save as project template', scene: 'Save as scene template', set: 'Save as shot set', shot: 'Save as shot template', camera: 'Save camera preset' }[o.kind]} size="small" onClose=${close} footer=${html`<${Button} onClick=${close}>Cancel<//><${Button} kind="primary" disabled=${!name.trim() || empty} onClick=${save}>${target ? 'Replace' : 'Save'}<//>`}>
    <${Field} label="Name"><input type="text" value=${name} maxlength="160" onInput=${e => setName(e.currentTarget.value)} onKeyDown=${e => { if (e.key === 'Enter') { e.preventDefault(); save(); } }} /><//>
    ${camera ? html`<p>${R.presetSummary(o.preset)}</p>${o.preset.camera && html`<p class="muted">Saved for ${[o.preset.camera, o.preset.lens].filter(Boolean).join(' with ')}. It can be used with any camera.</p>`}` : html`
      ${o.kind === 'scene' && !o.sceneId && html`<${Field} label="Scene"><${Select} value=${sceneId} options=${o.p.scenes.map(s => [s.id, s.name])} onValue=${v => { setScene(v); setName(M.findScene(o.p, v).name); }} /><//>`}
      <p class="muted">${empty ? 'This scene has no shots to save yet.' : [o.kind === 'project' && plural(content.scenes.length, 'scene'), plural(content.shots.length, 'shot'), content.gear.length > 0 && plural(content.gear.length, 'item') + ' of equipment'].filter(Boolean).join(', ')}</p>
      <fieldset><legend>Include</legend>${R.includeFor(o.kind).filter(([k]) => k !== 'order' || o.p.shootOrder).map(([k, l]) => html`<${Check} key=${k} checked=${include.includes(k)} onValue=${v => setInclude(v ? [...include, k] : include.filter(x => x !== k))}>${l}<//>`)}</fieldset><p class="muted">Captured ticks, takes, interview people, packing and the project’s name are never saved.</p>
      ${state.gear.kits.length > 0 && ['project', 'scene'].includes(o.kind) && html`<${KitChecks} value=${kits} onValue=${setKits} />`}`}
    <${Category} value=${category} onValue=${setCategory} />
    ${old.length > 0 && html`<${Field} label="Save as"><${Select} value=${replace} options=${[['', 'A new one'], ...old.map(r => [r.id, `Replace “${r.name}”`])]} onValue=${v => { setReplace(v); const r = old.find(x => x.id === v); if (r) { setName(r.name); setKits((r.kits || []).map(k => k.id)); } }} /><//>`}<//>`;
}
const KitChecks = ({ value, onValue }) => html`<fieldset><legend>Equipment kits to bring</legend>${state.gear.kits.map(k => html`<${Check} key=${k.id} checked=${value.includes(k.id)} onValue=${v => onValue(v ? [...value, k.id] : value.filter(x => x !== k.id))}>${k.name} (${k.itemIds.length})<//>`)}</fieldset>`;

/* ---------- looking after them ---------- */
export async function importTemplates(file) {
  if (file.size > MAX_FILE) throw new Error('This file is larger than 64 MB.'); let raw; try { raw = JSON.parse(await file.text()); } catch { throw new Error('This file is not readable. Nothing was changed.'); }
  const read = readFile(raw), data = read.kind === 'resources' ? read.data : read.resources; if (!data) throw new Error('There are no templates in this file. Import projects from Projects, and backups from Settings.'); await bringIn(data);
}
export async function bringIn(data) { const n = await importResources(data); go('library/templates'); toast([`Added ${plural(n.added, 'template')}`, n.same && `${n.same} you already have`, data.skipped?.length && `${data.skipped.length} unreadable`].filter(Boolean).join(', ')); }
const exportThese = async (list, name) => download(fileSlug(name) + '-templates.json', JSON.stringify(R.resourceFile(list, await resourceImages(list))));
const blank = kind => ({ id: uid(), rev: 0, kind, name: '', category: '', notes: '', fav: false, used: '', created: nowISO(), updated: nowISO(), ...(kind === 'camera' ? { preset: R.normalisePreset({}) } : { kits: [], content: blankProject('Part') }) });

export function Templates({ p, route }) {
  const [q, setQ] = useState(''), [kind, setKind] = useState('all'), [category, setCategory] = useState('all'), [draft, setDraft] = useState(null), [using, setUsing] = useState(null), all = everyResource(), list = R.searchResources(all, { q, kind, category }), mine = state.resources, editing = draft || mine.find(r => r.id === route.q.edit);
  useEffect(() => { loadPictures(mine.flatMap(r => r.content?.shots.slice(0, 1).map(s => s.imageId) || []).filter(Boolean)); }, [mine.length]);
  const use = r => {
    if (r.kind === 'project') return go('projects', { new: 1, from: r.id });
    if (!p) return toast('Open a project first, then add this to it.');
    if (r.kind === 'scene') { const x = apply(r); go('plan/shots'); return reveal(x.sceneIds[0]); }
    return setUsing(r);
  };
  const menu = r => [r.kind === 'project' && p && [`Add its scenes to ${p.name}`, () => { const x = apply(r); go('plan/shots'); reveal(x.sceneIds[0]); }], !r.builtin && ['Edit', () => setDraft(r)], !r.builtin && [r.fav ? 'Remove from favourites' : 'Add to favourites', () => saveResource({ ...r, fav: !r.fav })], [r.builtin ? 'Make a copy you can edit' : 'Duplicate', () => { const c = saveResource(R.editableCopy(r, names())); toast(`Created “${c.name}”`, { label: 'Edit', run: () => go('library/templates', { edit: c.id }) }); reveal(c.id); }], !r.builtin && ['Export', () => exportThese([r], r.name)], !r.builtin && ['Delete', () => removeResource(r.id), { danger: true }]];
  const create = [['Camera preset', () => setDraft(blank('camera'))], ['Empty scene template', () => setDraft(blank('scene'))], p && ['From your open project'], p && ['Save the whole project', () => openSave({ kind: 'project', p, name: p.name })], p?.shots.length > 0 && ['Save one of its scenes', () => openSave({ kind: 'scene', p, name: p.scenes[0].name })]];
  return html`<div class="page-head"><p class="muted grow">Save something once and start from it next time. Projects never change when a template does.</p><div class="row"><${FileButton} icon="share" accept=".json,application/json" onFile=${importTemplates}>Import<//>${mine.length > 0 && html`<${Button} onClick=${() => exportThese(list.filter(r => !r.builtin), 'my')} disabled=${!list.some(r => !r.builtin)}>Export ${q || kind !== 'all' || category !== 'all' ? 'these' : 'all'}<//>`}<${Menu} icon="plus" text="New" label="New template" items=${create} /></div></div>
    <div class="find wide"><label class="search"><${Icon} name="search" /><input type="search" aria-label="Search templates and presets" placeholder="Search templates and presets" value=${q} onInput=${e => setQ(e.currentTarget.value)} /></label><${Select} aria-label="Kind" value=${kind} options=${[['all', 'Every kind'], ...Object.entries(R.KIND_PLURAL)]} onValue=${setKind} /><${Select} aria-label="Category" value=${category} options=${[['all', 'Yours and built in'], ['mine', 'Yours'], ['built-in', 'Built in'], ...(mine.some(r => r.fav) ? [['fav', 'Favourites']] : []), ...categories()]} onValue=${setCategory} /></div>
    ${!mine.length && !q && kind === 'all' && category === 'all' && html`<div class="starter"><h2>Save your own as you work</h2><p>Look for “Save as template” in the ••• menu of a project, scene or shot, and “Save as preset” beside camera settings.</p></div>`}
    ${list.length ? html`<ul class="kit-grid templates">${list.map(r => { const first = r.content?.shots[0]; return html`<li class="panel" key=${r.id} data-at=${r.id}><header class="scene-head"><span class="thumb">${first ? html`<${ShotImage} shot=${first} />` : r.builtin ? html`<${ShotImage} shot=${{ type: r.template.shots[0][0] }} />` : html`<${Icon} name="camera" />`}</span><div class="grow"><h3>${r.fav && html`<${Icon} name="star" filled />`}${r.name}</h3><small>${[R.KINDS[r.kind], r.builtin ? 'Built in' : r.category].filter(Boolean).join(' · ')}</small></div><${Menu} label=${'Actions for ' + r.name} items=${menu(r)} /></header><p>${R.describe(r)}</p>${r.kind !== 'camera' && r.kind !== 'shot' && html`<p class="muted">${R.shotNames(r).slice(0, 4).join(', ')}${R.shotNames(r).length > 4 ? ` and ${R.shotNames(r).length - 4} more` : ''}</p>`}${r.notes && html`<p class="muted">${r.notes}</p>`}<${EquipmentLine} r=${r} /><div class="row"><${Button} small onClick=${() => use(r)}>${r.kind === 'project' ? 'Start a project' : r.kind === 'camera' ? 'Apply to shots' : 'Add to project'}<//></div></li>`; })}</ul>` : html`<${Empty} title="Nothing matches">Try fewer words or another kind.<//>`}
    ${editing && html`<${Editor} key=${editing.id} r=${editing} onClose=${() => { setDraft(null); if (route.q.edit) go('library/templates', {}, { replace: true }); }} />`}
    ${using && p && (using.kind === 'camera' ? html`<${PresetForMany} p=${p} r=${using} onClose=${() => setUsing(null)} />` : html`<${ChooseScene} p=${p} r=${using} onClose=${() => setUsing(null)} />`)}`;
}
function ChooseScene({ p, r, onClose }) {
  const [scene, set] = useState(p.scenes.at(-1).id);
  return html`<${Sheet} title=${`Add “${r.name}”`} size="small" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Cancel<//><${Button} kind="primary" onClick=${() => { const x = apply(r, { into: scene }); onClose(); go('plan/shots'); reveal(x.shotIds[0]); }}>Add ${plural(r.content.shots.length, 'shot')}<//>`}><p>${R.shotNames(r).join(', ')}</p><${EquipmentLine} r=${r} /><${Field} label=${'Scene in ' + p.name}><${Select} value=${scene} options=${p.scenes.map(s => [s.id, s.name])} onValue=${set} /><//><//>`;
}
function PresetForMany({ p, r, onClose }) {
  const [scope, set] = useState('left'), fits = p.shots.filter(s => R.presetFits(r.preset, s.media)), pick = v => fits.filter(s => (v === 'all' ? true : v === 'left' ? !s.done : s.sceneId === v)).map(s => s.id), ids = pick(scope), warn = [...new Set(ids.flatMap(id => R.presetWarnings(p, M.findShot(p, id), r.preset)))];
  return html`<${Sheet} title=${`Apply “${r.name}”`} size="small" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Cancel<//><${Button} kind="primary" disabled=${!ids.length || R.presetEmpty(r.preset)} onClick=${() => { applyPreset(p, ids, r); onClose(); }}>Apply to ${plural(ids.length, 'shot')}<//>`}><${Field} label=${'Shots in ' + p.name}><${Select} value=${scope} onValue=${set} options=${[['left', 'Every uncaptured shot'], ['all', 'Every shot'], ...p.scenes.map(s => [s.id, s.name])].map(([v, l]) => [v, `${l} (${pick(v).length})`])} /><//>${ids.length > 0 && html`<p>Changes ${R.presetChanges(M.findShot(p, ids[0]), r.preset)}. Everything else on the shots stays the same.</p>`}${warn.map(w => html`<p class="warn-text" key=${w}>Check: ${w}.</p>`)}<//>`;
}

/* ---------- editing one ---------- */
function Editor({ r, onClose }) {
  const [opening] = useState(r), [d, setD] = useState(() => clone(r)), [text, setText] = useState(''), before = JSON.stringify(opening), dirty = JSON.stringify(d) !== before, set = fn => setD(x => { const c = clone(x); fn(c); return c; }), c = d.content, fresh = !state.resources.some(x => x.id === r.id), valid = d.name.trim() && (d.kind === 'camera' ? !R.presetEmpty(d.preset) : d.kind === 'project' || c.shots.length);
  const close = async () => { if (dirty && !await confirm('Discard your changes?', 'This template goes back to how it was.', 'Discard', true)) return; onClose(); }, save = () => {
    // Changed in another tab since this opened: keep that version and add this one beside it.
    const now = state.resources.find(x => x.id === d.id), clash = now && now.updated !== opening.updated, x = saveResource(clash ? { ...R.copyResource(d), name: d.name + ' (edited in another tab)' } : d);
    onClose(); toast(clash ? 'This was changed in another tab. Both versions were kept.' : `Saved “${x.name}”`); reveal(x.id);
  };
  const add = e => { e.preventDefault(); const title = text.trim(); if (!title) return; set(x => { M.addShot(x.content, { title, type: inferType(title) }); }); setText(''); };
  return html`<${Sheet} title=${fresh ? `New ${R.KINDS[d.kind].toLowerCase()}${d.kind === 'camera' ? '' : ' template'}` : `Edit ${R.KINDS[d.kind].toLowerCase()}${d.kind === 'camera' ? '' : ' template'}`} size="drawer" onClose=${close} footer=${html`<${Button} onClick=${close}>Cancel<//><span class="grow"></span><${Button} kind="primary" disabled=${!valid || (!dirty && !fresh)} onClick=${save}>Save<//>`}>
    <${Field} label="Name"><${Text} value=${d.name} maxlength="160" onValue=${v => set(x => { x.name = v; })} /><//><${Category} value=${d.category} onValue=${v => set(x => { x.category = v; })} />
    ${d.kind === 'camera' ? html`<${PresetFields} x=${d.preset} set=${patch => set(y => { Object.assign(y.preset, patch); })} />` : html`${d.kind === 'project' && html`<fieldset><legend>Scenes</legend>${c.scenes.map((s, i) => html`<${Text} key=${s.id} aria-label=${`Scene ${i + 1} name`} value=${s.name} maxlength="160" onValue=${v => set(x => { x.content.scenes[i].name = v; })} />`)}</fieldset>`}
      <fieldset><legend>Shots</legend><ol class="edit-shots">${c.shots.map((s, i) => html`<li key=${s.id}><${Text} aria-label=${`Shot ${i + 1} name`} value=${s.title} maxlength="300" onValue=${v => set(x => { x.content.shots[i].title = v; })} /><${Select} aria-label=${`Shot ${i + 1} type`} value=${s.type} options=${SHOT_TYPES.map(t => [t.id, t.name])} onValue=${v => set(x => M.updateShot(x.content, s.id, { type: v }))} /><div class="row"><${Button} small kind="ghost" icon="up" label=${`Move ${s.title} earlier`} disabled=${!M.canNudge(c, s.id, -1)} onClick=${() => set(x => M.nudgeShot(x.content, s.id, -1))} /><${Button} small kind="ghost" icon="down" label=${`Move ${s.title} later`} disabled=${!M.canNudge(c, s.id, 1)} onClick=${() => set(x => M.nudgeShot(x.content, s.id, 1))} /><${Button} small kind="ghost" icon="x" label=${`Remove ${s.title}`} onClick=${() => set(x => M.removeShots(x.content, [s.id]))} /><small class="grow">${[M.settingsSummary(s), s.essential && 'Essential'].filter(Boolean).join(' · ')}</small></div></li>`)}</ol></fieldset>
      ${d.kind !== 'shot' && html`<form class="inline" onSubmit=${add}><input type="text" aria-label="New shot" placeholder="Add a shot" value=${text} maxlength="300" onInput=${e => setText(e.currentTarget.value)} /><${Button} type="submit" disabled=${!text.trim()}>Add<//></form>`}
      ${['project', 'scene'].includes(d.kind) && state.gear.kits.length > 0 && html`<${KitChecks} value=${d.kits.map(k => k.id)} onValue=${v => set(x => { x.kits = state.gear.kits.filter(k => v.includes(k.id)).map(k => ({ id: k.id, name: k.name })); })} />`}<p class="muted">To change pictures, camera settings or equipment, use this in a project, make the changes there, then save it again and choose “Replace”.</p>`}
    <${Field} label="Notes to yourself"><${Text} area value=${d.notes} maxlength="2000" onValue=${v => set(x => { x.notes = v; })} /><//><//>`;
}
function PresetFields({ x, set }) {
  const step = (k, v) => { const s = { ...x.settings }; if (v === null || v === '') delete s[k]; else s[k] = v; set({ settings: s }); }, e = x.settings, gear = kind => ['', ...new Set([x[kind], ...state.gear.items.filter(g => g.kind === kind).map(g => g.name)].filter(Boolean))].map(n => [n, n || 'Any']), video = x.media !== 'photo';
  return html`<p class="muted">Fill in only what the preset should change. It is your starting point, so check exposure on the day.</p><${Field} label="For"><${Select} value=${x.media} options=${[['', 'Video and photographs'], ['video', 'Video only'], ['photo', 'Photographs only']]} onValue=${v => set({ media: v, ...(v === 'photo' ? { fps: null, move: '' } : {}) })} /><//>
    <div class="pair"><${Field} label="Shutter" hint="1/250, or 2s"><${Num} parse=${M.parseShutter} format=${v => (v ? M.shutterText(v) : '')} value=${e.shutter} onValue=${v => step('shutter', v)} /><//><${Field} label="Aperture (f/)"><${Num} parse=${t => parseFloat(t.replace(/^f\/?/i, ''))} min=${0.7} max=${64} value=${e.aperture} onValue=${v => step('aperture', v)} /><//><${Field} label="ISO"><${Num} min=${25} max=${409600} value=${e.iso} onValue=${v => step('iso', v)} /><//><${Field} label="ND filter (stops)"><${Num} min=${0} max=${20} value=${e.nd} onValue=${v => step('nd', v)} /><//><${Field} label="Focal length (mm)"><${Text} value=${x.focal} inputmode="decimal" maxlength="40" onValue=${v => set({ focal: v })} /><//><${Field} label="White balance"><${Text} value=${e.wb} list="preset-wb" maxlength="60" onValue=${v => step('wb', v)} /><//><datalist id="preset-wb">${WHITE_BALANCE.map(w => html`<option value=${w} />`)}</datalist>
      ${video && html`<${Field} label="Frame rate"><${Select} value=${x.fps || ''} options=${[['', 'Leave as it is'], ...[...new Set([...RATES, ...(x.fps ? [x.fps] : [])])].sort((a, b) => a - b).map(f => [f, f + ' fps'])]} onValue=${v => set({ fps: +v || null })} /><//><${Field} label="Movement"><${Select} value=${x.move} options=${[['', 'Leave as it is'], ...MOVES]} onValue=${v => set({ move: v })} /><//>`}
      <${Field} label="Made for camera"><${Select} value=${x.camera} options=${gear('camera')} onValue=${v => set({ camera: v })} /><//><${Field} label="Made for lens"><${Select} value=${x.lens} options=${gear('lens')} onValue=${v => set({ lens: v })} /><//></div>`;
}
