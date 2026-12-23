/* Shoot: one shot at a time, big controls, reachable with a thumb. Ticks go straight into the plan. */
import { html, useState, useEffect, cx } from '../ui/html.js';
import { ShotEditor } from './shot-editor.js';
import { href, setQuery } from '../ui/router.js';
import { Button, LinkButton, Select, Sheet, Segments, Empty, ShotImage, Progress, Disclosure, prompt } from '../ui/parts.js';
import { Icon } from '../ui/icons.js';
import { state, edit, editSettings, undo, toast } from '../store/store.js';
import * as M from '../model/project.js';
import * as S from '../model/shooting.js';
import { groupBy } from './shooting.js';
import { shotType, LIGHTING } from '../data/shots.js';
import { slowMotion } from '../model/exposure.js';
import { duration, plural, uid, nowISO } from '../model/util.js';

/** Keep the screen on while shooting, where the browser allows it. */
function useWakeLock() {
  useEffect(() => {
    let lock = null, off = false;
    const get = async () => { if (off || document.hidden || !navigator.wakeLock) return; try { const l = await navigator.wakeLock.request('screen'); if (off) l.release(); else lock = l; } catch { /* battery saver or unsupported */ } };
    get(); document.addEventListener('visibilitychange', get);
    return () => { off = true; document.removeEventListener('visibilitychange', get); lock?.release().catch(() => {}); };
  }, []);
}

