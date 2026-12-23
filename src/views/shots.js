/* Shots: one list, four ways to look at it. Every view reads p.shots and changes it through the same operations. */
import { html, useState, useEffect, useRef, cx } from '../ui/html.js';
import { href, setQuery } from '../ui/router.js';
import { Button, LinkButton, Menu, Segments, Select, Sheet, Field, Empty, Check, ShotImage, Photo, prompt, confirm, Num } from '../ui/parts.js';
import { Icon } from '../ui/icons.js';
import { reveal, keepInView } from '../ui/reveal.js';
import { dragHandle } from '../ui/drag.js';
import { state, edit, editSettings, undo, toast } from '../store/store.js';
import * as M from '../model/project.js';
import { SHOT_TYPES, shotType, inferType } from '../data/shots.js';
import { clock, duration, plural } from '../model/util.js';
import { GearSelect, assignGear } from './gear-select.js';
import * as S from '../model/shooting.js';
import { BUILT_IN, searchResources } from '../model/resources.js';
import { ShootingList, SuggestOrder, GroupSelect, Position, place, orderActions } from './shooting.js';
import { TemplateRows, PresetSelect, apply as addTemplate, applyPreset, openSave } from './templates.js';

const VIEWS = [['list', 'List'], ['scenes', 'Scenes'], ['storyboard', 'Storyboard'], ['timeline', 'Timeline']];
const SHOW = [['all', 'All shots'], ['left', 'Not captured'], ['done', 'Captured'], ['essential', 'Essential'], ['issues', 'Needs attention']];
const removeWithUndo = (ids, done) => { edit(d => M.removeShots(d, ids)); done?.(); toast(`Removed ${plural(ids.length, 'shot')}`, { label: 'Undo', run: undo }); };
const cut = (p, s) => (s.media === 'video' ? duration(s.edit) : plural(s.images, 'image'));

