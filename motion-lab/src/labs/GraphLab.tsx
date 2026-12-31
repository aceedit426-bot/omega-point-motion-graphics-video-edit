import { useEffect, useRef, useState } from 'react'
import { DRAMATIC, EASE_IN, EASE_IN_OUT, EASE_OUT, LINEAR, OVERSHOOT, clamp, difference, lerp, peak, same, speedAt, valueAt, type Curve } from '../lib/curve'
import { calm, useFrame, useInView } from '../lib/hooks'
import { Air, Badge, C } from '../ui/art'
import { Challenges, type Challenge } from '../ui/Challenges'
import { Icon, IconButton, Segments, Slider } from '../ui/controls'
import { CurveEditor } from '../ui/CurveEditor'

export const presets: { name: string; curve: Curve }[] = [
  { name: 'Linear', curve: LINEAR }, { name: 'Ease in', curve: EASE_IN }, { name: 'Ease out', curve: EASE_OUT },
  { name: 'Ease in and out', curve: EASE_IN_OUT }, { name: 'Overshoot', curve: OVERSHOOT }, { name: 'Dramatic', curve: DRAMATIC },
]
type Kind = 'slide' | 'scale' | 'rotate' | 'fade'
const HOLD = 0.6
const TARGET: Curve = [0.78, 0.02, 0.36, 0.98]

const challenges: Challenge<Curve>[] = [
  { id: 'g-c1', title: 'Build an ease in', brief: 'Make the badge start gently and still be moving fast when it reaches the end.', check(c) {
    const [a, b] = [speedAt(c, 0.03), speedAt(c, 0.97)]
    if (a > 0.45) return { ok: false, text: `It starts at ${a.toFixed(1)}x the average speed, which is too brisk. Pull the start handle along the floor so the curve begins nearly flat.` }
    if (b < 1.3) return { ok: false, text: `The start is gentle, but it finishes at only ${b.toFixed(1)}x average. Move the finish handle back towards its keyframe so the curve arrives steeply.` }
    return { ok: true, text: `That's an ease in. It starts at ${a.toFixed(1)}x and finishes at ${b.toFixed(1)}x average speed, so it gathers pace the whole way.` } } },
  { id: 'g-c2', title: 'Make it land softly', brief: 'Shape a move for something arriving on screen: away at once, then a gentle stop.', check(c) {
    const [a, b] = [speedAt(c, 0.03), speedAt(c, 0.97)]
    if (peak(c) > 1.02) return { ok: false, text: 'It overshoots, so it bounces rather than landing softly. Keep the finish handle level with 100%.' }
    if (b > 0.45) return { ok: false, text: `It arrives at ${b.toFixed(1)}x average speed, which reads as a hard stop. Pull the finish handle back to the left, level with 100%.` }
    if (a < 1.3) return { ok: false, text: `The landing is soft, but it hesitates at the start (${a.toFixed(1)}x average). Make the curve steeper as it leaves the first keyframe.` }
    return { ok: true, text: `Quick to respond, soft to settle: ${a.toFixed(1)}x at the start, ${b.toFixed(1)}x at the end. That's an ease out.` } } },
  { id: 'g-c3', title: 'Overshoot, then settle', brief: 'Send the badge 5% to 30% past its target, then let it come back.', check(c) {
    const over = (peak(c) - 1) * 100
    if (over < 5) return { ok: false, text: `The highest point is ${Math.round(over + 100)}%. Drag a handle above the 100% line until the curve itself rises past it.` }
    if (over > 30) return { ok: false, text: `It goes ${Math.round(over)}% too far, which looks out of control. Bring the handle down a little.` }
    return { ok: true, text: `It passes the target by ${Math.round(over)}% and returns. The curve falls at the end, so here the object really does move backwards.` } } },
  { id: 'g-c4', title: 'Match the dotted curve', brief: 'A dotted curve is now on both graphs. Shape yours until the two sit on top of each other.', check(c) {
    const gap = difference(c, TARGET)
    if (gap < 0.03) return { ok: true, text: 'Matched. Long, level handles on both sides squeeze all the speed into the middle.' }
    const early = valueAt(c, 0.35) > valueAt(TARGET, 0.35) + 0.03
    return { ok: false, text: `Off by ${Math.round(gap * 100)}% on average. ${early ? 'Yours climbs too early, so lengthen the start handle.' : 'The start is close, so now adjust the finish handle.'}` } } },
]

