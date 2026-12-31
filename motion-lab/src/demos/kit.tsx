import type { ReactNode } from 'react'
import { clamp, span } from '../lib/curve'
import { C, KeyMark } from '../ui/art'

/**
 * t: seconds on the demo's own loop clock.
 * step: how many of the narrator's cues have passed. The last step when nothing is playing.
 * st: seconds since that step began.
 */
export interface DemoProps { t: number; step: number; st: number }

/** 0..1 over `dur`, then a pause, then again. */
export const run = (t: number, dur: number, hold = 0.7) => clamp((t % (dur + hold)) / dur)
/** Quick settle used when something appears on a cue. */
export const enter = (st: number, dur = 0.45) => 1 - (1 - span(st, 0, dur)) ** 3
/** 0 before the step, then eases to 1 as it begins, and stays there. */
export const from = (p: DemoProps, step: number, dur = 0.45) => (p.step > step ? 1 : p.step === step ? enter(p.st, dur) : 0)

export const Show = ({ v, y = 0, children }: { v: number; y?: number; children: ReactNode }) =>
  v <= 0 ? null : <g opacity={v} transform={`translate(0 ${(1 - v) * y})`}>{children}</g>

/** A slim timeline: rows of keyframes with a playhead. Times are 0..1 across. */
export function MiniTime({ y, u, rows, x = 60, w = 520, gap = 30 }: { y: number; u?: number; rows: { keys: number[]; color?: string; smooth?: boolean; dim?: number; name?: string }[]; x?: number; w?: number; gap?: number }) {
  const h = rows.length * gap
  return (
    <g>
      <rect x={x - 24} y={y} width={w + 48} height={h + 12} rx="10" fill={C.well} stroke={C.line} />
      {rows.map((r, i) => {
        const cy = y + 6 + gap * (i + 0.5)
        return (
          <g key={i} opacity={r.dim ?? 1}>
            <path d={`M${x} ${cy}H${x + w}`} stroke={C.line} strokeWidth="2" />
            {r.keys.length > 1 && <path d={`M${x + r.keys[0] * w} ${cy}H${x + r.keys[r.keys.length - 1] * w}`} stroke={r.color ?? C.blue} strokeWidth="3" opacity=".5" />}
            {r.keys.map((k, n) => <KeyMark key={n} x={x + k * w} y={cy} r={8} smooth={r.smooth} fill={r.color ?? C.blue} />)}
          </g>
        )
      })}
      {u !== undefined && <g><path d={`M${x + u * w} ${y - 4}V${y + h + 12}`} stroke="#fff" strokeWidth="2" /><path d={`M${x + u * w - 7} ${y - 12}h14v8l-7 7l-7 -7Z`} fill="#fff" /></g>}
    </g>
  )
}