export function Shoot({ p, route }) {
  const [scene, setScene] = useState('all'), [show, setShow] = useState('all'), [list, setList] = useState(false);
  useWakeLock();
  const order = S.followsEdit(p) ? 'edit' : state.settings.shootOrder, all = M.queue(p, { sceneId: scene, shots: S.inOrder(p, order) }), st = M.stats(all), total = M.stats(p.shots), s = all.find(x => x.id === route.q.shot) || all.find(x => !x.done) || all[0], i = all.indexOf(s);
  useEffect(() => { document.querySelector('.shoot-body')?.scrollTo(0, 0); scrollTo(0, 0); }, [s?.id]);
  const jump = id => setQuery({ shot: id });
  const capture = () => {
    if (s.done) return edit(d => M.updateShot(d, s.id, { done: false }));
    const next = M.nextRemaining(all, s.id); edit(d => M.updateShot(d, s.id, { done: true })); navigator.vibrate?.(20);
    toast(`Captured “${s.title}”`, { label: 'Undo', run: () => { undo(); jump(s.id); } }); jump(next ? next.id : s.id);
  };
  const add = async () => { const title = await prompt('Add a shot', 'What do you need?', 'Add'); if (!title) return; const n = edit(d => M.addShot(d, { title, sceneId: scene === 'all' ? s?.sceneId : scene, after: s?.id })); jump(n.id); setList(false); };
  useEffect(() => { const key = e => { if (e.target.closest('input,textarea,select,dialog') || e.metaKey || e.ctrlKey) return; if (e.key === 'ArrowRight' && all[i + 1]) jump(all[i + 1].id); if (e.key === 'ArrowLeft' && all[i - 1]) jump(all[i - 1].id); }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); });
  if (!p.shots.length) return html`<main class="page" id="main"><${Empty} title="No shots to capture yet" action=${html`<${LinkButton} kind="primary" href=${href('plan/shots')}>Plan shots<//><${Button} onClick=${add}>Add one now<//>`}>Plan a few shots, or add them as you go.<//></main>`;
  const scenes = [['all', 'All scenes'], ...p.scenes.filter(c => p.shots.some(x => x.sceneId === c.id)).map(c => [c.id, c.name])];
  const finished = total.done === total.total;
  return html`<main class="shoot" id="main"><h1 class="sr">Shoot: ${p.name}</h1>
    <div class="shoot-top"><a class="btn ghost only" href=${href('plan/shots')} aria-label="Back to plan" title="Back to plan"><${Icon} name="left" /></a>
      ${scenes.length > 2 ? html`<${Select} aria-label="Scene" value=${scene} options=${scenes} onValue=${v => { setScene(v); setQuery({ shot: '' }); }} />` : html`<b class="grow clip">${p.name}</b>`}
      <${Button} icon="plan" onClick=${() => setList(true)}>${st.done} of ${st.total}<//><${Progress} value=${st.done} max=${st.total} label="Shots captured" /></div>
    ${!s ? html`<${Empty} title="No shots in this scene" />` : html`<div class="shoot-body"><div class="shoot-pic"><${ShotImage} shot=${s} eager />${s.done && html`<span class="stamp"><${Icon} name="check" />Captured</span>`}</div>
      <div class="shoot-info">${finished && html`<div class="banner good"><span><b>Everything is captured.</b> Check your clips before you leave.</span><${LinkButton} small href=${href('plan/review')}>Review<//></div>`}
        <p class="meta">${s.essential && html`<b class="ess"><${Icon} name="star" filled />Essential</b>`}${[shotType(s.type).name, M.findScene(p, s.sceneId).name].join(' · ')}</p><h2>${s.title}</h2>
        ${s.notes && html`<p class="notes">${s.notes}</p>`}
        <${Facts} p=${p} s=${s} /><${Notes} p=${p} s=${s} key=${s.id} />
        <div class="row"><${LinkButton} small icon="edit" href=${href('shoot', { shot: s.id, edit: s.id })}>Edit shot<//><${LinkButton} small icon="meter" href=${href('gear/exposure', { shot: s.id })}>Exposure<//><${Button} small icon="plus" onClick=${add}>Add a shot<//><${Button} small icon="sun" aria-pressed=${state.settings.theme === 'light'} onClick=${() => editSettings(x => { if (x.theme === 'light') x.theme = x.themeBefore || 'auto'; else { x.themeBefore = x.theme; x.theme = 'light'; } })}>Daylight screen<//></div>
        <${Disclosure} title="How to shoot it" summary=${shotType(s.type).name}><p>${shotType(s.type).how}</p><p class="muted">${shotType(s.type).use}</p><//></div></div>
    <div class="shoot-bar"><${Button} icon="left" label="Previous shot" disabled=${!all[i - 1]} onClick=${() => jump(all[i - 1].id)} /><button type="button" class=${cx('capture', s.done && 'on')} aria-pressed=${s.done} onClick=${capture}><${Icon} name="check" /><span>${s.done ? 'Captured' : 'Mark captured'}</span></button><${Button} icon="right" label="Next shot" disabled=${!all[i + 1]} onClick=${() => jump(all[i + 1].id)} /></div>`}
    ${route.q.edit && M.findShot(p, route.q.edit) && html`<${ShotEditor} p=${p} id=${route.q.edit} param="edit" order=${order} onClose=${id => setQuery({ edit: '', shot: id })} />`}
    ${list && html`<${Queue} p=${p} order=${order} all=${all} current=${s} show=${show} setShow=${setShow} onPick=${id => { jump(id); setList(false); }} onAdd=${add} onClose=${() => setList(false)} />`}
  </main>`;
}

