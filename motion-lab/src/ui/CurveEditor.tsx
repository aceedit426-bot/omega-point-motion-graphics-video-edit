import { useRef, type KeyboardEvent } from 'react'
import { clamp, speedAt, valueAt, type Curve } from '../lib/curve'
import { useDrag, useSize } from '../lib/hooks'
import { C, Dot } from './art'
import { project, speedPath, valuePath } from './plot'

interface Props { curve: Curve; onChange: (c: Curve) => void; onStart?: () => void; view: 'value' | 'speed'; u?: number; target?: Curve | null; height?: number }
const VALUE = [-0.4, 1.5]
const SPEED = [-1, 4]
const round = (n: number) => Math.round(n * 1000) / 1000

/**
 * The curve itself, in either view. Both write the same four numbers.
 * On the speed graph a handle's length is its influence and its height is the speed at that keyframe.
 */
export function CurveEditor({ curve, onChange, onStart, view, u, target, height = 300 }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const { w } = useSize(svg)
  const drag = useDrag(svg)
  const isValue = view === 'value'
  const [lo, hi] = isValue ? VALUE : SPEED
  const box = { x: 40, y: 12, w: Math.max(60, w - 58), h: height - 42 }
  const at = project(box, lo, hi)
  const color = isValue ? C.violet : C.cyan
  const [x1, y1, x2, y2] = curve

  const s0 = clamp(x1 < 0.02 ? speedAt(curve, 0) : y1 / x1, lo, hi)
  const s1 = clamp(1 - x2 < 0.02 ? speedAt(curve, 1) : (1 - y2) / (1 - x2), lo, hi)
  const ends = isValue ? [at(0, 0), at(1, 1)] : [at(0, s0), at(1, s1)]
  const dots = isValue ? [at(x1, y1), at(x2, y2)] : [at(Math.max(x1, 0.02), s0), at(Math.min(x2, 0.98), s1)]

  const put = (n: 0 | 1, gx: number, gy: number) => {
    const x = clamp(gx, isValue ? 0 : 0.02, isValue ? 1 : 0.98)
    const y = clamp(gy, lo, hi)
    const v = isValue ? y : n ? 1 - y * (1 - x) : y * x
    const near = (a: number, b: number) => (Math.abs(a - b) < 0.02 ? b : a)
    const snapped = round(isValue ? near(v, n) : Math.abs(y) < 0.08 ? n : v)
    onChange(n ? [x1, y1, round(x), snapped] : [round(x), snapped, x2, y2])
  }
  const bind = (n: 0 | 1) => {
    let grab = [0, 0]
    return {
      ...drag({
        start: ([px, py]) => { grab = [px - dots[n][0], py - dots[n][1]]; offset.current = grab; onStart?.() },
        move: ([px, py]) => { const [ox, oy] = offset.current; put(n, (px - ox - box.x) / box.w, lo + ((box.y + box.h - (py - oy)) / box.h) * (hi - lo)) },
      }),
      onKeyDown: (e: KeyboardEvent) => {
        const d = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.04], ArrowDown: [0, -0.04] }[e.key]
        if (!d) return
        e.preventDefault()
        if (!e.repeat) onStart?.()
        const k = isValue ? 1 : 2.5
        const [cx, cy] = isValue ? (n ? [x2, y2] : [x1, y1]) : n ? [x2, s1] : [x1, s0]
        put(n, cx + d[0], cy + d[1] * k)
      },
    }
  }
  const offset = useRef([0, 0])

  const zero = at(0, 0)[1]
  const ticks = isValue ? [[0, '0%'], [1, '100%']] : [[0, '0x'], [1, '1x'], [2, '2x'], [3, '3x']]
  const path = isValue ? valuePath(box, curve, lo, hi) : speedPath(box, curve, lo, hi)
  return (
    <svg ref={svg} viewBox={`0 0 ${Math.max(w, 120)} ${height}`} style={{ height }} className="block w-full" role="group" aria-label={isValue ? 'Value graph editor' : 'Speed graph editor'}>
      <defs><clipPath id={`clip-${view}`}><rect x={box.x} y={box.y - 8} width={box.w + 10} height={box.h + 8} /></clipPath></defs>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={C.well} />
      {[0.25, 0.5, 0.75].map((n) => <path key={n} d={`M${box.x + box.w * n} ${box.y}v${box.h}`} stroke="#fff" strokeOpacity=".06" />)}
      {ticks.map(([v, t]) => { const y = at(0, v as number)[1]; return <g key={t}><path d={`M${box.x} ${y}h${box.w}`} stroke="#fff" strokeOpacity={v === 0 ? 0.32 : 0.12} /><text x={box.x - 7} y={y + 4} textAnchor="end" fontSize="12" fill={C.soft}>{t}</text></g> })}
      <text x={box.x} y={height - 8} fontSize="13" fill={C.soft}>Start</text><text x={box.x + box.w} y={height - 8} textAnchor="end" fontSize="13" fill={C.soft}>End</text>
      <g clipPath={`url(#clip-${view})`}>
        {target && <path d={isValue ? valuePath(box, target, lo, hi) : speedPath(box, target, lo, hi)} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="3 8" strokeLinecap="round" opacity=".75" />}
        {!isValue && <path d={`${path}L${box.x + box.w} ${zero}L${box.x} ${zero}Z`} fill={color} opacity=".13" />}
        <path d={path} data-curve={view} fill="none" stroke={color} strokeWidth="3.5" strokeLinejoin="round" />
        {u !== undefined && <path d={`M${at(u, 0)[0]} ${box.y}v${box.h}`} stroke="#fff" strokeOpacity=".35" />}
        {u !== undefined && (() => { const [px, py] = at(u, isValue ? valueAt(curve, u) : speedAt(curve, u)); return <Dot x={px} y={py} r={6} fill="#fff" /> })()}
      </g>
      {ends.map(([x, y], n) => <path key={n} d={`M${x} ${y}L${dots[n][0]} ${dots[n][1]}`} stroke={C.moon} strokeWidth="2" />)}
      {ends.map(([x, y], n) => <rect key={n} x={x - 5} y={y - 5} width="10" height="10" fill={color} stroke="#fff" strokeWidth="1.5" />)}
      {dots.map(([x, y], n) => (
        <g key={n} role="slider" tabIndex={0} aria-label={`${n ? 'Finish' : 'Start'} handle`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((n ? 1 - x2 : x1) * 100)}
          aria-valuetext={`Influence ${Math.round((n ? 1 - x2 : x1) * 100)}%, speed ${(n ? s1 : s0).toFixed(1)} times average`} data-handle={`${view}-${n}`} className="cursor-grab active:cursor-grabbing" {...bind(n as 0 | 1)}>
          <circle cx={x} cy={y} r="22" fill="transparent" /><circle cx={x} cy={y} r="8" fill={C.moon} stroke={C.well} strokeWidth="2" />
        </g>
      ))}
    </svg>
  )
}
