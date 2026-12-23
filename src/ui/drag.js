/* One pointer-based drag for mouse, pen and touch. Any element with data-shot can be a target;
 * data-axis on an ancestor says whether shots sit side by side ("x") or stacked ("y"). */
import { edit, active } from '../store/store.js';
import { moveShot, nudgeShot, sceneShots, findShot, canNudge } from '../model/project.js';
import { moveShooting, nudgeShooting, canNudgeShooting } from '../model/shooting.js';

const clear = () => document.querySelectorAll('.drop-before,.drop-after,.drop-in,.dragging').forEach(el => el.classList.remove('drop-before', 'drop-after', 'drop-in', 'dragging'));

/** `order` says which sequence the handle moves the shot in. The other one is never touched. */
export function dragHandle(id, order = 'edit') {
  const shoot = order === 'shoot';
  return {
    onPointerDown(e) {
      if (e.button) return;
      e.preventDefault();
      const handle = e.currentTarget, item = handle.closest('[data-shot]'); handle.setPointerCapture(e.pointerId); handle.focus({ preventScroll: true });
      let target = null, started = false, x = e.clientX, y = e.clientY, raf = 0;
      const scroller = item.closest('[data-scroll-x]');
      const look = () => {
        const hit = document.elementFromPoint(x, y), over = hit?.closest('[data-shot]'), scene = hit?.closest('[data-scene]');
        clear(); item.classList.add('dragging'); target = null;
        if (over && over !== item) {
          const r = over.getBoundingClientRect(), sideways = over.closest('[data-axis]')?.dataset.axis === 'x', after = sideways ? x > r.left + r.width / 2 : y > r.top + r.height / 2;
          over.classList.add(after ? 'drop-after' : 'drop-before'); target = { shot: over.dataset.shot, after };
        } else if (scene && !over) { scene.classList.add('drop-in'); target = { scene: scene.dataset.scene }; }
      };
      const edge = () => { const m = 70, dy = y < m + 50 ? -12 : y > innerHeight - m - 60 ? 12 : 0; if (dy) { scrollBy(0, dy); look(); } if (scroller) { const r = scroller.getBoundingClientRect(), dx = x < r.left + 40 ? -12 : x > r.right - 40 ? 12 : 0; if (dx) { scroller.scrollLeft += dx; look(); } } raf = requestAnimationFrame(edge); };
      const move = ev => { x = ev.clientX; y = ev.clientY; if (!started) { if (Math.hypot(x - e.clientX, y - e.clientY) < 5) return; started = true; document.body.classList.add('is-dragging'); raf = requestAnimationFrame(edge); } look(); };
      const end = ev => {
        cancelAnimationFrame(raf); document.body.classList.remove('is-dragging'); clear();
        handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', end); handle.removeEventListener('pointercancel', end);
        if (ev.type === 'pointercancel' || !started || !target) return;
        edit(p => {
          if (shoot) return moveShooting(p, [id], target.shot, target.after);
          if (target.scene) return moveShot(p, id, target.scene, Infinity);
          const t = findShot(p, target.shot); if (!t) return undefined;
          return moveShot(p, id, t.sceneId, sceneShots(p, t.sceneId).filter(s => s.id !== id).indexOf(t) + (target.after ? 1 : 0));
        });
      };
      handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
    },
    onKeyDown(e) {
      const d = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
      if (d) { e.preventDefault(); if ((shoot ? canNudgeShooting : canNudge)(active(), id, d)) { edit(p => (shoot ? nudgeShooting : nudgeShot)(p, id, d)); requestAnimationFrame(() => document.querySelector(`[data-shot="${id}"] .grip`)?.focus()); } }
    },
  };
}
