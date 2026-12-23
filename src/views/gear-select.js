import { html } from '../ui/html.js';
import { prompt } from '../ui/parts.js';
import { state } from '../store/store.js';
import { normaliseGear } from '../model/schema.js';
import { PALETTE } from '../model/gear.js';

/** Equipment of one kind: what the project already uses, then what you own. */
export function GearSelect({ p, kind, value, onValue, placeholder, ...rest }) {
  const here = p.gear.filter(g => g.kind === kind), mine = state.gear.items.filter(g => g.kind === kind && !here.some(h => h.id === g.id));
  return html`<select aria-label=${placeholder} ...${rest} value=${value} onChange=${e => { const v = e.currentTarget.value; e.currentTarget.value = value; onValue(v); }}><option value="" selected=${!value}>${placeholder || 'Not chosen'}</option>${placeholder && html`<option value="none">Clear</option>`}
    ${here.length > 0 && html`<optgroup label="In this project">${here.map(g => html`<option key=${g.id} value=${g.id} selected=${g.id === value}>${g.name}</option>`)}</optgroup>`}${mine.length > 0 && html`<optgroup label="My gear">${mine.map(g => html`<option key=${g.id} value=${g.id}>${g.name}</option>`)}</optgroup>`}<option value="new">Add ${kind === 'camera' ? 'a camera' : kind === 'lens' ? 'a lens' : 'an item'}…</option></select>`;
}
/** Turn a GearSelect value into an item. null means "none", undefined means the person cancelled. */
export async function assignGear(p, kind, value) {
  if (!value || value === 'none') return null;
  if (value !== 'new') return p.gear.find(g => g.id === value) || state.gear.items.find(g => g.id === value) || null;
  const name = await prompt(kind === 'camera' ? 'Add a camera' : 'Add a lens', 'Make and model', 'Add'); if (!name) return undefined;
  return normaliseGear({ kind, name, colour: PALETTE[p.gear.length % PALETTE.length] });
}
