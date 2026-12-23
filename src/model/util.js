export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const clone = v => (typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)));
export const isRecord = v => !!v && typeof v === 'object' && !Array.isArray(v);
export const str = (v, fallback = '', max = 20000) => (typeof v === 'string' ? v.slice(0, max) : typeof v === 'number' && Number.isFinite(v) ? String(v) : fallback);
/** Finite number clamped to a range, or the fallback. Accepts numeric strings. */
export const num = (v, fallback, min = -Infinity, max = Infinity) => {
  if (v === '' || v === null || v === undefined || typeof v === 'boolean') return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
export const oneOf = (v, list, fallback) => (list.includes(v) ? v : fallback);
export const safeId = v => typeof v === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(v);
export const colour = (v, fallback = '') => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : fallback);
export const httpsUrl = v => { try { const u = new URL(v); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } };
export const isImageData = v => typeof v === 'string' && v.length < 3_000_000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
export const sum = (list, fn) => list.reduce((n, x) => n + (Number(fn(x)) || 0), 0);
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export const nowISO = () => new Date().toISOString();

/** 75 → "1:15" */
export const clock = s => { const n = Math.round(s); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };
/** 75 → "1m 15s" */
export const duration = s => { const n = Math.round(Math.abs(s)); return n < 60 ? `${n}s` : n % 60 ? `${Math.floor(n / 60)}m ${n % 60}s` : `${n / 60}m`; };
/** Unique name: "Scene", "Scene 2", … */
export const uniqueName = (base, taken) => { let name = base, n = 2; while (taken.includes(name)) name = `${base} ${n++}`; return name; };
