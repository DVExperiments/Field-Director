import { html, useState, useEffect } from '../ui/html.js';
import { href, go, setQuery } from '../ui/router.js';
import { Button, LinkButton, Menu, Sheet, Field, Segments, Select, Progress, Empty, confirm, tell, download, FileButton } from '../ui/parts.js';
import { Icon } from '../ui/icons.js';
import { reveal } from '../ui/reveal.js';
import { Cover, CoverField, coverOf } from './cover.js';
import { setCover } from '../model/schema.js';
import { state, liveProjects, openProject, createProject, updateProject, duplicateProject, deleteProject, restoreProject, purgeProject, addProjects, projectFrom, toast, changed, loadImages, migrateLegacy } from '../store/store.js';
import { getImages } from '../store/db.js';
import { imageIds } from '../store/store.js';
import { stats, nextSteps, pacing } from '../model/project.js';
import { BUILT_IN, searchResources, describe } from '../model/resources.js';
import { bringIn, openSave, added, EquipmentLine } from './templates.js';
import { asCopy, planFile, fileSlug, readFile, MAX_FILE } from '../model/transfer.js';
import { plural, clock } from '../model/util.js';

export const MODE_NAME = { video: 'Video', photo: 'Photo', hybrid: 'Photo and video' };
const STATUS = { draft: 'Planning', active: 'Shooting', completed: 'Finished' };
export async function importFile(file) {
  if (file.size > MAX_FILE) throw new Error('This file is larger than 64 MB.');
  let raw; try { raw = JSON.parse(await file.text()); } catch { throw new Error('This file is not a readable project. It may be incomplete or damaged. Nothing was changed.'); }
  const read = readFile(raw); if (read.kind === 'resources') return bringIn(read.data);
  if (read.kind !== 'projects') { go('settings'); throw new Error('This is a backup or library file, not a project. Restore it under Settings.'); }
  const entries = read.entries.map(asCopy), names = liveProjects().map(p => p.name);
  for (const e of entries) if (names.includes(e.project.name)) e.project.name += ' (imported)';
  await addProjects(entries); await openProject(entries[0].project.id);
  if (read.skipped?.length) await tell('Some projects were skipped', `These could not be read: ${read.skipped.join(', ')}. The others were imported.`);
  toast(entries.length === 1 ? `Imported “${entries[0].project.name}”` : `Imported ${entries.length} projects`);
}
/** Phones can hand the file straight to Messages, AirDrop or Drive. */
export const canShareFiles = (() => { try { return !!navigator.canShare?.({ files: [new File(['{}'], 'plan.json', { type: 'application/json' })] }); } catch { return false; } })();
export async function shareProject(p, { pictures = true } = {}) { const images = await getImages(imageIds(p)).catch(() => state.images), file = new File([JSON.stringify(planFile(p, images, { progress: false, pictures }))], fileSlug(p.name) + '-plan.json', { type: 'application/json' }); try { await navigator.share({ files: [file], title: p.name }); } catch (e) { if (e.name !== 'AbortError') exportProject(p, { progress: false, pictures }); } }
export async function exportProject(p, options) { const images = await getImages(imageIds(p)).catch(() => state.images); download(`${fileSlug(p.name)}${options.progress ? '-with-progress' : '-plan'}.json`, JSON.stringify(planFile(p, images, options))); }

