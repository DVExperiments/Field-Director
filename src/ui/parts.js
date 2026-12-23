/* Shared interface parts. Every screen is built from these. */
import { html, useState, useEffect, useLayoutEffect, useRef, cx, h } from './html.js';
import { Icon } from './icons.js';
import { Schematic } from './diagrams.js';
import { state, changed, addImage, toast } from '../store/store.js';
import { PHOTOS } from '../data/photos.js';
import { shotType } from '../data/shots.js';

/* ---------- controls ---------- */
export const Button = ({ icon, kind = '', small, label, children, ...p }) => html`<button type="button" class=${cx('btn', kind, small && 'small', icon && !children && 'only')} aria-label=${label} title=${label} ...${p}>${icon && html`<${Icon} name=${icon} filled=${p.filled} />`}${children && html`<span>${children}</span>`}</button>`;
export const LinkButton = ({ icon, kind = '', small, children, ...p }) => html`<a class=${cx('btn', kind, small && 'small')} ...${p}>${icon && html`<${Icon} name=${icon} />`}<span>${children}</span></a>`;

let n = 0;
const useId = () => useRef('f' + ++n).current;
export function Field({ label, hint, warn, children, wide, class: c, 'data-at': at }) {
  const id = useId(), child = Array.isArray(children) ? children.find(x => x?.type) : children;
  if (child?.props) { child.props.id ||= id; if (hint || warn) child.props['aria-describedby'] = id + 'h'; }
  return html`<div class=${cx('field', wide && 'wide', c)} data-at=${at}><label for=${child?.props?.id || id}>${label}</label>${children}${(hint || warn) && html`<small id=${id + 'h'} class=${warn ? 'warn-text' : ''}>${warn || hint}</small>`}</div>`;
}
/** Text that saves as you type. */
export const Text = ({ value, onValue, area, rows = 3, ...p }) => (area ? html`<textarea rows=${rows} value=${value || ''} onInput=${e => onValue(e.currentTarget.value)} ...${p} />` : html`<input type="text" value=${value || ''} onInput=${e => onValue(e.currentTarget.value)} ...${p} />`);
/** Number (or parsed text) that saves when you finish, and puts the old value back if it makes no sense. */
export function Num({ value, onValue, min, max, step, parse, format = v => v ?? '', allowEmpty = true, ...p }) {
  const [draft, set] = useState(null), shown = draft ?? String(format(value));
  const commit = () => {
    if (draft === null) return; const t = draft.trim(); set(null);
    if (!t) { if (allowEmpty) onValue(null); return; }
    let v = parse ? parse(t) : Number(t); if (v === null || !Number.isFinite(v)) { toast('That value isn’t valid, so it was put back.'); return; }
    if (min !== undefined) v = Math.max(min, v); if (max !== undefined) v = Math.min(max, v);
    onValue(v);
  };
  return html`<input type=${parse ? 'text' : 'number'} inputmode=${parse ? 'text' : 'decimal'} min=${min} max=${max} step=${step || 'any'} value=${shown} onInput=${e => set(e.currentTarget.value)} onBlur=${commit} onKeyDown=${e => e.key === 'Enter' && e.currentTarget.blur()} ...${p} />`;
}
export const Select = ({ value, options, onValue, ...p }) => html`<select value=${value} onChange=${e => onValue(e.currentTarget.value)} ...${p}>${options.map(o => { if (o.group) return o.options.length > 0 && html`<optgroup label=${o.group}>${o.options.map(([v, l]) => html`<option value=${v} selected=${String(v) === String(value)}>${l}</option>`)}</optgroup>`; const [v, l] = Array.isArray(o) ? o : [o, o]; return html`<option value=${v} selected=${String(v) === String(value)}>${l}</option>`; })}</select>`;
export const Check = ({ checked, onValue, children, class: c, ...p }) => html`<label class=${cx('check', c)}><input type="checkbox" checked=${checked} onChange=${e => onValue(e.currentTarget.checked)} ...${p} /><span>${children}</span></label>`;
export const Segments = ({ value, options, onValue, label, class: c }) => html`<div class=${cx('segments', c)} role="group" aria-label=${label}>${options.map(([v, l]) => html`<button type="button" aria-pressed=${v === value} onClick=${() => onValue(v)}>${l}</button>`)}</div>`;
export const Tabs = ({ items, current, label }) => {
  const ref = useRef(); useEffect(() => { const el = ref.current?.querySelector('[aria-current]'); if (el) ref.current.scrollLeft = el.offsetLeft - 24; }, [current]);
  return html`<nav class="tabs" aria-label=${label} ref=${ref}>${items.map(([id, name, to, count]) => html`<a href=${to} aria-current=${id === current ? 'page' : undefined}>${name}${count ? html` <i>${count}</i>` : ''}</a>`)}</nav>`;
};
export const Progress = ({ value, max, label }) => html`<div class="progress" role="progressbar" aria-label=${label} aria-valuemin="0" aria-valuemax=${max} aria-valuenow=${value}><i style=${`width:${max ? Math.min(100, (value / max) * 100) : 0}%`} /></div>`;
export const Empty = ({ title, children, action }) => html`<div class="empty"><h2>${title}</h2>${children && html`<p>${children}</p>`}${action && html`<div class="row center">${action}</div>`}</div>`;
export const Disclosure = ({ title, summary, open, onToggle, children }) => html`<details class="disclosure" open=${open} onToggle=${e => onToggle?.(e.currentTarget.open)}><summary><b>${title}</b><span>${summary}</span><${Icon} name="down" /></summary><div class="disclosure-body">${children}</div></details>`;
export const External = ({ to, children }) => html`<a href=${to} target="_blank" rel="noopener noreferrer">${children} ↗</a>`;

