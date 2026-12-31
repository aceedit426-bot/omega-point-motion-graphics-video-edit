import { useId, useRef, useState, type ReactNode } from 'react'
import { EASE_IN_OUT, clamp, lerp, valueAt } from '../lib/curve'
import { svgPoint, useDrag, useFrame, useInView } from '../lib/hooks'
import { C, Desert, Dusk, H, W } from '../ui/art'
import { Challenges, type Challenge } from '../ui/Challenges'
import { Icon, IconButton, Segments, Slider } from '../ui/controls'

type Shape = 'rect' | 'ellipse' | 'custom'
type Mode = 'add' | 'subtract' | 'intersect' | 'difference'
type Move = 'none' | 'slide' | 'grow'
export interface Mask { shape: Shape; x: number; y: number; w: number; h: number; points: number[][]; feather: number; expansion: number; opacity: number; mode: Mode }
interface Bench { masks: Mask[]; move: Move }

const STAR = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; const r = i % 2 ? 0.22 : 0.5; return [Math.sin(a) * r, -Math.cos(a) * r] })
const base: Mask = { shape: 'ellipse', x: 300, y: 190, w: 250, h: 250, points: STAR, feather: 0, expansion: 0, opacity: 100, mode: 'add' }
const second: Mask = { ...base, x: 385, y: 165, w: 210, h: 210, mode: 'subtract' }
const MOON = [452, 104, 46]

const points = (m: Mask) => m.points.map(([x, y]) => [m.x + x * m.w, m.y + y * m.h])
const reach = (m: Mask) => Math.min(m.w, m.h) / 2 + m.expansion
const gap = (m: Mask) => Math.hypot(m.x - MOON[0], m.y - MOON[1])

/** The visible alpha of one mask, before its mode is applied. */
function Alpha({ m, fill = '#fff' }: { m: Mask; fill?: string }) {
  const id = useId()
  const e = m.expansion
  let shape: ReactNode
  if (m.shape === 'rect') shape = m.w / 2 + e > 0 && m.h / 2 + e > 0 && <rect x={m.x - m.w / 2 - e} y={m.y - m.h / 2 - e} width={m.w + e * 2} height={m.h + e * 2} rx={Math.max(0, e)} fill={fill} />
  else if (m.shape === 'ellipse') shape = m.w / 2 + e > 0 && m.h / 2 + e > 0 && <ellipse cx={m.x} cy={m.y} rx={m.w / 2 + e} ry={m.h / 2 + e} fill={fill} />
  else {
    const d = `M${points(m).map((p) => p.join(' ')).join('L')}Z`
    shape = e >= 0 ? <path d={d} fill={fill} stroke={fill} strokeWidth={e * 2} strokeLinejoin="round" />
      : <><mask id={`${id}c`} maskUnits="userSpaceOnUse" x="-400" y="-400" width="1440" height="1200"><path d={d} fill="#fff" /><path d={d} fill="none" stroke="#000" strokeWidth={-e * 2} strokeLinejoin="round" /></mask><path d={d} fill={fill} mask={`url(#${id}c)`} /></>
  }
  return <>
    <filter id={`${id}f`} filterUnits="userSpaceOnUse" x="-400" y="-400" width="1440" height="1200" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={m.feather / 4} /></filter>
    <g opacity={m.opacity / 100}><g filter={m.feather ? `url(#${id}f)` : undefined}>{shape}</g></g>
  </>
}

/** Stacks masks top to bottom, as a compositor does: each one works on the result so far. */
function Stack({ masks }: { masks: Mask[] }) {
  const id = useId()
  const full = { maskUnits: 'userSpaceOnUse' as const, x: 0, y: 0, width: W, height: H }
  const solid = <rect width={W} height={H} fill="#fff" />
  const [a, b] = masks
  // A first mask that takes away needs something to take from, so it starts from the whole layer.
  const first = a.mode === 'subtract' ? <>{solid}<Alpha m={a} fill="#000" /></> : <Alpha m={a} />
  if (!b) return first
  if (b.mode === 'add') return <>{first}<Alpha m={b} /></>
  if (b.mode === 'subtract') return <>{first}<Alpha m={b} fill="#000" /></>
  if (b.mode === 'intersect') return <><mask id={`${id}i`} {...full}><Alpha m={b} /></mask><g mask={`url(#${id}i)`}>{first}</g></>
  // Difference: in one or the other, but not both. That is a(1 - b) plus b(1 - a).
  const inverse = a.mode === 'subtract' ? <Alpha m={a} /> : <>{solid}<Alpha m={a} fill="#000" /></>
  return <>
    <mask id={`${id}n`} {...full}>{solid}<Alpha m={b} fill="#000" /></mask><g mask={`url(#${id}n)`}>{first}</g>
    <mask id={`${id}r`} {...full}>{inverse}</mask><g mask={`url(#${id}r)`}><Alpha m={b} /></g>
  </>
}