export function Shots({ p, route }) {
  const [q, setQ] = useState(''), [show, setShow] = useState('all'), [picked, setPicked] = useState(null), [adding, setAdding] = useState(false), [suggest, setSuggest] = useState(false), ordered = p.shots.length > 1, shooting = ordered && state.settings.plannerOrder === 'shoot', view = p.mode === 'photo' && state.settings.plannerView === 'timeline' ? 'list' : state.settings.plannerView;
  const filter = { q, show }, filtering = !!q.trim() || show !== 'all', visible = S.inOrder(p, shooting ? 'shoot' : 'edit').filter(s => M.matches(p, s, filter)), st = M.stats(p.shots), pace = M.pacing(p);
  useEffect(() => { if (!route.q.print) return; const t = setTimeout(() => { window.print(); setQuery({ print: '' }); }, 600); return () => clearTimeout(t); }, [route.q.print]);
  const toggle = id => { const n = new Set(picked); n.has(id) ? n.delete(id) : n.add(id); setPicked(n); };
  const views = p.mode === 'photo' ? VIEWS.slice(0, 3) : VIEWS, colour = s => { const c = M.shotColour(p, s); return c ? `--tag:${c}` : undefined; };
  const common = { p, visible, filtering, colour };
  const template = r => { const x = addTemplate(r); reveal(x.sceneIds[0]); }, newScene = () => setAdding(true);
  return html`<div class="shots-bar">${ordered && html`<${Segments} class="orders" label="Order" value=${shooting ? 'shoot' : 'edit'} options=${['edit', 'shoot'].map(o => [o, S.orderName(p, o)])} onValue=${v => { setPicked(null); editSettings(s => { s.plannerOrder = v; }); }} />`}
      ${shooting ? html`<div class="views row"><${GroupSelect} p=${p} /><${Button} onClick=${() => setSuggest(true)}>Suggest an order<//></div>` : html`<${Segments} class="views" label="View" value=${view} options=${views} onValue=${v => { setPicked(null); editSettings(s => { s.plannerView = v; }); }} />`}
      <div class="find"><label class="search"><${Icon} name="search" /><input type="search" aria-label="Search shots" placeholder="Search" value=${q} onInput=${e => setQ(e.currentTarget.value)} /></label><${Select} aria-label="Show" value=${show} options=${SHOW} onValue=${setShow} /></div>
      <${Menu} label="Planner options" items=${[(shooting || view === 'list') && p.shots.length > 0 && [picked ? 'Stop selecting' : 'Select several', () => setPicked(picked ? null : new Set())], p.shots.length > 0 && ['Choose a camera for many shots', () => setQuery({ camera: 1 })], ['Add a scene', newScene], ...(ordered ? orderActions(p) : []), ['Colour labels'], ...[['none', 'No colour labels'], ['camera', 'Colour by camera'], ['lens', 'Colour by lens'], ['manual', 'Colour by hand']].map(([v, l]) => [(p.colourBy === v ? '✓ ' : '') + l, () => edit(d => { d.colourBy = v; })])]} />
      <${LinkButton} kind="primary" icon="plus" href=${href('plan/shots', { add: p.scenes.at(-1).id })}>Add shot<//></div>
    ${st.total > 0 && html`<p class="summary"><span>${st.done} of ${plural(st.total, 'shot')} captured</span>${shooting ? st.recordLeft > 0 && html`<span>${duration(st.recordLeft)} still to record</span>` : st.video > 0 && html`<span>Edit ${clock(pace.edit)}${pace.target ? ` of ${clock(pace.target)}` : ''}${pace.status === 'over' ? html` <b class="warn-text">${duration(pace.delta)} over</b>` : pace.status === 'short' ? html` <b class="muted">${duration(pace.delta)} to fill</b>` : ''}</span>`}${filtering && html`<span><b>${plural(visible.length, 'match', 'matches')}</b> <button type="button" class="link" onClick=${() => { setQ(''); setShow('all'); }}>Clear</button></span>`}</p>`}
    ${!st.total && !filtering && html`<${Starter} p=${p} template=${template} />`}
    ${filtering && !visible.length ? html`<${Empty} title="No matching shots">Try fewer words, or show all shots.<//>` : shooting ? html`<${ShootingList} ...${common} picked=${picked} toggle=${toggle} Done=${Done} Star=${Star} />` : view === 'list' ? html`<${List} ...${common} picked=${picked} toggle=${toggle} />` : view === 'scenes' ? html`<${Scenes} ...${common} />` : view === 'storyboard' ? html`<${Storyboard} ...${common} />` : html`<${Timeline} ...${common} />`}
    ${!filtering && !shooting && view !== 'timeline' && html`<div class="row after"><${Button} icon="plus" onClick=${newScene}>Add scene<//></div>`}
    ${picked && html`<${Bulk} p=${p} picked=${picked} visible=${visible} setPicked=${setPicked} shooting=${shooting} />`}
    ${adding && html`<${AddScene} p=${p} onClose=${() => setAdding(false)} />`}${suggest && html`<${SuggestOrder} p=${p} onClose=${() => setSuggest(false)} />`}
    ${route.q.camera && p.shots.length > 0 && html`<${CameraForMany} p=${p} />`}
    ${route.q.add && html`<${AddShot} p=${p} sceneId=${route.q.add} />`}`;
}
const mySets = () => searchResources(state.resources, { category: 'mine' });
function AddScene({ p, onClose }) {
  const [text, set] = useState(''), name = text.trim(), mine = mySets().filter(r => r.kind === 'scene');
  const add = () => { if (!name) return; const scene = edit(d => M.addScene(d, name)); onClose(); toast(`Added “${scene.name}”`, { label: 'Undo', run: undo }); reveal(scene.id); };
  const use = r => { const x = addTemplate(!name ? r : r.builtin ? { ...r, name, template: { ...r.template, name } } : { ...r, name }); onClose(); reveal(x.sceneIds[0]); };
  return html`<${Sheet} title="Add scene" size="small" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Cancel<//><${Button} kind="primary" disabled=${!name} onClick=${add}>Add scene<//>`}>
    <${Field} label="Scene name"><input type="text" value=${text} maxlength="160" autofocus onInput=${e => set(e.currentTarget.value)} onKeyDown=${e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} /><//>
    ${mine.length > 0 && html`<section><h3>Your scenes</h3><${TemplateRows} list=${mine} onPick=${use} /></section>`}<section><h3>Ready-made scenes</h3><${TemplateRows} list=${BUILT_IN} onPick=${use} /></section><//>`;
}

