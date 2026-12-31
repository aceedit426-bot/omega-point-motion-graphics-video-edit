import type { Clip } from './narrator'

export interface Line { from: number; to: number; start: number; end: number }

/** Break a script into caption lines: at sentence ends, then at commas when a sentence is long. */
export function lines(clip: Clip, max: number): Line[] {
  const out: Line[] = []
  const push = (from: number, to: number) => {
    const w = clip.words
    if (to - from + 1 > max) {
      const mid = (from + to) / 2
      let cut = -1
      for (let i = from + 1; i < to - 1; i++)
        if (/[,;]$/.test(w[i][0]) && (cut < 0 || Math.abs(i - mid) < Math.abs(cut - mid))) cut = i
      if (cut < 0) cut = Math.floor(mid)
      push(from, cut)
      push(cut + 1, to)
    } else out.push({ from, to, start: w[from][1], end: w[to][2] })
  }
  let from = 0
  clip.words.forEach(([text], i) => {
    if (/[.?!:]$/.test(text) || i === clip.words.length - 1) { push(from, i); from = i + 1 }
  })
  return out
}

/** Index of the word being spoken. Between words the last one stays lit, so nothing flickers. */
export function wordAt(clip: Clip, t: number) {
  let found = -1
  for (let i = 0; i < clip.words.length && clip.words[i][1] <= t; i++) found = i
  return found
}
