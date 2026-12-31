import { EASE_IN_OUT, EASE_OUT, OVERSHOOT, clamp, lerp, span, valueAt } from '../lib/curve'
import { sample, pathData, type Key } from '../lib/track'
import { Air, Badge, C, Dot, H, KeyMark, Label, Plane, W } from '../ui/art'
import { MiniTime, Show, enter, from, run, type DemoProps } from './kit'

const place = (x: number, y: number, r = 0, s = 1) => `translate(${x} ${y}) rotate(${r}) scale(${s})`

function WhatIsAKey(p: DemoProps) {
  const b = from(p, 2)
  const moving = from(p, 3)
  const u = p.step >= 3 ? run(p.t, 2) : 0
  return <>
    <Air />
    <path d="M110 180H530" stroke={C.line} strokeWidth="2" strokeDasharray="3 9" opacity={b} />
    <Show v={moving}>{Array.from({ length: 11 }, (_, i) => <Dot key={i} x={lerp(110, 530, (i + 1) / 12)} y={180} r={4} fill={C.blue} opacity={(i + 1) / 12 <= u ? 1 : 0.25} />)}</Show>
    <Show v={from(p, 1)}><g transform={place(110, 180)} opacity=".35"><Plane tint={C.blue} /></g><Label x={110} y={248}>Left</Label></Show>
    <Show v={b}><g transform={place(530, 180)} opacity=".35"><Plane tint={C.blue} /></g><Label x={530} y={248}>Right</Label></Show>
    <g transform={place(lerp(110, 530, u), 180)}><Plane /></g>
    <MiniTime y={318} u={u} rows={[{ keys: [...(p.step >= 1 ? [0] : []), ...(p.step >= 2 ? [1] : [])] }]} />
    <Show v={from(p, 1)}><Label x={60} y={300} fill={C.soft} size={18}>0 s</Label></Show><Show v={b}><Label x={580} y={300} fill={C.soft} size={18}>2 s</Label></Show>
  </>
}

function Gap(p: DemoProps) {
  const close = p.step >= 2 ? enter(p.st + (p.step > 2 ? 9 : 0), 0.9) : 0
  const end = lerp(1, 0.3, close)
  const clock = (p.t % 3.2) / 2.6
  const u = clamp(clock / end)
  const x = lerp(100, 540, u)
  return <>
    <Air />
    {Array.from({ length: Math.round(end * 24) + 1 }, (_, i, a = Math.round(end * 24)) => <Dot key={i} x={lerp(100, 540, i / a)} y={160} r={4} fill={C.blue} opacity=".55" />)}
    <g transform={place(x, 160)}><Plane /></g>
    <Label x={320} y={62} size={24}>{close < 0.5 ? 'Wide gap, slow trip' : 'Narrow gap, fast trip'}</Label>
    <Label x={320} y={250} fill={C.soft}>{`Each dot is one frame: ${Math.round(end * 24)} steps`}</Label>
    <MiniTime y={318} u={clamp(clock)} rows={[{ keys: [0, end] }]} />
  </>
}

const curveKeys = (bend: number): Key[] => [
  { id: 1, t: 0, v: [80, 300], smooth: true }, { id: 2, t: lerp(0.7, 0.5, bend), v: [320, lerp(195, 80, bend)], smooth: false }, { id: 3, t: 1, v: [560, lerp(90, 230, bend)], smooth: true },
]
function Position(p: DemoProps) {
  const bend = p.step >= 3 ? from(p, 3, 1) : 0
  const keys = curveKeys(bend)
  const pts = keys.map((k) => k.v)
  const u = run(p.t, 2)
  const at = (n: number) => sample(keys, n, [0, 0], bend > 0)
  const [x, y] = at(u)
  const [a, b] = [at(clamp(u - 0.01)), at(clamp(u + 0.01))]
  const angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
  return <>
    <Air />
    <Show v={from(p, 1)}><path d={pathData(pts, bend > 0)} fill="none" stroke={C.blue} strokeWidth="2.5" /></Show>
    <Show v={from(p, 2)}>{Array.from({ length: 33 }, (_, i) => { const [dx, dy] = at(i / 32); return <Dot key={i} x={dx} y={dy} r={4.5} fill={C.ink} /> })}</Show>
    {pts.map(([kx, ky], i) => <rect key={i} x={kx - 8} y={ky - 8} width="16" height="16" fill={C.blue} stroke="#fff" strokeWidth="2" />)}
    <g transform={place(x, y, angle)}><Plane /></g>
    <Show v={from(p, 2) * (1 - bend)}><Label x={150} y={350}>Packed: slow</Label><Label x={420} y={230}>Spread: fast</Label></Show>
  </>
}

