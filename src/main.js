import { html, render, useStore, useEffect, cx } from './ui/html.js';
import { useRoute, href, go, setQuery } from './ui/router.js';
import { Icon } from './ui/icons.js';
import { reveal } from './ui/reveal.js';
import { Button, Menu, Toast, AskHost, Empty, LinkButton } from './ui/parts.js';
import { state, start, active, liveProjects, openProject, undo, redo, flush, subscribe } from './store/store.js';
import { registerWorker, worker, applyUpdate } from './ui/offline.js';
import { Projects, NewProject } from './views/projects.js';
import { ChangeCover } from './views/cover.js';
import { Plan } from './views/plan.js';
import { Shoot } from './views/shoot.js';
import { Gear } from './views/gear.js';
import { Library } from './views/library.js';
import { Settings } from './views/settings.js';
import { SaveHost } from './views/templates.js';

const NAV = [['projects', 'Projects', 'projects'], ['plan', 'Plan', 'plan/shots'], ['shoot', 'Shoot', 'shoot'], ['gear', 'Gear', 'gear/project'], ['library', 'Library', 'library/shots']];
const TITLES = { projects: 'Projects', plan: 'Plan', shoot: 'Shoot', gear: 'Gear', library: 'Library', settings: 'Settings' };

function SaveStatus() {
  const error = state.save === 'error';
  return html`<span class=${cx('save', state.save)} role="status">${error ? html`<button type="button" onClick=${() => flush()}>Not saved. Retry</button>` : state.save === 'saving' ? 'Saving' : 'Saved'}</span>`;
}
function Switcher({ project }) {
  const others = liveProjects().filter(p => p.id !== project?.id && p.status !== 'completed').sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 8);
  return html`<div class="switcher"><${Menu} icon="down" label="Project" text=${project?.name || 'Choose a project'} items=${[...others.map(p => [p.name, () => openProject(p.id)]), ['All projects', () => go('projects')], ['New project', () => go('projects', { new: 1 })]]} /></div>`;
}
const NoProject = ({ title }) => html`<${Empty} title=${title} action=${html`<${LinkButton} kind="primary" href=${href('projects', { new: 1 })}>New project<//>${liveProjects().length > 0 && html`<${LinkButton} href=${href('projects')}>Open a project<//>`}`}>${liveProjects().length ? 'Open a project first, then come back here.' : 'Create a project first. It takes a name and one tap.'}<//>`;

function App() {
  useStore(); const route = useRoute(), project = active(), section = TITLES[route.section] ? route.section : 'projects';
  useEffect(() => { document.title = `${TITLES[section]}${project && ['plan', 'shoot'].includes(section) ? ': ' + project.name : ''} · Field Director`; }, [section, project?.name]);
  useEffect(() => { scrollTo(0, 0); }, [route.section, route.tab, route.id]);
  // Links can name the exact place they mean: plan/brief?at=length.
  useEffect(() => { if (route.q.at && state.ready) { reveal(route.q.at, { focus: route.q.at !== 'tasks' }); setQuery({ at: '' }); } }, [route.q.at, state.ready]);
  useEffect(() => { const t = state.settings.theme; if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()); }, [state.settings.theme, state.ready]);
  if (!state.ready) return html`<div class="boot">Opening your projects</div>`;
  const needs = !project && (section === 'plan' || section === 'shoot'), shooting = section === 'shoot' && project;
  const covering = route.q.cover && liveProjects().find(p => p.id === route.q.cover);
  const page = needs ? html`<main class="page" id="main"><${NoProject} title=${section === 'plan' ? 'Nothing to plan yet' : 'Nothing to shoot yet'} /></main>`
    : section === 'plan' ? html`<${Plan} key=${project.id} p=${project} route=${route} />` : section === 'shoot' ? html`<${Shoot} key=${project.id} p=${project} route=${route} />`
    : section === 'gear' ? html`<${Gear} p=${project} route=${route} />` : section === 'library' ? html`<${Library} p=${project} route=${route} />` : section === 'settings' ? html`<${Settings} route=${route} />` : html`<${Projects} route=${route} />`;
  return html`<a class="skip" href="#main" onClick=${e => { e.preventDefault(); const m = document.getElementById('main'); m.tabIndex = -1; m.focus(); }}>Skip to content</a>
    <div class=${cx('app', shooting && 'is-shooting')}>
      <header class="top"><a class="brand" href=${href('projects')} aria-label="Field Director, projects"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v5H3zM3 11h18v8H3zM7 5l2 5M12 5l2 5M17 5l2 5" /></svg><span>Field Director</span></a>
        <nav class="nav" aria-label="Main">${NAV.map(([id, name, to]) => html`<a href=${href(to)} aria-current=${section === id ? 'page' : undefined}><${Icon} name=${id} /><span>${name}</span></a>`)}</nav>
        <${Switcher} project=${project} /><div class="top-end"><${SaveStatus} />
          ${project && html`<${Button} icon="undo" kind="ghost" label="Undo" disabled=${!state.undo.length} onClick=${undo} /><span class="wide-only"><${Button} icon="redo" kind="ghost" label="Redo" disabled=${!state.redo.length} onClick=${redo} /></span>`}
          <a class="btn ghost only" href=${href('settings')} aria-label="Settings" title="Settings" aria-current=${section === 'settings' ? 'page' : undefined}><${Icon} name="settings" /></a></div></header>
      ${state.save === 'error' && html`<div class="banner error" role="alert"><span><b>Your latest changes are not saved.</b> ${state.saveError} Keep this page open and export a backup now.</span><${LinkButton} small href=${href('settings')}>Back up<//></div>`}
      ${worker.update && html`<div class="banner"><span>A new version of Field Director is ready.</span><${Button} small onClick=${async () => { await flush(); applyUpdate(); }}>Reload<//></div>`}
      ${page}
    </div>${section === 'projects' && route.q.new && html`<${NewProject} key=${route.q.from || ''} from=${route.q.from} />`}${covering && html`<${ChangeCover} key=${covering.id} p=${covering} />`}<${Toast} /><${SaveHost} /><${AskHost} />`;
}

addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
  const typing = e.target.closest?.('input:not([type=checkbox]):not([type=range]),textarea,select');
  if (e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); (e.shiftKey ? redo : undo)(); }
  if (e.key.toLowerCase() === 'y' && !typing) { e.preventDefault(); redo(); }
});
render(html`<${App} />`, document.getElementById('app'));
start().then(() => registerWorker());
/* A small, read-only handle for support and automated tests. */
window.fieldDirector = { get state() { return state; }, flush, subscribe };