function Starter({ p, template }) {
  return html`<section class="starter"><h2>Start with a few shots</h2><p>Type one below, or start from a scene you can edit.</p><div class="row">${[...mySets().filter(r => r.kind === 'scene').slice(0, 4), ...BUILT_IN].map(r => html`<${Button} small key=${r.id} onClick=${() => template(r)}>${r.name}<//>`)}</div></section>`;
}

/* ---------- shared pieces ---------- */
const open = id => href('plan/shots', { shot: id });
const Grip = ({ s }) => html`<button type="button" class="grip" aria-label=${`Move ${s.title}. Drag, or use the arrow keys`} title="Drag to reorder" ...${dragHandle(s.id)}><${Icon} name="grip" /></button>`;
const Done = ({ s }) => html`<label class="tick" title=${s.done ? 'Captured' : 'Mark captured'}><input type="checkbox" checked=${s.done} aria-label=${'Captured: ' + s.title} onChange=${e => { const done = e.currentTarget.checked; edit(d => M.updateShot(d, s.id, { done })); }} /><span><${Icon} name="check" /></span></label>`;
const Star = ({ s }) => html`<button type="button" class=${cx('star', s.essential && 'on')} aria-pressed=${s.essential} aria-label=${'Essential: ' + s.title} title="Essential shot" onClick=${() => edit(d => M.updateShot(d, s.id, { essential: !s.essential }))}><${Icon} name="star" filled=${s.essential} /></button>`;

function SceneHead({ p, scene, shots, children }) {
  const i = p.scenes.indexOf(scene), st = M.stats(shots);
  const move = by => { edit(d => M.moveScene(d, scene.id, by)); reveal(scene.id); };
  const rename = async () => { const name = await prompt('Rename scene', 'Scene name', 'Rename', scene.name); if (name) edit(d => { M.findScene(d, scene.id).name = name; }); };
  const remove = async () => { const n = M.sceneShots(p, scene.id).length; if (n && !await confirm(`Remove “${scene.name}”?`, `Its ${plural(n, 'shot')} will be removed too. You can undo this.`, 'Remove scene', true)) return; edit(d => M.removeScene(d, scene.id)); toast('Scene removed', { label: 'Undo', run: undo }); };
  return html`<header class="scene-head"><h2><button type="button" onClick=${rename} title="Rename">${scene.name}</button></h2><span class="meta">${[st.total ? `${st.done}/${st.total}` : 'Empty', st.edit ? clock(st.edit) : '', scene.date && new Date(scene.date + 'T12:00').toLocaleDateString([], { day: 'numeric', month: 'short' }), scene.time, scene.location].filter(Boolean).join(' · ')}</span>${children}<${Menu} label=${'Actions for ' + scene.name} items=${[['Rename', rename], ['Move up', () => move(-1), { disabled: !i }], ['Move down', () => move(1), { disabled: i === p.scenes.length - 1 }], ['Duplicate', () => reveal(edit(d => M.duplicateScene(d, scene.id)).id)], ['Save as template', () => openSave({ kind: 'scene', p, sceneId: scene.id, name: scene.name }), { disabled: !M.sceneShots(p, scene.id).length }], ['Remove', remove, { danger: true, disabled: p.scenes.length < 2 }]]} /></header>`;
}
/** Type a line, press Enter, keep going. The shot type is worked out from the words. */
function QuickAdd({ p, scene }) {
  const [text, set] = useState(''), guess = shotType(inferType(text)).name;
  const add = e => { e.preventDefault(); const title = text.trim(); if (!title) return; edit(d => M.addShot(d, { title, sceneId: scene.id })); set(''); keepInView(e.currentTarget); };
  return html`<form class="quick" onSubmit=${add}><${Icon} name="plus" /><input type="text" value=${text} maxlength="300" placeholder="Add a shot" aria-label=${'Add a shot to ' + scene.name} enterkeyhint="done" onInput=${e => set(e.currentTarget.value)} />${text.trim() ? html`<small>${guess}</small><button type="submit" class="btn small primary"><span>Add</span></button>` : html`<a class="link" href=${href('plan/shots', { add: scene.id })}>Choose a type</a>`}</form>`;
}
const groups = ({ p, visible, filtering }) => p.scenes.map(scene => ({ scene, shots: visible.filter(s => s.sceneId === scene.id) })).filter(g => !filtering || g.shots.length);

