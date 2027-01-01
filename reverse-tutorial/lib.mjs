import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas'
import fs from 'fs'
export const W = 1920, H = 1080, FPS = 30
const here = new URL('.', import.meta.url).pathname
for (const f of ['Display', 'Body', 'UI', 'UIBold']) GlobalFonts.registerFromPath(`${here}fonts/${f}.ttf`, f)
export const { cues: C, lines: LINES, sec: S, total: TOTAL } = JSON.parse(fs.readFileSync(here + 'build/timing.json'))
// One colour per idea, used everywhere: blue = main clip, pink = reversed clip, amber = look here / word being spoken, teal = InShot's own curve colour.
export const COL = { bg: '#07080d', main: '#3f8cff', rev: '#ff4f8b', hot: '#ffcf3a', teal: '#22dbe0', dim: '#98a0b8', line: '#b45cff' }

// ---------- footage: decoded on demand, render.mjs awaits whatever a frame asked for ----------
const cache = new Map(); export const MISSING = new Set()
const get = p => { const i = cache.get(p); if (i) { cache.delete(p); cache.set(p, i); return i } MISSING.add(p); return null }
export async function load() { const q = [...MISSING]; MISSING.clear(); for (const p of q) cache.set(p, await loadImage(here + 'build/' + p)); while (cache.size > 40) cache.delete(cache.keys().next().value); return q.length }
const id = n => String(Math.round(n)).padStart(5, '0')
export const rec = n => get(`rec/${id(n)}.jpg`)
export const edit = n => get(`edit/${id(clamp(n, 0, 170))}.jpg`)

// ---------- time ----------
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, k) => a + (b - a) * k
export const seg = (t, a, b) => clamp((t - a) / (b - a))
export const out = k => 1 - (1 - k) ** 4
export const io = k => k < .5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2
export const back = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2
export const rise = (t, a, d = .5) => out(seg(t, a, a + d))
export const pop = (t, a, d = .5) => back(seg(t, a, a + d))
export const move = (t, a, d = .8) => io(seg(t, a, a + d))
export const win = (t, a, b, i = .3, o = .3) => Math.min(rise(t, a, i), 1 - seg(t, b - o, b))
/** Value keyframes [[time, {..}], ...]; each move starts at its time and eases for d seconds. */
export function track(t, ks, d = .9) { let v = ks[0][1]; for (const [a, n, dd] of ks.slice(1)) { const k = move(t, a, dd ?? d); if (k <= 0) break; v = Object.fromEntries(Object.keys(n).map(q => [q, lerp(v[q], n[q], k)])) } return v }
/** Tutorial time -> recording frame, linear between [time, recordingSeconds] pairs. Two pairs at one time = a jump cut. */
export function clock(t, ps) { let i = 0; while (i < ps.length - 1 && t >= ps[i + 1][0]) i++; const [a, x] = ps[i], n = ps[i + 1]; return Math.round((n && n[0] > a && t > a ? lerp(x, n[1], (t - a) / (n[0] - a)) : x) * 30) }

// ---------- speed curves: same log-style scale as the app (0.2x bottom, 1x middle, 10x top) ----------
const hgt = v => v < 1 ? .5 * Math.log(v / .2) / Math.log(5) : .5 + .5 * Math.log10(v)
export const PRESET_FS = [[0, 5], [.4, 5], [1, 1]], MAIN = [[0, 5], [.71, 4.37], [1, .2]], PRESET_SF = [[0, 1], [.6, 5], [1, 5]], REV = [[0, .2], [.12, 5.4], [1, 5]], FLAT = [[0, 1], [.5, 1], [1, 1]]
export const mixPts = (a, b, k) => a.map((p, i) => [lerp(p[0], b[i][0], k), Math.exp(lerp(Math.log(p[1]), Math.log(b[i][1]), k))])
const at = (p, x) => { let i = 0; while (i < p.length - 2 && x > p[i + 1][0]) i++; const [a, u] = p[i], [b, v] = p[i + 1], k = (1 - Math.cos(Math.PI * clamp((x - a) / (b - a)))) / 2; return [u, v, k] }
export const cy = (p, x) => { const [u, v, k] = at(p, x); return lerp(hgt(u), hgt(v), k) }
/** New length of a 0.7 s clip under curve p: the sum of source time divided by speed. Matches every readout in the recording. */
export const newLength = p => { let s = 0; for (let i = 0; i < 400; i++) { const [u, v, k] = at(p, (i + .5) / 400); s += .7 / 400 / Math.exp(lerp(Math.log(u), Math.log(v), k)) } return s }