function Scale(p: DemoProps) {
  const u = run(p.t, 1.6, 0.9)
  const s = u < 0.45 ? lerp(0, 1.2, valueAt(EASE_OUT, u / 0.45)) : u < 0.75 ? lerp(1.2, 1, valueAt(EASE_IN_OUT, (u - 0.45) / 0.3)) : 1
  const show = p.step === 0 ? 0.75 + 0.25 * Math.sin(p.t * 2) : s
  const corner = p.step === 4 && p.st % 6 < 3 && p.st < 60
  const [ax, ay] = corner ? [240, 90] : [320, 170]
  return <>
    <Air />
    <rect x="240" y="90" width="160" height="160" rx="38" fill="none" stroke={C.soft} strokeWidth="2" strokeDasharray="5 7" opacity=".6" />
    <g transform={`translate(${ax} ${ay}) scale(${show}) translate(${320 - ax} ${170 - ay})`}><Badge size={160} /></g>
    <Show v={from(p, 3)}><g transform={`translate(${ax} ${ay})`} stroke="#fff" strokeWidth="3" fill="none"><circle r="9" /><path d="M-17 0H17M0 -17V17" /></g></Show>
    <Label x={510} y={160} size={40} anchor="middle">{`${Math.round(show * 100)}%`}</Label>
    <Show v={from(p, 4)}><Label x={130} y={176} fill={corner ? C.moon : C.ink}>{corner ? 'Corner anchor' : 'Centre anchor'}</Label></Show>
    <MiniTime y={318} u={p.step ? u : undefined} rows={[{ keys: p.step ? [0, 0.45, 0.75] : [], smooth: true }]} />
  </>
}

function Rotation(p: DemoProps) {
  const lean = p.step >= 3
  const swing = p.step === 2
  const u = run(p.t, 1.8)
  const turn = valueAt(EASE_IN_OUT, run(p.t, 1.6, 0.6)) * 360
  if (lean) {
    const e = valueAt(EASE_IN_OUT, u)
    const tilt = Math.sin(clamp(u) * Math.PI) * 10
    return <>
      <Air />
      {[[120, 0], [285, tilt]].map(([y, r], i) => <g key={i}>
        <path d={`M110 ${y}H530`} stroke={C.line} strokeWidth="2" strokeDasharray="3 9" />
        <g transform={place(lerp(110, 530, e), y, r)}><Badge size={96} fill={i ? undefined : '#59606f'} /></g>
        <Label x={320} y={y + 82} fill={i ? C.ink : C.soft}>{i ? 'With a ten degree tilt' : 'No rotation'}</Label>
      </g>)}
    </>
  }
  const angle = swing ? Math.sin(p.t * 2.6) * 38 : turn
  return <>
    <Air />
    {swing ? <g transform={`translate(320 60) rotate(${angle})`}>
      <path d="M0 0V170" stroke={C.soft} strokeWidth="5" /><g transform="translate(0 210)"><Badge size={100} /></g>
    </g> : <g>
      <circle cx="320" cy="180" r="128" fill="none" stroke={C.line} strokeWidth="3" />
      <path d={`M320 180L320 52A128 128 0 ${angle > 180 ? 1 : 0} 1 ${320 + 128 * Math.sin((Math.min(angle, 359.9) * Math.PI) / 180)} ${180 - 128 * Math.cos((Math.min(angle, 359.9) * Math.PI) / 180)}Z`} fill={C.blue} opacity=".22" />
      <g transform={place(320, 180, angle)}><Badge size={130} /></g>
    </g>}
    <g transform={swing ? 'translate(320 60)' : 'translate(320 180)'} stroke="#fff" strokeWidth="3" fill="none"><circle r="9" /><path d="M-17 0H17M0 -17V17" /></g>
    <Label x={510} y={swing ? 80 : 190} size={36}>{`${Math.round(angle)}°`}</Label>
    <Label x={320} y={368} fill={C.soft}>{swing ? 'Anchor at the top: a swing' : 'Anchor in the centre: a spin'}</Label>
  </>
}

