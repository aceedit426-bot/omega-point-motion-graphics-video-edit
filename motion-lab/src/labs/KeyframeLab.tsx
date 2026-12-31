import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { clamp } from '../lib/curve'
import { useDrag, useFrame, useInView } from '../lib/hooks'
import { pathData, sample, type Key } from '../lib/track'
import { Air, C, Dot, H, KeyMark, Plane, W } from '../ui/art'
import { Challenges, type Challenge } from '../ui/Challenges'
import { Icon, IconButton, Segments, Slider } from '../ui/controls'

const END = 3
const FPS = 30
const snap = (t: number) => Math.round(clamp(t, 0, END) * FPS) / FPS
const props = [
  { id: 'position', name: 'Position', color: C.blue, rest: [160, 200], min: 0, max: 0, unit: '' },
  { id: 'scale', name: 'Scale', color: C.cyan, rest: [100], min: 0, max: 200, unit: '%' },
  { id: 'rotation', name: 'Rotation', color: C.violet, rest: [0], min: -360, max: 360, unit: '°' },
  { id: 'opacity', name: 'Opacity', color: C.moon, rest: [100], min: 0, max: 100, unit: '%' },
] as const
type Prop = (typeof props)[number]['id']
type Tracks = Record<Prop, Key[]>
interface Scene { tracks: Tracks; curved: boolean }

let ids = 100
const key = (t: number, v: number[], smooth = false): Key => ({ id: ids++, t: snap(t), v, smooth })
const starts: Record<string, () => Scene> = {
  'Fly past': () => ({ curved: true, tracks: { position: [key(0.2, [90, 280]), key(1.2, [330, 110]), key(2.4, [550, 230])], scale: [], rotation: [key(0.2, [-30]), key(2.4, [32])], opacity: [] } }),
  'Pop in': () => ({ curved: false, tracks: { position: [key(0, [320, 200])], scale: [key(0.2, [0]), key(0.6, [130], true), key(0.9, [100], true)], rotation: [key(0.2, [-40]), key(0.9, [0], true)], opacity: [] } }),
  'Empty': () => ({ curved: false, tracks: { position: [], scale: [], rotation: [], opacity: [] } }),
}

const dist = (a: number[], b: number[]) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** Pairs of neighbouring keyframes that really change something. */
const moves = (keys: Key[]) => keys.slice(1).map((b, i) => [keys[i], b] as const).filter(([a, b]) => a.v.some((v, i) => Math.abs(v - b.v[i]) > 1))

