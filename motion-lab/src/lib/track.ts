import { clamp, lerp, valueAt, type Curve } from './curve.ts'

export interface Key { id: number; t: number; v: number[]; smooth: boolean }
export type Point = [number, number]

/** Each keyframe owns its side of the curve. Smooth means zero speed with one-third influence (Easy Ease). */
export const between = (a: Key, b: Key): Curve => [1 / 3, a.smooth ? 0 : 1 / 3, 2 / 3, b.smooth ? 1 : 2 / 3]

/** Handles for an automatically rounded path through a list of points. */
export function handles(points: number[][], i: number): [Point, Point] {
  const at = (n: number) => points[clamp(n, 0, points.length - 1)]
  const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
  return [
    [p1[0] + (p2[0] - p0[0]) / 5, p1[1] + (p2[1] - p0[1]) / 5],
    [p2[0] - (p3[0] - p1[0]) / 5, p2[1] - (p3[1] - p1[1]) / 5],
  ]
}

const cubic = (a: number, b: number, c: number, d: number, s: number) =>
  a * (1 - s) ** 3 + 3 * b * s * (1 - s) ** 2 + 3 * c * s * s * (1 - s) + d * s ** 3

/** Point at a fraction of the *distance* along a curved segment, so the path never disturbs the timing. */
function along(points: number[][], i: number, u: number): Point {
  const [a, d] = [points[i], points[i + 1]]
  const [b, c] = handles(points, i)
  const at = (s: number): Point => [cubic(a[0], b[0], c[0], d[0], s), cubic(a[1], b[1], c[1], d[1], s)]
  const N = 32
  const lengths = [0]
  let last = at(0)
  for (let n = 1; n <= N; n++) {
    const p = at(n / N)
    lengths.push(lengths[n - 1] + Math.hypot(p[0] - last[0], p[1] - last[1]))
    last = p
  }
  const want = clamp(u) * lengths[N]
  const n = Math.max(1, lengths.findIndex((l) => l >= want))
  const part = lengths[n] - lengths[n - 1]
  return at((n - 1 + (part ? (want - lengths[n - 1]) / part : 0)) / N)
}

/** Value of a property at time t. Holds before the first keyframe and after the last. Keys must be sorted. */
export function sample(keys: Key[], t: number, fallback: number[], curved = false): number[] {
  if (!keys.length) return fallback
  if (t <= keys[0].t) return keys[0].v
  const next = keys.findIndex((k) => k.t > t)
  if (next < 0) return keys[keys.length - 1].v
  const [a, b] = [keys[next - 1], keys[next]]
  const u = valueAt(between(a, b), (t - a.t) / (b.t - a.t))
  if (curved && a.v.length === 2) return along(keys.map((k) => k.v), next - 1, u)
  return a.v.map((v, i) => lerp(v, b.v[i], u))
}

export function pathData(points: number[][], curved: boolean) {
  return points
    .map((p, i) => {
      if (!i) return `M${p[0]} ${p[1]}`
      if (!curved) return `L${p[0]} ${p[1]}`
      const [b, c] = handles(points, i - 1)
      return `C${b[0]} ${b[1]} ${c[0]} ${c[1]} ${p[0]} ${p[1]}`
    })
    .join('')
}