/* ---------- dialogs ---------- */
export function Sheet({ title, onClose, children, size = '', footer, head }) {
  const ref = useRef(), down = useRef(false);
  useLayoutEffect(() => { const d = ref.current, back = document.activeElement; d.showModal(); return () => { d.close(); if (back?.isConnected) back.focus({ preventScroll: true }); }; }, []);
  return html`<dialog ref=${ref} class=${cx('sheet', size)} aria-label=${title} onCancel=${e => { e.preventDefault(); onClose(); }} onPointerDown=${e => { down.current = e.target === ref.current; }} onClick=${e => { if (e.target === ref.current && down.current) onClose(); }}>
    <div class="sheet-box"><header><h2 tabindex="-1" autofocus>${title}</h2>${head}<${Button} icon="x" kind="ghost" label="Close" onClick=${onClose} /></header><div class="sheet-body">${children}</div>${footer && html`<footer>${footer}</footer>`}</div></dialog>`;
}
let ask = null, asked = 0;
const openAsk = d => new Promise(resolve => { ask = { ...d, id: ++asked, resolve: v => { ask = null; changed(); resolve(v); } }; changed(); });
/** Ask before something that Undo cannot bring back. */
export const confirm = (title, text, action = 'Continue', danger = false) => openAsk({ title, text, action, danger });
export const prompt = (title, label, action = 'Save', value = '') => openAsk({ title, label, action, value, input: true });
export const tell = (title, text) => openAsk({ title, text, action: 'OK', only: true });
export const AskHost = () => (ask ? html`<${Ask} key=${ask.id} a=${ask} />` : null);
function Ask({ a }) {
  const [value, set] = useState(a.value || ''), ok = () => { if (a.input && !value.trim()) return; a.resolve(a.input ? value.trim() : true); };
  return html`<${Sheet} title=${a.title} size="mini" onClose=${() => a.resolve(a.input ? null : false)} footer=${html`${!a.only && html`<${Button} onClick=${() => a.resolve(a.input ? null : false)}>Cancel<//>`}<${Button} kind=${a.danger ? 'danger solid' : 'primary'} onClick=${ok}>${a.action}<//>`}>
    ${a.text && html`<p>${a.text}</p>`}${a.input && html`<${Field} label=${a.label}><input type="text" value=${value} maxlength="160" onInput=${e => set(e.currentTarget.value)} onKeyDown=${e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }} /><//>`}<//>`;
}
export function Menu({ items, label = 'More actions', icon = 'more', text }) {
  const [open, set] = useState(false), ref = useRef();
  useEffect(() => { if (!open) return; const off = e => { if (!ref.current?.contains(e.target)) set(false); }, esc = e => { if (e.key === 'Escape') { set(false); ref.current?.querySelector('button')?.focus(); } }; document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc); return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); }; }, [open]);
  return html`<div class="menu" ref=${ref}><${Button} icon=${icon} kind="ghost" label=${text ? (label === 'More actions' ? undefined : `${label}: ${text}`) : label} aria-expanded=${open} aria-haspopup="true" onClick=${() => set(!open)}>${text}<//>${open && html`<div class="menu-list">${items.filter(Boolean).map(([name, run, o = {}]) => !run ? html`<p>${name}</p>` : html`<button type="button" class=${o.danger ? 'danger' : ''} disabled=${o.disabled} onClick=${() => { set(false); run(); }}>${name}</button>`)}</div>`}</div>`;
}
export const Toast = () => (state.toast ? html`<div class="toast" role="status" key=${state.toast.id}><span>${state.toast.text}</span>${state.toast.action && html`<button type="button" onClick=${() => { const run = state.toast?.action.run; state.toast = null; run?.(); changed(); }}>${state.toast.action.label}</button>`}</div>` : null);

