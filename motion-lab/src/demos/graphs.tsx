import { DRAMATIC, EASE_IN, EASE_IN_OUT, EASE_OUT, LINEAR, OVERSHOOT, lerp, speedAt, valueAt, type Curve } from '../lib/curve'
import { Air, Badge, C, Dot, Label, Plane } from '../ui/art'
import { project, speedPath, valuePath, type Box } from '../ui/plot'
import { Show, enter, from, run, type DemoProps } from './kit'

const tween = (a: Curve, b: Curve, u: number) => a.map((v, i) => lerp(v, b[i], u)) as Curve

function Frame({ b, x = 'Time', y = 'Value', on = 1 }: { b: Box; x?: string; y?: string; on?: number }) {
  return <g opacity={on}>
    <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={C.well} rx="4" />
    {[0.25, 0.5, 0.75].map((n) => <path key={n} d={`M${b.x} ${b.y + b.h * n}h${b.w}M${b.x + b.w * n} ${b.y}v${b.h}`} stroke="#fff" strokeOpacity=".06" />)}
    <path d={`M${b.x} ${b.y}V${b.y + b.h}H${b.x + b.w}`} fill="none" stroke={C.soft} strokeWidth="2" />
    <Label x={b.x + b.w} y={b.y + b.h + 26} anchor="end" fill={C.soft} size={18}>{x}</Label>
    <Label x={b.x + 2} y={b.y - 10} anchor="start" fill={C.soft} size={18}>{y}</Label>
  </g>
}
const Ends = ({ b, hi = 1, lo = 0 }: { b: Box; hi?: number; lo?: number }) => <>{[0, 1].map((n) => { const [x, y] = project(b, lo, hi)(n, n); return <rect key={n} x={x - 7} y={y - 7} width="14" height="14" fill={C.violet} stroke="#fff" strokeWidth="2" /> })}</>

/** Value graph above-left, speed graph, and the object that both describe. */
function Pair({ curve, u, dimValue = 1, dimSpeed = 1, note }: { curve: Curve; u: number; dimValue?: number; dimSpeed?: number; note?: string }) {
  const a: Box = { x: 40, y: 44, w: 260, h: 190 }
  const b: Box = { x: 345, y: 44, w: 260, h: 190 }
  const [vx, vy] = project(a)(u, valueAt(curve, u))
  const [sx, sy] = project(b, 0, 2)(u, Math.min(2, speedAt(curve, u)))
  return <>
    <Air />
    <g opacity={dimValue}><Frame b={a} y="Value graph" /><path d={valuePath(a, curve)} fill="none" stroke={C.violet} strokeWidth="4" /><Ends b={a} /><Dot x={vx} y={vy} r={8} fill="#fff" /></g>
    <g opacity={dimSpeed}><Frame b={b} y="Speed graph" /><path d={`${speedPath(b, curve)}L${b.x + b.w} ${b.y + b.h}L${b.x} ${b.y + b.h}Z`} fill={C.cyan} opacity=".14" /><path d={speedPath(b, curve)} fill="none" stroke={C.cyan} strokeWidth="4" /><Dot x={sx} y={sy} r={8} fill="#fff" /></g>
    <path d="M70 330H570" stroke={C.line} strokeWidth="2" />
    {Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${lerp(70, 570, valueAt(curve, i / 16))} 368v10`} stroke={C.violet} strokeWidth="3" />)}
    <g transform={`translate(${lerp(70, 570, valueAt(curve, u))} 328)`}><Badge size={58} /></g>
    {note && <Label x={320} y={285} size={18} fill={C.soft}>{note}</Label>}
  </>
}

const big: Box = { x: 90, y: 60, w: 330, h: 270 }
/** One large graph with the object riding up its right-hand side, so height on the graph is height in the frame. */
function Tower({ curve, u, p, lo = 0, hi = 1, children }: { curve: Curve; u: number; p?: DemoProps; lo?: number; hi?: number; children?: React.ReactNode }) {
  const at = project(big, lo, hi)
  const v = valueAt(curve, u)
  const [x, y] = at(u, v)
  const line = p ? from(p, 4) : 1
  return <>
    <Air />
    <g opacity={p ? 0.25 + 0.75 * from(p, 1) : 1}><Frame b={big} y="" /></g>
    <Label x={86} y={42} anchor="start" size={18} fill={C.soft}>Value</Label>
    <Show v={line}><path d={valuePath(big, curve, lo, hi)} fill="none" stroke={C.violet} strokeWidth="4" /></Show>
    <Ends b={big} lo={lo} hi={hi} />
    <path d={`M${x} ${y}H540`} stroke="#fff" strokeWidth="1.5" strokeDasharray="4 6" opacity=".6" />
    <Dot x={x} y={y} r={8} fill="#fff" />
    <path d={`M540 ${at(0, 0)[1]}V${at(0, 1)[1]}`} stroke={C.line} strokeWidth="3" />
    {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M588 ${at(0, valueAt(curve, i / 12))[1]}h12`} stroke={C.violet} strokeWidth="3" />)}
    <g transform={`translate(540 ${y})`}><Badge size={60} /></g>
    {children}
  </>
}

