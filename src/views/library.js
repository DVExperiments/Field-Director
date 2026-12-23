import { html, useState } from '../ui/html.js';
import { href, go } from '../ui/router.js';
import { Tabs, Button, LinkButton, Segments, Select, Sheet, Photo, Credit, External } from '../ui/parts.js';
import { Icon } from '../ui/icons.js';
import { Schematic, Lesson, LightPlan } from '../ui/diagrams.js';
import { edit, toast, undo } from '../store/store.js';
import { addShot } from '../model/project.js';
import { SHOT_TYPES, SHOT_GROUPS, LIGHTING, isShotType, shotType } from '../data/shots.js';
import { TECHNIQUES, DIAGRAM_CHOICES } from '../data/techniques.js';
import { STYLES, EXERCISES } from '../data/practice.js';
import { RECIPES } from '../data/editing.js';
import { Practice } from './practice.js';
import { Editing } from './editing.js';
import { Portfolio } from './portfolio.js';
import { Templates } from './templates.js';

export function Library({ p, route }) {
  const views = { shots: ShotTypes, templates: Templates, techniques: Techniques, styles: Styles, practice: Practice, editing: Editing, portfolio: Portfolio }, tab = views[route.tab] ? route.tab : 'shots', View = views[tab];
  return html`<main class="page library" id="main"><h1 class="sr">Library</h1><${Tabs} label="Library" current=${tab} items=${[['shots', 'Shot types'], ['templates', 'Templates'], ['techniques', 'Techniques'], ['styles', 'Styles'], ['practice', 'Practice'], ['editing', 'Editing'], ['portfolio', 'Portfolio']].map(([id, n]) => [id, n, href('library/' + id)])} /><${View} key=${tab} p=${p} route=${route} /></main>`;
}

/* ---------- Shot types ---------- */
function ShotTypes({ p, route }) {
  const [group, set] = useState('All'), [q, setQ] = useState(''), open = isShotType(route.id) ? shotType(route.id) : null, words = q.toLowerCase().trim().split(/\s+/);
  const list = SHOT_TYPES.filter(t => (group === 'All' || t.group === group) && words.every(w => `${t.name} ${t.what} ${t.use} ${t.how}`.toLowerCase().includes(w)));
  return html`<div class="find"><label class="search"><${Icon} name="search" /><input type="search" aria-label="Search shot types" placeholder="Search shot types" value=${q} onInput=${e => setQ(e.currentTarget.value)} /></label><${Segments} label="Group" value=${group} onValue=${set} options=${['All', ...SHOT_GROUPS].map(g => [g, g])} /></div>
    ${!list.length ? html`<p class="muted">No shot type matches that.</p>` : html`<ul class="tiles">${list.map(t => html`<li key=${t.id}><a href=${href('library/shots/' + t.id)}><span class="pic"><${Photo} id=${t.photos[0][0]} alt="" /></span><b>${t.name}</b><small>${t.what}</small></a></li>`)}</ul>`}
    ${open && html`<${ShotType} key=${open.id} t=${open} p=${p} />`}`;
}
function ShotType({ t, p }) {
  const [n, setN] = useState(0), [scene, setScene] = useState(p?.scenes.at(-1).id), [ph, note] = t.photos[n];
  const add = () => { edit(d => addShot(d, { type: t.id, sceneId: scene, photo: ph })); toast(`Added to ${p.scenes.find(s => s.id === scene).name}`, { label: 'Undo', run: undo }); };
  return html`<${Sheet} title=${t.name} size="wide" onClose=${() => go('library/shots', {}, { replace: true })} footer=${p ? html`<${Select} aria-label="Scene" value=${scene} options=${p.scenes.map(s => [s.id, s.name])} onValue=${setScene} /><${Button} kind="primary" icon="plus" onClick=${add}>Add to ${p.name}<//>` : html`<${LinkButton} kind="primary" href=${href('projects', { new: 1 })}>Create a project to use this<//>`}>
    <div class="columns even"><div><figure class="big-photo"><${Photo} id=${ph} eager /><figcaption>${note}<br /><${Credit} id=${ph} /></figcaption></figure><div class="choices">${t.photos.map(([x, alt], i) => html`<button type="button" key=${x} class=${i === n ? 'on' : ''} aria-pressed=${i === n} aria-label=${`Example ${i + 1}: ${alt}`} onClick=${() => setN(i)}><${Photo} id=${x} alt="" /></button>`)}</div></div>
    <div class="prose"><h3>What it does</h3><p>${t.what}</p><h3>How to shoot it</h3><p>${t.how}</p><h3>When to use it</h3><p>${t.use}</p><div class="diagram"><${Schematic} type=${t.id} /></div></div></div><//>`;
}

