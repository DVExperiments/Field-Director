import { html, useState } from '../ui/html.js';
import { href, go, setQuery } from '../ui/router.js';
import { Cover, coverName } from './cover.js';
import { Tabs, Button, LinkButton, Field, Text, Num, Select, Segments, Check, Progress, Empty, Menu, download, tell, confirm } from '../ui/parts.js';
import { Icon } from '../ui/icons.js';
import { reveal, keepInView } from '../ui/reveal.js';
import { state, edit, editSettings, toast, imageIds } from '../store/store.js';
import { stats, pacing, nextSteps, setMode, sceneShots, projectKit, percent, findShot } from '../model/project.js';
import { TIMELINES } from '../data/shots.js';
import { uid, clock, duration, plural, nowISO } from '../model/util.js';
import { shotCSV, shotListText, reportText, fileSlug } from '../model/transfer.js';
import { Shots } from './shots.js';
import { ShotEditor } from './shot-editor.js';
import { followsEdit, orderName } from '../model/shooting.js';
import { exportProject, shareProject, canShareFiles } from './projects.js';

export function Plan({ p, route }) {
  const tab = ['brief', 'shots', 'interviews', 'review'].includes(route.tab) ? route.tab : 'shots', View = { brief: Brief, shots: Shots, interviews: Interviews, review: Review }[tab];
  const open = p.interviews.people.length;
  return html`<main class=${'page plan plan-' + tab} id="main"><h1 class="sr">Plan: ${p.name}</h1><${Tabs} label="Plan" current=${tab} items=${[['brief', 'Brief', href('plan/brief')], ['shots', 'Shots', href('plan/shots'), p.shots.length], ['interviews', 'Interviews', href('plan/interviews'), open], ['review', 'Review', href('plan/review')]]} />
    <${View} p=${p} route=${route} />${route.q.shot && findShot(p, route.q.shot) && html`<${ShotEditor} p=${p} id=${route.q.shot} order=${tab === 'shots' ? state.settings.plannerOrder : 'edit'} />`}</main>`;
}

