/* The shooting order: the same shots, arranged for the day. Part of Plan, Shots; Shoot follows it. */
import { html, useState, cx } from '../ui/html.js';
import { href } from '../ui/router.js';
import { Button, Menu, Sheet, Check, Select, ShotImage, confirm } from '../ui/parts.js';
import { Icon } from '../ui/icons.js';
import { reveal, keepInView } from '../ui/reveal.js';
import { dragHandle } from '../ui/drag.js';
import { state, edit, editSettings, undo, toast } from '../store/store.js';
import * as M from '../model/project.js';
import * as S from '../model/shooting.js';
import { inferType, shotType } from '../data/shots.js';
import { duration, plural, sum } from '../model/util.js';

/** The heading in use: the chosen one when the plan says anything about it, otherwise scenes. */
export const groupBy = p => { const by = state.settings.shootGroup; return by === 'none' || S.groupState(p, by) === 'ok' ? by : 'scene'; };
export function GroupSelect({ p }) {
  const by = groupBy(p), options = Object.keys(S.GROUPS).filter(k => k === by || k === 'scene' || S.groupState(p, k) === 'ok').map(k => [k, S.GROUPS[k].name]);
  return html`<${Select} aria-label="Group by" value=${by} options=${[...options.map(([k, l]) => [k, 'Group by ' + l.toLowerCase()]), ['none', 'No headings']]} onValue=${v => editSettings(s => { s.shootGroup = v; })} />`;
}
/** Where a shot sits in the other order: "Edit 3". Empty until the two orders are separate. */
export const place = (p, n, order) => (S.followsEdit(p) || !n ? '' : `${order === 'shoot' ? 'Shoot' : p.mode === 'photo' ? 'Plan' : 'Edit'} ${n}`);
/** A label of its own where there is room. On a phone it leads the line under the title instead. */
export const Position = ({ text, narrow }) => text && html`<span class=${narrow ? 'pos-narrow' : 'pos'}>${text}${narrow ? ' · ' : ''}</span>`;

export function orderActions(p) {
  const own = !S.followsEdit(p), first = S.orderName(p, 'edit').toLowerCase();
  return [['Shooting order'], [`Go back to the ${first}`, () => { edit(S.followEdit); toast(`Shooting order matches the ${first} again`, { label: 'Undo', run: undo }); }, { disabled: !own }],
    [`Rearrange the ${first} to match`, async () => { if (!await confirm(`Change the ${first}?`, `Your ${first} is replaced by the order you shoot in. Every shot stays in its scene, and scenes run in the order you first shoot them.${S.splitsScenes(p) ? ' You return to some scenes later in the shoot, so the two will not match exactly.' : ''} You can undo this.`, 'Rearrange', true)) return; edit(S.editFollowsShooting); toast(`The ${first} now follows the shoot`, { label: 'Undo', run: undo }); }, { disabled: !own }]];
}

export function ShootingList({ p, visible, filtering, picked, toggle, colour, Done, Star }) {
  const by = groupBy(p), at = S.positions(p, 'shoot'), was = S.positions(p, 'edit'), list = S.runs(p, visible, by), g = S.GROUPS[by], [text, set] = useState(''), last = S.shootingShots(p).at(-1);
  const add = e => { e.preventDefault(); const title = text.trim(); if (!title) return; edit(d => M.addShot(d, { title, sceneId: last?.sceneId, after: last?.id })); set(''); keepInView(e.currentTarget); };
  const move = (r, by2) => { edit(d => S.moveRun(d, by, r.key, by2)); reveal(r.shots[0].id); };
  return html`<h1 class="print-only">${p.name}: shooting order</h1>${S.followsEdit(p) && p.shots.length > 1 && html`<p class="muted no-print">Follows the ${S.orderName(p, 'edit').toLowerCase()} for now. Move a shot and this order becomes its own. The ${p.mode === 'photo' ? 'plan' : 'edit'} stays as it is.</p>`}
  <div class="list shooting" data-axis="y">${list.map((r, i) => html`<section key=${r.key} class="run">${r.label && html`<header class="scene-head"><h2>${r.label}</h2>${r.again && html`<span class="pos">Back again</span>`}<span class="meta">${[plural(r.shots.length, 'shot'), sum(r.shots, s => (s.media === 'video' ? s.record : 0)) > 0 && duration(sum(r.shots, s => (s.media === 'video' ? s.record : 0))) + ' to record'].filter(Boolean).join(' · ')}</span>${!filtering && !picked && list.length > 1 && html`<${Menu} label=${`Actions for ${r.label}${r.again ? ', back again' : ''}`} items=${[['Shoot earlier', () => move(r, -1), { disabled: !i }], ['Shoot later', () => move(r, 1), { disabled: i === list.length - 1 }]]} />`}</header>`}
    <ol class="shot-list">${r.shots.map(s => { const other = place(p, was.get(s.id), 'edit'), cam = M.findGear(p, s.cameraId), lens = M.findGear(p, s.lensId), facts = [by !== 'scene' && M.findScene(p, s.sceneId).name, by !== 'subject' && s.subject, by !== 'outfit' && s.outfit, by !== 'pose' && s.pose, by !== 'lighting' && s.lighting, by !== 'camera' && cam?.name, by !== 'lens' && lens?.name].filter(Boolean); return html`<li key=${s.id} data-shot=${s.id} class=${cx('shot-row', s.done && 'done', picked?.has(s.id) && 'picked')} style=${colour(s)}>
      ${picked ? html`<label class="pick"><input type="checkbox" checked=${picked.has(s.id)} aria-label=${'Select ' + s.title} onChange=${() => toggle(s.id)} /></label>` : html`<button type="button" class="grip" aria-label=${`Move ${s.title} in the shooting order. Drag, or use the arrow keys`} title="Drag to reorder" ...${dragHandle(s.id, 'shoot')}><${Icon} name="grip" /></button>`}
      <b class="num">${at.get(s.id)}</b><a class="row-main" href=${href('plan/shots', { shot: s.id })} onClick=${e => { if (picked) { e.preventDefault(); toggle(s.id); } }}><span class="thumb"><${ShotImage} shot=${s} /></span><span class="grow"><b>${s.title}</b><small><${Position} narrow text=${other} />${facts.join(' · ') || shotType(s.type).name}</small></span><${Position} text=${other} /></a><${Star} s=${s} /><${Done} s=${s} /></li>`; })}</ol></section>`)}
    ${!filtering && !picked && html`<form class="quick" onSubmit=${add}><${Icon} name="plus" /><input type="text" value=${text} maxlength="300" placeholder="Add a shot at the end" aria-label="Add a shot to the end of the shooting order" enterkeyhint="done" onInput=${e => set(e.currentTarget.value)} />${text.trim() && html`<small>${shotType(inferType(text)).name}</small><button type="submit" class="btn small primary"><span>Add</span></button>`}</form>`}</div>`;
}

