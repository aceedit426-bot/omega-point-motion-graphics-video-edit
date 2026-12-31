import { useId, type ReactNode } from 'react'
import { EASE_IN_OUT, lerp, span, valueAt } from '../lib/curve'
import { C, Desert, Dusk, H, KeyMark, Label, W } from '../ui/art'
import { MiniTime, Show, enter, from, run, type DemoProps } from './kit'

/** Shows `children` through `shape`, whose alpha is the mask. Feather is the full width of the soft edge. */
export function Masked({ shape, feather = 0, children }: { shape: ReactNode; feather?: number; children: ReactNode }) {
  const id = useId()
  return <>
    <defs>
      {feather > 0 && <filter id={`${id}f`} filterUnits="userSpaceOnUse" x="-320" y="-200" width="1280" height="800" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={feather / 4} /></filter>}
      <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}><g filter={feather > 0 ? `url(#${id}f)` : undefined}>{shape}</g></mask>
    </defs>
    <g mask={`url(#${id}m)`}>{children}</g>
  </>
}

const Board = () => <rect width={W} height={H} fill="url(#check)" />
const Tag = ({ children, y = 48 }: { children: ReactNode; y?: number }) => {
  const w = String(children).length * 11.5 + 36
  return <g><rect x={320 - w / 2} y={y - 27} width={w} height="40" rx="12" fill={C.well} opacity=".9" /><Label x={320} y={y}>{children}</Label></g>
}
const outline = { fill: 'none', stroke: C.cyan, strokeWidth: 3 }

function Card(p: DemoProps) {
  const x = 330 + Math.sin(p.t * 0.7) * 120
  const y = 170 + Math.cos(p.t * 0.9) * 50
  const lift = p.step >= 2 ? (p.step === 2 && p.st < 60 ? Math.sin(Math.min(1, p.st / 1) * Math.PI / 2) * 0.72 : 0.35) : 0
  const cover = from(p, 1, 0.7)
  return <>
    <Dusk />
    <Show v={p.step ? cover * (1 - lift) : 0}><path fillRule="evenodd" d={`M-4 -4H${W + 4}V${H + 4}H-4ZM${x - 105} ${y}a105 105 0 1 0 210 0a105 105 0 1 0 -210 0Z`} fill="#20242d" /></Show>
    {p.step >= 1 && <circle cx={x} cy={y} r="105" {...outline} />}
    {p.step === 0 && <circle cx={x} cy={y} r="105" {...outline} strokeDasharray="10 8" />}
    {p.step >= 2 && <Tag y={372}>The hidden part is still there</Tag>}
  </>
}

function Alpha(p: DemoProps) {
  const hot = p.step
  const shape = <><rect x="60" y="60" width="150" height="280" rx="18" fill="#fff" /><rect x="430" y="60" width="150" height="280" rx="18" fill="#fff" opacity=".5" /></>
  const parts = [['White: shown', 135, 1], ['Black: hidden', 320, 2], ['Grey: partial', 505, 3]] as const
  const flip = p.t % 5 < 2.5 && p.step !== 0
  return <>
    <Board />
    <Masked shape={shape}><Dusk /></Masked>
    {flip && <g><rect width={W} height={H} fill="#000" />{shape}</g>}
    {parts.map(([n, x, s]) => <g key={n} opacity={hot === 0 || hot === s || hot === 3 ? 1 : 0.35}><rect x={x - 82} y="352" width="164" height="36" rx="10" fill={C.well} /><Label x={x} y={377} size={19}>{n}</Label></g>)}
    <Tag y={36}>{flip ? 'The mask' : 'The result'}</Tag>
  </>
}