/* ---------- Techniques ---------- */
function Techniques({ route }) {
  const t = TECHNIQUES[route.id];
  if (route.id === 'light') return html`<${NaturalLight} />`;
  if (t) return html`<${Technique} key=${route.id} t=${t} />`;
  return html`${[...new Set(TECHNIQUES.map(x => x.group))].map(g => html`<section key=${g}><h2>${g}</h2><ul class="tiles">${TECHNIQUES.map((x, i) => x.group === g && html`<li key=${i}><a href=${href('library/techniques/' + i)}><span class="pic"><${Photo} id=${x.photos[0].id} alt="" /></span><b>${x.title}</b><small>${x.summary}</small></a></li>`)}${g === 'Lighting' && html`<li><a href=${href('library/techniques/light')}><span class="pic"><${Lesson} kind="light" value=${1} /></span><b>Using natural light</b><small>Where to stand, seen from above.</small></a></li>`}</ul></section>`)}`;
}
const Back = ({ to, children }) => html`<a class="back" href=${href(to)}><${Icon} name="left" />${children}</a>`;
function Technique({ t }) {
  const [v, set] = useState(0), options = DIAGRAM_CHOICES[t.diagram];
  return html`<${Back} to="library/techniques">Techniques<//><h2 class="title">${t.title}</h2><div class="columns even"><div class="prose"><p class="lead">${t.summary}</p><p>${t.how}</p><h3>Watch out for</h3><p>${t.watch}</p>${t.exercises.length > 0 && html`<h3>Practise it</h3><ul class="plain">${t.exercises.map(i => html`<li><a href=${href('library/practice', { exercise: i })}>${EXERCISES[i].title}</a>, ${EXERCISES[i].minutes} min</li>`)}</ul>`}</div>
    <div><${Lesson} kind=${t.diagram} value=${v} /><${Segments} label="Compare" value=${v} options=${options.map((o, i) => [i, o])} onValue=${set} /></div></div>
    <div class="examples">${t.photos.map(x => html`<figure key=${x.id}><${Photo} id=${x.id} /><figcaption>${x.note}<br /><${Credit} id=${x.id} /></figcaption></figure>`)}</div>`;
}
function NaturalLight() {
  const [id, set] = useState(LIGHTING[0].id);
  return html`<${Back} to="library/techniques">Techniques<//><h2 class="title">Using natural light</h2><div class="columns even"><div><${LightPlan} id=${id} /></div><div class="prose"><${Segments} label="Light direction" value=${id} options=${LIGHTING.map(l => [l.id, l.id])} onValue=${set} /><p class="lead">${LIGHTING.find(l => l.id === id).tip}</p><p class="muted">Seen from above. The sun moves, so check again after twenty minutes.</p></div></div>`;
}

/* ---------- Styles ---------- */
function Styles({ route }) {
  const [q, setQ] = useState(''), s = STYLES[route.id];
  if (s) { const i = +route.id; return html`<${Back} to="library/styles">Styles<//><h2 class="title">${s.name}</h2><div class="columns even"><figure class="big-photo"><${Photo} id=${s.photo} eager /><figcaption><${Credit} id=${s.photo} /></figcaption></figure><div class="prose"><p class="lead">${s.summary}</p><h3>Ideas</h3><ul>${s.ideas.map(x => html`<li>${x[0].toUpperCase() + x.slice(1)}</li>`)}</ul><h3>Composition</h3><p>${s.composition}</p><h3>Light</h3><p>${s.light}</p><h3>Equipment</h3><p>${s.equipment}</p><div class="row"><${LinkButton} href=${href('library/practice', { style: i })}>Practise this style<//><${LinkButton} href=${href('library/portfolio/collections', { new: 1, style: i })}>Start a collection<//></div></div></div>
    ${s.recipes.length > 0 && html`<h3>Editing recipes that suit it</h3><ul class="tiles small">${s.recipes.map(r => html`<li><a href=${href('library/editing/' + r)}><span class="pic"><${Photo} id=${RECIPES[r].photo} alt="" /></span><b>${RECIPES[r].name}</b><small>${RECIPES[r].summary}</small></a></li>`)}</ul>`}
    ${s.links.length > 0 && html`<h3>More to look at</h3><p class="muted">These open on Pexels.</p><ul class="plain">${s.links.map(l => html`<li><${External} to=${`https://www.pexels.com/photo/${l.pexels}/`}>${l.caption}<//></li>`)}</ul>`}`; }
  const list = STYLES.map((x, i) => [x, i]).filter(([x]) => q.toLowerCase().trim().split(/\s+/).every(w => `${x.name} ${x.summary} ${x.ideas.join(' ')}`.toLowerCase().includes(w)));
  return html`<div class="find"><label class="search"><${Icon} name="search" /><input type="search" aria-label="Search styles" placeholder="Search styles and ideas" value=${q} onInput=${e => setQ(e.currentTarget.value)} /></label></div>${list.length ? html`<ul class="tiles">${list.map(([x, i]) => html`<li key=${i}><a href=${href('library/styles/' + i)}><span class="pic"><${Photo} id=${x.photo} alt="" /></span><b>${x.name}</b><small>${x.summary}</small></a></li>`)}</ul>` : html`<p class="muted">No style matches that.</p>`}`;
}
