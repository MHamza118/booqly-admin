'use client';
/*
 * Tiny state helper used by every screen.
 * Each screen keeps its logic in a `Logic` class (state, setState, renderVals),
 * exactly as it was designed. `useLogic` runs that class inside a React component.
 * Swap the sample data in each Logic class for API calls when you connect a backend.
 */
import { useEffect, useRef, useState } from 'react';

export class DCLogic {
  constructor(props) {
    this.props = props || {};
    this.state = {};
  }
  setState(patch) {
    const next = typeof patch === 'function' ? patch(this.state, this.props) : patch;
    this.state = { ...this.state, ...next };
    if (this.__rerender) this.__rerender();
  }
}

export function useLogic(LogicClass, props) {
  const ref = useRef(null);
  const [, force] = useState(0);
  if (!ref.current) ref.current = new LogicClass(props || {});
  const inst = ref.current;
  inst.props = props || {};
  inst.__rerender = () => force((n) => n + 1);
  useEffect(() => {
    inst.__rerender = () => force((n) => n + 1);
    return () => { inst.__rerender = null; };
  }, [inst]);
  return inst.renderVals();
}

const cache = new Map();
/** Turns a CSS declaration string ("color: red; font-size: 12px") into a React style object. */
export function css(str) {
  if (!str) return undefined;
  if (cache.has(str)) return cache.get(str);
  const out = {};
  let depth = 0, cur = '';
  const decls = [];
  for (const ch of str) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { decls.push(cur); cur = ''; } else cur += ch;
  }
  decls.push(cur);
  for (const d of decls) {
    const i = d.indexOf(':');
    if (i < 0) continue;
    let k = d.slice(0, i).trim();
    const val = d.slice(i + 1).trim();
    if (!k) continue;
    if (!k.startsWith('--')) {
      if (k.startsWith('-webkit-')) k = 'Webkit-' + k.slice(8);
      k = k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    }
    out[k] = val;
  }
  if (cache.size > 2000) cache.clear();
  cache.set(str, out);
  return out;
}
