/* A project's cover: shown on Projects, chosen from anywhere. */
import { html, useState, cx } from '../ui/html.js';
import { setQuery } from '../ui/router.js';
import { Button, FileButton, Sheet, Photo } from '../ui/parts.js';
import { Icon } from '../ui/icons.js';
import { state, updateProject, addImage, toast } from '../store/store.js';
import { setCover } from '../model/schema.js';
import { shootingShots } from '../model/shooting.js';
import { COVERS, shotType } from '../data/shots.js';

/** The chosen cover, or the picture of whatever is up next. */
export function coverOf(p) {
  if (p.cover === 'none') return {};
  if (p.cover === 'own') return { imageId: p.coverImageId };
  if (p.cover !== 'auto') { const slug = COVERS.find(c => c[0] === p.cover)?.[2]; if (slug) return { photo: slug }; }
  const shots = shootingShots(p), next = shots.find(s => !s.done && (s.photo || s.imageId)) || shots.find(s => s.photo || s.imageId);
  if (next) return { photo: next.photo, imageId: next.imageId };
  const first = shots.find(s => !s.done) || shots[0]; return first ? { photo: shotType(first.type).photos[0][0] } : {};
}
export const Cover = ({ p }) => { const c = coverOf(p), own = c.imageId && state.images[c.imageId]; return own ? html`<img src=${own} alt="" />` : c.photo ? html`<${Photo} id=${c.photo} alt="" fallback=${html`<${Icon} name="projects" />`} />` : html`<${Icon} name=${p.mode === 'photo' ? 'camera' : 'shoot'} />`; };
export const coverName = p => (p.cover === 'own' ? 'Your photo' : COVERS.find(c => c[0] === p.cover)?.[1]);

/** onPick(cover, imageId) */
export function CoverPicker({ p, onPick }) {
  const tile = (id, name, look, pick) => html`<button type="button" key=${id} class=${cx(p.cover === id && 'on')} aria-pressed=${p.cover === id} onClick=${pick}><span class="pic"><${Cover} p=${look} /></span><b>${name}</b></button>`;
  return html`<div class="row"><${FileButton} kind="primary" accept="image/*" onFile=${async f => onPick('own', await addImage(f))}>${p.cover === 'own' ? 'Use a different photo' : 'Use your own photo'}<//></div>
    <div class="types covers">${p.cover === 'own' && tile('own', 'Your photo', p, () => onPick('own', p.coverImageId))}${COVERS.map(([id, name]) => tile(id, name, { ...p, cover: id }, () => onPick(id)))}</div>
    <p class="muted">“Next shot” follows the picture of the next shot to capture.</p>`;
}
export function ChangeCover({ p }) {
  const close = () => setQuery({ cover: '' });
  const pick = (cover, imageId) => { const was = [p.cover, p.coverImageId]; close(); if (cover === was[0] && imageId === was[1]) return; updateProject(p.id, d => setCover(d, cover, imageId)); toast('Cover changed', { label: 'Undo', run: () => updateProject(p.id, d => setCover(d, ...was)) }); };
  return html`<${Sheet} title=${`Cover for ${p.name}`} size="wide" onClose=${close}><${CoverPicker} p=${p} onPick=${pick} /><//>`;
}
/** For the New project window: folded away until wanted. */
export function CoverField({ p, onPick }) {
  const [open, set] = useState(false);
  return html`<div class="field"><label>Cover</label><div class="cover-row"><span class="project-cover"><${Cover} p=${p} /></span><span class="grow">${coverName(p)}</span><${Button} aria-expanded=${open} onClick=${() => set(!open)}>${open ? 'Close' : 'Choose a cover'}<//></div>${open && html`<${CoverPicker} p=${p} onPick=${(...c) => { onPick(...c); set(false); }} />`}</div>`;
}