/* ---------- pictures ---------- */
export const pexels = (id, w = 800) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
export const photoSrc = ref => (typeof ref === 'number' ? pexels(ref) : `assets/photos/${ref}.jpg`);
/** A bundled photo, or a Pexels photo an earlier version saved. Never leaves a broken image. */
export function Photo({ id, alt, eager, fallback }) {
  const [bad, set] = useState(false); useEffect(() => set(false), [id]);
  if (bad || (typeof id === 'string' && !PHOTOS[id])) return fallback || html`<div class="photo-gone">Photo unavailable</div>`;
  const p = PHOTOS[id];
  return html`<img src=${photoSrc(id)} alt=${alt ?? p?.alt ?? 'Reference photograph'} width=${p?.w} height=${p?.h} loading=${eager ? 'eager' : 'lazy'} decoding="async" referrerpolicy="no-referrer" onError=${() => set(true)} />`;
}
export const Credit = ({ id }) => { const p = PHOTOS[id]; return typeof id === 'number' ? html`<small class="credit"><${External} to=${`https://www.pexels.com/photo/${id}/`}>Pexels<//></small>` : p ? html`<small class="credit">Photo: <${External} to=${p.source}>${p.author}<//> · CC BY 2.0</small>` : null; };
/** What a shot looks like: your picture, then a chosen reference, then a framing diagram. */
export function ShotImage({ shot, eager }) {
  const own = shot.imageId && state.images[shot.imageId], sketch = html`<${Schematic} type=${shot.type} />`;
  if (own) return html`<img src=${own} alt=${'Reference for ' + shot.title} decoding="async" />`;
  return shot.photo ? html`<${Photo} id=${shot.photo} alt=${shotType(shot.type).name + ' reference'} eager=${eager} fallback=${sketch} />` : sketch;
}
export const FileButton = ({ accept, onFile, children, icon = 'image', small, kind, label }) => { const ref = useRef(); return html`<${Button} icon=${icon} small=${small} kind=${kind} label=${label} onClick=${() => ref.current.click()}>${children}<//><input ref=${ref} type="file" hidden accept=${accept} onChange=${async e => { const el = e.currentTarget, f = el.files[0]; el.value = ''; if (f) try { await onFile(f); } catch (err) { tell('That didn’t work', err.message); } }} />`; };
export async function pickImage(file, use) { use(await addImage(file)); }

export function GearPhoto({ item }) {
  const [bad, set] = useState(false), p = item.photo;
  return html`<div class="gear-pic">${p && !bad ? html`<img src=${p.src} alt="" loading="lazy" referrerpolicy="no-referrer" onError=${() => set(true)} />` : html`<${Icon} name=${item.kind} />`}</div>`;
}
export function download(name, content, type = 'application/json') { const url = URL.createObjectURL(new Blob([content], { type })), a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000); }
export { h };
