import { motion } from 'motion/react'
import { useId, useRef, useState } from 'react'
import { finalQuestions, lessons, share } from '../course/content'
import { Finale } from '../demos/graphs'
import { clamp, lerp, peak, speedAt, valueAt, type Curve } from '../lib/curve'
import { calm, useDrag, useFrame, useInView } from '../lib/hooks'
import { narrator } from '../lib/narrator'
import { saveScore, useProgress } from '../lib/progress'
import { Air, C, Dot, Dusk, H, KeyMark, Plane, W } from '../ui/art'
import { Feedback, Heading, Icon, Slider } from '../ui/controls'
import { CurveEditor } from '../ui/CurveEditor'
import { Briefing, Stage, Tick } from '../ui/Guide'
import { Choices } from '../ui/Quiz'
import type { Verdict } from '../ui/Challenges'

interface TaskProps { onDone: (ok: boolean) => void }

/** Two tries at a hands-on task. The answer is explained either way. */
function useTries(onDone: TaskProps['onDone']) {
  const [tries, setTries] = useState(0)
  const [result, setResult] = useState<Verdict | null>(null)
  const over = result?.ok || tries >= 2
  const check = (v: Verdict, hint: string) => {
    const last = tries + 1 >= 2
    setTries(tries + 1)
    setResult(v.ok ? v : { ok: false, text: last ? `${v.text} ${hint}` : `${v.text} One more try.` })
    if (v.ok || last) onDone(v.ok)
  }
  return { over: !!over, result, check }
}

function PlaceKeys({ onDone }: TaskProps) {
  const [keys, setKeys] = useState([0.2, 1.8])
  const [t, setT] = useState(0)
  const svg = useRef<SVGSVGElement>(null)
  const drag = useDrag(svg)
  const { over, result, check } = useTries(onDone)
  useFrame(useInView(svg) && !calm(), (dt) => setT((v) => (v + dt) % 2.4))
  const X = (s: number) => 60 + (s / 2) * 520
  const move = (n: number, s: number) => { if (over) return; const v = Math.round(clamp(s, 0, 2) * 20) / 20; setKeys((k) => { const next = [...k]; next[n] = n ? Math.max(v, k[0] + 0.05) : Math.min(v, k[1] - 0.05); return next }) }
  const u = clamp((t - keys[0]) / (keys[1] - keys[0]))
  const gap = keys[1] - keys[0]
  return (
    <div>
      <svg ref={svg} viewBox="0 0 640 290" className="panel block w-full" role="group" aria-label="Two keyframes on a two second timeline">
        <Air />
        {Array.from({ length: Math.round(gap * 24) + 1 }, (_, i, a = Math.round(gap * 24)) => <Dot key={i} x={lerp(100, 540, i / a)} y={90} r={3.5} fill={C.blue} opacity=".6" />)}
        <g transform={`translate(${lerp(100, 540, u)} 90)`}><Plane /></g>
        <rect x="36" y="170" width="568" height="92" rx="12" fill={C.well} />
        {Array.from({ length: 21 }, (_, i) => <path key={i} d={`M${X(i / 10)} ${i % 5 ? 196 : 190}V202`} stroke={C.soft} strokeWidth="1.5" opacity=".6" />)}
        {[0, 0.5, 1, 1.5, 2].map((s) => <text key={s} x={X(s)} y="186" textAnchor="middle" fontSize="15" fill={C.soft}>{s}s</text>)}
        <path d={`M60 230H580`} stroke={C.line} strokeWidth="2" /><path d={`M${X(keys[0])} 230H${X(keys[1])}`} stroke={C.blue} strokeWidth="4" opacity=".5" />
        <path d={`M${X(Math.min(2, t))} 194V258`} stroke="#fff" strokeWidth="2" opacity=".7" />
        {keys.map((k, n) => <g key={n} role="slider" tabIndex={0} aria-label={n ? 'Second keyframe' : 'First keyframe'} aria-valuemin={0} aria-valuemax={2} aria-valuenow={k} aria-valuetext={`${k.toFixed(2)} seconds`} data-final-key={n} className="cursor-ew-resize"
          onKeyDown={(e) => { const d = { ArrowLeft: -0.05, ArrowRight: 0.05 }[e.key]; if (d) { e.preventDefault(); move(n, k + d) } }} {...drag({ move: ([x]) => move(n, ((x - 60) / 520) * 2) })}><rect x={X(k) - 20} y="208" width="40" height="44" fill="transparent" /><KeyMark x={X(k)} y={230} r={11} /></g>)}
      </svg>
      <p className="num mt-2 text-[15px] text-soft">Starts {keys[0].toFixed(2)} s, lasts {gap.toFixed(2)} s</p>
      {!over && <button type="button" className="btn-main mt-3" onClick={() => {
        const [a, b] = [Math.abs(keys[0] - 0.5) < 0.026, Math.abs(gap - 0.4) < 0.026]
        check(a && b ? { ok: true, text: 'The first keyframe sets when it starts. The gap to the second sets how long it lasts.' } : { ok: false, text: !a ? `The move starts at ${keys[0].toFixed(2)} seconds, not half a second.` : `The start is right, but the gap is ${gap.toFixed(2)} seconds.` }, 'It needed keyframes at 0.50 and 0.90 seconds.')
      }}>Check</button>}
      <Feedback result={result} />
    </div>
  )
}