export function NewProject({ from = '' }) {
  const mine = kind => searchResources(state.resources, { kind }), all = [...mine('project'), ...mine('scene'), ...BUILT_IN], find = id => all.find(r => r.id === id), option = r => [r.id, `${r.name} (${plural(r.builtin ? r.template.shots.length : r.content.shots.length, 'shot')})`];
  const [name, setName] = useState(''), [mode, setMode] = useState(find(from)?.content?.mode || state.settings.defaultMode), [start, setStart] = useState(find(from) ? from : ''), template = find(start), [cover, pickCover] = useState(['auto']);
  const close = () => go('projects', {}, { replace: true });
  const create = () => { const title = name.trim() || 'Untitled production', dress = p => { setCover(p, ...cover); }; if (template) { const { report } = projectFrom(template, title, mode, dress); if (!template.builtin) toast(added(template, report)); } else createProject(title, mode, dress); go('plan/shots', {}, { replace: true }); };
  return html`<${Sheet} title="New project" size="small" onClose=${close} footer=${html`<${Button} onClick=${close}>Cancel<//><${Button} kind="primary" onClick=${create}>Create project<//>`}>
    <${Field} label="Name"><input type="text" value=${name} maxlength="160" placeholder="Untitled production" autofocus onInput=${e => setName(e.currentTarget.value)} onKeyDown=${e => { if (e.key === 'Enter') { e.preventDefault(); create(); } }} /><//>
    <div class="field"><label>What are you making?</label><${Segments} label="Production type" value=${mode} onValue=${setMode} options=${[['video', 'Video'], ['photo', 'Photo'], ['hybrid', 'Both']]} /></div>
    <${Field} label="Start with" hint="You can add, change or remove everything later."><${Select} value=${start} onValue=${v => { setStart(v); const m = find(v)?.kind === 'project' && find(v).content.mode; if (m) setMode(m); }} options=${[['', 'An empty scene'], { group: 'Your project templates', options: mine('project').map(option) }, { group: 'Your scenes', options: mine('scene').map(option) }, { group: 'Ready-made scenes', options: BUILT_IN.map(option) }]} /><//>
    ${template && !template.builtin && html`<div class="starting"><small>${describe(template)}</small><${EquipmentLine} r=${template} /></div>`}
    <${CoverField} p=${{ mode, shots: [], cover: cover[0], coverImageId: cover[1] }} onPick=${(...c) => pickCover(c)} />
  <//>`;
}

