import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type KeyboardEvent } from 'react'
import type { DemoProps } from '../demos/kit'
import { lines, wordAt } from '../lib/captions'
import { calm, useFrame, useInView } from '../lib/hooks'
import { clips, narrator, useEnding, useMoment, useNarrator, type CaptionMode } from '../lib/narrator'
import { complete, useProgress } from '../lib/progress'
import { H, W } from './art'
import { Icon, IconButton, Segments } from './controls'

export interface Chapter { id: string; title: string; idea: string; tip?: string; alt: string }

const REST = 999

/** Runs a demo. While the narrator speaks, the demo follows the cue points in the script. */
export function Stage({ clip, demo: Demo, alt }: { clip: string; demo: ComponentType<DemoProps>; alt: string }) {
  const ref = useRef<SVGSVGElement>(null)
  const seen = useInView(ref)
  const s = useNarrator()
  const [looping, setLooping] = useState(() => !calm())
  const last = clips[clip].cues.length
  const [now, set] = useState<DemoProps>({ t: 0, step: last, st: REST })

  const position = () => (s.clip === clip ? narrator.time() : 0)
  const at = position()
  const narrating = s.clip === clip && (s.playing || (at > 0.05 && at < clips[clip].dur - 0.1))
  const running = narrating ? s.playing : looping

  // While narrating, the picture depends only on the audio position, so play, pause and seek always agree.
  const place = (p: DemoProps, dt: number): DemoProps => {
    if (!narrating) return { step: last, t: p.st === REST ? p.t + dt : 0, st: REST }
    const time = position()
    const step = clips[clip].cues.filter((c) => c <= time).length
    const st = time - (step ? clips[clip].cues[step - 1] : 0)
    return { step, t: st, st }
  }
  useFrame(running && seen, (dt) => set((p) => place(p, dt)))
  useEffect(() => { set((p) => place(p, 0)) }, [clip, narrating, at]) // eslint-disable-line

  return (
    <div className="relative">
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={alt} className="block w-full rounded-t-2xl bg-well" data-step={now.step}><Demo {...now} /></svg>
      {!narrating && (
        <button type="button" className="absolute right-2 top-2 grid size-11 place-items-center rounded-lg bg-well/70 text-soft hover:text-ink" aria-label={looping ? 'Pause demo' : 'Play demo'} title={looping ? 'Pause demo' : 'Play demo'} onClick={() => setLooping(!looping)}>
          <Icon name={looping ? 'pause' : 'play'} size={18} />
        </button>
      )}
    </div>
  )
}

export function Captions({ clip }: { clip: string }) {
  const s = useNarrator()
  const data = clips[clip]
  const rows = useMemo(() => lines(data, s.captions === 'sentence' ? 16 : 11), [data, s.captions])
  const word = useMoment(clip, (t) => wordAt(data, t))
  if (s.captions === 'off') return null
  const row = rows.find((r) => word <= r.to) ?? rows[rows.length - 1]
  const words = data.words.slice(row.from, row.to + 1)
  const live = s.clip === clip && word >= 0
  return (
    <div className="grid min-h-[96px] place-items-center px-4 py-3 text-center sm:min-h-[104px]" data-captions={s.captions}>
      {!live ? <p className="text-soft">Press play and the words light up as they are spoken.</p>
        : s.captions === 'sentence' ? <p className="max-w-[44ch] text-[19px] leading-snug sm:text-[21px]">{words.map((w) => w[0]).join(' ')}</p>
        : <p className="max-w-[34ch] text-[22px] font-medium leading-[1.4] sm:text-[27px]">
            {words.map(([text], i) => {
              const n = row.from + i
              return <span key={n}><span data-now={n === word || undefined} className={`rounded-md px-[0.18em] -mx-[0.1em] py-[0.04em] ${n === word ? 'text-well' : n < word ? 'text-ink' : 'text-soft/60'}`} style={n === word ? { background: 'var(--accent)' } : undefined}>{text}</span>{' '}</span>
            })}
          </p>}
    </div>
  )
}

const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

