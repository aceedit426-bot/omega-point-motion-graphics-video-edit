import { speedAt, valueAt, type Curve } from '../lib/curve'

export interface Box { x: number; y: number; w: number; h: number }
/** Maps curve space (0..1 across, lo..hi up) into a box on screen. */
export const project = (b: Box, lo = 0, hi = 1) => (u: number, v: number): [number, number] => [b.x + u * b.w, b.y + b.h - ((v - lo) / (hi - lo)) * b.h]

export function plotPath(b: Box, fn: (u: number) => number, lo = 0, hi = 1, until = 1) {
  const at = project(b, lo, hi)
  const n = Math.max(2, Math.ceil(90 * until))
  return Array.from({ length: n + 1 }, (_, i) => { const u = (i / n) * until; const [x, y] = at(u, fn(u)); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}` }).join('')
}
export const valuePath = (b: Box, c: Curve, lo = 0, hi = 1, until = 1) => plotPath(b, (u) => valueAt(c, u), lo, hi, until)
export const speedPath = (b: Box, c: Curve, lo = 0, hi = 2, until = 1) => plotPath(b, (u) => speedAt(c, u), lo, hi, until)