/** Pitch and loudness follow the speed graph, so an ease can be heard as well as seen. */
function useTone(on: boolean) {
  const ref = useRef<{ ctx: AudioContext; osc: OscillatorNode; gain: GainNode } | null>(null)
  useEffect(() => {
    if (!on) return
    const ctx = new AudioContext()
    const osc = new OscillatorNode(ctx, { type: 'triangle', frequency: 120 })
    const gain = new GainNode(ctx, { gain: 0 })
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    ref.current = { ctx, osc, gain }
    return () => { ref.current = null; void ctx.close() }
  }, [on])
  return (speed: number) => {
    const a = ref.current
    if (!a) return
    const s = Math.min(4, Math.abs(speed))
    a.osc.frequency.setTargetAtTime(110 + s * 190, a.ctx.currentTime, 0.015)
    a.gain.gain.setTargetAtTime(s < 0.02 ? 0 : 0.03 + s * 0.035, a.ctx.currentTime, 0.015)
  }
}

function Lane({ y, name, curve, u, kind, dur, own }: { y: number; name: string; curve: Curve; u: number; kind: Kind; dur: number; own?: boolean }) {
  const v = (n: number) => valueAt(curve, clamp(n))
  const [a, b] = [90, 490]
  const steps = Math.max(4, Math.round(dur * 24))
  const art = (n: number) => {
    const p = v(n)
    if (kind === 'scale') return `translate(320 ${y}) scale(${Math.max(0, p) * 1.15})`
    if (kind === 'rotate') return `translate(320 ${y}) rotate(${p * 180})`
    if (kind === 'fade') return `translate(320 ${y})`
    return `translate(${lerp(a, b, p)} ${y})`
  }
  const color = own ? C.violet : '#7d8696'
  return (
    <g data-lane={own ? 'yours' : 'linear'} data-value={v(u).toFixed(3)}>
      <text x="28" y={y - 48} fontSize="20" fill={own ? C.ink : C.soft}>{name}</text>
      <path d={`M${a} ${y}H${b}`} stroke={C.line} strokeWidth="2" opacity={kind === 'slide' ? 1 : 0} />
      <path d={`M${b} ${y - 36}V${y + 36}`} stroke="#fff" strokeOpacity=".3" strokeDasharray="4 5" opacity={kind === 'slide' ? 1 : 0} />
      {/* One mark per frame: the spacing is the speed. */}
      {Array.from({ length: steps + 1 }, (_, i) => <path key={i} d={`M${lerp(a, b, v(i / steps))} ${y + 46}v10`} stroke={color} strokeWidth="2.5" opacity={i / steps <= u ? 1 : 0.35} />)}
      {kind === 'slide' && u > 0 && u < 1 && [0.09, 0.06, 0.03].map((d, i) => <g key={d} transform={art(u - d)} opacity={0.12 * (i + 1)}><Badge size={62} fill={color} /></g>)}
      <g transform={art(u)} opacity={kind === 'fade' ? clamp(v(u)) : 1}><Badge size={62} fill={own ? undefined : '#6b7383'} /></g>
    </g>
  )
}

