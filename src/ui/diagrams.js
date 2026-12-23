/* Drawn diagrams: framing schematics (also the placeholder when a shot has no reference) and lesson diagrams. */
import { html } from './html.js';
import { shotType } from '../data/shots.js';

const Person = ({ x, y, s = 1, tone = 1 }) => html`<g transform=${`translate(${x} ${y}) scale(${s})`} class=${'fig fig-' + tone}><circle cx="0" cy="-41" r="8.5" /><path d="M-13 -26q13-8 26 0l4 28h-7l-3-14v52h-6l-1-28-1 28h-6v-52l-3 14h-7z" /></g>`;
const Arrow = ({ d }) => html`<path d=${d} class="arrow" marker-end="url(#ah)" />`;
const FRAMES = {
  wide: () => html`<path d="M0 62 34 30 58 52 88 22 160 66V90H0Z" class="back" /><${Person} x=${112} y=${68} s=${0.26} />`,
  group: () => html`${[[42, 0.72, 2], [118, 0.72, 2], [66, 0.82, 1], [94, 0.82, 1]].map(([x, s, t]) => html`<${Person} x=${x} y=${52} s=${s} tone=${t} />`)}`,
  full: () => html`<path d="M0 80H160" class="line" /><${Person} x=${80} y=${50} s=${0.8} />`,
  medium: () => html`<${Person} x=${80} y=${84} s=${1.5} />`,
  portrait: () => html`<${Person} x=${70} y=${124} s=${2.3} />`,
  detail: () => html`<${Person} x=${80} y=${226} s=${4.4} />`,
  macro: () => html`<path d="M14 45Q80 -14 146 45 80 104 14 45Z" class="fig fig-2" /><circle cx="80" cy="45" r="26" class="fig fig-1" /><circle cx="80" cy="45" r="11" class="hole" />`,
  hero: () => html`<path d="M0 90 60 0M160 90 100 0" class="line" /><g transform="translate(80 58) scale(1.5 1.15)"><path d="M-17 40 -9 -26q9-7 18 0L17 40Z" class="fig fig-1" /><circle cx="0" cy="-36" r="6" class="fig fig-1" /></g>`,
  high: () => html`<path d="M0 30H160M0 62H160M40 0 24 90M120 0 136 90" class="line" /><ellipse cx="80" cy="48" rx="30" ry="15" class="fig fig-2" /><circle cx="80" cy="45" r="12" class="fig fig-1" />`,
  ots: () => html`<${Person} x=${104} y=${92} s=${1.45} /><g transform="translate(26 150) scale(3)" class="fig fig-3"><circle cx="0" cy="-36" r="9" /><path d="M-18 -22q18-8 36 0v40h-36z" /></g>`,
  track: () => html`<path d="M6 30H34M0 44H26M8 58H36" class="line" /><${Person} x=${84} y=${46} s=${0.75} /><${Arrow} d="M44 84H118" />`,
  pan: () => html`<${Person} x=${106} y=${48} s=${0.75} /><${Person} x=${54} y=${48} s=${0.75} tone=${3} /><${Arrow} d="M36 84Q80 72 122 82" />`,
  push: () => html`<rect x="16" y="9" width="128" height="72" class="line" /><rect x="40" y="22" width="80" height="45" class="line" /><${Person} x=${80} y=${54} s=${0.62} /><${Arrow} d="M6 86 34 70" /><${Arrow} d="M154 86 126 70" />`,
  reaction: () => html`<${Person} x=${80} y=${168} s=${3.2} /><path d="M70 40q10 9 20 0" class="smile" /><path d="M36 22 26 14M32 38H20M124 22l10-8M128 38h12" class="arrow" />`,
  insert: () => html`<path d="M0 74H160" class="line" /><path d="M58 30h40v32q0 12-12 12H70q-12 0-12-12Z" class="fig fig-1" /><path d="M98 38h8q8 0 8 9t-8 9h-8" class="arrow" /><path d="M160 34 122 44q-8 4-4 10l42 10Z" class="fig fig-2" />`,
  vertical: () => html`<rect x="55" y="0" width="50" height="90" class="tall" /><${Person} x=${80} y=${52} s=${0.78} />`,
};
/** A schematic of the framing. Says "this kind of frame", never "this picture". */
export function Schematic({ type }) {
  const t = shotType(type);
  return html`<svg class="schematic" viewBox="0 0 160 90" role="img" aria-label=${t.name + ' framing diagram'} preserveAspectRatio="xMidYMid slice"><defs><marker id="ah" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8Z" class="head" /></marker></defs><rect width="160" height="90" class="ground" />${FRAMES[t.id]()}</svg>`;
}

