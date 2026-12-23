/* Exposure arithmetic. EV figures are at ISO 100. Planning help, not metering. */
export const EV_PRESETS = [[15, 'Bright sun'], [13, 'Overcast'], [12, 'Open shade'], [9, 'Bright interior'], [6, 'Dim interior']];
/** 180° shutter denominators, using the speeds cameras actually offer. */
export const SHUTTER_180 = { 24: 50, 25: 50, 30: 60, 50: 100, 60: 125, 100: 200, 120: 250, 240: 500 };
export const shutterFor = fps => SHUTTER_180[fps] || fps * 2;

/** Solve for one of iso, aperture or shutter given the other two. `shutter` is a denominator. */
export function solve({ ev, nd = 0, comp = 0, aperture, shutter, iso, unknown }) {
  const light = 2 ** (ev - nd - comp);
  if (unknown === 'aperture') return { aperture: Math.sqrt((light * iso) / (100 * shutter)), shutter, iso };
  if (unknown === 'shutter') return { aperture, iso, shutter: (light * iso) / (100 * aperture * aperture) };
  return { aperture, shutter, iso: (100 * aperture * aperture * shutter) / light };
}
export const evFromReference = ({ aperture, shutter, iso, nd = 0 }) => Math.log2((aperture * aperture * shutter * 100) / iso) + nd;

export function warnings({ aperture, shutter, iso }, { fps } = {}) {
  const w = [];
  if (iso < 100) w.push(`Too much light: add about ${Math.log2(100 / iso).toFixed(1)} stops of ND, or close the aperture.`);
  if (iso > 3200) w.push('High ISO. Expect noise: open the aperture or add light.');
  if (aperture < 1.2 || aperture > 22) w.push('Your lens may not offer this aperture.');
  if (shutter > 8000) w.push('Faster than most cameras allow.');
  if (fps && shutter < fps) w.push(`Slower than the frame rate. ${fps} fps needs at least 1/${fps}.`);
  else if (fps && Math.abs(shutter / shutterFor(fps) - 1) > 0.25) w.push(`Movement will look ${shutter > shutterFor(fps) ? 'crisper' : 'smoother'} than normal at ${fps} fps. 1/${shutterFor(fps)} is the usual choice.`);
  return w;
}
export function slowMotion(fps, timeline) {
  if (fps > timeline) return `${+(fps / timeline).toFixed(2)}× slow motion on a ${timeline} fps timeline.`;
  return fps === timeline ? 'Plays back in real time.' : 'Below the timeline rate, so frames will repeat.';
}
const SUBJECTS = {
  Action: ['f/4–5.6', 'Continuous autofocus with subject tracking. Test one full movement first.'],
  Interview: ['f/2.8–4', 'Face or eye autofocus, or locked manual focus. Check the eyes magnified.'],
  Detail: ['f/4–5.6', 'Single point on the important edge. Watch minimum focus distance.'],
  Wide: ['f/5.6–8', 'Focus about a third of the way in and check the horizon.'],
};
const LIGHTS = {
  'Bright sun': 'You will probably need an ND filter to keep the shutter where you want it.',
  Overcast: 'Soft and forgiving. Recheck when the cloud changes.',
  Shade: 'Expose for faces and watch bright backgrounds.',
  'Low light': 'Match the frame rate to your timeline, open up, and add light before raising ISO.',
};
export const SUBJECT_NAMES = Object.keys(SUBJECTS), LIGHT_NAMES = Object.keys(LIGHTS);
export const starter = (subject, light) => ({ aperture: SUBJECTS[subject][0], focus: SUBJECTS[subject][1], light: LIGHTS[light] });