function MatchMask({ onDone }: TaskProps) {
  const [f, setF] = useState(10)
  const [e, setE] = useState(0)
  const id = useId()
  const { over, result, check } = useTries(onDone)
  const picture = (n: string, feather: number, r: number) => (
    <figure className="min-w-0"><svg viewBox="250 -20 400 260" className="panel block w-full" role="img" aria-label={n}>
      <filter id={`${id}${n}f`} filterUnits="userSpaceOnUse" x="0" y="-200" width="900" height="700"><feGaussianBlur stdDeviation={feather / 4} /></filter>
      <mask id={`${id}${n}m`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}><circle cx="452" cy="104" r={r} fill="#fff" filter={feather ? `url(#${id}${n}f)` : undefined} /></mask>
      <rect x="250" y="-20" width="400" height="260" fill="#07080c" /><g mask={`url(#${id}${n}m)`}><Dusk /></g><circle cx="452" cy="104" r="70" fill="none" stroke={C.cyan} strokeWidth="2" strokeDasharray="6 6" />
    </svg><figcaption className="mt-1.5 text-[15px] text-soft">{n}</figcaption></figure>
  )
  return (
    <div data-accent="cyan">
      <div className="grid grid-cols-2 gap-3">{picture('Target', 60, 90)}{picture('Yours', f, Math.max(0, 70 + e))}</div>
      <div className="mt-3 grid gap-x-6 sm:grid-cols-2"><Slider label="Feather" value={f} min={0} max={120} unit=" px" disabled={over} onChange={setF} /><Slider label="Expansion" value={e} min={-40} max={40} unit=" px" disabled={over} onChange={setE} /></div>
      {!over && <button type="button" className="btn-main mt-3" onClick={() => {
        const [a, b] = [Math.abs(f - 60) <= 16, Math.abs(e - 20) <= 7]
        check(a && b ? { ok: true, text: 'Expansion moved the edge outwards, and feather softened it around that new line.' } : { ok: false, text: !b ? `The edge is too ${e < 20 ? 'far in' : 'far out'}. That is expansion.` : `The edge is in the right place but too ${f < 60 ? 'sharp' : 'soft'}. That is feather.` }, 'The target used 60 pixels of feather and +20 expansion.')
      }}>Check</button>}
      <Feedback result={result} />
    </div>
  )
}

function ShapeCurve({ onDone }: TaskProps) {
  const [curve, setCurve] = useState<Curve>([0.42, 0, 0.9, 0.7])
  const [t, setT] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const { over, result, check } = useTries(onDone)
  useFrame(useInView(ref) && !calm(), (dt) => setT((v) => (v + dt) % 1.7))
  const u = clamp(t / 1.1)
  return (
    <div ref={ref} data-accent="violet">
      <div className="panel overflow-hidden p-3">
        <CurveEditor curve={curve} onChange={(c) => { if (!over) setCurve(c) }} view="value" u={u} height={270} />
        <svg viewBox="0 0 640 100" className="mt-2 block w-full" aria-hidden><path d="M60 50H470" stroke={C.line} strokeWidth="2" /><g transform={`translate(${lerp(60, 470, valueAt(curve, u))} 50)`}><rect x="-46" y="-28" width="160" height="56" rx="14" fill="url(#card)" /><rect x="-26" y="-12" width="90" height="8" rx="4" fill="#fff" /><rect x="-26" y="6" width="56" height="8" rx="4" fill="#fff" opacity=".6" /></g></svg>
      </div>
      {!over && <button type="button" className="btn-main mt-3" onClick={() => {
        const [a, b] = [speedAt(curve, 0.03), speedAt(curve, 0.97)]
        const good = a > 1.25 && b < 0.5 && peak(curve) < 1.03
        check(good ? { ok: true, text: `It leaves at ${a.toFixed(1)}x average speed and arrives at ${b.toFixed(1)}x. That's an ease out.` } : { ok: false, text: peak(curve) >= 1.03 ? 'It shoots past the end and comes back, so it does not settle softly.' : b >= 0.5 ? `It is still moving at ${b.toFixed(1)}x average speed when it stops.` : `It hesitates first, at only ${a.toFixed(1)}x average speed.` }, 'The curve should leave steeply and finish level with 100%.')
      }}>Check</button>}
      <Feedback result={result} />
    </div>
  )
}