/* ---------- Brief ---------- */
const BRIEF = [['objectives', 'What is this for?', 'What should viewers know, feel or do?'], ['deliverables', 'Deliverables', 'For example: one 60 second film, three vertical cuts'], ['audience', 'Audience', ''], ['requirements', 'Must include', 'Logos, quotes, people, legal lines']];
const parseLength = t => { const m = t.match(/^(\d+):([0-5]?\d)$/); return m ? +m[1] * 60 + +m[2] : /^\d+(\.\d+)?$/.test(t) ? +t : null; };
function Brief({ p }) {
  const set = (k, v) => edit(d => { d.brief[k] = v; }, { key: 'brief.' + k }), steps = nextSteps(p, state.gear.items), video = p.mode !== 'photo';
  return html`<div class="columns"><div class="stack">
    <section class="panel"><h2>The brief</h2><${Field} label="Project name"><${Text} value=${p.name} maxlength="160" onValue=${v => edit(d => { d.name = v; }, { key: 'name' })} onBlur=${e => { if (!e.currentTarget.value.trim()) edit(d => { d.name = 'Untitled production'; }); }} /><//>
      ${BRIEF.map(([k, label, hint]) => html`<${Field} key=${k} label=${label} data-at=${k === 'objectives' ? 'purpose' : undefined}><${Text} area rows=${2} value=${p.brief[k]} placeholder=${hint} onValue=${v => set(k, v)} /><//>`)}</section>
    <section class="panel"><h2>Scenes and schedule</h2><p class="muted">Leave these blank for a simple shoot. Add, rename and reorder scenes in Shots.</p><ul class="schedule">${p.scenes.map(s => { const setS = (k, v) => edit(d => { d.scenes.find(x => x.id === s.id)[k] = v; }, { key: s.id + k }); return html`<li key=${s.id}><b>${s.name}</b><${Field} label="Location"><${Text} value=${s.location} onValue=${v => setS('location', v)} /><//><${Field} label="Date"><${Text} type="date" value=${s.date} onValue=${v => setS('date', v)} /><//><${Field} label="Call time"><${Text} type="time" value=${s.time} onValue=${v => setS('time', v)} /><//><${Field} label="Notes" wide><${Text} value=${s.notes} onValue=${v => setS('notes', v)} /><//></li>`; })}</ul></section>
  </div><div class="stack">
    ${steps.length > 0 && html`<section class="panel next"><h2>Next</h2><ul>${steps.map(x => html`<li key=${x.id}><a href=${href(x.to)}>${x.text}<${Icon} name="right" /></a></li>`)}</ul></section>`}
    <section class="panel"><h2>Format</h2><div class="field"><label>Production type</label><${Segments} label="Production type" value=${p.mode} onValue=${v => edit(d => setMode(d, v))} options=${[['video', 'Video'], ['photo', 'Photo'], ['hybrid', 'Both']]} /></div>
      ${video && html`<div class="pair"><${Field} label="Target length" data-at="length" hint=${p.brief.targetSeconds ? duration(p.brief.targetSeconds) : 'Seconds, or 1:30'}><${Num} parse=${parseLength} format=${v => (v ? clock(v) : '')} value=${p.brief.targetSeconds} min=${1} max=${86400} onValue=${v => set('targetSeconds', v)} /><//>
        <${Field} label="Final frame rate" hint="New shots use this"><${Select} value=${p.brief.timeline} options=${TIMELINES.map(f => [f, f + ' fps'])} onValue=${v => set('timeline', +v)} /><//></div>`}
      <${Field} label="Shape or output"><${Text} value=${p.brief.format} list="formats" onValue=${v => set('format', v)} /><//><datalist id="formats">${['16:9', '9:16', '1:1', '4:5', '2.39:1', '16:9 and 9:16', 'Digital photographs', 'Prints'].map(f => html`<option value=${f} />`)}</datalist>
      <${Field} label="Main location"><${Text} value=${p.brief.location} onValue=${v => set('location', v)} /><//>
      <div class="field"><label>Cover</label><div class="cover-row"><span class="project-cover"><${Cover} p=${p} /></span><span class="grow">${coverName(p)}</span><${Button} onClick=${() => setQuery({ cover: p.id })}>Change cover<//></div></div></section>
    <${Tasks} p=${p} />
  </div></div>`;
}
const READY = ['Batteries charged', 'Memory cards empty and backed up', 'Permissions and releases sorted', 'Test clip checked for focus, exposure and sound'];
export function Tasks({ p }) {
  const [text, set] = useState(''), add = titles => edit(d => { for (const title of titles) if (!d.tasks.some(t => t.title === title)) d.tasks.push({ id: uid(), title, done: false }); });
  return html`<section class="panel" data-at="tasks"><h2>Checklist</h2>${p.tasks.length > 0 && html`<ul class="tasks">${p.tasks.map(t => html`<li key=${t.id}><${Check} checked=${t.done} onValue=${v => edit(d => { d.tasks.find(x => x.id === t.id).done = v; })}>${t.title}<//><${Button} icon="x" kind="ghost" small label=${'Remove ' + t.title} onClick=${() => edit(d => { d.tasks = d.tasks.filter(x => x.id !== t.id); })} /></li>`)}</ul>`}
    <form class="inline" onSubmit=${e => { e.preventDefault(); if (text.trim()) { add([text.trim()]); set(''); keepInView(e.currentTarget); } }}><input type="text" aria-label="New checklist item" placeholder="Add an item" value=${text} maxlength="300" onInput=${e => set(e.currentTarget.value)} /><${Button} type="submit" disabled=${!text.trim()}>Add<//></form>
    ${!READY.every(r => p.tasks.some(t => t.title === r)) && html`<${Button} kind="ghost" small icon="plus" onClick=${() => add(READY)}>Add a pre-shoot checklist<//>`}</section>`;
}

/* ---------- Interviews ---------- */
function Interviews({ p }) {
  const [name, set] = useState(''), iv = p.interviews, add = () => { const names = name.split(/[,\n]/).map(s => s.trim()).filter(Boolean); if (!names.length) return; edit(d => { for (const n of names) d.interviews.people.push({ id: uid(), name: n, note: '', done: {} }); }); set(''); toast(names.length === 1 ? `Added ${names[0]}` : `Added ${names.length} people`); };
  const removeQuestion = async i => { if (!iv.questions[i].trim() && !iv.people.some(m => m.done[i]) || !iv.people.some(m => m.done[i]) || await confirm('Remove this question?', 'The ticks people have against it go too. You can undo this.', 'Remove')) edit(d => { d.interviews.questions.splice(i, 1); for (const m of d.interviews.people) m.done = Object.fromEntries(d.interviews.questions.map((_, j) => [j, !!m.done[j >= i ? j + 1 : j]])); }); };
  return html`<div class="columns"><div class="stack"><section class="panel"><h2>People</h2><form class="inline" onSubmit=${e => { e.preventDefault(); add(); }}><input type="text" aria-label="Name" placeholder="Name, or several separated by commas" value=${name} onInput=${e => set(e.currentTarget.value)} /><${Button} type="submit" kind="primary" disabled=${!name.trim()}>Add<//></form>
      ${!iv.people.length ? html`<p class="muted">Add the people you plan to interview, then tick questions off as they answer.</p>` : html`<ul class="people">${iv.people.map(m => { const n = iv.questions.filter((_, i) => m.done[i]).length, setM = (fn, key) => edit(d => fn(d.interviews.people.find(x => x.id === m.id)), { key }); return html`<li key=${m.id}><details open=${iv.people.length === 1}><summary><b>${m.name}</b><span>${n === iv.questions.length && n ? 'All answered' : `${n} of ${iv.questions.length} answered`}</span><${Icon} name="down" /></summary>
        ${iv.questions.map((q, i) => q.trim() && html`<${Check} class="big" checked=${m.done[i]} onValue=${v => setM(x => { x.done[i] = v; })}>${q}<//>`)}<${Field} label="Notes and best quotes"><${Text} area value=${m.note} onValue=${v => setM(x => { x.note = v; }, 'note' + m.id)} /><//><${Button} small kind="danger" onClick=${() => { edit(d => { d.interviews.people = d.interviews.people.filter(x => x.id !== m.id); }); toast(`Removed ${m.name}. Use Undo to bring them back.`); }}>Remove ${m.name}<//></details></li>`; })}</ul>`}</section></div>
    <section class="panel"><h2>Questions</h2><ol class="questions">${iv.questions.map((q, i) => html`<li key=${i} data-at=${'question' + i}><${Text} area rows=${2} aria-label=${`Question ${i + 1}`} value=${q} onValue=${v => edit(d => { d.interviews.questions[i] = v; }, { key: 'q' + i })} /><${Button} icon="x" kind="ghost" label=${`Remove question ${i + 1}`} onClick=${() => removeQuestion(i)} /></li>`)}</ol><${Button} icon="plus" onClick=${() => { edit(d => { d.interviews.questions.push(''); }); reveal('question' + iv.questions.length, { mark: false, focus: true }); }}>Add question<//></section></div>`;
}

/* ---------- Review ---------- */
function Review({ p }) {
  const [pictures, setPictures] = useState(true), [all, setAll] = useState(false), own = !followsEdit(p), [pick, setPick] = useState('shoot'), order = own ? pick : 'edit', suffix = own ? { edit: p.mode === 'photo' ? '-plan-order' : '-editing-order', shoot: '-shooting-order', both: '-both-orders' }[order] : '';
  const s = stats(p.shots), pace = pacing(p), left = p.shots.filter(x => x.essential && !x.done), tasks = p.tasks.filter(t => !t.done), people = p.interviews.people.filter(m => p.interviews.questions.some((q, i) => q.trim() && !m.done[i])), finished = p.status === 'completed';
  const report = () => reportText(p, state.gear.items, order), share = async () => { const text = shotListText(p, order); try { if (navigator.share) await navigator.share({ title: p.name, text }); else { await navigator.clipboard.writeText(text); toast('Shot list copied'); } } catch (e) { if (e.name !== 'AbortError') download(fileSlug(p.name) + '-shots' + suffix + '.txt', text, 'text/plain'); } };
  const finish = async () => { const gaps = [left.length && plural(left.length, 'essential shot') + ' not captured', tasks.length && plural(tasks.length, 'checklist item') + ' open'].filter(Boolean); if (!finished && gaps.length && !await confirm('Finish with gaps?', `There ${left.length + tasks.length === 1 ? 'is' : 'are'} ${gaps.join(' and ')}. You can reopen the project later.`, 'Finish anyway')) return; edit(d => { d.status = finished ? 'active' : 'completed'; }); toast(finished ? 'Project reopened' : 'Project finished'); };
  if (!s.total) return html`<${Empty} title="Nothing to review yet" action=${html`<${LinkButton} kind="primary" href=${href('plan/shots')}>Add shots<//>`}>Coverage, missing shots and notes appear here once the plan has shots.<//>`;
  // Actions come before the detail, so finishing and exporting are near the top on a phone.
  return html`<section class="panel"><div class="verdict"><strong>${percent(s.done, s.total)}%</strong><div><h2>${s.done === s.total ? 'Everything is captured' : left.length ? `${plural(left.length, 'essential shot')} missing` : `${plural(s.total - s.done, 'shot')} not captured, none essential`}</h2><p class="muted">${s.done} of ${s.total} shots${s.video ? `. Planned edit ${clock(pace.edit)}${pace.target ? `, target ${clock(pace.target)}` : ''}` : ''}${s.photo ? `. ${plural(s.images, 'image')} planned` : ''}</p></div></div>
      ${left.length > 0 && html`<ul class="rows">${left.slice(0, all ? undefined : 4).map(x => html`<li key=${x.id}><a class="grow" href=${href('plan/review', { shot: x.id })}><b>${x.title}</b><small>${p.scenes.find(c => c.id === x.sceneId).name}</small></a><${LinkButton} small href=${href('shoot', { shot: x.id })}>Shoot<//></li>`)}</ul>${left.length > 4 && !all && html`<div class="row"><${Button} small onClick=${() => setAll(true)}>Show all ${left.length}<//></div>`}`}</section>
  <div class="columns even"><div class="stack">
    <section class="panel"><h2>${finished ? 'Finished' : 'Wrap up'}</h2>${tasks.length + people.length > 0 && html`<ul class="next">${tasks.length > 0 && html`<li><a href=${href('plan/brief', { at: 'tasks' })}>${plural(tasks.length, 'checklist item')} still open<${Icon} name="right" /></a></li>`}${people.length > 0 && html`<li><a href=${href('plan/interviews')}>${plural(people.length, 'interview')} with unanswered questions<${Icon} name="right" /></a></li>`}</ul>`}<${Button} kind=${finished ? '' : 'primary'} onClick=${finish}>${finished ? 'Reopen project' : 'Finish project'}<//></section>
    <section class="panel"><h2>Share and export</h2>${imageIds(p).length > 0 && html`<${Check} checked=${pictures} onValue=${setPictures}>Include your pictures in plan files<//>`}${own && html`<div class="field"><label>Order for shot lists and reports</label><${Segments} label="Order for shot lists and reports" value=${pick} onValue=${setPick} options=${[['shoot', 'Shooting'], ['edit', orderName(p, 'edit').replace(' order', '')], ['both', 'Both']]} /></div>`}<div class="export"><${Button} icon="share" onClick=${share}>Send shot list as text<//>${canShareFiles && html`<${Button} icon="share" onClick=${() => shareProject(p, { pictures })}>Send plan file<//>`}<${Button} onClick=${() => exportProject(p, { progress: false, pictures })}>Plan file, for someone else to shoot<//><${Button} onClick=${() => exportProject(p, { progress: true, pictures })}>Plan file with progress and notes<//><${Button} onClick=${() => download(fileSlug(p.name) + '-shots' + suffix + '.csv', '\ufeff' + shotCSV(p, order), 'text/csv')}>Shot list for spreadsheets (CSV)<//><${Button} onClick=${() => download(fileSlug(p.name) + '-report' + suffix + '.txt', report(), 'text/plain')}>Shoot report (text)<//>${s.total > 1 && html`<${Button} onClick=${() => { editSettings(x => { x.plannerOrder = 'shoot'; }); go('plan/shots', { print: 1 }); }}>Print shooting list or save as PDF<//>`}<${Button} onClick=${() => { editSettings(x => { x.plannerView = 'storyboard'; x.plannerOrder = 'edit'; }); go('plan/shots', { print: 1 }); }}>Print storyboard or save as PDF<//></div></section>
  </div><div class="stack">
    <section class="panel"><h2>Coverage by scene</h2><ul class="coverage">${p.scenes.map(c => { const n = stats(sceneShots(p, c.id)); return n.total > 0 && html`<li key=${c.id}><span>${c.name}</span><${Progress} value=${n.done} max=${n.total} label=${c.name} /><b>${n.done}/${n.total}</b></li>`; })}</ul></section>
    <${Log} p=${p} />
  </div></div>`;
}
export function Log({ p }) {
  const [clip, setClip] = useState(''), [note, setNote] = useState('');
  return html`<section class="panel"><h2>Notes and takes</h2><${Field} label="Production notes"><${Text} area value=${p.log.notes} onValue=${v => edit(d => { d.log.notes = v; }, { key: 'log' })} /><//>
    <form class="take-form" onSubmit=${e => { e.preventDefault(); if (!clip.trim() && !note.trim()) return; edit(d => { d.log.takes.unshift({ id: uid(), clip: clip.trim(), note: note.trim(), at: nowISO() }); }); setClip(''); setNote(''); }}><${Field} label="Clip or card"><input type="text" value=${clip} onInput=${e => setClip(e.currentTarget.value)} /><//><${Field} label="Note"><input type="text" value=${note} onInput=${e => setNote(e.currentTarget.value)} /><//><${Button} type="submit" disabled=${!clip.trim() && !note.trim()}>Add take<//></form>
    ${p.log.takes.length > 0 && html`<ul class="rows">${p.log.takes.map(t => html`<li key=${t.id}><span class="grow"><b>${[t.clip, t.note].filter(Boolean).join(': ')}</b><small>${[t.shotId && findShot(p, t.shotId)?.title, when(t.at)].filter(Boolean).join(' · ')}</small></span><${Button} icon="x" kind="ghost" small label="Remove take" onClick=${() => edit(d => { d.log.takes = d.log.takes.filter(x => x.id !== t.id); })} /></li>`)}</ul>`}</section>`;
}
const when = at => (/^\d{4}-\d\d-\d\dT/.test(at) ? new Date(at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : at);