const challenges: Challenge<Bench>[] = [
  { id: 'm-c1', title: 'Spotlight the moon', brief: 'Use one ellipse to show the moon and little else, with a feather between 40 and 90 pixels.', check({ masks: [m, extra] }) {
    if (extra) return { ok: false, text: 'Remove the second mask first, so this is a single spotlight.' }
    if (m.shape !== 'ellipse') return { ok: false, text: 'The moon is round, so corners will show sky the spotlight does not need. Switch to the ellipse.' }
    if (m.mode !== 'add') return { ok: false, text: 'Subtract hides the inside of the shape. Choose Reveal, so the moon is what you see.' }
    if (gap(m) > 30) return { ok: false, text: `The mask is ${Math.round(gap(m))} pixels off centre. Drag it over the moon at the upper right.` }
    if (reach(m) < 46) return { ok: false, text: 'The mask is smaller than the moon, so it is cut off. Make it a little bigger.' }
    if (reach(m) > 120) return { ok: false, text: 'The pool of light is too wide, and the mountains are getting in. Make the mask smaller.' }
    if (m.feather < 40 || m.feather > 90) return { ok: false, text: m.feather < 40 ? `A ${m.feather} pixel feather still has a visible edge. Raise it to at least 40 for a glow.` : `At ${m.feather} pixels the light has gone vague. Bring the feather down to 90 or less.` }
    return { ok: true, text: `The ${m.feather} pixel feather fades ${m.feather / 2} pixels inside the path and ${m.feather / 2} outside, which reads as light, not a hole.` } } },
  { id: 'm-c2', title: 'Make the moon vanish', brief: 'Hide the moon and leave the rest of the lake scene visible.', check({ masks: [m, extra] }) {
    if (extra) return { ok: false, text: 'One mask is enough here. Remove the second one.' }
    if (m.mode !== 'subtract') return { ok: false, text: 'Right now the mask shows its inside and hides the rest. Choose Conceal to flip that.' }
    if (gap(m) + 46 > reach(m) + 2) return { ok: false, text: 'Part of the moon is still outside the shape. Move the mask over it, or make it bigger.' }
    if (m.opacity < 100) return { ok: false, text: `Mask opacity is ${m.opacity}%, so the moon shows through. Set it to 100%.` }
    if (reach(m) > 130) return { ok: false, text: 'The moon is gone, but so is a lot of the scene. Shrink the mask around it.' }
    return { ok: true, text: 'Subtract hides only what is inside the shape. The moon is still on the layer, just not visible.' } } },
  { id: 'm-c3', title: 'Cut a crescent', brief: 'Use two ellipses. Reveal with the first, then take a bite out of it with the second.', check({ masks: [a, b] }) {
    if (!b) return { ok: false, text: 'A crescent needs two shapes. Add a second mask.' }
    if (a.shape !== 'ellipse' || b.shape !== 'ellipse') return { ok: false, text: 'Both edges of a crescent are curved. Set both masks to ellipse.' }
    if (a.mode !== 'add') return { ok: false, text: 'Set mask 1 to Reveal, so there is a circle to cut into.' }
    if (b.mode !== 'subtract') return { ok: false, text: 'Set mask 2 to Subtract, so it removes the part that it covers.' }
    const d = Math.hypot(a.x - b.x, a.y - b.y)
    if (d >= reach(a) + reach(b)) return { ok: false, text: 'The circles do not touch, so nothing is being cut. Drag them together.' }
    if (d + reach(a) <= reach(b)) return { ok: false, text: 'Mask 2 covers all of mask 1, so nothing is left. Slide it to one side.' }
    if (d + reach(b) <= reach(a)) return { ok: false, text: 'Mask 2 sits fully inside mask 1, so you have a ring. Push it past the edge.' }
    return { ok: true, text: 'Mask 1 shows a circle, then mask 2 removes the part it overlaps. Masks are read from top to bottom.' } } },
  { id: 'm-c4', title: 'Open an iris', brief: 'Build a transition: a circle that grows from nothing until the whole lake scene is showing.', check({ masks: [m, extra], move }) {
    if (move !== 'grow') return { ok: false, text: move === 'slide' ? 'That slides the mask past the scene. An iris opens outwards, so choose Grow.' : 'The mask is not moving yet. Under Animation, choose Grow.' }
    if (extra) return { ok: false, text: 'The second mask is still cutting into the picture. Remove it for a clean transition.' }
    if (m.shape !== 'ellipse') return { ok: false, text: 'An iris is round, like the one in a camera lens. Switch to the ellipse.' }
    if (m.mode !== 'add') return { ok: false, text: 'It is set to Conceal, so the scene disappears as the circle grows. Choose Reveal.' }
    if (m.opacity < 100) return { ok: false, text: `The scene only reaches ${m.opacity}% solid, so the transition never finishes. Set mask opacity to 100%.` }
    return { ok: true, text: 'The circle grows from zero past the corners of the frame, so the new scene takes over completely. Press play to watch it.' } } },
]