/** Proposes, shows the effect, and changes nothing until asked. */
export function SuggestOrder({ p, onClose }) {
  const all = S.suggestable(p), usable = all.filter(x => x.state === 'ok').map(x => x.by), stars = S.groupState(p, 'essential') === 'ok';
  const [by, setBy] = useState(usable), [essential, setEssential] = useState(stars), now = S.shootingShots(p).map(s => s.id), next = S.suggestOrder(p, { by, essential }), changed = next.some((id, i) => id !== now[i]), old = new Map(now.map((id, i) => [id, i + 1]));
  const missing = all.filter(x => x.state === 'none').map(x => S.GROUPS[x.by].name.toLowerCase()), effect = usable.filter(k => k !== 'when').map(k => [S.GROUPS[k].name, S.changesNeeded(p, now, k), S.changesNeeded(p, next, k)]);
  const apply = () => { edit(d => { d.shootOrder = next; }); onClose(); toast('Shooting order updated', { label: 'Undo', run: undo }); };
  return html`<${Sheet} title="Suggest a shooting order" size="wide" onClose=${onClose} footer=${html`<span class="grow muted wide-only">${changed ? 'Nothing changes until you use it.' : 'Your order already fits.'}</span><${Button} onClick=${onClose}>Cancel<//><${Button} kind="primary" disabled=${!changed} onClick=${apply}>Use this order<//>`}>
    ${!usable.length && !stars ? html`<p>There is nothing to group by yet. Add locations, dates, lighting, subjects or equipment to your shots, or mark some as essential, then come back.</p>` : html`<div class="columns even"><div class="stack"><fieldset><legend>Keep together, most important first</legend>${usable.map(k => html`<${Check} key=${k} checked=${by.includes(k)} onValue=${v => setBy(v ? [...by, k] : by.filter(x => x !== k))}>${k === 'when' ? 'Date and call time, in order' : S.GROUPS[k].name}<//>`)}${stars && html`<${Check} checked=${essential} onValue=${setEssential}>Essential shots first in each group<//>`}</fieldset>
        ${effect.length > 0 && html`<table class="effect"><thead><tr><th>Changes needed</th><th>Now</th><th>Suggested</th></tr></thead><tbody>${effect.map(([n, a, b]) => html`<tr key=${n}><td>${n}</td><td>${a}</td><td class=${cx(b < a && 'better')}>${b}</td></tr>`)}</tbody></table>`}
        <p class="muted">Worked out only from what is in your plan.${missing.length ? ` Not used, because no shot has it: ${missing.join(', ')}.` : ''} Captured shots stay at the front. Travel and set-up times are not known.</p></div>
      <ol class="preview">${next.map((id, i) => { const s = M.findShot(p, id), was = old.get(id); return html`<li key=${id}><b>${i + 1}</b><span class="grow">${s.title}<small>${[M.findScene(p, s.sceneId).name, by.includes('location') && S.locationOf(p, s), by.includes('lighting') && s.lighting].filter(Boolean).join(' · ')}</small></span><small>${was === i + 1 ? 'Same' : 'Was ' + was}</small></li>`; })}</ol></div>`}<//>`;
}