const blend = (a: number[][], b: number[][], u: number) => a.map((p, i) => p.map((v, k) => lerp(v, b[i][k], u)))
const N = 60
const ring = (fn: (a: number) => number) => Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2; const r = fn(a); return [320 + Math.sin(a) * r, 200 - Math.cos(a) * r] })
const star = ring((a) => { const k = ((a / (Math.PI * 2)) * 5) % 1; return lerp(150, 68, 1 - Math.abs(k * 2 - 1)) })
const drop = ring((a) => 125 + 26 * Math.cos(a * 3) + 12 * Math.sin(a * 2))
const poly = (pts: number[][]) => `M${pts.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`
const penPts = [[180, 290], [214, 120], [350, 70], [474, 160], [430, 310]]
function Shapes(p: DemoProps) {
  const s = p.step
  const d = s <= 1 ? 'M150 80H490V320H150Z' : s === 2 ? 'M150 200a170 118 0 1 0 340 0a170 118 0 1 0 -340 0Z' : s === 3 ? 'M180 290C150 240 170 150 214 120S310 60 350 70S480 110 474 160S470 280 430 310S210 330 180 290Z' : poly(blend(star, drop, valueAt(EASE_IN_OUT, Math.abs(((p.t / 1.6) % 2) - 1))))
  const names = ['Pick a shape', 'Rectangle', 'Ellipse', 'Pen tool', 'One path, two keyframes']
  return <>
    <Board /><g opacity=".22"><Dusk /></g>
    <Masked shape={<path d={d} fill="#fff" />}><Dusk /></Masked>
    <path d={d} {...outline} />
    {s === 3 && penPts.map(([x, y], i) => { const v = enter(p.st - i * 0.35, 0.3); const a = [[-14, -34], [22, -26], [34, 8], [-4, 36], [-34, 16]][i]; return <g key={i} opacity={v}><path d={`M${x - a[0]} ${y - a[1]}L${x + a[0]} ${y + a[1]}`} stroke="#fff" strokeWidth="2" /><circle cx={x + a[0]} cy={y + a[1]} r="5" fill="#fff" /><circle cx={x - a[0]} cy={y - a[1]} r="5" fill="#fff" /><rect x={x - 7} y={y - 7} width="14" height="14" fill={C.cyan} stroke="#fff" strokeWidth="2" /></g> })}
    <Tag y={376}>{names[s]}</Tag>
  </>
}

function Expansion(p: DemoProps) {
  const wave = Math.sin(p.t * 1.6)
  if (p.step >= 3) {
    const e = p.step === 3 ? 0 : p.st > 60 ? -6 * (0.5 + 0.5 * wave) : -6 * enter(p.st - 0.4, 0.8)
    return <>
      <rect width={W} height={H} fill="#1d4b63" /><rect y="250" width={W} height="150" fill="#153648" />
      <Masked shape={<circle cx="320" cy="200" r={118 + e} fill="#fff" />}><rect width={W} height={H} fill="#58e06b" /><circle cx="320" cy="200" r="112" fill={C.moon} /><circle cx="285" cy="168" r="22" fill="#eebf86" /><circle cx="354" cy="232" r="30" fill="#eebf86" /><circle cx="362" cy="152" r="12" fill="#eebf86" /></Masked>
      <Tag y={372}>{e < -5 ? 'Fringe gone' : 'Green fringe from the old background'}</Tag>
    </>
  }
  const e = p.step === 0 ? wave * 26 : p.step === 1 ? 42 * enter(p.st, 0.9) : p.step === 2 ? lerp(42, -42, enter(p.st, 1.1)) : -42
  return <>
    <Board /><g opacity=".18"><Dusk /></g>
    <Masked shape={<rect x={180 - e} y={100 - e} width={280 + e * 2} height={200 + e * 2} rx={Math.max(0, e)} fill="#fff" />}><Dusk /></Masked>
    <rect x="180" y="100" width="280" height="200" {...outline} strokeDasharray="8 7" />
    <Label x={320} y={205} size={34} fill="#fff">{`${e > 0.5 ? '+' : ''}${Math.round(e)} px`}</Label>
    <Tag y={376}>The dashed path never moves</Tag>
  </>
}