function WhatIsAGraph(p: DemoProps) {
  const u = run(p.t, 2.2)
  return <Tower curve={EASE_IN_OUT} u={u} p={p}>
    <Show v={p.step === 1 ? 1 : 0}><path d="M90 330H400" stroke={C.cyan} strokeWidth="6" strokeLinecap="round" /><path d="M396 316L422 330L396 344Z" fill={C.cyan} /></Show>
    <Show v={p.step === 2 ? 1 : 0}><path d="M90 330V84" stroke={C.cyan} strokeWidth="6" strokeLinecap="round" /><path d="M76 88L90 60L104 88Z" fill={C.cyan} /></Show>
    <Show v={p.step >= 3 ? from(p, 3) : 0}><Label x={200} y={319} anchor="start">Keyframe</Label><Label x={306} y={86} anchor="end">Keyframe</Label></Show>
  </Tower>
}

function ValueGraph(p: DemoProps) {
  const u = p.step === 1 ? 0.3 + 0.2 * Math.sin(p.t) : run(p.t, 2.4)
  const v = valueAt(DRAMATIC, u)
  const [x, y] = project(big)(u, v)
  return <Tower curve={DRAMATIC} u={u}>
    {p.step === 1 && <path d={`M${x} 330V${y}H90`} stroke={C.cyan} strokeWidth="3" fill="none" />}
    <Label x={540} y={375} size={24}>{`${Math.round(v * 100)}%`}</Label>
    {p.step >= 2 && <Show v={from(p, 2)}><path d={valuePath(big, DRAMATIC)} fill="none" stroke={C.cyan} strokeWidth="7" pathLength="100" strokeDasharray="0 34 32 100" /><Label x={268} y={205} anchor="start">Steep: fast</Label></Show>}
    {p.step >= 3 && <Show v={from(p, 3)}><path d="M98 322H160M350 68H412" stroke={C.moon} strokeWidth="7" strokeLinecap="round" /><Label x={112} y={304} anchor="start">Flat: still</Label></Show>}
  </Tower>
}

function SpeedGraph(p: DemoProps) {
  // Hold where the narrator is pointing: the peak, then the floor.
  const u = p.step === 1 ? 0.5 + 0.1 * Math.sin(p.t * 2) : p.step === 2 ? 1 : p.step === 4 ? 0.5 + 0.5 * run(p.t, 1.8) : run(p.t, 2.4)
  const s = u >= 1 ? 0 : speedAt(EASE_IN_OUT, u)
  const note = ['', 'High: moving fast', 'On the floor: stopped', 'Up, over, and down', 'Falling line: slowing, not reversing'][p.step]
  return <Pair curve={EASE_IN_OUT} u={u} dimValue={p.step ? 0.35 : 1} note={note && `${note} (now ${s.toFixed(1)}x average)`} />
}
const Linear = (p: DemoProps) => {
  const u = run(p.t, 1.8)
  if (p.step >= 3) return <>
    <Air />
    <g transform={`translate(130 170) rotate(${p.t * 90})`}><circle r="74" fill="none" stroke={C.violet} strokeWidth="14" />{[0, 60, 120].map((a) => <path key={a} d="M-74 0H74" transform={`rotate(${a})`} stroke={C.violet} strokeWidth="7" />)}<circle r="13" fill="#fff" /></g>
    <Label x={130} y={300}>Wheel</Label>
    <svg x="250" y="80" width="140" height="180" viewBox="0 0 140 180"><rect width="140" height="180" rx="10" fill={C.well} />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={i % 3 ? 34 : 20} width={i % 3 ? 72 : 100} height="9" rx="4" fill={i % 3 ? C.soft : '#fff'} y={((i * 26 - p.t * 30) % 234 + 234) % 234 - 20} />)}</svg>
    <Label x={320} y={300}>Credits</Label>
    <rect x="430" y="160" width="170" height="18" rx="9" fill={C.well} /><rect x="430" y="160" width={170 * ((p.t / 3) % 1)} height="18" rx="9" fill={C.cyan} /><Label x={515} y={300}>Progress</Label>
  </>
  return <Pair curve={LINEAR} u={u} dimSpeed={p.step >= 2 ? 1 : 0.35} note={p.step >= 2 ? 'Flat speed: it never changes' : p.step ? 'Even marks: equal distance each frame' : undefined} />
}