export function GraphLab() {
  const [curve, setCurve] = useState<Curve>(EASE_IN_OUT)
  const [past, setPast] = useState<Curve[]>([])
  const [dur, setDur] = useState(1.2)
  const [kind, setKind] = useState<Kind>('slide')
  const [playing, setPlaying] = useState(() => !calm())
  const [sound, setSound] = useState(false)
  const [t, setT] = useState(0)
  const [open, setOpen] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref)
  const tone = useTone(sound)
  const u = clamp(t / dur)
  const target = open === 'g-c4' ? TARGET : null

  useFrame(playing && seen, (dt) => setT((v) => (v + dt) % (dur + HOLD)))
  useEffect(() => { tone(playing && seen && u > 0 && u < 1 ? speedAt(curve, u) : 0) })

  const keep = () => setPast((p) => [...p.slice(-49), curve])
  const pick = (c: Curve) => { keep(); setCurve(c); setT(0) }
  const [x1, y1, x2, y2] = curve
  const s0 = speedAt(curve, 0)
  const s1 = speedAt(curve, 1)
  return (
    <div ref={ref}>
      <div className="panel overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-3" role="group" aria-label="Curve presets">
          {presets.map((p) => {
            const on = same(p.curve, curve)
            return <button key={p.name} type="button" aria-pressed={on} onClick={() => pick(p.curve)} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-[15px] font-medium text-soft hover:bg-raise hover:text-ink aria-pressed:bg-raise aria-pressed:text-ink">
              <svg width="24" height="24" viewBox="-3 -9 30 36" aria-hidden><path d={`M0 24C${p.curve[0] * 24} ${24 - p.curve[1] * 24} ${p.curve[2] * 24} ${24 - p.curve[3] * 24} 24 0`} fill="none" stroke={on ? C.violet : 'currentColor'} strokeWidth="3" strokeLinecap="round" /></svg>{p.name}</button>
          })}
          <span className="ml-auto flex"><IconButton icon="undo" label="Undo" disabled={!past.length} onClick={() => { setCurve(past[past.length - 1]); setPast(past.slice(0, -1)) }} /><IconButton icon="replay" label="Reset the curve" onClick={() => { pick(EASE_IN_OUT); setDur(1.2) }} /></span>
        </div>
        <div className="grid md:grid-cols-2">
          {(['value', 'speed'] as const).map((view) => (
            <figure key={view} className="min-w-0 p-3 md:first:border-r md:first:border-line">
              <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 px-1 text-[15px]"><b className="font-medium">{view === 'value' ? 'Value graph' : 'Speed graph'}</b><span className="text-soft">{view === 'value' ? 'Where is it?' : 'How fast is it going?'}</span></figcaption>
              <CurveEditor {...{ curve, view, u, target }} onStart={keep} onChange={setCurve} />
            </figure>
          ))}
        </div>
        <svg viewBox="0 0 640 262" className="block w-full border-t border-line" role="img" aria-label="A linear move and your move, side by side">
          <Air /><Lane y={76} name="Linear" curve={LINEAR} {...{ u, kind, dur }} /><Lane y={196} name="Yours" own {...{ curve, u, kind, dur }} />
          <text x="612" y="248" textAnchor="end" fontSize="18" fill={C.soft} className="num">{(u * dur).toFixed(2)} s</text>
        </svg>
        <div className="grid gap-x-6 gap-y-3 border-t border-line p-4 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <button type="button" className="btn-main !px-0 size-11 shrink-0" aria-label={playing ? 'Pause preview' : 'Play preview'} onClick={() => { if (!playing && u >= 1) setT(0); setPlaying(!playing) }}><Icon name={playing ? 'pause' : 'play'} /></button>
            <div className="min-w-0 flex-1"><Slider label="Playhead" value={Math.round(u * 100)} min={0} max={100} unit="%" onStart={() => setPlaying(false)} onChange={(v) => { setPlaying(false); setT((v / 100) * dur) }} /></div>
          </div>
          <Slider label="Duration" value={dur} min={0.3} max={3} step={0.1} digits={1} unit=" s" onChange={(v) => { setDur(v); setT(u * v) }} />
          <Segments<Kind> label="Animate" value={kind} onChange={setKind} options={[{ id: 'slide', text: 'Position' }, { id: 'scale', text: 'Scale' }, { id: 'rotate', text: 'Rotation' }, { id: 'fade', text: 'Opacity' }]} />
          <div className="flex items-end"><button type="button" aria-pressed={sound} onClick={() => setSound(!sound)} className="btn-line w-full aria-pressed:border-(--accent)"><Icon name={sound ? 'sound' : 'mute'} />{sound ? 'Speed is now a sound' : 'Hear the speed'}</button></div>
        </div>
        <dl className="num grid gap-x-6 gap-y-1 border-t border-line px-4 py-3 text-[13px] sm:grid-cols-3">
          <div><dt className="inline text-soft">First keyframe, out: </dt><dd className="inline">{Math.round(x1 * 100)}% influence, {s0.toFixed(1)}x speed</dd></div>
          <div><dt className="inline text-soft">Last keyframe, in: </dt><dd className="inline">{Math.round((1 - x2) * 100)}% influence, {s1.toFixed(1)}x speed</dd></div>
          <div data-testid="bezier"><dt className="inline text-soft">CSS: </dt><dd className="inline">cubic-bezier({[x1, y1, x2, y2].map((n) => +n.toFixed(2)).join(', ')})</dd></div>
        </dl>
      </div>
      <Challenges list={challenges} state={curve} onOpen={setOpen} />
    </div>
  )
}
