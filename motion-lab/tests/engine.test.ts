import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync, existsSync } from 'node:fs'
import { EASE_IN, EASE_OUT, EASE_IN_OUT, LINEAR, OVERSHOOT, difference, peak, speedAt, valueAt } from '../src/lib/curve.ts'
import { sample, type Key } from '../src/lib/track.ts'
import { lines, wordAt } from '../src/lib/captions.ts'

const near = (a: number, b: number, e = 1e-3) => assert.ok(Math.abs(a - b) < e, `${a} is not near ${b}`)

test('linear is linear', () => { for (const u of [0.1, 0.5, 0.9]) { near(valueAt(LINEAR, u), u); near(speedAt(LINEAR, u), 1) } })
test('ease in starts slow, ease out ends slow, and they mirror', () => {
  assert.ok(speedAt(EASE_IN, 0.01) < 0.1 && speedAt(EASE_IN, 0.99) > 1.5)
  assert.ok(speedAt(EASE_OUT, 0.01) > 1.5 && speedAt(EASE_OUT, 0.99) < 0.1)
  for (const u of [0.2, 0.5, 0.7]) near(valueAt(EASE_IN, u), 1 - valueAt(EASE_OUT, 1 - u))
  near(valueAt(EASE_IN_OUT, 0.5), 0.5)
})
test('speed is the slope of value, and its area is the whole distance', () => {
  for (const c of [EASE_IN, EASE_OUT, OVERSHOOT]) {
    for (const u of [0.2, 0.5, 0.8]) near(speedAt(c, u), (valueAt(c, u + 1e-4) - valueAt(c, u - 1e-4)) / 2e-4, 0.01)
    let area = 0
    for (let i = 0; i < 2000; i++) area += speedAt(c, (i + 0.5) / 2000) / 2000
    near(area, 1, 0.01)
  }
})
test('overshoot passes the target', () => { assert.ok(peak(OVERSHOOT) > 1.05); near(difference(LINEAR, LINEAR), 0) })

const key = (id: number, t: number, v: number[], smooth = false): Key => ({ id, t, v, smooth })
test('tracks hold outside their keys and interpolate inside', () => {
  const k = [key(1, 1, [0]), key(2, 2, [100])]
  assert.deepEqual([sample(k, 0, [5]), sample(k, 3, [5]), sample([], 1, [5])], [[0], [100], [5]])
  near(sample(k, 1.25, [0])[0], 25)
  const s = [key(1, 1, [0], true), key(2, 2, [100], true)]
  assert.ok(sample(s, 1.25, [0])[0] < 20)
})
test('a curved path keeps constant speed and passes through its keys', () => {
  const k = [key(1, 0, [0, 0]), key(2, 1, [100, 80]), key(3, 2, [200, 0])]
  near(sample(k, 1, [], true)[0], 100, 0.01)
  const step = (t: number) => { const [a, b] = [sample(k, t, [], true), sample(k, t + 0.02, [], true)]; return Math.hypot(a[0] - b[0], a[1] - b[1]) }
  near(step(0.1), step(0.8), 0.1)
})

const clips = JSON.parse(readFileSync(new URL('../src/course/timings.json', import.meta.url), 'utf8'))
const scripts = JSON.parse(readFileSync(new URL('../narration/scripts.json', import.meta.url), 'utf8'))
test('every script has audio and ordered word timings that match its text', () => {
  for (const [id, script] of Object.entries<string>(scripts)) {
    const c = clips[id]
    assert.ok(c && existsSync(new URL(`../public/audio/${id}.mp3`, import.meta.url)), id)
    const text = script.replaceAll(/[\^~]/g, '').split(/\s+/).filter(Boolean).map((w) => w.split('|')[0])
    assert.deepEqual(c.words.map((w: [string]) => w[0]), text, id)
    c.words.forEach(([w, s, e]: [string, number, number], i: number) => {
      assert.ok(e > s && e <= c.dur && (!i || s >= c.words[i - 1][2] - 1e-6), `${id}: ${w}`)
    })
    assert.equal(c.cues.length, (script.match(/\^/g) ?? []).length)
    const l = lines(c, 12)
    assert.equal(l.reduce((n, x) => n + x.to - x.from + 1, 0), c.words.length)
    assert.ok(l.every((x) => x.to - x.from < 12))
    assert.equal(wordAt(c, c.words[3][1] + 0.001), 3)
  }
})