function Opacity(p: DemoProps) {
  const u = run(p.t, 1.4, 0.9)
  const o = p.step === 0 ? 0.55 : p.step === 1 ? 1 - enter(p.st, 0.8) : p.step === 2 ? enter(p.st, 0.8) : span(u, 0, 0.6)
  const rise = p.step >= 4 ? (1 - valueAt(EASE_OUT, span(u, 0, 0.7))) * 46 : 0
  return <>
    <rect width={W} height={H} fill="url(#check)" />
    <g opacity={o} transform={`translate(0 ${rise})`}>
      <rect x="110" y="96" width="420" height="150" rx="20" fill="url(#card)" />
      <Label x={320} y={186} size={44} fill="#fff">Good morning</Label>
    </g>
    <rect x="250" y="20" width="140" height="48" rx="12" fill={C.well} /><Label x={320} y={52} size={24}>{`${Math.round(o * 100)}%`}</Label>
    <MiniTime y={318} u={p.step >= 3 ? u : undefined} rows={[{ keys: p.step >= 3 ? [0, 0.6] : [] }]} />
  </>
}

function Combine(p: DemoProps) {
  const u = run(p.t, 1.8, 0.9)
  const apart = from(p, 5, 0.8)
  const e = (i: number, len = 0.5) => valueAt(EASE_OUT, span(u, apart * i * 0.1, apart * i * 0.1 + len))
  const on = (i: number) => p.step >= i
  const names = ['Position', 'Opacity', 'Scale', 'Rotation']
  return <>
    <Air />
    <g opacity={on(2) ? e(1) : 1} transform={place(on(1) ? lerp(-220, 320, e(0)) : 320, 110, on(4) ? lerp(-14, 0, e(3)) : 0, on(3) ? lerp(0.6, 1, e(2)) : 1)}>
      <rect x="-190" y="-58" width="380" height="116" rx="20" fill="url(#card)" /><Label x={0} y={15} size={42} fill="#fff">Opening night</Label>
    </g>
    {names.map((n, i) => <g key={n} opacity={on(i + 1) ? 1 : 0.35}><Label x={128} y={268 + i * 30} anchor="end" size={19}>{n}</Label></g>)}
    <MiniTime y={242} x={164} w={420} u={u} rows={names.map((_, i) => ({ keys: on(i + 1) ? [apart * i * 0.1, apart * i * 0.1 + 0.5] : [], smooth: true, color: [C.blue, C.cyan, C.violet, C.moon][i] }))} />
  </>
}