function Facts({ p, s }) {
  const where = S.locationOf(p, s), e = M.settingsOf(s), video = s.media === 'video', cam = M.findGear(p, s.cameraId), lens = M.findGear(p, s.lensId), extra = s.gearIds.map(id => M.findGear(p, id)?.name).filter(Boolean);
  const big = [video && ['Frame rate', s.fps + ' fps'], e.shutter && ['Shutter', M.shutterText(e.shutter)], e.aperture && ['Aperture', 'f/' + e.aperture], e.iso && ['ISO', e.iso], s.focal && ['Focal length', /mm/i.test(s.focal) ? s.focal : s.focal + 'mm'], e.nd && ['ND', plural(e.nd, 'stop')], video && s.move !== 'Static' && ['Movement', s.move], video && ['Record', duration(s.record)], !video && ['Images', s.images], !video && s.orientation !== 'Flexible' && ['Orientation', s.orientation]].filter(Boolean);
  const slow = video && s.fps !== p.brief.timeline && slowMotion(s.fps, p.brief.timeline), tip = LIGHTING.find(l => s.lighting.includes(l.id))?.tip;
  return html`<dl class="facts">${big.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
    <dl class="lines">${[['Location', where], ['Subject', s.subject], ['Outfit', s.outfit], ['Pose', !video && s.pose]].map(([k, v]) => v && html`<div key=${k}><dt>${k}</dt><dd>${v}</dd></div>`)}${(cam || lens) && html`<div><dt>Camera</dt><dd>${[cam?.name, lens?.name].filter(Boolean).join(', ')}</dd></div>`}${extra.length > 0 && html`<div><dt>Equipment</dt><dd>${extra.join(', ')}</dd></div>`}${s.lighting && html`<div><dt>Lighting</dt><dd>${s.lighting}${tip && html`<small>${tip}</small>`}</dd></div>`}${e.wb && html`<div><dt>White balance</dt><dd>${e.wb}</dd></div>`}${slow && html`<div><dt>Playback</dt><dd>${slow}</dd></div>`}</dl>`;
}
function Notes({ p, s }) {
  const [text, set] = useState(''), takes = p.log.takes.filter(t => t.shotId === s.id);
  const add = e => { e.preventDefault(); if (!text.trim()) return; edit(d => { d.log.takes.unshift({ id: uid(), clip: '', note: text.trim(), at: nowISO(), shotId: s.id }); }); set(''); };
  return html`<form class="inline" onSubmit=${add}><input type="text" aria-label="Take note" placeholder="Take note, for example: clip 0412, best one" value=${text} enterkeyhint="done" onInput=${e => set(e.currentTarget.value)} /><${Button} type="submit" disabled=${!text.trim()}>Note<//></form>${takes.length > 0 && html`<ul class="takes">${takes.map(t => html`<li key=${t.id}><span>${[t.clip, t.note].filter(Boolean).join(': ')}</span><${Button} icon="x" kind="ghost" small label="Remove note" onClick=${() => edit(d => { d.log.takes = d.log.takes.filter(x => x.id !== t.id); })} /></li>`)}</ul>`}`;
}
function Queue({ p, order, all, current, show, setShow, onPick, onAdd, onClose }) {
  const list = all.filter(s => M.matches(p, s, { show })), at = S.positions(p, order), own = !S.followsEdit(p);
  return html`<${Sheet} title="Shots" size="drawer" onClose=${onClose} footer=${html`<${Button} icon="plus" onClick=${onAdd}>Add a shot<//><span class="grow"></span><${Button} kind="primary" onClick=${onClose}>Close<//>`}><${Segments} label="Show" value=${show} onValue=${setShow} options=${[['all', 'All'], ['left', 'To do'], ['essential', 'Essential'], ['done', 'Captured']]} />
    ${own && html`<${Segments} label="Follow" value=${order} onValue=${v => editSettings(x => { x.shootOrder = v; })} options=${['shoot', 'edit'].map(o => [o, S.orderName(p, o)])} />`}
    ${!list.length && html`<p class="muted">${show === 'essential' ? 'No essential shots outstanding.' : show === 'left' ? 'Nothing left to capture.' : 'Nothing here yet.'}</p>`}
    ${S.runs(p, list, order === 'shoot' ? groupBy(p) : 'scene').map(r => html`${r.label && html`<h3 key=${'h' + r.key}>${r.label}${r.again ? ' (back again)' : ''}</h3>`}<ul class="queue" key=${r.key}>${r.shots.map(s => html`<li key=${s.id}><button type="button" class=${cx(s.done && 'done')} aria-current=${s === current ? 'true' : undefined} onClick=${() => onPick(s.id)}><span class="thumb"><${ShotImage} shot=${s} /></span><span class="grow">${own ? `${at.get(s.id)}. ` : ''}${s.title}</span>${s.essential && !s.done && html`<${Icon} name="star" filled />`}${s.done && html`<${Icon} name="check" />`}</button></li>`)}</ul>`)}<//>`;
}