/* ---------- lesson diagrams ---------- */
const NOTES = {
  aperture: ['Shallow: only the subject is sharp', 'Moderate depth', 'Deep: subject and background both readable'], shutter: ['Movement frozen', 'Fast movement may smear slightly', 'Clear motion blur', 'Long trails'], iso: ['Cleanest image', 'Barely visible noise', 'Noise shows in shadows', 'Noise across the frame'],
  focal: ['Wide: subject small, plenty of setting', 'Normal view', 'Short telephoto: subject dominates'], perspective: ['Close camera: background looks small', 'Distant camera: sizes converge'], light: ['Even light, little shape', 'Shape and texture', 'Bright rim, dark face'], soft: ['Small source: hard shadow edge', 'Large source: gradual shadow edge'],
  composition: ['Centred: stable, formal', 'On a third: room to look or move', 'Negative space: scale and quiet'], lines: ['Centred: symmetry', 'Off-centre: tension'], colour: ['Tungsten cast', 'Neutral', 'Shade cast'], angle: ['From below: looms', 'Eye level: neutral', 'From above: diminished'],
};
export const diagramNote = (kind, v) => NOTES[kind]?.[v] || '';
export function Lesson({ kind, value: v }) {
  let body;
  if (kind === 'aperture') body = html`<defs><filter id="bl"><feGaussianBlur stdDeviation=${[7, 3, 0.4][v]} /></filter></defs><g filter="url(#bl)">${[40, 90, 230, 285].map((x, i) => html`<circle cx=${x} cy=${50 + (i % 2) * 34} r="17" class="lamp" />`)}</g><${Person} x=${160} y=${150} s=${2} />`;
  else if (kind === 'shutter') { const n = [1, 3, 8, 18][v]; body = Array.from({ length: n }, (_, i) => html`<g opacity=${n === 1 ? 1 : 0.12 + (0.75 * (i + 1)) / n / (n > 10 ? 2 : 1)}><${Person} x=${220 - (n - 1 - i) * (150 / Math.max(n - 1, 1)) * [0, 0.18, 0.55, 1][v]} y=${100} s=${1.15} /></g>`); }
  else if (kind === 'iso') body = html`<${Person} x=${160} y=${120} s=${1.6} />${Array.from({ length: [0, 90, 320, 800][v] }, (_, i) => html`<rect x=${(i * 73.7) % 320} y=${(i * 41.3) % 180} width="2" height="2" class=${i % 2 ? 'grain-l' : 'grain-d'} />`)}`;
  else if (kind === 'focal') { const s = [0.62, 1.05, 1.6][v]; body = html`<g transform=${`translate(160 90) scale(${s * 1.3}) translate(-160 -90)`}><path d="M60 120 110 74 150 110 200 62 262 120Z" class="back" /></g><${Person} x=${160} y=${s > 1.3 ? 130 : 108} s=${s * 1.35} />`; }
  else if (kind === 'perspective') body = html`<${Person} x=${120} y=${112} s=${1.4} /><${Person} x=${215} y=${v ? 104 : 96} s=${v ? 1.05 : 0.45} tone=${2} />`;
  else if (kind === 'light' || kind === 'soft') {
    const [x, y] = kind === 'light' ? [[160, 156], [46, 90], [160, 22]][v] : [52, 56], r = kind === 'soft' ? [6, 26][v] : 11;
    body = html`<path d=${`M${x} ${y}L148 74 172 106Z`} class="beam" /><circle cx=${x} cy=${y} r=${r} class="lamp" /><ellipse cx="160" cy="98" rx="30" ry="13" class="fig fig-2" /><circle cx="160" cy="90" r="16" class="fig fig-1" /><g transform=${kind === 'light' && v === 0 ? 'translate(228 156)' : 'translate(160 160)'}><rect x="-15" y="-8" width="30" height="17" rx="3" class="cam" /><rect x="-6" y="-15" width="12" height="8" class="cam" /></g><text x="190" y="86">Subject</text><text x=${kind === 'light' && v === 0 ? 250 : 182} y="165">Camera</text>`;
  } else if (kind === 'colour') body = html`<rect width="320" height="180" fill=${['#c98a45', '#a9aba8', '#5f8fc0'][v]} /><${Person} x=${110} y=${120} s=${1.6} /><rect x="190" y="60" width="70" height="70" fill=${['#f0c590', '#dcdcdc', '#a9c9ec'][v]} /><text x="190" y="150" style="fill:#111">Grey card</text>`;
  else if (kind === 'angle') { const y = [150, 82, 28][v]; body = html`<path d="M0 160H320" class="line" /><${Person} x=${220} y=${112} s=${1.15} /><path d=${`M78 ${y}L208 62 214 150Z`} class="beam" /><rect x="44" y=${y - 10} width="34" height="20" rx="3" class="cam" />`; }
  else { const x = kind === 'composition' ? [160, 107, 50][v] : [160, 236][v]; body = html`${kind === 'lines' ? [0, 80, 160, 240, 320].map(a => html`<path d=${`M${a} 180L${x} 66`} class="line" />`) : html`<path d="M107 0V180M213 0V180M0 60H320M0 120H320" class="line" />`}<${Person} x=${x} y=${kind === 'lines' ? 84 : 110} s=${kind === 'lines' ? 0.6 : v === 2 ? 0.7 : 1.1} />`; }
  return html`<figure class="lesson"><svg viewBox="0 0 320 180" role="img" aria-label=${diagramNote(kind, v)}><rect width="320" height="180" class="ground" />${body}</svg><figcaption>${diagramNote(kind, v)}</figcaption></figure>`;
}
export function LightPlan({ id }) { const v = { 'Front light': 0, 'Side light': 1, Backlight: 2 }[id]; return v === undefined ? html`<figure class="lesson"><svg viewBox="0 0 320 180" role="img" aria-label="Subject under cover, facing open sky"><rect width="320" height="180" class="ground" /><rect x="90" y="20" width="140" height="80" class="back" /><text x="100" y="38">Cover</text><ellipse cx="160" cy="90" rx="28" ry="12" class="fig fig-2" /><circle cx="160" cy="82" r="15" class="fig fig-1" /><path d="M60 170 150 96M260 170 170 96" class="beam-line" /><rect x="145" y="146" width="30" height="17" rx="3" class="cam" /><text x="185" y="160">Camera</text></svg><figcaption>Soft light from open sky</figcaption></figure>` : html`<${Lesson} kind="light" value=${v} />`; }
