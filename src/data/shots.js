/* Shot vocabulary. Ids are stored in projects: never rename or remove one. */

export const SHOT_TYPES = [
  { id: 'wide', name: 'Establishing wide', group: 'Framing', record: 10, move: 'Static',
    what: 'Shows the whole place and where the subject sits in it.',
    how: 'Level the horizon, include something that gives scale, and hold for longer than feels natural.',
    use: 'Open a scene, or reset the audience after a run of close shots.',
    photos: [['mountain-dusk', 'The path leads in and the mountain sets the location.'], ['columned-court', 'Tiny figures on the steps give the building its scale.'], ['marquee-reception', 'Shot from the back corner so the whole event reads at once.']] },
  { id: 'group', name: 'Group wide', group: 'Framing', record: 12, move: 'Static',
    what: 'Several people in one frame, showing how they relate.',
    how: 'Stagger people in depth, keep every face clear, and leave room at the edges for movement.',
    use: 'Teams, families, performers or anything done together.',
    photos: [['engineers', 'Even spacing keeps all four faces unobstructed.'], ['farm-break', 'A seated triangle shows a relationship, not a line-up.'], ['stage-chorus', 'Repeating costume and gesture turns the group into a pattern.']] },
  { id: 'full', name: 'Full body', group: 'Framing', record: 10, move: 'Static',
    what: 'Head to feet, with the whole figure in frame.',
    how: 'Leave space above the head and below the feet. Lower the camera to about waist height to keep proportions natural.',
    use: 'Posture, clothing, dance and complete movements.',
    photos: [['flamenco', 'Raised hand to shoes: nothing important is cropped.'], ['runway', 'The whole outfit is visible, with floor beneath the feet.'], ['walker-cane', 'Body shape and gait tell the story.']] },
  { id: 'medium', name: 'Medium shot', group: 'Framing', record: 8, move: 'Static',
    what: 'Roughly the waist up: close enough for expression, wide enough for hands.',
    how: 'Frame just above the elbows or at the hips, never exactly at a joint.',
    use: 'Actions, conversation and people at work.',
    photos: [['rope-operator', 'Waist-up framing keeps both hands and the task in view.'], ['accordionist', 'Instrument and expression share the frame.'], ['table-tennis', 'Close enough to read concentration, wide enough to see the stroke.']] },
  { id: 'portrait', name: 'Medium close-up (interview)', group: 'Framing', record: 30, move: 'Static',
    what: 'Mid-chest up. The standard interview frame.',
    how: 'Eyes near the upper third, looking space in front of the face, background well behind. Listen to the audio on headphones.',
    use: 'Interviews, testimony and portraits.',
    photos: [['man-in-hat', 'Chest-up, eyes on the upper third, garden thrown out of focus.'], ['herero-portrait', 'Headwear stays in frame because it belongs to the subject.'], ['press-interview', 'A gesture and the microphones place the speaker.']] },
  { id: 'detail', name: 'Close-up', group: 'Framing', record: 8, move: 'Static',
    what: 'Fills the frame with a face, hands or one object.',
    how: 'Move closer before you zoom, and focus on the point of contact or the nearest eye.',
    use: 'Emotion, skill and texture. Useful for covering edits.',
    photos: [['potter-hands', 'Side light brings out clay and skin.'], ['guitar-hands', 'Only the hands and strings matter here.'], ['joined-hands', 'A soft background leaves one clear idea.']] },
  { id: 'macro', name: 'Extreme close-up', group: 'Framing', record: 6, move: 'Static',
    what: 'A tiny area shown larger than life.',
    how: 'Use the closest focus distance, stop down for depth, and brace the camera. Small movements look huge.',
    use: 'Eyes, texture, mechanisms and natural detail.',
    photos: [['eye', 'One feature fills the frame.'], ['mantis', 'Focus sits on the eyes. The rest falls away.'], ['butterfly', 'Wing pattern becomes the subject.']] },
  { id: 'hero', name: 'Low angle', group: 'Angle', record: 8, move: 'Static',
    what: 'Camera below the subject looking up.',
    how: 'Get low and close with a wider lens. Watch for bright sky pulling exposure down, and stay clear of anything moving.',
    use: 'Power, scale and drama.',
    photos: [['monument-below', 'The outstretched arm looms over the viewer.'], ['offroader-low', 'Ground level makes the wheels dominate.'], ['lighthouse', 'Looking up from the base stretches the tower.']] },
  { id: 'high', name: 'High angle', group: 'Angle', record: 8, move: 'Static',
    what: 'Camera above the subject looking down.',
    how: 'Use a safe raised position or a secure overhead mount. Straight down gives a graphic flat layout.',
    use: 'Layout, process, geography or making a subject feel small.',
    photos: [['pitting-cherries', 'Looking down on a process shows hands and materials together.'], ['avocado-overhead', 'Straight down turns a table into a layout.'], ['roundabout', 'From the air, traffic becomes a pattern.']] },
  { id: 'ots', name: 'Over the shoulder', group: 'Angle', record: 8, move: 'Static',
    what: 'Looks past one person towards what they see.',
    how: 'Let the shoulder take up to a third of the frame, keep it soft, and stay on the same side of the eyeline for the reverse.',
    use: 'Conversations, demonstrations and point of view.',
    photos: [['panel-shoulders', 'Two listeners frame the speaker.'], ['kitchen-shoulder', 'The viewer looks at the task with the person doing it.'], ['talk-from-audience', 'Heads in the foreground put us in the room.']] },
  { id: 'track', name: 'Tracking shot', group: 'Movement', record: 12, move: 'Track',
    what: 'The camera travels with the subject.',
    how: 'Match the subject’s speed and keep them the same size in frame. Clear the path first and use a spotter.',
    use: 'Journeys, energy and staying with someone through a space.',
    photos: [['city-cyclist', 'A steady subject against a moving background is what a side track looks like.'], ['forest-walkers', 'A natural start frame for following from behind.'], ['motorcyclist', 'Camera alongside at matching speed.']] },
  { id: 'pan', name: 'Pan', group: 'Movement', record: 10, move: 'Pan',
    what: 'The camera turns on the spot.',
    how: 'Start and end on a composed frame. Rotate from the hips or a fluid head, and hold two seconds at each end.',
    use: 'Following something past you, or revealing a place.',
    photos: [['time-trial', 'Following the rider streaks the crowd sideways.'], ['rally-car', 'Space ahead of the car gives it somewhere to go.'], ['triathlete', 'Sharp rider, blurred roadside.']] },
  { id: 'push', name: 'Push-in', group: 'Movement', record: 10, move: 'Push-in',
    what: 'The camera moves slowly towards the subject.',
    how: 'Pick the end frame first, then work backwards. Slow and constant beats fast.',
    use: 'Building tension or arriving at what matters.',
    photos: [['cloister', 'Repeating arches make forward movement obvious.'], ['church-aisle', 'The aisle is a ready-made path to the end frame.'], ['gallery', 'The bench gives the move a mid-point to pass.']] },
  { id: 'reaction', name: 'Reaction shot', group: 'Story', record: 8, move: 'Static',
    what: 'Someone responding to what just happened.',
    how: 'Keep rolling after the action ends. Stay wide enough that an unexpected move stays in frame.',
    use: 'Telling the audience how to feel about an event.',
    photos: [['shared-laugh', 'A real response between two people.'], ['big-laugh', 'Expression fills the frame.'], ['swimmer-result', 'The result is off-screen. The face tells you.']] },
  { id: 'insert', name: 'Detail insert', group: 'Story', record: 7, move: 'Static',
    what: 'A close view of an object or action that the story needs.',
    how: 'Match the light and hand position of the wider shot so the cut works.',
    use: 'Bridging edits and making information readable.',
    photos: [['whisk', 'One step of a process, clearly shown.'], ['ring', 'The object that carries the story.'], ['e-reader', 'Shows exactly what the person is looking at.']] },
  { id: 'vertical', name: 'Vertical social', group: 'Framing', record: 10, move: 'Static',
    what: 'Composed for 9:16 from the start.',
    how: 'Stack foreground, subject and background top to bottom. Keep text and faces away from the top and bottom edges.',
    use: 'Stories, reels and shorts.',
    photos: [['seated-guitarist', 'A seated figure suits a tall frame.'], ['lantern-street', 'Crowd, signs and sky stack vertically.'], ['puffin', 'An upright subject fills the height.']] },
];