/* ---------- List ---------- */
function List(props) {
  const { p, filtering, picked, toggle, colour } = props, at = S.positions(p, 'shoot');
  return html`<div class="list" data-axis="y">${groups(props).map(({ scene, shots }) => html`<section key=${scene.id} class="scene" data-scene=${scene.id}><${SceneHead} p=${p} scene=${scene} shots=${shots} /><ol class="shot-list">${shots.map(s => { const other = place(p, at.get(s.id), 'shoot'), cam = M.findGear(p, s.cameraId), lens = M.findGear(p, s.lensId); return html`<li key=${s.id} data-shot=${s.id} class=${cx('shot-row', s.done && 'done', picked?.has(s.id) && 'picked')} style=${colour(s)}>
    ${picked ? html`<label class="pick"><input type="checkbox" checked=${picked.has(s.id)} aria-label=${'Select ' + s.title} onChange=${() => toggle(s.id)} /></label>` : html`<${Grip} s=${s} />`}
    <a class="row-main" href=${open(s.id)} onClick=${e => { if (picked) { e.preventDefault(); toggle(s.id); } }}><span class="thumb"><${ShotImage} shot=${s} /></span><span class="grow"><b>${s.title}</b><small><${Position} narrow text=${other} />${[shotType(s.type).name, cam?.name, lens?.name, M.settingsSummary(s)].filter((x, i) => x && !(i === 0 && x === s.title)).join(' · ')}</small></span><${Position} text=${other} /><span class="len">${cut(p, s)}</span></a><${Star} s=${s} /><${Done} s=${s} /></li>`; })}</ol>${!filtering && !picked && html`<${QuickAdd} p=${p} scene=${scene} />`}</section>`)}</div>`;
}
function Bulk({ p, picked, visible, setPicked, shooting }) {
  const ids = [...picked].filter(id => M.findShot(p, id)), n = ids.length, all = visible.length > 0 && visible.every(s => picked.has(s.id));
  const apply = (patch, text) => { edit(d => M.bulkUpdate(d, ids, patch)); toast(`${plural(n, 'shot')} ${text}`, { label: 'Undo', run: undo }); };
  const gear = (kind, key) => html`<${GearSelect} p=${p} kind=${kind} value="" placeholder=${kind === 'camera' ? 'Set camera' : 'Set lens'} disabled=${!n} onValue=${async v => { const item = await assignGear(p, kind, v); if (item === undefined) return; edit(d => { const id = item ? M.ensureGear(d, item) : ''; M.bulkUpdate(d, ids, { [key]: id }); }); toast(`${plural(n, 'shot')} updated`, { label: 'Undo', run: undo }); }} />`;
  return html`<div class="bulk" role="toolbar" aria-label="Change selected shots"><b>${n} selected</b><${Button} small onClick=${() => setPicked(new Set(all ? [] : visible.map(s => s.id)))}>${all ? 'Clear' : 'Select all'}<//>
    ${shooting && html`<${Button} small disabled=${!n} onClick=${() => { edit(d => S.shootFirst(d, ids)); toast(`${plural(n, 'shot')} moved to the start`, { label: 'Undo', run: undo }); }}>Shoot first<//><${Button} small disabled=${!n} onClick=${() => { edit(d => S.shootLast(d, ids)); toast(`${plural(n, 'shot')} moved to the end`, { label: 'Undo', run: undo }); }}>Shoot last<//>`}
    <${Select} aria-label="Move to scene" value="" disabled=${!n} options=${[['', 'Move to scene'], ...p.scenes.map(s => [s.id, s.name])]} onValue=${v => v && apply({ sceneId: v }, 'moved')} />${gear('camera', 'cameraId')}${gear('lens', 'lensId')}<${PresetSelect} disabled=${!n} onPick=${r => applyPreset(p, ids, r)} />
    <${Button} small disabled=${!n} onClick=${() => apply({ essential: !ids.every(id => M.findShot(p, id).essential) }, 'updated')}>Essential<//><${Button} small disabled=${!n} onClick=${() => apply({ done: !ids.every(id => M.findShot(p, id).done) }, 'updated')}>Captured<//>
    <${Button} small disabled=${!n} onClick=${() => { edit(d => ids.forEach(id => M.duplicateShot(d, id))); toast(`Duplicated ${plural(n, 'shot')}`, { label: 'Undo', run: undo }); }}>Duplicate<//><${Button} small disabled=${!n} onClick=${() => openSave({ kind: n === 1 ? 'shot' : 'set', p, shotIds: ids, name: n === 1 ? M.findShot(p, ids[0]).title : '' })}>Save as template<//><${Button} small kind="danger" disabled=${!n} onClick=${() => removeWithUndo(ids, () => setPicked(new Set()))}>Remove<//><${Button} small kind="primary" onClick=${() => setPicked(null)}>Done<//></div>`;
}