function Current({ p }) {
  const s = stats(p.shots), steps = nextSteps(p, state.gear.items), pace = pacing(p), next = s.done < s.total;
  return html`<section class="current"><div class="current-cover"><${Cover} p=${p} /><${Button} small icon="image" onClick=${() => setQuery({ cover: p.id })}>Change cover<//></div><div class="current-body">
    <p class="meta">${STATUS[p.status]} · ${MODE_NAME[p.mode]}</p><h2><a href=${href('plan/shots')}>${p.name}</a></h2>
    ${s.total > 0 && html`<${Progress} value=${s.done} max=${s.total} label="Shots captured" /><p>${s.done} of ${plural(s.total, 'shot')} captured${s.essentialLeft ? `, ${s.essentialLeft} essential left` : ''}${s.video ? `. Planned edit ${clock(pace.edit)}${pace.target ? ` of ${clock(pace.target)}` : ''}` : ''}</p>`}
    <div class="row"><${LinkButton} kind=${s.total && s.done < s.total && p.status === 'active' ? '' : 'primary'} href=${href('plan/shots')}>Plan<//>${next && html`<${LinkButton} kind=${p.status === 'active' ? 'primary' : ''} href=${href('shoot')}>${s.done ? 'Continue shooting' : 'Start shooting'}<//>`}</div>
    ${steps.length > 0 && html`<div class="next"><h3>Next</h3><ul>${steps.slice(0, 3).map(x => html`<li><a href=${href(x.to)}>${x.text}<${Icon} name="right" /></a></li>`)}</ul></div>`}
  </div></section>`;
}
const FILTERS = [['open', 'In progress'], ['completed', 'Finished'], ['all', 'All']];
export function Projects() {
  const [filter, setFilter] = useState('open'), [bin, setBin] = useState(false), all = liveProjects(), deleted = state.projects.filter(p => p.deletedAt), current = all.find(p => p.id === state.settings.activeId);
  useEffect(() => { all.forEach(p => { const c = coverOf(p); if (c.imageId && !state.images[c.imageId]) loadImages(p); }); }, [all.map(p => coverOf(p).imageId || '').join()]);
  const list = all.filter(p => p !== current && (filter === 'all' || (filter === 'completed') === (p.status === 'completed'))).sort((a, b) => b.updated.localeCompare(a.updated));
  const open = async p => { await openProject(p.id); go('plan/shots'); };
  const menu = p => html`<${Menu} label=${'Actions for ' + p.name} items=${[
    ['Change cover', () => setQuery({ cover: p.id })], ['Duplicate as a new plan', async () => { const c = await duplicateProject(p.id); await openProject(c.id); toast(`Created “${c.name}”`); reveal('current'); }],
    ['Save as template', () => openSave({ kind: 'project', p, name: p.name })],
    ['Export plan', () => exportProject(p, { progress: false })], ['Export with progress and notes', () => exportProject(p, { progress: true })],
    [p.status === 'completed' ? 'Reopen' : 'Mark as finished', () => { const was = p.status; updateProject(p.id, x => { x.status = was === 'completed' ? 'active' : 'completed'; }); toast(was === 'completed' ? `Reopened “${p.name}”` : `Finished “${p.name}”`, { label: 'Undo', run: () => updateProject(p.id, x => { x.status = was; }) }); }],
    ['Delete', () => { deleteProject(p.id); toast(`Deleted “${p.name}”. Kept for 30 days.`, { label: 'Undo', run: () => restoreProject(p.id) }); }, { danger: true }]]} />`;
  return html`<main class="page" id="main"><div class="page-head"><h1>Projects</h1><div class="row"><${FileButton} accept=".json,application/json" icon="share" onFile=${importFile}>Import<//><${LinkButton} kind="primary" icon="plus" href=${href('projects', { new: 1 })}>New project<//></div></div>
    <${Notice} />
    ${!all.length ? html`<${Empty} title="Plan your first shoot" action=${html`<${LinkButton} kind="primary" href=${href('projects', { new: 1 })}>New project<//><${LinkButton} href=${href('library/shots')}>Browse shot types<//>`}>List the shots you need, tick them off on location, and see what is missing before you leave. Everything stays on this device.<//>` : html`
      ${current && html`<div class="current-wrap" data-at="current"><${Current} p=${current} /><div class="corner">${menu(current)}</div></div>`}
      ${all.length > (current ? 1 : 0) && html`<div class="section-head"><h2>${current ? 'Other projects' : 'All projects'}</h2><${Segments} label="Show" value=${filter} onValue=${setFilter} options=${FILTERS} /></div>
      ${list.length ? html`<ul class="project-grid">${list.map(p => { const s = stats(p.shots); return html`<li key=${p.id} class="project"><button type="button" class="project-open" onClick=${() => open(p)}><span class="project-cover"><${Cover} p=${p} /></span><span class="project-text"><b>${p.name}</b><small>${STATUS[p.status]} · ${MODE_NAME[p.mode]} · ${s.total ? `${s.done}/${s.total} shots` : 'No shots yet'}</small></span></button>${menu(p)}</li>`; })}</ul>` : html`<p class="muted">No projects here.</p>`}`}`}
    ${deleted.length > 0 && html`<div class="section-head"><${Button} kind="ghost" icon="trash" aria-expanded=${bin} onClick=${() => { setBin(!bin); if (!bin) reveal('bin', { mark: false }); }}>Recently deleted (${deleted.length})<//></div>
      ${bin && html`<ul class="rows" data-at="bin">${deleted.map(p => html`<li key=${p.id}><span class="grow"><b>${p.name}</b><small>Deleted ${new Date(p.deletedAt).toLocaleDateString()}. Removed for good after 30 days.</small></span><${Button} small onClick=${() => { restoreProject(p.id); toast(`Restored “${p.name}”`, { label: 'Open', run: () => open(p) }); }}>Restore<//><${Button} small kind="danger" onClick=${async () => { if (await confirm('Delete for good?', `“${p.name}” and its pictures will be removed from this device. This cannot be undone.`, 'Delete for good', true)) purgeProject(p.id); }}>Delete<//></li>`)}</ul>`}`}
  </main>`;
}

function Notice() {
  const n = state.notice; if (!n) return null; const close = () => { state.notice = null; changed(); };
  if (n.kind === 'migrated') return html`<div class="banner good" role="status"><span><b>Welcome to the new Field Director.</b> ${plural(n.projects, 'project')} moved across. Your previous data is still stored on this device, unchanged.${n.skipped.length ? ` These could not be read and were left alone: ${n.skipped.join(', ')}.` : ''}</span><${Button} small onClick=${close}>OK<//></div>`;
  if (n.kind === 'damaged') return html`<div class="banner error" role="alert"><span><b>${plural(n.items.length, 'project')} could not be opened.</b> Nothing was deleted. Export the damaged data so it can be recovered.</span><${Button} small onClick=${() => download('field-director-damaged-projects.json', JSON.stringify(n.items))}>Export<//><${Button} small kind="ghost" onClick=${close}>Later<//></div>`;
  if (n.kind === 'legacy-changed') return html`<div class="banner"><span><b>The previous version was used again on this device.</b> You can bring its projects in as copies.</span><${Button} small onClick=${async () => { const r = await migrateLegacy({ again: true }); close(); toast(`Added ${plural(r?.projects || 0, 'project')}`); }}>Add copies<//><${Button} small kind="ghost" onClick=${close}>Not now<//></div>`;
  return null;
}
