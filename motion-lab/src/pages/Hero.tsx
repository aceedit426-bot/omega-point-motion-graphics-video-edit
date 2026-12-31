import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { clamp, speedAt, valueAt, type Curve } from '../lib/curve'
import { calm, useFrame, useInView, useSize } from '../lib/hooks'
import { project } from '../ui/plot'
import { Icon } from '../ui/controls'

const START: Curve = [0.7, 0, 0.2, 1]
const DUR = 1.9
const HOLD = 0.7

/** The opening picture is the lesson: a live curve, and the object it moves. */
export function Hero() {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const { w, h } = useSize(wrap)
  const seen = useInView(wrap)
  const [curve, setCurve] = useState(START)
  const [playing, setPlaying] = useState(() => !calm())
  const time = useRef(calm() ? DUR * 0.55 : 0)

  const small = w < 640
  const box = { x: small ? 24 : 48, y: h * 0.2, w: Math.max(80, w - (small ? 134 : 270)), h: h * 0.62 }
  const at = project(box)

  const draw = () => {
    const el = canvas.current
    const g = el?.getContext('2d')
    if (!el || !g || !w) return
    const dpr = Math.min(2, devicePixelRatio || 1)
    if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) { el.width = Math.round(w * dpr); el.height = Math.round(h * dpr) }
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    const u = clamp(time.current / DUR)
    const rail = box.x + box.w + (small ? 58 : 112)

    g.strokeStyle = '#ffffff0d'
    g.lineWidth = 1
    g.beginPath()
    for (let i = 0; i <= 12; i++) { const x = box.x + (box.w * i) / 12; g.moveTo(x, 0); g.lineTo(x, h) }
    for (let i = -1; i <= 5; i++) { const y = box.y + (box.h * i) / 4; g.moveTo(0, y); g.lineTo(w, y) }
    g.stroke()

    // Speed, as a soft hill along the bottom.
    g.beginPath()
    g.moveTo(box.x, h)
    for (let i = 0; i <= 100; i++) g.lineTo(box.x + (box.w * i) / 100, h - clamp(speedAt(curve, i / 100), 0, 4) * h * 0.055)
    g.lineTo(box.x + box.w, h)
    const hill = g.createLinearGradient(0, h * 0.75, 0, h)
    hill.addColorStop(0, '#2fd4ea55'); hill.addColorStop(1, '#2fd4ea08')
    g.fillStyle = hill
    g.fill()

    const paint = g.createLinearGradient(box.x, 0, box.x + box.w, 0)
    paint.addColorStop(0, '#2fd4ea'); paint.addColorStop(0.5, '#4a86ff'); paint.addColorStop(1, '#a378ff')
    g.beginPath()
    for (let i = 0; i <= 140; i++) { const [x, y] = at(i / 140, valueAt(curve, i / 140)); if (i) g.lineTo(x, y); else g.moveTo(x, y) }
    g.strokeStyle = paint
    g.lineWidth = small ? 4 : 6
    g.lineCap = 'round'
    g.stroke()

    // Frame marks on the rail: close together is slow, far apart is fast.
    for (let i = 0; i <= 24; i++) {
      const y = at(0, valueAt(curve, i / 24))[1]
      g.fillStyle = i / 24 <= u ? '#a378ff' : '#a378ff55'
      g.fillRect(rail + (small ? 34 : 62), y - 1.25, small ? 8 : 16, 2.5)
    }

    const [px, py] = at(u, valueAt(curve, u))
    g.setLineDash([3, 7]); g.strokeStyle = '#ffffff66'; g.lineWidth = 1.5
    g.beginPath(); g.moveTo(px, py); g.lineTo(rail, py); g.stroke(); g.setLineDash([])

    for (let i = 26; i >= 0; i--) {
      const past = u - i * 0.007
      if (past < 0) continue
      const [x, y] = at(past, valueAt(curve, past))
      g.globalAlpha = (1 - i / 27) ** 2
      g.fillStyle = '#fff'
      g.beginPath(); g.arc(x, y, (small ? 6 : 9) * (1 - i / 34), 0, 7); g.fill()
    }

    const size = small ? 46 : 84
    const card = (v: number, alpha: number) => {
      const y = at(0, v)[1]
      g.globalAlpha = alpha
      const fill = g.createLinearGradient(rail - size / 2, y - size / 2, rail + size / 2, y + size / 2)
      fill.addColorStop(0, '#6ea0ff'); fill.addColorStop(1, '#7a4dff')
      g.fillStyle = fill
      g.beginPath(); g.roundRect(rail - size / 2, y - size / 2, size, size, size * 0.24); g.fill()
      if (alpha < 1) return
      g.fillStyle = '#fff'
      g.beginPath(); g.moveTo(rail - size * 0.14, y - size * 0.21); g.lineTo(rail + size * 0.23, y); g.lineTo(rail - size * 0.14, y + size * 0.21); g.fill()
    }
    if (u > 0 && u < 1) for (const [d, a] of [[0.07, 0.1], [0.045, 0.18], [0.02, 0.3]]) card(valueAt(curve, clamp(u - d)), a)
    card(valueAt(curve, u), 1)
    g.globalAlpha = 1
  }
  useFrame(playing && seen, (dt) => { time.current = (time.current + dt) % (DUR + HOLD); draw() })
  useEffect(draw)

  const set = (n: 0 | 1, x: number, y: number) => {
    const [gx, gy] = [clamp(x), clamp(y, -0.25, 1.25)]
    setCurve((c) => (n ? [c[0], c[1], gx, gy] : [gx, gy, c[2], c[3]]))
  }
  const move = (n: 0 | 1) => (e: PointerEvent<HTMLButtonElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const r = wrap.current!.getBoundingClientRect()
    set(n, (e.clientX - r.left - box.x) / box.w, (box.y + box.h - (e.clientY - r.top)) / box.h)
  }
  const nudge = (n: 0 | 1) => (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-0.03, 0], ArrowRight: [0.03, 0], ArrowUp: [0, 0.03], ArrowDown: [0, -0.03] }[e.key]
    if (d) { e.preventDefault(); set(n, curve[n * 2] + d[0], curve[n * 2 + 1] + d[1]) }
  }
  const [a, b, p, q] = [at(0, 0), at(1, 1), at(curve[0], curve[1]), at(curve[2], curve[3])]
  return (
    <div ref={wrap} className="relative h-[320px] sm:h-[430px]">
      <canvas ref={canvas} className="absolute inset-0 size-full" role="img" aria-label="A curve drives a badge up a rail. Drag the two handles to change how it moves." />
      <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden><path d={`M${a}L${p}M${b}L${q}`} stroke="#ffd9a3" strokeWidth="2" /></svg>
      {w > 0 && [p, q].map(([x, y], n) => (
        <button key={n} type="button" aria-label={`${n ? 'Finish' : 'Start'} handle. Drag it, or use the arrow keys.`} data-hero={n} className="group absolute grid size-12 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none place-items-center rounded-full active:cursor-grabbing" style={{ left: x, top: y }}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={move(n as 0 | 1)} onKeyDown={nudge(n as 0 | 1)}>
          <i className="size-5 rounded-full border-[3px] border-ground bg-[#ffd9a3] transition-transform group-hover:scale-125" />
        </button>
      ))}
      <button type="button" className="btn-icon absolute bottom-2 right-2" aria-label={playing ? 'Pause animation' : 'Play animation'} onClick={() => setPlaying(!playing)}><Icon name={playing ? 'pause' : 'play'} /></button>
    </div>
  )
}