const [f1, f2, f3, f4] = finalQuestions
const steps = [
  { topic: 'Keyframes', ask: f1.ask, body: (d: TaskProps['onDone']) => <Choices q={f1} lock onAnswer={d} /> },
  { topic: 'Keyframes', ask: 'Place the two keyframes so the move starts at half a second and lasts 0.4 seconds.', body: (d: TaskProps['onDone']) => <PlaceKeys onDone={d} /> },
  { topic: 'Masks', ask: f2.ask, body: (d: TaskProps['onDone']) => <Choices q={f2} lock onAnswer={d} /> },
  { topic: 'Masks', ask: 'Match the target. The dashed line is the path, and it is the same in both.', body: (d: TaskProps['onDone']) => <MatchMask onDone={d} /> },
  { topic: 'Graphs and easing', ask: f3.ask, body: (d: TaskProps['onDone']) => <Choices q={f3} lock onAnswer={d} /> },
  { topic: 'Graphs and easing', ask: 'This notification should react at once, then settle softly. Shape its curve.', body: (d: TaskProps['onDone']) => <ShapeCurve onDone={d} /> },
  { topic: 'Graphs and easing', ask: f4.ask, body: (d: TaskProps['onDone']) => <Choices q={f4} lock onAnswer={d} /> },
]
const PASS = 5

export function Final() {
  const { done, score } = useProgress()
  const [n, setN] = useState(-1)
  const [marks, setMarks] = useState<(boolean | null)[]>(steps.map(() => null))
  const right = marks.filter(Boolean).length
  const mark = (ok: boolean) => setMarks((m) => m.map((v, i) => (i === n && v === null ? ok : v)))
  const start = () => { narrator.pause(); setMarks(steps.map(() => null)); setN(0) }

  if (n < 0) return (
    <div className="mx-auto max-w-[760px]">
      <h1 className="text-[36px] sm:text-[46px]">Final assessment</h1>
      <p className="mb-6 mt-2 text-[18px] text-soft">Seven tasks: four questions and three to do by hand. You need {PASS} to pass, and you can retake it.</p>
      <Briefing clip="final" title="Hear how this works" />
      <ul className="mb-6 divide-y divide-line">{lessons.map((l) => <li key={l.id} data-accent={l.accent} className="flex min-h-12 items-center gap-3"><Tick done={share(l, done) === 1} /><a href={`#${l.id}`} className="flex-1 hover:underline">{l.title}</a><span className="num text-[15px] text-soft">{Math.round(share(l, done) * 100)}%</span></li>)}</ul>
      <div className="flex flex-wrap items-center gap-4"><button type="button" className="btn-main" onClick={start}>{score === null ? 'Start the assessment' : 'Take it again'}</button>{score !== null && <span className="text-soft">Best score: {score} of {steps.length}</span>}</div>
    </div>
  )

  if (n >= steps.length) {
    const passed = right >= PASS
    return (
      <div className="mx-auto max-w-[900px]">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
          <h1 className="text-[36px] sm:text-[46px]">{passed ? 'Course complete' : 'Nearly there'}</h1>
          <p className="mb-6 mt-2 text-[18px] text-soft" data-testid="score">You got {right} of {steps.length}. {passed ? 'You can place a keyframe, cut a mask and read a graph.' : `You need ${PASS} to pass. The list below shows what to look at again.`}</p>
          {passed && <div className="panel mb-6 overflow-hidden"><Stage clip="done" demo={Finale} alt="A badge follows an overshooting curve and settles." /></div>}
          {passed && <Briefing clip="done" title="Hear the closing words" />}
          <ul className="mb-6 divide-y divide-line">{steps.map((s, i) => <li key={i} className="flex gap-3 py-3"><span className={marks[i] ? 'text-good' : 'text-bad'}><Icon name={marks[i] ? 'check' : 'cross'} /><span className="sr-only">{marks[i] ? 'Right' : 'Wrong'}</span></span><span className="flex-1">{s.ask}</span><a className="shrink-0 text-soft underline underline-offset-4 hover:text-ink" href={`#${lessons.find((l) => l.title === s.topic)!.id}`}>Review</a></li>)}</ul>
          <button type="button" className="btn-line" onClick={start}><Icon name="replay" />Take it again</button>
        </motion.div>
      </div>
    )
  }

  const step = steps[n]
  return (
    <div className="mx-auto max-w-[760px]">
      <div className="mb-8 flex gap-1.5" role="img" aria-label={`Task ${n + 1} of ${steps.length}`}>{marks.map((m, i) => <span key={i} className={`h-1.5 flex-1 rounded ${m === null ? (i === n ? 'bg-ink' : 'bg-line') : m ? 'bg-good' : 'bg-bad'}`} />)}</div>
      <motion.div key={n} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
        <p className="mb-1 text-soft">{step.topic}</p>
        <Heading title={step.ask} />
        {step.body(mark)}
        {marks[n] !== null && <button type="button" className="btn-line mt-5" onClick={() => { if (n === steps.length - 1) saveScore(right); setN(n + 1) }}>{n === steps.length - 1 ? 'See your result' : 'Next task'}<Icon name="next" /></button>}
      </motion.div>
    </div>
  )
}