/** The narration's own loudness, doubling as the progress bar. Click, drag or use the arrow keys to seek. */
function Wave({ clip }: { clip: string }) {
  const data = clips[clip]
  const tenth = useMoment(clip, (t) => Math.round(t * 20))
  const t = Math.min(data.dur, tenth / 20)
  const seek = (v: number) => { narrator.load(clip); narrator.seek(Math.max(0, Math.min(data.dur - 0.06, v))) }
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <div className="relative h-11 min-w-0 flex-1 rounded has-focus-visible:outline-2 has-focus-visible:outline-ink">
        <svg viewBox={`0 0 ${data.peaks.length * 4} 40`} preserveAspectRatio="none" className="h-full w-full" aria-hidden>
          {data.peaks.map((p, i) => <rect key={i} x={i * 4} y={20 - (2 + p * 15)} width="2.4" height={(2 + p * 15) * 2} rx="1" fill={(i + 0.5) / data.peaks.length <= t / data.dur ? 'var(--accent)' : '#3b4250'} />)}
        </svg>
        <input type="range" min="0" max={data.dur} step="0.1" value={t} aria-label="Narration progress" aria-valuetext={`${clock(t)} of ${clock(data.dur)}`} onChange={(e) => seek(+e.target.value)} className="absolute inset-0 !h-full opacity-0" />
      </div>
      <span className="num shrink-0 text-[13px] text-soft">{clock(t)}<span className="max-sm:hidden"> / {clock(data.dur)}</span></span>
    </div>
  )
}

export function VoiceBar({ clip }: { clip: string }) {
  const s = useNarrator()
  const on = s.clip === clip && s.playing
  return (
    <div className="border-t border-line px-3 py-2 sm:px-4">
      <div className="flex items-center gap-1">
        <button type="button" className="mr-2 grid size-12 shrink-0 place-items-center rounded-full bg-(--accent) text-well transition-transform active:scale-95" aria-label={on ? 'Pause narration' : 'Play narration'} onClick={() => narrator.toggle(clip)}><Icon name={on ? 'pause' : 'play'} size={24} /></button>
        <Wave clip={clip} />
        <IconButton icon="replay" label="Replay narration" onClick={() => narrator.replay(clip)} />
        <IconButton icon={s.muted ? 'mute' : 'sound'} label={s.muted ? 'Unmute narration' : 'Mute narration'} onClick={() => narrator.mute(!s.muted)} />
      </div>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span className="flex items-center gap-2 text-[15px] text-soft"><span aria-hidden>Captions</span><Segments<CaptionMode> hideLabel label="Captions" value={s.captions} onChange={narrator.captions} options={[{ id: 'word', text: 'Word by word' }, { id: 'sentence', text: 'Sentence' }, { id: 'off', text: 'Off' }]} /></span>
        <details className="group max-w-full text-[15px] text-soft open:basis-full">
          <summary className="min-h-11 content-center">Transcript</summary>
          <p className="max-w-[65ch] pb-3 leading-relaxed">{clips[clip].words.map((w) => w[0]).join(' ')}</p>
        </details>
      </div>
      {s.silent && s.clip === clip && <p className="py-2 text-[15px] text-bad">The audio file could not load, so the captions are running on their own clock.</p>}
    </div>
  )
}

/** Compact narration for the labs and the assessment. */
export function Briefing({ clip, title }: { clip: string; title: string }) {
  const s = useNarrator()
  const on = s.clip === clip
  return (
    <section className="panel mb-5 overflow-hidden" aria-label={title}>
      {on ? <><Captions clip={clip} /><VoiceBar clip={clip} /></> : (
        <button type="button" className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-raise" onClick={() => void narrator.play(clip)}>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-(--accent) text-well"><Icon name="play" /></span>
          <span className="font-medium">{title}</span><span className="num ml-auto text-[13px] text-soft">{clock(clips[clip].dur)}</span>
        </button>
      )}
    </section>
  )
}

