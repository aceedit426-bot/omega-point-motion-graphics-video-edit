import { memo, type ReactNode, type SVGProps } from 'react'

export const W = 640
export const H = 400
export const C = { blue: '#4a86ff', cyan: '#2fd4ea', violet: '#a378ff', ink: '#eef1f6', soft: '#a4acbb', line: '#2b303b', well: '#0b0d10', panel: '#171a21', moon: '#ffd9a3' }

/** Shared gradients. Rendered once at the root, used by every SVG on the page. */
export const Defs = memo(() => (
  <svg width="0" height="0" className="absolute" aria-hidden>
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#141b46" /><stop offset=".55" stopColor="#4b3a86" /><stop offset="1" stopColor="#d9738f" /></linearGradient>
      <linearGradient id="lake" x2="0" y2="1"><stop stopColor="#b3608c" /><stop offset="1" stopColor="#1b1c48" /></linearGradient>
      <linearGradient id="far" x2="0" y2="1"><stop stopColor="#7a5ba6" /><stop offset="1" stopColor="#9a6096" /></linearGradient>
      <linearGradient id="mid" x2="0" y2="1"><stop stopColor="#3f3a7d" /><stop offset="1" stopColor="#5a4384" /></linearGradient>
      <linearGradient id="day" x2="0" y2="1"><stop stopColor="#1f8fc4" /><stop offset="1" stopColor="#bdeaf0" /></linearGradient>
      <linearGradient id="dune" x2="1" y2="1"><stop stopColor="#ffd08a" /><stop offset="1" stopColor="#e2834f" /></linearGradient>
      <linearGradient id="dune2" x2="1" y2="1"><stop stopColor="#f0a35e" /><stop offset="1" stopColor="#a94f3f" /></linearGradient>
      <linearGradient id="card" x2="1" y2="1"><stop stopColor="#6ea0ff" /><stop offset="1" stopColor="#7a4dff" /></linearGradient>
      <linearGradient id="wing" x2="1" y2="1"><stop stopColor="#ffffff" /><stop offset="1" stopColor="#c4d5ff" /></linearGradient>
      <radialGradient id="glow"><stop stopColor="#ffd9a3" stopOpacity=".55" /><stop offset="1" stopColor="#ffd9a3" stopOpacity="0" /></radialGradient>
      <radialGradient id="air" cx=".5" cy=".1" r=".9"><stop stopColor="#1c2438" /><stop offset="1" stopColor="#0d0f14" /></radialGradient>
      <pattern id="check" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#23272f" /><path d="M0 0h12v12H0zM12 12h12v12H12z" fill="#2f343e" /></pattern>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff" strokeOpacity=".045" /></pattern>
    </defs>
  </svg>
))

export const Air = memo(() => <><rect width={W} height={H} fill="url(#air)" /><rect width={W} height={H} fill="url(#grid)" /></>)

/** Paper plane, nose to the right, centred on 0,0. */
export const Plane = memo(({ tint }: { tint?: string }) => (
  <g strokeLinejoin="round">
    <path d="M44 0L-34 -30L-20 -3Z" fill={tint ?? 'url(#wing)'} />
    <path d="M44 0L-20 -3L-24 22Z" fill={tint ?? '#6f93e8'} fillOpacity={tint ? 0.65 : 1} />
    <path d="M44 0L-20 3L-32 34Z" fill={tint ?? '#e6eeff'} fillOpacity={tint ? 0.85 : 1} />
  </g>
))

/** Title card with a play mark: the everyday thing motion designers animate. */
export const Badge = memo(({ size = 100, fill = 'url(#card)' }: { size?: number; fill?: string }) => (
  <g transform={`scale(${size / 100})`}>
    <rect x="-50" y="-50" width="100" height="100" rx="24" fill={fill} />
    <path d="M-14 -21L23 0L-14 21Z" fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
  </g>
))

const stars = Array.from({ length: 46 }, (_, i) => [(i * 137.5) % 640, (i * 61.8) % 190, 0.6 + (i % 4) * 0.35])
const pine = (x: number, y: number, h: number) => `M${x} ${y - h}l${h * 0.26} ${h * 0.5}h${-h * 0.1}l${h * 0.16} ${h * 0.5}h${-h * 0.64}l${h * 0.16} ${-h * 0.5}h${-h * 0.1}Z`
const trees = [[24, 398, 96], [66, 404, 70], [104, 402, 118], [150, 408, 74], [592, 402, 112], [628, 404, 84], [548, 408, 72]].map(([x, y, h]) => pine(x, y, h)).join('')

