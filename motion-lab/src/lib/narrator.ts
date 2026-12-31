import { useEffect, useState, useSyncExternalStore } from 'react'
import raw from '../course/timings.json'
import { useFrame } from './hooks'

export interface Clip { dur: number; cues: number[]; words: [text: string, start: number, end: number][]; peaks: number[] }
export const clips = raw as unknown as Record<string, Clip>

export type CaptionMode = 'word' | 'sentence' | 'off'
interface State { clip: string | null; playing: boolean; muted: boolean; captions: CaptionMode; silent: boolean; seeks: number }

const PREFS = 'inbetween-voice'
let state: State = { clip: null, playing: false, muted: false, captions: 'word', silent: false, seeks: 0 }
try {
  const p = JSON.parse(localStorage.getItem(PREFS) ?? 'null')
  if (p) state = { ...state, muted: !!p.muted, captions: ['word', 'sentence', 'off'].includes(p.captions) ? p.captions : 'word' }
} catch { /* defaults are fine */ }

const listeners = new Set<() => void>()
const endings = new Set<(clip: string) => void>()
function set(patch: Partial<State>) {
  state = { ...state, ...patch }
  try { localStorage.setItem(PREFS, JSON.stringify({ muted: state.muted, captions: state.captions })) } catch { /* optional */ }
  listeners.forEach((l) => l())
}

/**
 * The audio element is the only clock: captions and visuals read its position, so a stall or a seek
 * can never pull them apart. If a file cannot be loaded, a silent clock takes over and captions still run.
 */
const audio = new Audio()
audio.preload = 'auto'
audio.muted = state.muted
let base = 0
let since = 0

function finish() {
  const clip = state.clip
  base = clip ? clips[clip].dur : 0
  set({ playing: false })
  if (clip) endings.forEach((fn) => fn(clip))
}
audio.addEventListener('ended', finish)
audio.addEventListener('pause', () => { if (!state.silent && !audio.ended && state.playing) set({ playing: false }) })
audio.addEventListener('error', () => { if (state.clip && !state.silent) goSilent() })

function goSilent() {
  base = 0
  since = performance.now()
  set({ silent: true })
}
setInterval(() => { if (state.silent && state.playing && state.clip && narrator.time() >= clips[state.clip].dur) finish() }, 100)

export const narrator = {
  playing: () => state.playing,
  time() {
    if (!state.clip) return 0
    if (state.silent) return Math.min(clips[state.clip].dur, base + (state.playing ? (performance.now() - since) / 1000 : 0))
    return audio.currentTime
  },
  /** Point at a clip without playing it. */
  load(clip: string) {
    if (state.clip === clip) return
    audio.pause()
    base = 0
    audio.src = `./audio/${clip}.mp3`
    set({ clip, playing: false, silent: false })
  },
  async play(clip = state.clip) {
    if (!clip) return
    narrator.load(clip)
    if (narrator.time() >= clips[clip].dur - 0.05) narrator.seek(0)
    since = performance.now()
    set({ playing: true })
    if (state.silent) return
    try {
      await audio.play()
    } catch (e) {
      const name = (e as Error).name
      if (name === 'NotAllowedError') set({ playing: false })
      else if (name !== 'AbortError' && state.clip === clip && !state.silent) goSilent()
    }
  },
  pause() {
    base = narrator.time()
    set({ playing: false })
    audio.pause()
  },
  toggle(clip?: string) {
    if (state.playing && (!clip || clip === state.clip)) narrator.pause()
    else void narrator.play(clip)
  },
  seek(t: number) {
    base = t
    since = performance.now()
    if (!state.silent) audio.currentTime = t
    // A new snapshot, so captions and demos redraw even while paused.
    set({ seeks: state.seeks + 1 })
  },
  replay(clip?: string) { if (clip) narrator.load(clip); narrator.seek(0); void narrator.play() },
  mute(muted: boolean) { audio.muted = muted; set({ muted }) },
  captions(captions: CaptionMode) { set({ captions }) },
}

export const useNarrator = () =>
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => state)

export function useEnding(fn: (clip: string) => void) {
  useEffect(() => { endings.add(fn); return () => { endings.delete(fn) } }, [fn])
}

/** Re-renders whenever `pick(time)` changes, checking every frame while the clip plays. */
export function useMoment<T extends string | number>(clip: string, pick: (t: number) => T): T {
  const s = useNarrator()
  const mine = s.clip === clip
  const read = () => pick(mine ? narrator.time() : 0)
  const [value, setValue] = useState(read)
  useFrame(mine && s.playing, () => setValue(read()))
  const now = read()
  return mine && s.playing ? value : now
}