/** Where a mask is at a point in its animation. */
function animate(m: Mask, move: Move, u: number): Mask {
  const e = valueAt(EASE_IN_OUT, u)
  const half = m.w / 2 + Math.max(0, m.expansion) + m.feather
  if (move === 'slide') return { ...m, x: lerp(-half, W + half, e) }
  if (move === 'grow') {
    const cover = (Math.hypot(Math.max(m.x, W - m.x), Math.max(m.y, H - m.y)) * 2 + m.feather * 2 + Math.max(0, -m.expansion) * 2) / Math.min(m.w, m.h) * (m.shape === 'custom' ? 2.6 : 1.05)
    const s = lerp(0, cover, e)
    return { ...m, w: m.w * s, h: m.h * s, expansion: u ? m.expansion * Math.min(1, s) : -1, feather: m.feather * Math.min(1, s) }
  }
  return m
}

export function MaskLab() {
  const [bench, setBench] = useState<Bench>({ masks: [base], move: 'none' })
  const [past, setPast] = useState<Bench[]>([])
  const [n, setN] = useState(0)
  const [view, setView] = useState<'result' | 'matte' | 'layer'>('result')
  const [under, setUnder] = useState<'scene' | 'clear'>('clear')
  const [u, setU] = useState(1)
  const [dur, setDur] = useState(1.6)
  const [playing, setPlaying] = useState(false)
  const [pen, setPen] = useState<number[][] | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const seen = useInView(svg)
  const drag = useDrag(svg)
  const grab = useRef<number[]>([0, 0])
  const clock = useRef(0)
  const id = useId()
  const { masks, move } = bench
  const index = Math.min(n, masks.length - 1)
  const m = masks[index]

  useFrame(playing && seen, (dt) => { clock.current = (clock.current + dt) % (dur + 0.6); setU(clamp(clock.current / dur)) })

  const keep = () => setPast((p) => [...p.slice(-59), bench])
  const set = (patch: Partial<Mask>, at = index) => setBench((b) => ({ ...b, masks: b.masks.map((x, i) => (i === at ? { ...x, ...patch } : x)) }))
  const change = (patch: Partial<Mask>) => { keep(); set(patch) }
  const setMove = (v: Move) => { keep(); setBench({ ...bench, move: v }); clock.current = 0; setU(v === 'none' ? 1 : 0); setPlaying(v !== 'none') }
  const shown = masks.map((x, i) => (i === 0 && move !== 'none' ? animate(x, move, u) : x))
  const still = move === 'none'
  const size = Math.round(Math.max(m.w, m.h))

  const finishPen = (pts: number[][]) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
    const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const [w, h] = [Math.max(20, r - l), Math.max(20, b - t)]
    const [x, y] = [(l + r) / 2, (t + b) / 2]
    change({ shape: 'custom', x, y, w, h, points: pts.map((p) => [(p[0] - x) / w, (p[1] - y) / h]) })
    setPen(null)
  }
  const penClick = (e: React.MouseEvent) => {
    if (!pen || !svg.current) return
    const p = svgPoint(svg.current, e)
    if (pen.length >= 3 && Math.hypot(p[0] - pen[0][0], p[1] - pen[0][1]) < 26) finishPen(pen)
    else setPen([...pen, p])
  }

  const tint = (i: number) => (i ? C.violet : C.cyan)
  return (
    <div>
      <div className="panel overflow-hidden">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className={`block w-full ${pen ? 'cursor-crosshair' : ''}`} role="group" aria-label="Masked layer" onClick={penClick} data-testid="mask-stage">
              {under === 'scene' ? <Desert /> : <rect width={W} height={H} fill="url(#check)" />}
              <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}><Stack masks={shown} /></mask>
              {view === 'matte' ? <><rect width={W} height={H} fill="#000" /><g mask={`url(#${id}m)`}><rect width={W} height={H} fill="#fff" /></g></> : <g mask={view === 'layer' || pen ? undefined : `url(#${id}m)`}><Dusk /></g>}
              {!pen && shown.map((s, i) => {
                const active = i === index
                const line = { fill: 'transparent', stroke: tint(i), strokeWidth: active ? 2.5 : 1.5, strokeDasharray: active ? undefined : '6 6' }
                const bind = still || i ? drag({ start: ([px, py]) => { keep(); setN(i); grab.current = [px - s.x, py - s.y] }, move: ([px, py]) => set({ x: Math.round(clamp(px - grab.current[0], 0, W)), y: Math.round(clamp(py - grab.current[1], 0, H)) }, i) }) : {}
                return <g key={i} data-mask={i} className={still || i ? 'cursor-move' : ''} tabIndex={still || i ? 0 : undefined} role="button" aria-label={`Mask ${i + 1}. Use the arrow keys to move it.`} onFocus={() => setN(i)}
                  onKeyDown={(e) => { const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (d && (still || i)) { e.preventDefault(); if (!e.repeat) keep(); set({ x: clamp(s.x + d[0], 0, W), y: clamp(s.y + d[1], 0, H) }, i) } }} {...bind}>
                  {s.shape === 'rect' ? <rect x={s.x - s.w / 2} y={s.y - s.h / 2} width={s.w} height={s.h} {...line} /> : s.shape === 'ellipse' ? <ellipse cx={s.x} cy={s.y} rx={s.w / 2} ry={s.h / 2} {...line} /> : <path d={`M${points(s).map((p) => p.join(' ')).join('L')}Z`} {...line} />}
                </g>
              })}
              {!pen && still && m.shape === 'custom' && points(m).map((p, i) => <g key={i} className="cursor-pointer" data-vertex={i} {...drag({ start: keep, move: ([px, py]) => set({ points: m.points.map((q, k) => (k === i ? [(px - m.x) / m.w, (py - m.y) / m.h] : q)) }) })}><circle cx={p[0]} cy={p[1]} r="16" fill="transparent" /><rect x={p[0] - 5} y={p[1] - 5} width="10" height="10" fill="#fff" stroke={tint(index)} strokeWidth="2" /></g>)}
              {!pen && still && m.shape !== 'custom' && (() => { const k = m.shape === 'rect' ? 0.5 : 0.3536; const [hx, hy] = [m.x + m.w * k, m.y + m.h * k]; return <g className="cursor-nwse-resize" data-testid="resize" {...drag({ start: keep, move: ([px, py]) => set({ w: Math.round(clamp((px - m.x) / k, 30, 900)), h: Math.round(clamp((py - m.y) / k, 30, 900)) }) })}><circle cx={hx} cy={hy} r="20" fill="transparent" /><circle cx={hx} cy={hy} r="8" fill="#fff" stroke={tint(index)} strokeWidth="3" /></g> })()}
              {pen && <g><rect width={W} height={H} fill="#0b0d10" opacity=".35" /><path d={`M${pen.map((p) => p.join(' ')).join('L') || '0 0'}`} fill="#2fd4ea33" stroke={C.cyan} strokeWidth="3" />{pen.map((p, i) => <rect key={i} x={p[0] - 7} y={p[1] - 7} width="14" height="14" fill={i ? C.cyan : '#fff'} stroke="#fff" strokeWidth="2" />)}{pen.length >= 3 && <circle cx={pen[0][0]} cy={pen[0][1]} r="16" fill="none" stroke="#fff" strokeWidth="2" />}</g>}
            </svg>
            {pen && <div className="flex flex-wrap items-center gap-2 border-t border-line p-3 text-[15px]"><span className="mr-auto">{pen.length < 3 ? `Click to place points. ${3 - pen.length} more needed.` : 'Click the white point to close the path.'}</span><button type="button" className="btn-main" disabled={pen.length < 3} onClick={() => finishPen(pen)}>Close path</button><button type="button" className="btn-line" onClick={() => setPen(null)}>Cancel</button></div>}
            <div className="flex flex-wrap items-end gap-3 border-t border-line p-3">
              <div className="min-w-[240px] flex-1"><Segments label="View" value={view} onChange={setView} options={[{ id: 'result', text: 'Result' }, { id: 'matte', text: 'Matte' }, { id: 'layer', text: 'Whole layer' }]} /></div>
              <div className="min-w-[220px] flex-1"><Segments label="Underneath" value={under} onChange={setUnder} options={[{ id: 'clear', text: 'Transparent' }, { id: 'scene', text: 'Desert scene' }]} /></div>
            </div>
            <div className="border-t border-line p-3">
              <Segments<Move> label="Animation (mask 1)" value={move} onChange={setMove} options={[{ id: 'none', text: 'Still' }, { id: 'slide', text: 'Slide across' }, { id: 'grow', text: 'Grow' }]} />
              {!still && <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                <button type="button" className="btn-main !px-0 size-11 shrink-0" aria-label={playing ? 'Pause mask animation' : 'Play mask animation'} onClick={() => setPlaying(!playing)}><Icon name={playing ? 'pause' : 'play'} /></button>
                <div className="min-w-[150px] flex-1"><Slider label="Playhead" value={Math.round(u * 100)} min={0} max={100} unit="%" onStart={() => setPlaying(false)} onChange={(v) => { setPlaying(false); setU(v / 100); clock.current = (v / 100) * dur }} /></div>
                <div className="min-w-[150px] flex-1"><Slider label="Duration" value={dur} min={0.4} max={4} step={0.1} digits={1} unit=" s" onChange={setDur} /></div>
              </div>}
            </div>
          </div>
          <div className="grid content-start gap-4 border-line p-4 max-lg:border-t lg:border-l">
            <div className="flex items-center gap-1">
              {masks.map((x, i) => <button key={i} type="button" aria-pressed={i === index} onClick={() => setN(i)} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-[15px] font-medium text-soft hover:bg-raise aria-pressed:bg-raise aria-pressed:text-ink"><i className="size-3 rounded-full" style={{ background: tint(i) }} />Mask {i + 1}<span className="sr-only">, {x.mode}</span></button>)}
              <span className="ml-auto flex"><IconButton icon="undo" label="Undo" disabled={!past.length} onClick={() => { setBench(past[past.length - 1]); setPast(past.slice(0, -1)); setPen(null) }} /><IconButton icon="replay" label="Reset the lab" onClick={() => { keep(); setBench({ masks: [base], move: 'none' }); setU(1); setPlaying(false); setN(0); setPen(null); setView('result') }} /></span>
            </div>
            {masks.length < 2 ? <button type="button" className="btn-line" onClick={() => { keep(); setBench({ ...bench, masks: [...masks, second] }); setN(1) }}><Icon name="plus" />Add a second mask</button>
              : <button type="button" className="btn-line" onClick={() => { keep(); setBench({ ...bench, masks: masks.slice(0, 1) }); setN(0) }}><Icon name="trash" size={18} />Remove mask 2</button>}
            <Segments<Shape> label="Shape" value={m.shape} onChange={(shape) => change({ shape })} options={[{ id: 'rect', text: 'Rectangle' }, { id: 'ellipse', text: 'Ellipse' }, { id: 'custom', text: 'Custom' }]} />
            {m.shape === 'custom' && <button type="button" className="btn-line" onClick={() => { if (!still) setMove('none'); setPen([]) }}>Draw with the pen</button>}
            {index === 0 ? <Segments<Mode> label="Effect" value={m.mode} onChange={(mode) => change({ mode })} options={[{ id: 'add', text: 'Reveal (Add)' }, { id: 'subtract', text: 'Conceal (Subtract)' }]} />
              : <Segments<Mode> label="Combine with mask 1" value={m.mode} onChange={(mode) => change({ mode })} options={[{ id: 'add', text: 'Add' }, { id: 'subtract', text: 'Subtract' }, { id: 'intersect', text: 'Intersect' }, { id: 'difference', text: 'Difference' }]} />}
            <div className="grid gap-x-5 gap-y-1 sm:grid-cols-2 lg:grid-cols-1">
              <Slider label="Size" value={size} min={30} max={900} unit=" px" onStart={keep} onChange={(v) => set({ w: (m.w * v) / Math.max(m.w, m.h), h: (m.h * v) / Math.max(m.w, m.h) })} />
              <Slider label="Feather" value={m.feather} min={0} max={200} unit=" px" onStart={keep} onChange={(feather) => set({ feather })} />
              <Slider label="Expansion" value={m.expansion} min={-80} max={80} unit=" px" onStart={keep} onChange={(expansion) => set({ expansion })} />
              <Slider label="Mask opacity" value={m.opacity} min={0} max={100} unit="%" onStart={keep} onChange={(opacity) => set({ opacity })} />
            </div>
          </div>
        </div>
      </div>
      <Challenges list={challenges} state={bench} />
    </div>
  )
}