function LinearSmooth(p: DemoProps) {
  const u = run(p.t, 1.6, 0.8)
  const lanes = [{ y: 105, name: 'Linear', c: '#8d96a6', fn: (n: number) => n, on: p.step !== 2 }, { y: 275, name: 'Smooth', c: C.blue, fn: (n: number) => valueAt([0.5, 0, 0.5, 1], n), on: p.step !== 1 }]
  return <>
    <Air />
    {lanes.map((l) => <g key={l.name} opacity={l.on ? 1 : 0.25}>
      <Label x={90} y={l.y - 58} anchor="start" size={24}>{l.name}</Label>
      <path d={`M90 ${l.y}H550`} stroke={C.line} strokeWidth="2" />
      {Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${lerp(90, 550, l.fn(i / 16))} ${l.y + 48}v12`} stroke={l.c} strokeWidth="3" />)}
      {[0.12, 0.08, 0.04].map((d, i) => <g key={d} opacity={0.1 * (i + 1)} transform={place(lerp(90, 550, l.fn(clamp(u - d))), l.y)}><Badge size={72} fill={l.c} /></g>)}
      <g transform={place(lerp(90, 550, l.fn(u)), l.y)}><Badge size={72} fill={l.c === C.blue ? undefined : '#6b7383'} /></g>
    </g>)}
  </>
}

function Recipe(p: DemoProps) {
  const names = ['Poses', 'Timing', 'Easing', 'Follow-through']
  const poses = [[90, 250], [320, 90], [550, 220]]
  const mid = p.step >= 2 ? 0.36 : 0.5
  const eased = p.step >= 3
  const keys: Key[] = poses.map((v, i) => ({ id: i, t: [0, mid, 1][i], v, smooth: eased && i !== 1 }))
  const u = run(p.t, 2, 0.8)
  const at = (n: number) => sample(keys, n, [0, 0], true)
  const [x, y] = at(u)
  const [a, b] = [at(clamp(u - 0.012)), at(clamp(u + 0.012))]
  const angle = u <= 0 || u >= 1 ? (u >= 1 ? 28 : -34) : (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
  const past = (p.t % 2.8) / 2
  return <>
    <Air />
    <path d={pathData(poses, true)} fill="none" stroke={C.line} strokeWidth="2" />
    {poses.map(([px, py], i) => <g key={i} transform={place(px, py, [-34, 4, 28][i])} opacity={p.step === 1 ? 0.5 : 0.16}><Plane tint={C.blue} /></g>)}
    {p.step >= 4 && Array.from({ length: 14 }, (_, i) => { const [q, r] = at(clamp(past - 0.05 - i * 0.012)); return <Dot key={i} x={q} y={r} r={7 - i * 0.42} fill={C.cyan} opacity={0.8 - i * 0.05} /> })}
    <g transform={place(x, y, angle)}><Plane /></g>
    {names.map((n, i) => <g key={n} opacity={p.step >= i + 1 ? 1 : 0.35}>
      <rect x={24 + i * 150} y={312} width={142} height={34} rx="17" fill={p.step === i + 1 ? C.blue : C.panel} /><Label x={95 + i * 150} y={335} size={17} fill={p.step === i + 1 ? C.well : C.ink}>{n}</Label></g>)}
    <path d="M60 374H580" stroke={C.line} strokeWidth="2" />
    {keys.map((k) => <KeyMark key={k.id} x={60 + k.t * 520} y={374} r={8} smooth={k.smooth} />)}
    <path d={`M${60 + u * 520} 358V390`} stroke="#fff" strokeWidth="2" />
  </>
}

/** Overshoot is used by the overview card. */
export function KeyframesCard({ t }: { t: number }) {
  const u = run(t, 1.4, 0.8)
  return <><Air /><g transform={place(lerp(110, 530, valueAt(OVERSHOOT, u)), 170)}><Plane /></g>{Array.from({ length: 15 }, (_, i) => <Dot key={i} x={lerp(110, 530, valueAt(OVERSHOOT, i / 14))} y={236} r={5} fill={C.blue} opacity={i / 14 <= u ? 1 : 0.3} />)}<MiniTime y={306} u={u} rows={[{ keys: [0, 1], smooth: true }]} /></>
}

export const keyframeDemos = { k1: WhatIsAKey, k2: Gap, k3: Position, k4: Scale, k5: Rotation, k6: Opacity, k7: Combine, k8: LinearSmooth, k9: Recipe }