/* ---------- One camera, many shots ---------- */
function CameraForMany({ p }) {
  const owned = [...p.gear, ...state.gear.items].filter(g => g.kind === 'camera'), only = new Set(owned.map(g => g.id)).size === 1 ? owned[0] : null;
  const [item, setItem] = useState(M.findGear(p, p.defaultCameraId) || only), [scope, setScope] = useState(M.cameraScope(p, 'missing').length ? 'missing' : M.cameraScope(p, 'left').length ? 'left' : 'all'), [main, setMain] = useState(true);
  const ids = M.cameraScope(p, scope), close = () => setQuery({ camera: '' }), clash = item?.rates?.length ? ids.filter(id => { const s = M.findShot(p, id); return s.media === 'video' && !item.rates.includes(s.fps); }).length : 0;
  const listed = item && !owned.some(g => g.id === item.id) ? { ...p, gear: [...p.gear, item] } : p;
  const save = () => { edit(d => M.setCamera(d, ids, item, main)); close(); toast(`${item.name} set for ${plural(ids.length, 'shot')}`, { label: 'Undo', run: undo }); };
  return html`<${Sheet} title="Choose a camera" size="small" onClose=${close} footer=${html`<${Button} onClick=${close}>Cancel<//><${Button} kind="primary" disabled=${!item || !ids.length} onClick=${save}>Set for ${plural(ids.length, 'shot')}<//>`}>
    <${Field} label="Camera"><${GearSelect} p=${listed} kind="camera" value=${item?.id || ''} onValue=${async v => { const got = await assignGear(listed, 'camera', v); if (got !== undefined) setItem(got); }} /><//>
    <${Field} label="Use it for"><${Select} value=${scope} onValue=${setScope} options=${[['missing', 'Uncaptured shots without a camera'], ['left', 'Every uncaptured shot'], ['all', 'Every shot']].map(([v, l]) => [v, `${l} (${M.cameraScope(p, v).length})`])} /><//>
    ${clash > 0 && html`<p class="warn-text">${plural(clash, 'of these shots asks', 'of these shots ask')} for a frame rate this camera isn’t listed for.</p>`}
    <${Check} checked=${main} onValue=${setMain}>Use it for new shots too<//><//>`;
}

/* ---------- Scenes ---------- */
function Scenes(props) {
  const { p, filtering, colour } = props;
  return html`<div class="boards" data-axis="x">${groups(props).map(({ scene, shots }) => html`<section key=${scene.id} class="scene board" data-scene=${scene.id}><${SceneHead} p=${p} scene=${scene} shots=${shots} />
    ${scene.notes && html`<p class="muted">${scene.notes}</p>`}<ol class="cards">${shots.map(s => html`<li key=${s.id} data-shot=${s.id} class=${cx('card', s.done && 'done')} style=${colour(s)}><a href=${open(s.id)}><span class="pic"><${ShotImage} shot=${s} /><i>${p.shots.indexOf(s) + 1}</i></span><b>${s.title}</b></a><div class="card-foot"><${Grip} s=${s} /><span class="len">${cut(p, s)}</span><${Star} s=${s} /><${Done} s=${s} /></div></li>`)}</ol>${!filtering && html`<${QuickAdd} p=${p} scene=${scene} />`}</section>`)}</div>`;
}