const challenges: Challenge<Scene>[] = [
  { id: 'k-c1', title: 'Make it snappy', brief: 'Use two position keyframes to send the plane at least 350 pixels in half a second or less.', check({ tracks }) {
    const all = moves(tracks.position)
    if (!all.length) return { ok: false, text: 'There is no movement yet. Place the plane, move the playhead, then drag the plane somewhere else.' }
    const best = all.reduce((x, y) => (dist(y[0].v, y[1].v) / (y[1].t - y[0].t) > dist(x[0].v, x[1].v) / (x[1].t - x[0].t) ? y : x))
    const [d, s] = [dist(best[0].v, best[1].v), best[1].t - best[0].t]
    if (d < 350) return { ok: false, text: `The fastest move covers ${Math.round(d)} pixels. Move the two keyframed positions further apart in the frame.` }
    if (s > 0.505) return { ok: false, text: `It covers ${Math.round(d)} pixels, but takes ${s.toFixed(2)} seconds. Slide the diamonds closer together on the timeline.` }
    return { ok: true, text: `${Math.round(d)} pixels in ${s.toFixed(2)} seconds is ${Math.round(d / s)} pixels per second. The short gap makes it quick.` } } },
  { id: 'k-c2', title: 'Fade it in', brief: 'Take opacity from 0% to 100% within the first second.', check({ tracks: { opacity: o } }) {
    if (o.length < 2) return { ok: false, text: `A fade needs two opacity keyframes and you have ${o.length}. Set 0%, move the playhead, then set 100%.` }
    if (o[0].v[0] > 0) return { ok: false, text: `The first opacity keyframe is ${o[0].v[0]}%, so the plane is already visible. Set it to 0%.` }
    const full = o.find((k) => k.v[0] === 100)
    if (!full) return { ok: false, text: 'It never reaches 100%, so it stays see-through. Raise the second keyframe.' }
    if (full.t > 1) return { ok: false, text: `It is solid at ${full.t.toFixed(2)} seconds. Slide that keyframe back to one second or earlier.` }
    return { ok: true, text: `Invisible, then solid by ${full.t.toFixed(2)} seconds. Two keyframes are all a fade needs.` } } },
  { id: 'k-c3', title: 'Three things at once', brief: 'Animate at least three properties so that they are all changing at the same moment.', check({ tracks }) {
    const live = props.map((p) => ({ name: p.name.toLowerCase(), m: moves(tracks[p.id]) })).filter((p) => p.m.length)
    if (live.length < 3) return { ok: false, text: `Only ${live.length ? live.map((l) => l.name).join(' and ') : 'nothing'} ${live.length === 2 ? 'change' : 'changes'} so far. Add two different keyframes to another row.` }
    for (let f = 0; f < END * FPS; f++) {
      const t = (f + 0.5) / FPS
      const now = live.filter((l) => l.m.some(([a, b]) => a.t < t && t < b.t))
      if (now.length >= 3) return { ok: true, text: `At ${t.toFixed(1)} seconds, ${now.map((n) => n.name).join(', ')} are all changing. Layered moves feel richer than any one alone.` }
    }
    return { ok: false, text: 'Three properties change, but never together. Slide the rows so their coloured bars overlap.' } } },
  { id: 'k-c4', title: 'Give it a soft landing', brief: 'Make the last position keyframe smooth, so the plane slows down before it stops.', check({ tracks: { position: p } }) {
    const m = moves(p)
    if (!m.length) return { ok: false, text: 'The plane needs to move first. Add two position keyframes in different places.' }
    if (p[p.length - 1] !== m[m.length - 1][1]) return { ok: false, text: 'The last two position keyframes hold the same spot. Remove the extra one so the landing is the last keyframe.' }
    if (!p[p.length - 1].smooth) return { ok: false, text: 'The last position keyframe is still a diamond, so the plane stops dead. Select it and choose Smooth.' }
    return { ok: true, text: 'The last keyframe is an hourglass, so the speed falls to zero as the plane arrives. Look how the dots bunch up there.' } } },
]

