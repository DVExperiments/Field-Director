/* Brings the thing someone just made, or asked for, to where they can see it.
   Give the element data-at (shots and scenes already have data-shot and data-scene), then call reveal(id). */
const NO_MOTION = matchMedia('(prefers-reduced-motion:reduce)');
const find = key => { const k = CSS.escape(String(key)); return document.querySelector(`[data-at="${k}"],[data-shot="${k}"],[data-scene="${k}"]`); };
const px = name => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
/** Room taken by the header, and by the navigation bar on phones. */
const clear = () => ({ top: (document.querySelector('.top')?.getBoundingClientRect().bottom || 0) + 8, bottom: innerHeight - (innerWidth < 800 ? px('--bar') : 0) - 8 });

/** `mark` outlines it for a moment. With 'moved', only if the page had to scroll. `focus` puts the cursor in its first field. */
export function reveal(key, { mark = true, focus = false } = {}) {
  const until = performance.now() + 600;
  const look = () => {
    const el = find(key); if (!el) { if (performance.now() < until) requestAnimationFrame(look); return; }
    const r = el.getBoundingClientRect(), room = clear(), hidden = r.top < room.top || r.bottom > room.bottom;
    if (hidden) {
      const tall = r.height > room.bottom - room.top, to = tall ? r.top - room.top : r.top - (room.top + room.bottom - r.height) / 2;
      scrollBy({ top: to, behavior: NO_MOTION.matches ? 'auto' : 'smooth' });
    }
    if (focus) (el.matches('input,textarea') ? el : el.querySelector('input,textarea,select'))?.focus({ preventScroll: true });
    if (mark === true || (mark === 'moved' && hidden)) { const c = getComputedStyle(el).getPropertyValue('--accent'); el.animate([{ outline: `2px solid ${c}`, outlineOffset: '2px' }, { outline: `2px solid ${c}`, outlineOffset: '2px', offset: 0.7 }, { outline: '2px solid transparent', outlineOffset: '2px' }], 1800); }
  };
  // Two frames: one to draw the change, one for a closing dialog to hand focus back.
  requestAnimationFrame(() => requestAnimationFrame(look));
}
/** Keeps an entry box on screen while the list above it grows. */
export function keepInView(el) { requestAnimationFrame(() => requestAnimationFrame(() => { if (!el?.isConnected) return; const r = el.getBoundingClientRect(), room = clear(); if (r.bottom > room.bottom) scrollBy(0, r.bottom - room.bottom + 8); else if (r.top < room.top) scrollBy(0, r.top - room.top - 8); })); }