export function Guide({ chapters, demos }: { chapters: Chapter[]; demos: Record<string, ComponentType<DemoProps>> }) {
  const progress = useProgress()
  const first = chapters.findIndex((c) => !progress.done.includes(c.id))
  const [index, setIndex] = useState(Math.max(0, first))
  const [auto, setAuto] = useState(true)
  const chapter = chapters[index]
  const strip = useRef<HTMLOListElement>(null)

  const go = useCallback((n: number, play: boolean) => {
    if (n < 0 || n >= chapters.length) return
    setIndex(n)
    if (play) void narrator.play(chapters[n].id)
    else if (narrator.time() > 0) narrator.pause()
  }, [chapters])

  useEnding(useCallback((clip: string) => {
    const n = chapters.findIndex((c) => c.id === clip)
    if (n < 0) return
    complete(clip)
    if (auto) go(n + 1, true)
  }, [auto, chapters, go]))

  useEffect(() => {
    const list = strip.current
    const item = list?.children[index] as HTMLElement | undefined
    if (list && item) list.scrollTo({ left: item.offsetLeft - 16, top: item.offsetTop - list.clientHeight / 2 + 30, behavior: 'smooth' })
  }, [index])

  const next = () => { complete(chapter.id); go(index + 1, narratorPlaying()) }
  const keys = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input, summary, button')) return
    if (e.key === ' ') { e.preventDefault(); narrator.toggle(chapter.id) }
  }

  return (
    <section aria-label="Guided demonstrations" className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start" onKeyDown={keys}>
      <div className="panel overflow-hidden">
        <Stage key={chapter.id} clip={chapter.id} demo={demos[chapter.id]} alt={chapter.alt} />
        <Captions clip={chapter.id} />
        <VoiceBar clip={chapter.id} />
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <ol ref={strip} className="relative flex gap-1 overflow-x-auto xl:max-h-[430px] xl:flex-col xl:overflow-y-auto" aria-label="Chapters">
          {chapters.map((c, i) => (
            <li key={c.id} className="shrink-0">
              <button type="button" aria-current={i === index ? 'step' : undefined} onClick={() => go(i, narratorPlaying())}
                className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left text-[15px] text-soft transition-colors hover:bg-raise hover:text-ink aria-[current]:bg-raise aria-[current]:text-ink">
                <Tick done={progress.done.includes(c.id)} current={i === index} />{c.title}
              </button>
            </li>
          ))}
        </ol>
        <AnimatePresence mode="wait">
          <motion.div key={chapter.id} className="panel p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            <h3 className="text-[20px]">{chapter.title}</h3>
            <p className="mt-2 text-[16px] leading-relaxed text-soft">{chapter.idea}</p>
            {chapter.tip && <p className="mt-3 border-t border-line pt-3 text-[15px] leading-snug"><span className="text-(--accent)">In After Effects: </span>{chapter.tip}</p>}
          </motion.div>
        </AnimatePresence>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-line" onClick={() => go(index - 1, narratorPlaying())} disabled={!index} aria-label="Previous chapter"><Icon name="prev" /></button>
          {index < chapters.length - 1
            ? <button type="button" className="btn-main flex-1" onClick={next}>Next<Icon name="next" /></button>
            : <button type="button" className="btn-main flex-1" onClick={() => { complete(chapter.id); narrator.pause(); document.getElementById('lab')?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }) }}>Go to the lab</button>}
          <label className="flex min-h-11 basis-full items-center gap-2.5 text-[15px] text-soft"><input type="checkbox" className="size-5 accent-(--accent)" checked={auto} onChange={(e) => setAuto(e.target.checked)} />Continue to the next chapter by itself</label>
        </div>
      </div>
    </section>
  )
}
const narratorPlaying = () => narrator.playing()

export function Tick({ done, current }: { done: boolean; current?: boolean }) {
  return <span className={`grid size-5 shrink-0 place-items-center rounded-full ${done ? 'bg-(--accent) text-well' : current ? 'border-2 border-(--accent)' : 'border-2 border-line'}`}>{done && <><Icon name="check" size={14} /><span className="sr-only">Completed: </span></>}</span>
}