function Feather(p: DemoProps) {
  const f = p.step === 0 ? 60 + 50 * Math.sin(p.t * 1.5) : p.step === 1 ? 0 : p.step === 2 ? 110 * enter(p.st, 1.4) : 110
  return <>
    <rect width={W} height={H} fill="#07080c" />
    <Masked feather={f} shape={<circle cx="400" cy="185" r="125" fill="#fff" />}><Dusk /></Masked>
    <circle cx="400" cy="185" r="125" {...outline} strokeDasharray="8 7" />
    <Show v={from(p, 3)}><g fill="none" stroke="#fff" strokeWidth="2"><circle cx="400" cy="185" r={125 - f / 2} opacity=".6" /><circle cx="400" cy="185" r={125 + f / 2} opacity=".6" /></g>
      <Label x={40} y={150} anchor="start">Half outside</Label><path d="M160 143H232" stroke="#fff" strokeWidth="2" /><Label x={40} y={214} anchor="start">Half inside</Label><path d="M148 207H305" stroke="#fff" strokeWidth="2" /></Show>
    <Label x={40} y={360} anchor="start" size={34}>{`${Math.round(f)} px`}</Label>
  </>
}

function MaskOpacity(p: DemoProps) {
  const target = [1, 1, 0.5, 0, 0.5][Math.min(p.step, 4)]
  const before = [1, 1, 1, 0.5, 0][Math.min(p.step, 4)]
  const o = lerp(before, target, enter(p.st, 0.7))
  const two = p.step >= 4
  return <>
    <Board />
    <Masked shape={two ? <><circle cx="200" cy="200" r="130" fill="#fff" /><circle cx="455" cy="200" r="130" fill="#fff" opacity={o} /></> : <circle cx="320" cy="190" r="145" fill="#fff" opacity={o} />}><Dusk /></Masked>
    {two ? <><circle cx="200" cy="200" r="130" {...outline} /><circle cx="455" cy="200" r="130" {...outline} /><Tag y={376}>Same layer, two masks: 100% and 50%</Tag></> : <><circle cx="320" cy="190" r="145" {...outline} /><Tag y={376}>{`Mask opacity ${Math.round(o * 100)}%`}</Tag></>}
  </>
}

function Modes(p: DemoProps) {
  const s = p.step
  const a = <circle cx="290" cy="195" r="130" fill="#fff" />
  const slide = s === 3 ? lerp(200, 74, enter(p.st - 1, 1.2)) : 74
  const b = <circle cx={290 + slide} cy="170" r="122" fill="#000" />
  const id = useId()
  return <>
    <Board />
    {s < 2 && <Masked shape={a}><Dusk /></Masked>}
    {s === 2 && <Masked shape={<><rect width={W} height={H} fill="#fff" /><circle cx="290" cy="195" r="130" fill="#000" /></>}><Dusk /></Masked>}
    {s === 3 && <Masked shape={<>{a}{b}</>}><Dusk /></Masked>}
    {s >= 4 && <><defs><clipPath id={id}><circle cx="290" cy="195" r="130" /></clipPath></defs><Masked shape={<g clipPath={`url(#${id})`}><circle cx="364" cy="170" r="122" fill="#fff" /></g>}><Dusk /></Masked></>}
    <circle cx="290" cy="195" r="130" {...outline} />
    {s >= 3 && <circle cx={290 + slide} cy="170" r="122" {...outline} stroke={s === 3 ? '#ff8f8a' : C.violet} />}
    <Tag y={376}>{['Add', 'Add: show the inside', 'Subtract: hide the inside', 'Add, then subtract', 'Intersect: keep the overlap'][s]}</Tag>
  </>
}