export const SHOT_GROUPS = ['Framing', 'Angle', 'Movement', 'Story'];
export const MOVES = ['Static', 'Track', 'Pan', 'Tilt', 'Push-in', 'Pull-out', 'Handheld', 'Orbit'];
export const RATES = [24, 25, 30, 50, 60, 100, 120, 240];
export const TIMELINES = [24, 25, 30, 50, 60];
export const ORIENTATIONS = ['Flexible', 'Landscape', 'Portrait', 'Square'];
export const WHITE_BALANCE = ['Auto', 'Daylight', 'Cloudy', 'Shade', 'Incandescent', 'Fluorescent', 'Custom / grey card'];

const byId = new Map(SHOT_TYPES.map(t => [t.id, t]));
export const shotType = id => byId.get(id) || byId.get('medium');
export const isShotType = id => byId.has(id);

/** Guess a shot type from what someone typed, so quick-add needs one field. */
const HINTS = [
  ['macro', /\b(macro|extreme close|ecu|texture)\b/i], ['ots', /\b(over[- ](the[- ])?shoulder|ots)\b/i],
  ['portrait', /\b(interview|mcu|medium close|headshot|testimonial|piece to camera)\b/i],
  ['insert', /\b(insert|cutaway)\b/i], ['detail', /\b(close[- ]?up|cu|detail|hands?)\b/i],
  ['push', /\b(push[- ]?in|dolly in)\b/i], ['track', /\b(track(ing)?|follow(ing)?|gimbal)\b/i], ['pan', /\bpan(ning)?\b/i],
  ['high', /\b(overhead|top[- ]?down|high angle|aerial|drone|flat ?lay)\b/i], ['hero', /\b(low angle|hero)\b/i],
  ['reaction', /\b(reaction|laugh(ing|ter)?|applause)\b/i], ['vertical', /\b(vertical|reel|9:16)\b/i],
  ['group', /\b(group|team|crowd|family)\b/i], ['full', /\b(full (body|length)|outfit)\b/i],
  ['wide', /\b(wide|establishing|exterior|landscape|master)\b/i],
];
export const inferType = text => HINTS.find(([, re]) => re.test(text))?.[0] || 'medium';