/* ---------- Storyboard ---------- */
function Storyboard(props) {
  const { p, colour, filtering } = props, shown = s => s.length > 0 || (!filtering && p.shots.length > 0);
  return html`<div class="story" data-axis="x"><h1 class="print-only">${p.name}</h1>${groups(props).map(({ scene, shots }) => shown(shots) && html`<section key=${scene.id} data-scene=${scene.id} class=${cx(!shots.length && 'no-print')}><h2>${scene.name}</h2>${!shots.length && html`<p class="muted">No shots yet. <a href=${href('plan/shots', { add: scene.id })}>Add some</a></p>`}<ol class="frames">${shots.map(s => html`<li key=${s.id} data-shot=${s.id} class=${cx('frame', s.done && 'done')} style=${colour(s)}><a href=${open(s.id)}><span class="pic"><${ShotImage} shot=${s} /></span><span class="cap"><b>${p.shots.indexOf(s) + 1}. ${s.title}</b><small>${[shotType(s.type).name, s.media === 'video' && s.move !== 'Static' && s.move, cut(p, s)].filter(Boolean).join(' · ')}</small>${s.notes && html`<span class="cap-notes">${s.notes}</span>`}</span></a><${Grip} s=${s} /></li>`)}</ol></section>`)}</div>`;
}