function EaseIn(p: DemoProps) {
  const u = run(p.t, 1.7)
  if (p.step >= 3) {
    const rows: [string, string, Curve, number][] = [['Ease in, the general name', 'Slow start', EASE_IN, 95], ['Easy Ease In, in After Effects', 'Slow finish', EASE_OUT, 285]]
    return <>
      <Air />
      {rows.map(([n, d, c, y]) => { const b = { x: 40, y: y - 50, w: 150, h: 100 }; const [gx, gy] = project(b)(u, valueAt(c, u)); return <g key={n}>
        <rect {...{ x: b.x, y: b.y, width: b.w, height: b.h }} rx="4" fill={C.well} /><path d={valuePath(b, c)} fill="none" stroke={C.violet} strokeWidth="4" /><Dot x={gx} y={gy} r={6} fill="#fff" />
        <Label x={225} y={y - 32} anchor="start">{n}</Label><Label x={225} y={y - 6} anchor="start" size={18} fill={C.soft}>{d}</Label>
        <path d={`M240 ${y + 36}H580`} stroke={C.line} strokeWidth="2" /><g transform={`translate(${lerp(245, 575, valueAt(c, u))} ${y + 36})`}><Badge size={42} /></g></g> })}
    </>
  }
  return p.step >= 2
    ? <><Air /><path d="M0 320H640" stroke={C.line} strokeWidth="3" />{Array.from({ length: 13 }, (_, i) => <Dot key={i} x={lerp(90, 720, valueAt(EASE_IN, i / 12))} y={345} r={4} fill={C.violet} />)}<g transform={`translate(${lerp(90, 760, valueAt(EASE_IN, u))} ${lerp(300, 120, valueAt(EASE_IN, u))}) rotate(${-26 * u}) scale(1.6)`}><Plane /></g><Label x={90} y={60} anchor="start">Leaving the screen</Label></>
    : <Pair curve={EASE_IN} u={u} note="Slow start, fast finish" />
}

function EaseOut(p: DemoProps) {
  const u = run(p.t, 1.5, 1)
  if (p.step < 3) return <Pair curve={EASE_OUT} u={u} note="Fast start, gentle landing" />
  const at = (i: number) => valueAt([0, 0, 0.3, 1], Math.min(1, Math.max(0, (u - i * 0.14) / 0.6)))
  return <>
    <Air />
    <rect x="70" y="30" width="500" height="340" rx="22" fill={C.well} stroke={C.line} strokeWidth="2" />
    <svg x="71" y="31" width="498" height="338" viewBox="0 0 498 338">
      <rect x={lerp(-170, 0, at(0))} width="150" height="338" fill={C.panel} />{[0, 1, 2, 3].map((i) => <rect key={i} x={lerp(-150, 22, at(0))} y={50 + i * 44} width={i % 2 ? 80 : 100} height="12" rx="6" fill={i ? C.line : C.violet} />)}
      <g opacity={at(1)} transform={`translate(0 ${lerp(70, 0, at(1))})`}><text x="182" y="150" fontSize="38" fill="#fff" style={{ fontWeight: 600 }}>Welcome back</text><rect x="184" y="176" width="220" height="12" rx="6" fill={C.line} /></g>
      <g transform={`translate(${lerp(300, 0, at(2))} 0)`}><rect x="282" y="24" width="196" height="62" rx="16" fill="url(#card)" /><text x="304" y="62" fontSize="20" fill="#fff">New message</text></g>
    </svg>
  </>
}

