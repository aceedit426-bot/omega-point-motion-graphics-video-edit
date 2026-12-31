/** A move between two keyframes, as a cubic Bezier from (0,0) to (1,1). x is time, y is value. */
export type Curve = [x1: number, y1: number, x2: number, y2: number]

export const LINEAR: Curve = [1 / 3, 1 / 3, 2 / 3, 2 / 3]
export const EASE_IN: Curve = [0.42, 0, 1, 1]
export const EASE_OUT: Curve = [0, 0, 0.58, 1]
export const EASE_IN_OUT: Curve = [0.42, 0, 0.58, 1]
/** After Effects' Easy Ease: zero speed and 33.33% influence on both sides. */
export const EASY_EASE: Curve = [1 / 3, 0, 2 / 3, 1]
export const OVERSHOOT: Curve = [0.34, 1.56, 0.64, 1]
export const DRAMATIC: Curve = [0.85, 0, 0.15, 1]

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u
/** Progress of t through the window a..b, held at 0 before it and 1 after it. */
export const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a))

const axis = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3
const slope = (a: number, b: number, s: number) =>
  3 * a * (1 - s) ** 2 + 6 * (b - a) * s * (1 - s) + 3 * (1 - b) * s * s

/** Curve parameter for a point in time. x only ever rises, so bisection always lands. */
function solve([x1, , x2]: Curve, x: number) {
  let lo = 0
  let hi = 1
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (axis(x1, x2, mid) < x) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/** Value graph: where the move is at time u. */
export function valueAt(c: Curve, u: number) {
  if (u <= 0) return 0
  if (u >= 1) return 1
  return axis(c[1], c[3], solve(c, u))
}

/** Speed graph: the slope of the value graph. 1 is the average speed of the move. */
export function speedAt(c: Curve, u: number) {
  const s = solve(c, clamp(u, 0.002, 0.998))
  const dx = slope(c[0], c[2], s)
  return dx < 1e-6 ? 0 : slope(c[1], c[3], s) / dx
}

/** Average vertical gap between two curves. */
export function difference(a: Curve, b: Curve) {
  let sum = 0
  for (let i = 1; i < 40; i++) sum += Math.abs(valueAt(a, i / 40) - valueAt(b, i / 40))
  return sum / 39
}

export function peak(c: Curve) {
  let top = 0
  for (let i = 0; i <= 100; i++) top = Math.max(top, valueAt(c, i / 100))
  return top
}

export const same = (a: Curve, b: Curve) => a.every((v, i) => Math.abs(v - b[i]) < 0.005)