/* ---------- Timeline ---------- */
function Timeline({ p, visible, filtering, colour }) {
  const t = M.timeline(p), pace = M.pacing(p), photos = p.shots.length - t.items.length, [zoom, setZoom] = useState(1), [focus, setFocus] = useState(null), strip = useRef();
  const span = Math.max(t.length, pace.target || 0, 1), show = new Set(visible.map(s => s.id));
  if (!t.items.length) return p.shots.length ? html`<${Empty} title="No video shots to time">Photographs don’t take up screen time, so they are left out here.<//>` : null;
  const set = (s, v) => edit(d => M.updateShot(d, s.id, { edit: Math.max(0, Math.round(v * 10) / 10) }), { key: 'edit' + s.id });
  const jump = id => { setFocus(id); document.getElementById('t-' + id)?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  return html`<div class="timeline"><div class="strip-head"><strong>${clock(t.length)}</strong>${pace.target ? html`<span>${pace.status === 'match' ? 'Matches the target' : pace.status === 'over' ? html`<b class="warn-text">${duration(pace.delta)} over</b> the ${clock(pace.target)} target` : `${duration(pace.delta)} short of the ${clock(pace.target)} target`}</span>` : html`<a class="link" href=${href('plan/brief', { at: 'length' })}>Set a target length</a>`}<${Segments} label="Zoom" value=${zoom} onValue=${setZoom} options=${[[1, 'Fit'], [3, '3×'], [8, '8×']]} /></div>
    <div class="strip" ref=${strip} tabindex="0" role="group" aria-label="Edit timeline"><div class="strip-in" style=${`width:${zoom * 100}%`}><div class="strip-scenes">${t.scenes.map(x => html`<span key=${x.scene.id} style=${`width:${(x.length / span) * 100}%`} title=${`${x.scene.name}, ${clock(x.length)}`}>${x.scene.name}</span>`)}</div>
      <div class="strip-shots">${t.items.map(({ shot: s, start }) => html`<button type="button" key=${s.id} class=${cx(s.done && 'done', focus === s.id && 'focus')} style=${`width:${(s.edit / span) * 100}%;${colour(s) || ''}`} title=${`${s.title}, ${clock(start)}, ${duration(s.edit)}`} aria-label=${`${s.title}, starts ${clock(start)}, ${duration(s.edit)}`} onClick=${() => jump(s.id)}><span class="pic"><${ShotImage} shot=${s} /></span></button>`)}</div>
      ${pace.target && html`<i class="target" style=${`left:${(pace.target / span) * 100}%`}><b>Target</b></i>`}</div></div>
    <ol class="times" data-axis="y">${t.items.filter(i => !filtering || show.has(i.shot.id)).map(({ shot: s, start }, i, all) => html`${(!i || all[i - 1].shot.sceneId !== s.sceneId) && html`<li class="times-scene" key=${'s' + s.sceneId}>${M.findScene(p, s.sceneId).name}</li>`}<li key=${s.id} id=${'t-' + s.id} data-shot=${s.id} class=${cx('time-row', focus === s.id && 'focus')} style=${colour(s)}><${Grip} s=${s} /><time>${clock(start)}</time><a class="grow" href=${open(s.id)}>${s.title}</a><div class="stepper"><button type="button" aria-label=${'Shorten ' + s.title} disabled=${!s.edit} onClick=${() => set(s, s.edit - 0.5)}>−</button><${Num} aria-label=${'Screen seconds for ' + s.title} min=${0} max=${36000} step="0.5" allowEmpty=${false} value=${s.edit} onValue=${v => set(s, v)} /><button type="button" aria-label=${'Lengthen ' + s.title} onClick=${() => set(s, s.edit + 0.5)}>+</button></div></li>`)}</ol>
    ${photos > 0 && html`<p class="muted">${plural(photos, 'photo shot')} left out: photographs don’t take up screen time.</p>`}</div>`;
}

/* ---------- Add shot ---------- */
export function AddShot({ p, sceneId }) {
  const [text, set] = useState(''), [scene, setScene] = useState(M.findScene(p, sceneId) ? sceneId : p.scenes.at(-1).id), [added, setAdded] = useState(0), last = useRef(), mine = mySets().filter(r => r.kind === 'shot' || r.kind === 'set'), [every, setEvery] = useState(false), close = () => { setQuery({ add: '' }); if (last.current) reveal(last.current); };
  const suggested = text.trim() ? inferType(text) : null;
  const add = type => { last.current = edit(d => M.addShot(d, { title: text.trim(), type, sceneId: scene, photo: type && shotType(type).photos[0][0] })).id; set(''); setAdded(added + 1); };
  return html`<${Sheet} title="Add shots" size="wide" onClose=${close} footer=${html`<span class="grow muted">${added ? `${plural(added, 'shot')} added` : ''}</span><${Button} kind=${added ? 'primary' : ''} onClick=${close}>${added ? 'Done' : 'Close'}<//>`}>
    <form class="inline" onSubmit=${e => { e.preventDefault(); if (text.trim()) add(); }}><input type="text" value=${text} autofocus maxlength="300" aria-label="Shot name" placeholder="What is the shot?" onInput=${e => set(e.currentTarget.value)} /><${Select} aria-label="Scene" value=${scene} options=${p.scenes.map(s => [s.id, s.name])} onValue=${setScene} /><${Button} kind="primary" type="submit" disabled=${!text.trim()}>Add<//></form>
    <p class="muted">${suggested ? html`Will be added as <b>${shotType(suggested).name}</b>. Pick a different type below if that’s wrong.` : 'Or pick a type to add it straight away.'}</p>
    ${mine.length > 0 && html`<section><h3>Your shots and shot sets</h3><${TemplateRows} list=${every ? mine : mine.slice(0, 3)} onPick=${r => { const x = addTemplate(r, { into: scene }); last.current = x.shotIds[0]; setAdded(added + x.shotIds.length); }} />${mine.length > 3 && !every && html`<${Button} small onClick=${() => setEvery(true)}>Show all ${mine.length}<//>`}</section><h3>Shot types</h3>`}
    <div class="types">${SHOT_TYPES.map(t => html`<button type="button" key=${t.id} class=${cx(suggested === t.id && 'on')} onClick=${() => add(t.id)}><span class="pic"><${Photo} id=${t.photos[0][0]} alt="" /></span><b>${t.name}</b></button>`)}</div><//>`;
}