function Transitions(p: DemoProps) {
  const back = p.step >= 3
  const u = valueAt(EASE_IN_OUT, run(p.t, 1.7, 0.7))
  const v = back ? 1 - u : u
  const wipe = p.step <= 1 || (back && p.t % 9.6 < 4.8)
  return <>
    <Desert />
    {wipe ? <><rect width={W} height={H} fill="#10131a" opacity=".55" />
      <Masked feather={90} shape={<rect x="-200" y="0" width={200 + lerp(-10, 660, v)} height={H} fill="#fff" />}><Label x={320} y={190} size={78} fill="#fff">Wide open</Label><rect x="120" y="222" width="400" height="8" rx="4" fill={C.cyan} /></Masked>
      <path d={`M${lerp(-10, 660, v)} 0V310`} stroke={C.cyan} strokeWidth="3" strokeDasharray="8 7" /></>
      : <><Masked feather={14} shape={<circle cx="452" cy="104" r={v * 580} fill="#fff" />}><Dusk /></Masked><circle cx="452" cy="104" r={v * 580} {...outline} strokeDasharray="8 7" /></>}
    <MiniTime y={336} u={run(p.t, 1.7, 0.7)} rows={[{ keys: [0, 1], color: C.cyan, smooth: true }]} />
  </>
}

function Tracking(p: DemoProps) {
  const u = p.step === 0 ? 0 : valueAt(EASE_IN_OUT, Math.abs(((p.t / 2.8) % 2) - 1))
  const at = (n: number): [number, number] => [lerp(130, 510, n), 178 - Math.sin(n * Math.PI) * 62]
  const [x, y] = at(u)
  const follow = p.step !== 1
  const q = p.step === 2 ? Math.round(u * 5) / 5 : u
  const [mx, my] = follow ? at(q) : at(0)
  return <>
    <Desert />
    <rect width={W} height={H} fill="#0b0d10" opacity=".62" />
    <Masked feather={16} shape={<ellipse cx={mx} cy={my} rx="82" ry="62" fill="#fff" />}><Desert /><Balloon x={x} y={y} /></Masked>
    <g opacity=".35"><Balloon x={x} y={y} /></g>
    <ellipse cx={mx} cy={my} rx="82" ry="62" {...outline} />
    {p.step >= 3 && <g stroke={C.cyan} strokeWidth="2.5">{[[-22, -20], [20, -24], [2, 12], [-14, 26], [24, 8]].map(([a, b], i) => <path key={i} d={`M${x + a - 6} ${y + b}h12M${x + a} ${y + b - 6}v12`} />)}</g>}
    <MiniTime y={336} u={u} rows={[{ keys: [], color: C.cyan }]} />
    {p.step >= 2 && Array.from({ length: p.step === 2 ? 6 : 27 }, (_, i, n = p.step === 2 ? 5 : 26) => <KeyMark key={i} x={60 + (i / n) * 520} y={357} r={6} fill={C.cyan} opacity={p.step === 2 || p.st > 60 ? 1 : span(p.st, i * 0.06, i * 0.06 + 0.1)} />)}
    <Tag y={42}>{['Mask on the subject', 'Mask left behind', 'Keyframed by hand', 'Tracked'][p.step]}</Tag>
  </>
}
const Balloon = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}><path d="M0 -46C32 -46 42 -18 28 4C20 18 12 22 10 30H-10C-12 22 -20 18 -28 4C-42 -18 -32 -46 0 -46Z" fill="#e8505b" /><path d="M0 -46C14 -40 16 0 6 30H-6C-16 0 -14 -40 0 -46Z" fill="#ffd9a3" /><path d="M-8 30L-7 40M8 30L7 40" stroke="#4a2b26" strokeWidth="2" /><rect x="-10" y="40" width="20" height="13" rx="3" fill="#6d3f2e" /></g>
)

export function MasksCard({ t }: { t: number }) {
  const x = 320 + Math.sin(t * 0.8) * 160
  return <><rect width={W} height={H} fill="#07080c" /><Masked feather={26} shape={<circle cx={x} cy={180 + Math.cos(t) * 34} r="130" fill="#fff" />}><Dusk /></Masked><circle cx={x} cy={180 + Math.cos(t) * 34} r="130" {...outline} strokeDasharray="8 7" /></>
}

export const maskDemos = { m1: Card, m2: Alpha, m3: Shapes, m4: Expansion, m5: Feather, m6: MaskOpacity, m7: Modes, m8: Transitions, m9: Tracking }