function EaseBoth(p: DemoProps) {
  const u = run(p.t, 2, 0.8)
  if (p.step < 3) return <Pair curve={EASE_IN_OUT} u={u} note="Slow, fast, slow" />
  const v = valueAt([0.6, 0, 0.4, 1], u)
  return <><Air />{[0, 1, 2].map((i) => <rect key={i} x={70 + i * 175} y="90" width="150" height="190" rx="18" fill={C.well} stroke={C.line} strokeWidth="2" strokeDasharray="6 7" />)}
    <g transform={`translate(${lerp(145, 495, v)} ${185 - Math.sin(v * Math.PI) * 16}) rotate(${Math.sin(v * Math.PI) * 5})`}><rect x="-75" y="-95" width="150" height="190" rx="18" fill="url(#card)" /><rect x="-52" y="-66" width="104" height="70" rx="8" fill="#fff" opacity=".85" /><rect x="-52" y="24" width="80" height="11" rx="5" fill="#fff" opacity=".7" /><rect x="-52" y="46" width="54" height="11" rx="5" fill="#fff" opacity=".45" /></g>
    <Label x={320} y={335} fill={C.soft}>Starts and ends on screen</Label></>
}

function Handles(p: DemoProps) {
  const w = 0.5 + 0.5 * Math.sin(p.t * 1.7 - 1.4)
  const c: Curve = p.step <= 1 ? [0.4, 0, 0.6, 1] : p.step === 2 ? [lerp(0.2, 0.9, w), 0, 0.6, 1] : p.step === 3 ? [0.4 * Math.cos(w), 0.62 * Math.sin(w), 0.6, 1] : [0.4, 0, 0.5, lerp(1, 1.6, w)]
  const [lo, hi] = [0, 1.45]
  const at = project(big, lo, hi)
  const [ax, ay] = at(0, 0), [bx, by] = at(1, 1), [px, py] = at(c[0], c[1]), [qx, qy] = at(c[2], c[3])
  const hot = p.step >= 4 ? 2 : p.step >= 2 ? 1 : 0
  return <Tower curve={c} u={run(p.t, 1.6, 0.6)} lo={lo} hi={hi}>
    <path d={`M90 ${by}H420`} stroke="#fff" strokeOpacity=".3" strokeDasharray="4 6" />
    <Show v={from(p, 1)}>
      <path d={`M${ax} ${ay}L${px} ${py}`} stroke={C.moon} strokeWidth="3" /><path d={`M${bx} ${by}L${qx} ${qy}`} stroke={C.moon} strokeWidth="3" />
      <Dot x={px} y={py} r={hot === 1 ? 13 : 9} fill={C.moon} /><Dot x={qx} y={qy} r={hot === 2 ? 13 : 9} fill={C.moon} />
    </Show>
    <Label x={255} y={376} fill={C.soft}>{['', 'Two handles', 'Longer: more influence', 'Tilted: more speed', 'Past the top: overshoot'][p.step]}</Label>
  </Tower>
}

function Feel(p: DemoProps) {
  const rows: [string, Curve][] = [['Robotic', LINEAR], ['Calm', [0.45, 0, 0.55, 1]], ['Eager', [0, 0, 0.15, 1]], ['Playful', OVERSHOOT]]
  const u = run(p.t, 1.4, 0.9)
  return <><Air />{rows.map(([n, c], i) => {
    const y = 56 + i * 96
    const b = { x: 30, y: y - 32, w: 84, h: 64 }
    const on = p.step === 0 || p.step === i + 1 || p.st > 5
    return <g key={n} opacity={on ? 1 : 0.28}>
      <rect x={b.x} y={b.y - 6} width={b.w} height={b.h + 12} rx="6" fill={C.well} /><path d={valuePath(b, c, 0, 1.12)} fill="none" stroke={C.violet} strokeWidth="4" />
      <Label x={136} y={y - 14} anchor="start">{n}</Label><path d={`M160 ${y + 18}H560`} stroke={C.line} strokeWidth="2" />
      <g transform={`translate(${lerp(165, 550, valueAt(c, u))} ${y + 18})`}><Badge size={46} /></g>
    </g>
  })}</>
}

export function GraphsCard({ t }: { t: number }) {
  return <Tower curve={tween(EASE_IN_OUT, DRAMATIC, 0.5 + 0.5 * Math.sin(t * 0.4))} u={run(t, 1.8)} />
}

/** Closing scene: all three ideas in one shot. */
export function Finale({ t }: DemoProps) {
  const u = run(t, 2.4, 1.2)
  return <Tower curve={OVERSHOOT} u={u} hi={1.3}><Label x={255} y={376} fill={C.soft} opacity={enter(t)}>Read the curve, feel the move</Label></Tower>
}

export const graphDemos = { g1: WhatIsAGraph, g2: ValueGraph, g3: SpeedGraph, g4: Linear, g5: EaseIn, g6: EaseOut, g7: EaseBoth, g8: Handles, g9: Feel }
