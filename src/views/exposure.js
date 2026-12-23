/* Exposure tools: calculator, metering from a reference shot, phone histogram, recording modes. */
import { html, useState, useEffect, useRef } from '../ui/html.js';
import { setQuery, href } from '../ui/router.js';
import { Button, LinkButton, Field, Num, Select, Segments, Check, External } from '../ui/parts.js';
import { edit, toast, state, usedResource } from '../store/store.js';
import { findShot, findGear, updateShot, settingsOf, shutterText, parseShutter } from '../model/project.js';
import * as X from '../model/exposure.js';
import { cameraProfile } from '../model/gear.js';
import { CAMERA_PROFILES } from '../data/profiles.js';
import { RATES, TIMELINES, WHITE_BALANCE } from '../data/shots.js';
import { normalisePreset, capturePreset } from '../model/resources.js';
import { PresetSelect, openSave } from './templates.js';

const initial = (shot, p) => { const e = shot ? settingsOf(shot) : {}, fps = shot?.fps || p?.brief.timeline || 25; return { video: shot ? shot.media === 'video' : p?.mode !== 'photo', fps, unknown: 'iso', ev: e.ev ?? 9, nd: e.nd ?? 0, comp: 0, aperture: e.aperture ?? 5.6, shutter: e.shutter ?? (shot?.media === 'photo' ? 250 : X.shutterFor(fps)), iso: e.iso ?? 100, wb: e.wb ?? '', source: e.source || 'Bright interior, estimated' }; };
export function Exposure({ p, route }) {
  const shot = p && route.q.shot ? findShot(p, route.q.shot) : null;
  return html`<div class="columns"><div class="stack"><${Calculator} key=${shot?.id || 'none'} p=${p} shot=${shot} /></div><div class="stack"><${Meter} /><${Assistant} /><${Modes} p=${p} /></div></div>`;
}
function Calculator({ p, shot }) {
  const [v, setV] = useState(() => initial(shot, p)), [ref, setRef] = useState({ aperture: 5.6, shutter: 125, iso: 100, nd: 0 }), [useRefShot, setUse] = useState(false), set = patch => setV(x => ({ ...x, ...patch }));
  const r = X.solve(v), warn = X.warnings(r, { fps: v.video ? v.fps : 0 }), sane = [r.aperture, r.shutter, r.iso].every(Number.isFinite) && r.aperture >= 0.7 && r.aperture <= 64 && r.shutter <= 32000 && r.iso >= 25 && r.iso <= 409600;
  const round = { aperture: +r.aperture.toFixed(1), shutter: r.shutter < 1 ? r.shutter : Math.round(r.shutter), iso: Math.round(r.iso) }, out = { aperture: 'f/' + round.aperture, shutter: shutterText(round.shutter), iso: round.iso };
  const start = r => { const { settings: e, fps } = r.preset, got = Object.fromEntries(Object.entries({ aperture: e.aperture, shutter: e.shutter, iso: e.iso, nd: e.nd, wb: e.wb, fps: v.video ? fps : null }).filter(([, x]) => x)); set(got); usedResource(r); toast(`Started from “${r.name}”${e[v.unknown] ? `. ${name[v.unknown].replace(' (f/)', '')} is still worked out from the light` : ''}`); };
  const keep = () => openSave({ kind: 'camera', p, name: shot?.title || '', preset: normalisePreset({ ...(shot ? capturePreset(p, shot) : {}), media: v.video ? 'video' : 'photo', fps: v.video ? v.fps : null, settings: { ...round, nd: v.nd || null, wb: v.wb } }) });
  const save = () => { edit(d => updateShot(d, shot.id, { ...(v.video ? { fps: v.fps } : {}), settings: { ...round, nd: v.nd || null, ev: +(+v.ev).toFixed(1), wb: v.wb, source: v.source } })); toast(`Saved to “${shot.title}”`); };
  const input = { aperture: html`<${Num} min=${0.7} max=${64} allowEmpty=${false} value=${v.aperture} onValue=${x => set({ aperture: x })} />`, shutter: html`<${Num} parse=${parseShutter} format=${shutterText} allowEmpty=${false} value=${v.shutter} onValue=${x => set({ shutter: x })} />`, iso: html`<${Num} min=${25} max=${409600} allowEmpty=${false} value=${v.iso} onValue=${x => set({ iso: x })} />` }, name = { aperture: 'Aperture (f/)', shutter: 'Shutter', iso: 'ISO' };
  return html`<section class="panel"><h2>Work out exposure</h2>
    ${p?.shots.length > 0 && html`<${Field} label="For shot"><${Select} value=${shot?.id || ''} options=${[['', 'No shot, just calculate'], ...p.shots.map((s, i) => [s.id, `${i + 1}. ${s.title}`])]} onValue=${id => setQuery({ shot: id })} /><//>`}
    <div class="field"><label>Work out</label><${Segments} label="Work out" value=${v.unknown} options=${[['iso', 'ISO'], ['aperture', 'Aperture'], ['shutter', 'Shutter']]} onValue=${x => set({ unknown: x, ...round })} /></div>
    <div class="answer" aria-live="polite"><span>${name[v.unknown].replace(' (f/)', '')}</span><strong>${Number.isFinite(r[v.unknown]) ? out[v.unknown] : 'Not possible'}</strong><small>${Object.keys(out).filter(k => k !== v.unknown).map(k => (k === 'iso' ? 'ISO ' : '') + out[k]).join(' · ')}</small></div>
    ${warn.map(w => html`<p class="warn-text">${w}</p>`)}
    <div class="pair">${Object.keys(name).filter(k => k !== v.unknown).map(k => html`<${Field} key=${k} label=${name[k]}>${input[k]}<//>`)}
      <${Field} label="Light"><${Select} value=${X.EV_PRESETS.some(([e]) => e === v.ev) ? v.ev : ''} options=${[...(X.EV_PRESETS.some(([e]) => e === v.ev) ? [] : [['', 'Entered value']]), ...X.EV_PRESETS]} onValue=${x => x && set({ ev: +x, source: X.EV_PRESETS.find(([e]) => e === +x)[1] + ', estimated' })} /><//><${Field} label="Light level (EV at ISO 100)"><${Num} min=${-6} max=${22} allowEmpty=${false} format=${x => +(+x).toFixed(1)} value=${v.ev} onValue=${x => set({ ev: x, source: 'Entered light level' })} /><//>
      ${v.video && html`<${Field} label="Frame rate" hint=${X.slowMotion(v.fps, p?.brief.timeline || 25)}><${Select} value=${v.fps} options=${RATES.map(f => [f, f + ' fps'])} onValue=${x => set({ fps: +x, ...(v.unknown !== 'shutter' ? { shutter: X.shutterFor(+x) } : {}) })} /><//>`}<${Field} label="ND filter (stops)"><${Num} min=${0} max=${20} allowEmpty=${false} value=${v.nd} onValue=${x => set({ nd: x })} /><//>
      <${Field} label="Brighter or darker (stops)"><${Num} min=${-5} max=${5} step="0.3" allowEmpty=${false} value=${v.comp} onValue=${x => set({ comp: x })} /><//><${Field} label="White balance"><${Select} value=${v.wb} options=${[['', 'Not set'], ...(v.wb && !WHITE_BALANCE.includes(v.wb) ? [v.wb] : []), ...WHITE_BALANCE]} onValue=${x => set({ wb: x })} /><//></div>
    ${shot ? html`<div class="row"><${Button} kind="primary" disabled=${!sane} onClick=${save}>Save to this shot<//><${LinkButton} href=${href('shoot', { shot: shot.id })}>Back to shoot<//></div>` : ''}
    <div class="row presets"><${PresetSelect} aria-label="Start from a preset" placeholder="Start from a preset" media=${v.video ? 'video' : 'photo'} camera=${shot && findGear(p, shot.cameraId)?.name} onPick=${start} /><${Button} disabled=${!sane} onClick=${keep}>Save as preset<//></div>
    <details class="sub" open=${useRefShot} onToggle=${e => setUse(e.currentTarget.open)}><summary>Measure the light from a photo that looks right</summary><p class="muted">Take a well exposed photo, then copy its settings here.</p><div class="pair"><${Field} label="Aperture (f/)"><${Num} min=${0.7} max=${64} allowEmpty=${false} value=${ref.aperture} onValue=${x => setRef({ ...ref, aperture: x })} /><//><${Field} label="Shutter"><${Num} parse=${parseShutter} format=${shutterText} allowEmpty=${false} value=${ref.shutter} onValue=${x => setRef({ ...ref, shutter: x })} /><//><${Field} label="ISO"><${Num} min=${25} allowEmpty=${false} value=${ref.iso} onValue=${x => setRef({ ...ref, iso: x })} /><//><${Field} label="ND used (stops)"><${Num} min=${0} max=${20} allowEmpty=${false} value=${ref.nd} onValue=${x => setRef({ ...ref, nd: x })} /><//></div><${Button} onClick=${() => { const ev = X.evFromReference(ref); set({ ev, source: 'Measured from a reference photo' }); toast(`Light level set to EV ${ev.toFixed(1)}`); }}>Use this light level<//></details>
    <p class="muted">A calculated starting point. Round to what your camera offers and check a test clip.</p></section>`;
}

/* ---------- phone camera histogram ---------- */
function Meter() {
  const video = useRef(), canvas = useRef(), stream = useRef(null), [on, setOn] = useState(false), [msg, setMsg] = useState(''), [stat, setStat] = useState(null), [spot, setSpot] = useState(null), spotRef = useRef(null); spotRef.current = spot;
  const stop = () => { stream.current?.getTracks().forEach(t => t.stop()); stream.current = null; setOn(false); };
  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return setMsg('This browser can’t open the camera here. It needs a secure (https) page.');
    setMsg('Asking for camera access');
    try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 } }, audio: false }); if (!video.current) return s.getTracks().forEach(t => t.stop()); stream.current = s; video.current.srcObject = s; await video.current.play(); setOn(true); setMsg(''); }
    catch (e) { stop(); setMsg(e.name === 'NotAllowedError' ? 'Camera access was refused. You can allow it in your browser’s site settings.' : 'No camera could be opened.'); }
  };
  useEffect(() => { const hide = () => document.hidden && stop(); document.addEventListener('visibilitychange', hide); return () => { document.removeEventListener('visibilitychange', hide); stream.current?.getTracks().forEach(t => t.stop()); }; }, []);
  useEffect(() => {
    if (!on) return;
    const work = document.createElement('canvas'), g = work.getContext('2d', { willReadFrequently: true });
    const t = setInterval(() => {
      const v = video.current, h = canvas.current; if (!v?.videoWidth || !h) return;
      const w = (work.width = 160), hh = (work.height = Math.max(1, Math.round((160 * v.videoHeight) / v.videoWidth))), s = spotRef.current; g.drawImage(v, 0, 0, w, hh);
      const sw = Math.round(w * 0.2), sh = Math.max(1, Math.round(hh * 0.2)), box = s ? [Math.max(0, Math.min(w - sw, Math.round(s.x * w - sw / 2))), Math.max(0, Math.min(hh - sh, Math.round(s.y * hh - sh / 2))), sw, sh] : [0, 0, w, hh], d = g.getImageData(...box).data, bins = new Array(64).fill(0); let sum = 0, hi = 0, lo = 0;
      for (let i = 0; i < d.length; i += 4) { const y = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; bins[Math.min(63, y >> 2)]++; sum += y; if (Math.max(d[i], d[i + 1], d[i + 2]) >= 250) hi++; if (y <= 5) lo++; }
      const n = d.length / 4, max = Math.max(...bins, 1), c = h.getContext('2d'); c.clearRect(0, 0, 320, 90); c.fillStyle = getComputedStyle(h).color; bins.forEach((b, i) => c.fillRect(i * 5, 90 - (b / max) * 86, 4, (b / max) * 86));
      setStat({ mean: Math.round((sum / n / 255) * 100), hi: ((hi / n) * 100).toFixed(1), lo: ((lo / n) * 100).toFixed(1) });
    }, 250);
    return () => clearInterval(t);
  }, [on]);
  return html`<section class="panel"><h2>Check contrast with this device’s camera</h2><div class="viewfinder" hidden=${!on} onClick=${e => { const r = e.currentTarget.getBoundingClientRect(); setSpot({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }); }}><video ref=${video} playsinline muted />${spot && html`<i style=${`left:${spot.x * 100}%;top:${spot.y * 100}%`} />`}</div>
    ${on && html`<canvas ref=${canvas} class="histogram" width="320" height="90" role="img" aria-label="Brightness histogram" />${stat && html`<p>${spot ? 'Spot' : 'Whole frame'}: average ${stat.mean}%. Blown highlights ${stat.hi}%, blocked shadows ${stat.lo}%.</p>`}<${Check} checked=${!!spot} onValue=${v => setSpot(v ? { x: 0.5, y: 0.5 } : null)}>Measure a spot. Tap the picture to move it<//>`}
    <div class="row"><${Button} kind=${on ? '' : 'primary'} onClick=${on ? stop : start}>${on ? 'Stop camera' : 'Start camera'}<//></div>${msg && html`<p role="status">${msg}</p>`}<p class="muted">Shows how contrasty the scene is. It isn’t a light meter, because the phone adjusts its own exposure. The picture never leaves this device.</p></section>`;
}
function Assistant() {
  const [subject, setS] = useState(X.SUBJECT_NAMES[0]), [light, setL] = useState(X.LIGHT_NAMES[1]), [fps, setF] = useState(25), [tl, setT] = useState(25), r = X.starter(subject, light);
  return html`<section class="panel"><h2>Quick starting point</h2><div class="pair"><${Field} label="Subject"><${Select} value=${subject} options=${X.SUBJECT_NAMES} onValue=${setS} /><//><${Field} label="Light"><${Select} value=${light} options=${X.LIGHT_NAMES} onValue=${setL} /><//><${Field} label="Record at"><${Select} value=${fps} options=${RATES.map(f => [f, f + ' fps'])} onValue=${v => setF(+v)} /><//><${Field} label="Final video"><${Select} value=${tl} options=${TIMELINES.map(f => [f, f + ' fps'])} onValue=${v => setT(+v)} /><//></div>
    <dl class="facts"><div><dt>Aperture</dt><dd>${r.aperture}</dd></div><div><dt>Shutter</dt><dd>1/${X.shutterFor(fps)}</dd></div></dl><p>${X.slowMotion(fps, tl)}</p><p>${r.focus}</p><p>${r.light}</p><p class="muted">Under mains lighting in 50 Hz countries, including New Zealand, Australia and Europe, use 25 or 50 fps with 1/50 or 1/100 to avoid flicker. In 60 Hz countries use 30 or 60 fps with 1/60 or 1/120.</p></section>`;
}
function Modes({ p }) {
  const mine = [...(p?.gear || []), ...state.gear.items].filter(g => g.kind === 'camera').map(cameraProfile).filter(Boolean), [name, set] = useState((mine[0] || CAMERA_PROFILES[0]).name), c = CAMERA_PROFILES.find(x => x.name === name);
  return html`<section class="panel"><h2>What your camera can record</h2><${Field} label="Camera"><${Select} value=${name} options=${CAMERA_PROFILES.map(x => x.name)} onValue=${set} /><//><ul class="plain">${c.modes.map(m => html`<li><b>${m.res}</b> ${m.fps.join(', ')} fps. ${m.note}</li>`)}</ul>${c.tips && html`<p>${c.tips}</p>`}<p><${External} to=${c.source}>Manufacturer specification<//></p><p class="muted">Only cameras checked against the maker’s own specification are listed. For others, tick the frame rates yourself in My gear.</p></section>`;
}
