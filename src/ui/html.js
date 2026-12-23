import { h, render, Fragment } from 'preact';
import { useState, useEffect, useRef, useMemo, useLayoutEffect } from 'preact/hooks';
import htm from 'htm';
import { subscribe, state } from '../store/store.js';
export const html = htm.bind(h);
export { h, render, Fragment, useState, useEffect, useRef, useMemo, useLayoutEffect };
/** Re-render when application state changes. Used once, at the root. The extra tick catches a change made before we subscribed. */
export function useStore() { const [, tick] = useState(0); useLayoutEffect(() => { const off = subscribe(() => tick(n => n + 1)); tick(n => n + 1); return off; }, []); return state; }
export const cx = (...parts) => parts.filter(Boolean).join(' ');