export function KeyframeLab() {
  const [scene, setScene] = useState<Scene>(starts['Fly past'])
  const [past, setPast] = useState<Scene[]>([])
  const [t, setT] = useState(0.7)
  const [playing, setPlaying] = useState(false)
  const [picked, setPicked] = useState<number | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<SVGSVGElement>(null)
  const lane = useRef<HTMLDivElement>(null)
  const drag = useDrag(stage)
  const seen = useInView(root)
  const { tracks, curved } = scene

  useFrame(playing && seen, (dt) => setT((v) => (v + dt >= END ? 0 : v + dt)))

  const keep = () => setPast((p) => [...p.slice(-59), scene])
  const at = (id: Prop, time = t) => sample(tracks[id], time, [...props.find((p) => p.id === id)!.rest], curved)
  const keyHere = (id: Prop) => tracks[id].find((k) => Math.abs(k.t - snap(t)) < 0.5 / FPS)
  const setTrack = (id: Prop, fn: (keys: Key[]) => Key[]) => setScene((s) => ({ ...s, tracks: { ...s.tracks, [id]: fn(s.tracks[id]).sort((a, b) => a.t - b.t) } }))

  /** Changing a value writes a keyframe at the playhead, or updates the one already there. */
  const write = (id: Prop, v: number[]) => {
    const time = snap(t)
    setTrack(id, (keys) => {
      const here = keys.find((k) => Math.abs(k.t - time) < 0.5 / FPS)
      return here ? keys.map((k) => (k === here ? { ...k, v } : k)) : [...keys, key(time, v)]
    })
  }
  const begin = () => { setPlaying(false); setT(snap(t)); keep() }
  const toggleKey = (id: Prop) => {
    begin()
    const here = keyHere(id)
    if (here) setTrack(id, (k) => k.filter((x) => x !== here))
    else write(id, at(id).map(Math.round))
  }
  const owner = picked === null ? undefined : props.find((p) => tracks[p.id].some((k) => k.id === picked))
  const chosen = owner && tracks[owner.id].find((k) => k.id === picked)
  const edit = (patch: Partial<Key>) => { if (owner) setTrack(owner.id, (ks) => ks.map((k) => (k.id === picked ? { ...k, ...patch } : k))) }
  const remove = () => { if (owner) { keep(); setTrack(owner.id, (ks) => ks.filter((k) => k.id !== picked)); setPicked(null) } }
  const moveKey = (id: Prop, k: Key, time: number) => {
    const to = snap(time)
    // Two keyframes cannot share a frame.
    if (tracks[id].some((o) => o.id !== k.id && Math.abs(o.t - to) < 0.5 / FPS)) return
    setTrack(id, (ks) => ks.map((x) => (x.id === k.id ? { ...x, t: to } : x)))
  }
  const timeAt = (e: PointerEvent) => { const r = lane.current!.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * END }
  const jump = (id: Prop, dir: 1 | -1) => {
    const list = tracks[id].filter((k) => (dir > 0 ? k.t > t + 0.01 : k.t < t - 0.01))
    const k = dir > 0 ? list[0] : list[list.length - 1]
    if (k) { setPlaying(false); setT(k.t); setPicked(k.id) }
  }

  const [x, y] = at('position')
  const [scale] = at('scale'), [rotation] = at('rotation'), [opacity] = at('opacity')
  const pos = tracks.position
  const frames = pos.length > 1 ? Array.from({ length: Math.round((pos[pos.length - 1].t - pos[0].t) * FPS) + 1 }, (_, i) => at('position', pos[0].t + i / FPS)) : []
  const grab = useRef([0, 0])
  const segment = moves(pos).find(([a, b]) => t >= a.t && t < b.t)

  const shortcuts = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement
    if (el.matches('input')) return
    if ((e.key === 'Delete' || e.key === 'Backspace') && picked !== null) { e.preventDefault(); remove() }
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo() }
  }
  const undo = () => { if (past.length) { setScene(past[past.length - 1]); setPast(past.slice(0, -1)); setPicked(null) } }

  return (
    <div ref={root} onKeyDown={shortcuts}>
      <div className="panel overflow-hidden">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_270px]">
          <svg ref={stage} viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-label="Composition" role="group">
            <Air />
            {pos.length > 1 && <path d={pathData(pos.map((k) => k.v), curved)} fill="none" stroke={C.blue} strokeWidth="2" opacity=".6" />}
            {frames.map(([fx, fy], i) => <Dot key={i} x={fx} y={fy} r={3.2} fill={C.ink} opacity=".75" />)}
            {pos.map((k) => <rect key={k.id} x={k.v[0] - 7} y={k.v[1] - 7} width="14" height="14" fill={k.id === picked ? '#fff' : C.blue} stroke="#fff" strokeWidth="2" className="cursor-move" {...drag({ start: () => { keep(); setPlaying(false); setPicked(k.id); setT(k.t) }, move: ([px, py]) => setTrack('position', (ks) => ks.map((o) => (o.id === k.id ? { ...o, v: [Math.round(clamp(px, 0, W)), Math.round(clamp(py, 0, H))] } : o))) })} />)}
            <g transform={`translate(${x} ${y})`} data-testid="plane" role="button" tabIndex={0} aria-label={`Plane at ${Math.round(x)}, ${Math.round(y)}. Use the arrow keys to move it.`} className="cursor-grab active:cursor-grabbing"
              onKeyDown={(e) => { const d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key]; if (d) { e.preventDefault(); if (!e.repeat) begin(); write('position', [Math.round(clamp(x + d[0], 0, W)), Math.round(clamp(y + d[1], 0, H))]) } }}
              {...drag({ start: ([px, py]) => { grab.current = [px - x, py - y]; begin() }, move: ([px, py]) => write('position', [Math.round(clamp(px - grab.current[0], 0, W)), Math.round(clamp(py - grab.current[1], 0, H))]) })}>
              <circle r="50" fill="transparent" />
              <g transform={`rotate(${rotation}) scale(${Math.max(0, scale) / 100})`} opacity={opacity / 100}><Plane /></g>
              {(opacity < 12 || scale < 12) && <circle r="26" fill="none" stroke="#fff" strokeOpacity=".5" strokeDasharray="4 5" />}
            </g>
          </svg>
          <div className="grid content-start gap-3 border-line p-4 sm:grid-cols-2 lg:grid-cols-1 lg:border-l max-lg:border-t">
            {props.slice(1).map((p) => <Slider key={p.id} label={p.name} value={Math.round(at(p.id)[0])} min={p.min} max={p.max} unit={p.unit} onStart={begin} onChange={(v) => write(p.id, [v])} />)}
            <Segments label="Motion path" value={curved ? 'curved' : 'straight'} onChange={(v) => { keep(); setScene({ ...scene, curved: v === 'curved' }) }} options={[{ id: 'straight', text: 'Straight' }, { id: 'curved', text: 'Curved' }]} />
            <p className="text-[15px] leading-snug text-soft sm:col-span-2 lg:col-span-1" data-testid="readout">{segment ? <>This leg: {Math.round(dist(segment[0].v, segment[1].v))} px in {(segment[1].t - segment[0].t).toFixed(2)} s, about <b className="font-medium text-ink">{Math.round(dist(segment[0].v, segment[1].v) / (segment[1].t - segment[0].t))} px/s</b>.</> : 'The plane is holding still here.'}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-y border-line p-2 sm:px-3">
          <button type="button" className="btn-main !px-0 size-11" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)}><Icon name={playing ? 'pause' : 'play'} /></button>
          <span className="num w-[74px] text-[15px]">{t.toFixed(2)} s</span>
          {Object.keys(starts).map((n) => <button key={n} type="button" className="min-h-11 rounded-lg px-3 text-[15px] text-soft hover:bg-raise hover:text-ink" onClick={() => { keep(); setScene(starts[n]()); setPicked(null); setT(0) }}>{n}</button>)}
          <span className="ml-auto flex"><IconButton icon="undo" label="Undo" onClick={undo} disabled={!past.length} /><IconButton icon="replay" label="Reset the demonstration" onClick={() => { keep(); setScene(starts['Fly past']()); setT(0.7); setPlaying(false); setPicked(null) }} /></span>
        </div>

        <div className="grid grid-cols-[116px_minmax(0,1fr)] bg-well sm:grid-cols-[190px_minmax(0,1fr)]">
          <div>
            <div className="h-8" />
            {props.map((p) => (
              <div key={p.id} className="flex h-11 items-center border-t border-line pl-3">
                <span className="flex-1 text-[14px] sm:text-[15px]">{p.name}</span>
                <span className="hidden sm:flex"><button type="button" className="grid h-11 w-6 place-items-center text-soft hover:text-ink" aria-label={`Previous ${p.id} keyframe`} onClick={() => jump(p.id, -1)}><Icon name="prev" size={16} /></button></span>
                <button type="button" className="grid h-11 w-9 place-items-center" aria-pressed={!!keyHere(p.id)} aria-label={`${keyHere(p.id) ? 'Remove' : 'Add'} ${p.id} keyframe at playhead`} title={`${keyHere(p.id) ? 'Remove' : 'Add'} keyframe at playhead`} onClick={() => toggleKey(p.id)}>
                  <svg width="20" height="20" viewBox="-10 -10 20 20"><path d="M0 -8L8 0L0 8L-8 0Z" fill={keyHere(p.id) ? p.color : 'none'} stroke={p.color} strokeWidth="2" /></svg>
                </button>
                <span className="hidden sm:flex"><button type="button" className="grid h-11 w-6 place-items-center text-soft hover:text-ink" aria-label={`Next ${p.id} keyframe`} onClick={() => jump(p.id, 1)}><Icon name="next" size={16} /></button></span>
              </div>
            ))}
          </div>
          <div className="border-l border-line px-4">
            <div ref={lane} className="relative" data-testid="lanes">
              <div className="relative h-8 cursor-ew-resize touch-none" role="slider" tabIndex={0} aria-label="Playhead" aria-valuemin={0} aria-valuemax={END} aria-valuenow={+t.toFixed(2)} data-testid="ruler"
                onKeyDown={(e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); setPlaying(false); setT(snap(t + d / FPS)) } }}
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setPlaying(false); setT(snap(timeAt(e))) }}
                onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) setT(snap(timeAt(e))) }}>
                {Array.from({ length: 13 }, (_, i) => <span key={i} className="absolute bottom-0 w-px bg-line" style={{ left: `${(i / 12) * 100}%`, height: i % 4 ? 6 : 12 }} />)}
                {[0, 1, 2, 3].map((n) => <span key={n} className="num absolute top-0.5 -translate-x-1/2 text-[12px] text-soft" style={{ left: `${(n / END) * 100}%` }}>{n}s</span>)}
              </div>
              {props.map((p) => (
                <div key={p.id} className="relative h-11 border-t border-line" onDoubleClick={(e) => { const time = snap(timeAt(e as unknown as PointerEvent)); keep(); setTrack(p.id, (ks) => (ks.some((k) => k.t === time) ? ks : [...ks, key(time, at(p.id, time).map(Math.round))])) }}>
                  {moves(tracks[p.id]).map(([a, b]) => <span key={a.id} className="absolute top-1/2 h-1 -translate-y-1/2 rounded opacity-45" style={{ left: `${(a.t / END) * 100}%`, width: `${((b.t - a.t) / END) * 100}%`, background: p.color }} />)}
                  {tracks[p.id].map((k) => (
                    <button key={k.id} type="button" data-key={p.id} aria-pressed={k.id === picked} aria-label={`${p.name} keyframe at ${k.t.toFixed(2)} seconds, ${k.v.join(', ')}${p.unit}`} className="absolute top-0 grid h-11 w-7 -translate-x-1/2 cursor-ew-resize touch-none place-items-center" style={{ left: `${(k.t / END) * 100}%`, zIndex: k.id === picked ? 2 : 1 }}
                      onClick={() => { setPicked(k.id) }}
                      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); keep(); setPlaying(false); setPicked(k.id); setT(k.t) }}
                      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId) && e.buttons) moveKey(p.id, k, timeAt(e)) }}
                      onKeyDown={(e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); if (!e.repeat) keep(); setPicked(k.id); moveKey(p.id, k, k.t + d / FPS) } }}>
                      <svg width="24" height="24" viewBox="-12 -12 24 24"><KeyMark x={0} y={0} r={8} smooth={k.smooth} fill={k.id === picked ? '#fff' : p.color} stroke={k.id === picked ? p.color : 'none'} strokeWidth="2.5" /></svg>
                    </button>
                  ))}
                </div>
              ))}
              <span className="pointer-events-none absolute bottom-0 top-4 z-10 w-0.5 -translate-x-1/2 bg-ink" style={{ left: `${(t / END) * 100}%` }}><i className="absolute -left-[5px] -top-1 size-3 rounded-sm bg-ink" /></span>
            </div>
          </div>
        </div>

        <div className="flex min-h-16 flex-wrap items-center gap-3 border-t border-line px-4 py-2 text-[15px]">
          {chosen && owner ? <>
            <span>{owner.name} at {chosen.t.toFixed(2)} s: <span className="num">{chosen.v.join(', ')}{owner.unit}</span></span>
            <Segments hideLabel label="Keyframe type" value={chosen.smooth ? 'smooth' : 'linear'} onChange={(v) => { keep(); edit({ smooth: v === 'smooth' }) }} options={[{ id: 'linear', text: 'Linear' }, { id: 'smooth', text: 'Smooth' }]} />
            <button type="button" className="btn-line ml-auto" onClick={remove}><Icon name="trash" size={18} />Delete keyframe</button>
          </> : <span className="text-soft">Select a keyframe to change its type or delete it. Double-click a row to add one.</span>}
        </div>
      </div>
      <Challenges list={challenges} state={scene} />
    </div>
  )
}