export const SCENE_TEMPLATES = [
  { name: 'Interview', shots: [['wide', 'Establishing frame'], ['portrait', 'Interview subject'], ['ots', 'Over the interviewer’s shoulder'], ['insert', 'Supporting cutaway']] },
  { name: 'Portrait session', shots: [['full', 'Full length, natural light'], ['medium', 'Seated, looking off camera'], ['portrait', 'Classic head and shoulders'], ['detail', 'Hands or personal detail']] },
  { name: 'Product study', shots: [['hero', 'Hero product'], ['detail', 'Material and texture'], ['macro', 'Brand detail'], ['wide', 'Product in its setting']] },
  { name: 'Fitness story', shots: [['wide', 'Training environment'], ['medium', 'Athlete in action'], ['detail', 'Hands and equipment'], ['portrait', 'Recovery portrait']] },
  { name: 'Architecture study', shots: [['wide', 'Exterior context'], ['full', 'Structural symmetry'], ['detail', 'Material detail']] },
  { name: 'Event coverage', shots: [['wide', 'Venue before guests'], ['group', 'Guests together'], ['reaction', 'Reactions during the key moment'], ['insert', 'Decor and signage']] },
];

/* Covers. Keys match earlier builds so saved choices still work. */
export const COVERS = [
  ['auto', 'Next shot', null], ['none', 'None', null], ['fitness', 'Fitness', 'barbell'], ['street', 'Street', 'steam-street'],
  ['landscape', 'Landscape', 'mountain-dusk'], ['portrait', 'Portrait', 'lit-portrait'], ['product', 'Product', 'champagne-flute'],
  ['architecture', 'Architecture', 'cloister'], ['documentary', 'Documentary', 'potter-wheel'], ['food', 'Food', 'avocado-overhead'],
  ['wildlife', 'Wildlife', 'fox'], ['dance', 'Performance', 'leap'], ['automotive', 'Automotive', 'race-car'],
  ['fashion', 'Fashion', 'wall-pose'], ['astro', 'Night sky', 'milky-way'],
];

export const LIGHTING = [
  { id: 'Backlight', tip: 'Sun or lamp behind the subject. Expose for the face, watch for flare, and add a reflector if the face goes dark.' },
  { id: 'Side light', tip: 'Light at 45–90° to the camera. Shows texture and depth. Check for harsh shadows across the nose.' },
  { id: 'Front light', tip: 'Light behind the camera. Even and easy to expose, but flat, and people may squint.' },
  { id: 'Open shade', tip: 'Subject just inside shade, facing open sky. Soft and flattering. Avoid patchy light and very bright backgrounds.' },
];