/** A mountain lake at dusk. The layer that gets masked. */
export const Dusk = memo(() => (
  <g>
    <rect width={W} height={H} fill="url(#sky)" />
    {stars.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.35 + (i % 3) * 0.2} />)}
    <circle cx="452" cy="104" r="120" fill="url(#glow)" />
    <circle cx="452" cy="104" r="46" fill={C.moon} />
    <circle cx="438" cy="92" r="9" fill="#eebf86" /><circle cx="466" cy="118" r="12" fill="#eebf86" /><circle cx="470" cy="84" r="5" fill="#eebf86" />
    <path d="M0 262L70 196L122 232L206 142L282 226L340 182L418 246L506 160L580 226L640 190V300H0Z" fill="url(#far)" />
    <path d="M206 142L230 168L212 178L196 166L180 170ZM506 160L528 180L508 190L492 176L482 183Z" fill="#f3c6d6" opacity=".75" />
    <path d="M0 292L96 234L170 276L262 216L356 284L452 238L548 286L640 250V320H0Z" fill="url(#mid)" />
    <rect y="296" width={W} height="104" fill="url(#lake)" />
    <path d="M420 306h64M408 318h88M428 330h50M416 344h72M434 358h36" stroke={C.moon} strokeWidth="4" strokeLinecap="round" opacity=".7" />
    <path d="M0 356Q120 330 236 372T640 366V400H0Z" fill="#14143a" />
    <path d={trees} fill="#0d0e2a" />
    <path d="M300 350V322L328 304L356 322V350Z" fill="#0d0e2a" /><path d="M292 326L328 302L364 326" stroke="#1f2050" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M310 328h12v11h-12zM334 328h12v11h-12z" fill="#ffc46b" />
  </g>
))

/** Desert by day. The scene underneath, for transitions. */
export const Desert = memo(() => (
  <g>
    <rect width={W} height={H} fill="url(#day)" />
    <circle cx="150" cy="96" r="42" fill="#fff6d8" />
    <path d="M420 92q14-26 40-14q20-24 46 0q30-4 30 20q0 14-18 14h-88q-22 0-10-20Z" fill="#fff" opacity=".75" />
    <path d="M0 268Q160 196 330 262T640 226V400H0Z" fill="url(#dune)" />
    <path d="M0 318Q190 248 360 330T640 290V400H0Z" fill="url(#dune2)" />
    <path d="M0 372Q230 312 420 376T640 356V400H0Z" fill="#7d3a3b" />
    <path d="M506 330V238M506 296H480V264M506 280H532V250" stroke="#2c6b57" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </g>
))

export const Dot = ({ x, y, r = 5, ...p }: { x: number; y: number; r?: number } & Omit<SVGProps<SVGCircleElement>, 'x' | 'y' | 'r'>) => <circle cx={x} cy={y} r={r} {...p} />

/** Keyframe marks as After Effects draws them: a diamond for linear, an hourglass for eased. */
export function KeyMark({ x, y, r = 10, smooth, fill = C.blue, ...p }: { x: number; y: number; r?: number; smooth?: boolean; fill?: string } & Omit<SVGProps<SVGPathElement>, 'x' | 'y' | 'r'>) {
  const d = smooth ? `M${-r} ${-r}H${r}L${r * 0.35} 0L${r} ${r}H${-r}L${-r * 0.35} 0Z` : `M0 ${-r * 1.15}L${r * 1.15} 0L0 ${r * 1.15}L${-r * 1.15} 0Z`
  return <path d={d} transform={`translate(${x} ${y})`} fill={fill} strokeLinejoin="round" {...p} />
}

export const Label = ({ x, y, children, anchor = 'middle', fill = C.ink, size = 20, opacity }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; fill?: string; size?: number; opacity?: number }) => (
  <text x={x} y={y} textAnchor={anchor} fill={fill} fontSize={size} opacity={opacity}>{children}</text>
)