// ---------- drawing ----------
export const canvas = (w = W, h = H) => { const c = createCanvas(w, h); return [c, c.getContext('2d')] }
export function save(g, a, f) { if (a <= 0) return; g.save(); g.globalAlpha *= Math.min(1, a); f(); g.restore() }
export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)) }
export function text(g, s, x, y, size, o = {}) {
  g.font = `${size}px ${o.font ?? 'Body'}`; g.textAlign = o.align ?? 'left'; g.textBaseline = 'alphabetic'
  g.letterSpacing = `${o.ls ?? 0}px`; g.fillStyle = o.fill ?? '#fff'; g.fillText(s, x, y); const w = g.measureText(s).width; g.letterSpacing = '0px'; return w
}
export const width = (g, s, size, font = 'Body', ls = 0) => { g.font = `${size}px ${font}`; g.letterSpacing = `${ls}px`; const w = g.measureText(s).width; g.letterSpacing = '0px'; return w }
export const scaled = (g, x, y, k, f) => { g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); f(); g.restore() }
export function glow(g, x, y, r, col, a) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, col + '00'); save(g, a, () => { g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r) }) }
export function ripple(g, x, y, t, a, col = '#fff') { const k = seg(t, a, a + .6); if (k > 0 && k < 1) save(g, 1 - k, () => { g.beginPath(); g.arc(x, y, 18 + 70 * out(k), 0, 7); g.lineWidth = 6; g.strokeStyle = col; g.stroke() }) }
export function arrow(g, x0, y0, x1, y1, col, k = 1, lw = 6) {
  if (k <= 0) return; const x = lerp(x0, x1, k), y = lerp(y0, y1, k), r = Math.atan2(y1 - y0, x1 - x0)
  g.save(); g.lineCap = g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke()
  g.translate(x, y); g.rotate(r); g.beginPath(); g.moveTo(-3.2 * lw, -2.6 * lw); g.lineTo(0, 0); g.lineTo(-3.2 * lw, 2.6 * lw); g.stroke(); g.restore()
}
export function pill(g, s, x, y, size, o = {}) {   // centred on x,y
  const w = width(g, s, size, o.font ?? 'Display', o.ls ?? 1) + size * 1.3, h = size * 1.75
  g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 24; rr(g, x - w / 2, y - h / 2, w, h, h); g.fillStyle = o.bg ?? COL.hot; g.fill(); g.restore()
  text(g, s, x, y + size * .36, size, { align: 'center', font: o.font ?? 'Display', fill: o.fill ?? '#0b0c12', ls: o.ls ?? 1 }); return w
}
const [grainC, gg] = canvas(256, 256); { const d = gg.createImageData(256, 256); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; d.data[i] = d.data[i + 1] = d.data[i + 2] = s & 255; d.data[i + 3] = 9 } gg.putImageData(d, 0, 0) }
export function backdrop(g, t) {
  g.fillStyle = COL.bg; g.fillRect(0, 0, W, H)
  glow(g, 260 + 120 * Math.sin(t * .2), 240 + 70 * Math.cos(t * .17), 1000, '#1b46c9', .42)
  glow(g, 1700 + 110 * Math.cos(t * .19), 900 + 80 * Math.sin(t * .23), 1000, '#7a1f6e', .36)
  save(g, .05, () => { g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); const o = (t * 8) % 96; for (let x = -o; x < W; x += 96) { g.moveTo(x, 0); g.lineTo(x, H) } for (let y = 0; y < H; y += 96) { g.moveTo(0, y); g.lineTo(W, y) } g.stroke() })
  g.fillStyle = g.createPattern(grainC, 'repeat'); g.fillRect(0, 0, W, H)
}
const [bc, bg] = canvas(40, 50)
/** Blurred, darkened fill made from the same picture, so 4:5 footage never gets stretched to 16:9. */
export function blurred(g, im, dark = .55) { if (!im) return; bg.drawImage(im, 0, 0, 40, 50); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; const w = W * 1.15, h = w * 1.25; g.drawImage(bc, (W - w) / 2, (H - h) / 2, w, h); g.fillStyle = `rgba(6,7,12,${dark})`; g.fillRect(0, 0, W, H) }
/** Picture in a rounded frame, cropped (never stretched) to w x h. */
export function pic(g, im, x, y, w, h, r = 22, border) {
  g.save(); g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 46; g.shadowOffsetY = 16; rr(g, x, y, w, h, r); g.fillStyle = '#15171f'; g.fill(); g.restore()
  if (im) { g.save(); rr(g, x, y, w, h, r); g.clip(); const k = Math.max(w / im.width, h / im.height); g.drawImage(im, x + (w - im.width * k) / 2, y + (h - im.height * k) / 2, im.width * k, im.height * k); g.restore() }
  if (border) { rr(g, x, y, w, h, r); g.lineWidth = 6; g.strokeStyle = border; g.stroke() }
}
