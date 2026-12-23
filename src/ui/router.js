/* Hash routes: #/section/tab/id?key=value. No project content ever goes in the address. */
import { useState, useLayoutEffect } from 'preact/hooks';

/* Addresses used by v32–v42, so bookmarks and home-screen shortcuts keep working. */
const OLD = { home: 'projects', projects: 'projects', planner: 'plan/shots', 'shot-list': 'plan/shots', shoot: 'shoot', edit: 'plan/shots', share: 'plan/shots', brief: 'plan/brief', interviews: 'plan/interviews', log: 'plan/review', library: 'library/shots', gear: 'gear/mine', tools: 'settings', camera: 'gear/exposure', 'light-lab': 'gear/exposure', lighting: 'library/techniques', lab: 'library/styles', about: 'settings' };

export function parse(hash = location.hash) {
  let raw = hash.replace(/^#\/?/, '');
  const first = raw.split(/[/?]/)[0];
  if (!hash.startsWith('#/') && OLD[first]) raw = OLD[first];
  const [path, query = ''] = raw.split('?'), parts = path.split('/').filter(Boolean).map(s => { try { return decodeURIComponent(s); } catch { return ''; } });
  return { section: parts[0] || '', tab: parts[1] || '', id: parts[2] || '', q: Object.fromEntries(new URLSearchParams(query)) };
}
export const href = (path, q) => { const s = new URLSearchParams(Object.entries(q || {}).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString(); return '#/' + path + (s ? '?' + s : ''); };
export function go(path, q, { replace = false } = {}) {
  const next = href(path, q); if (next === location.hash) return;
  if (replace) { history.replaceState(null, '', next); dispatchEvent(new HashChangeEvent('hashchange')); } else location.hash = next;
}
/** Change query values on the current page without adding a history entry. */
export function setQuery(patch, options = { replace: true }) { const r = parse(); go([r.section, r.tab, r.id].filter(Boolean).join('/'), { ...r.q, ...patch }, options); }
export function useRoute() { const [route, set] = useState(parse()); useLayoutEffect(() => { const f = () => set(parse()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []); return route; }
