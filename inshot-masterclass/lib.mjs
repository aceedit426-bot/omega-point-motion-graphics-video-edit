import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas'
import fs from 'fs'
export const W = 1080, H = 1920, FPS = 30
const here = new URL('.', import.meta.url).pathname
for (const f of ['Display', 'Body', 'UI', 'UIBold']) GlobalFonts.registerFromPath(`${here}fonts/${f}.ttf`, f)
const img = p => loadImage(here + p)
export const [ART, NIGHT, MAIN, TOOLS, EASE] = await Promise.all(['build/art.png', 'build/night.png', 'assets/main.png', 'assets/tools.png', 'assets/ease.png'].map(img))
export const { cues: C, lines: LINES } = JSON.parse(fs.readFileSync(here + 'build/timing.json'))
const CURVES = JSON.parse(fs.readFileSync(here + 'build/curves.json'))
export const COL = { bg: '#07080f', blue: '#2f7bff', violet: '#8a5bff', ice: '#a9c8ff', teal: '#23eabe', dim: '#8d93ab' }

// ---------- time ----------
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, k) => a + (b - a) * k
export const seg = (t, a, b) => clamp((t - a) / (b - a))
export const out = k => 1 - (1 - k) ** 4
export const io = k => k < .5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2
export const back = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2
export const rise = (t, a, d = .5) => out(seg(t, a, a + d))
export const move = (t, a, d = .7) => io(seg(t, a, a + d))
export const win = (t, a, b, i = .3, o = .3) => Math.min(rise(t, a, i), 1 - seg(t, b - o, b))
export const preset = i => k => { const c = CURVES[i], x = clamp(k) * 60, j = Math.min(59, x | 0); return lerp(c[j], c[j + 1], x - j) }
export const loop = (t, a, run, hold) => { const x = Math.max(0, t - a) % (run + hold); return clamp(x / run) }

// ---------- drawing ----------
export const canvas = (w = W, h = H) => { const c = createCanvas(w, h); return [c, c.getContext('2d')] }
export function save(g, a, f) { if (a <= 0) return; g.save(); g.globalAlpha *= Math.min(1, a); f(); g.restore() }
export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r) }
export function text(g, s, x, y, size, o = {}) {
  g.font = `${size}px ${o.font ?? 'Body'}`; g.textAlign = o.align ?? 'left'; g.textBaseline = 'alphabetic'
  g.letterSpacing = `${o.ls ?? 0}px`; g.fillStyle = o.fill ?? '#fff'; g.fillText(s, x, y); const w = g.measureText(s).width; g.letterSpacing = '0px'; return w
}
export function fit(g, s, w, font = 'Display', ls = 0) { g.font = `100px ${font}`; g.letterSpacing = `${ls}px`; const k = 100 * w / g.measureText(s).width; g.letterSpacing = '0px'; return k }
/** Artwork covering a w x h window centred on 0,0. pose = {s,x,y,r}; x,y are fractions of the window width. */
export function art(g, src, w, h, p = {}) {
  const k = Math.max(w / 720, h / 900) * (p.s ?? 1)
  g.save(); g.translate((p.x ?? 0) * w, (p.y ?? 0) * w); g.rotate(p.r ?? 0); g.drawImage(src, -360 * k, -450 * k, 720 * k, 900 * k); g.restore()
}
export const mix = (a, b, k) => ({ s: lerp(a.s, b.s, k), x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), r: lerp(a.r, b.r, k) })
/** InShot's keyframe marker: a downward triangle. */
export function tri(g, x, y, s, fill = '#fff', stroke) {
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.lineJoin = 'round'
  g.moveTo(-14, -15); g.lineTo(14, -15); g.lineTo(0, 13); g.closePath()
  g.lineWidth = stroke ? 9 : 4; g.strokeStyle = stroke ?? fill; g.stroke(); g.fillStyle = fill; g.fill(); g.restore()
}
export function curvePath(g, f, x, y, w, h, to = 1) { g.beginPath(); for (let i = 0; i <= 90 * to; i++) { const k = i / 90; g[i ? 'lineTo' : 'moveTo'](x + k * w, y + h - f(k) * h) } }
export function glow(g, x, y, r, col, a) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, col + '00'); save(g, a, () => { g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r) }) }
export function touch(g, x, y, a, press = 0) {
  save(g, a, () => {
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 14
    g.beginPath(); g.arc(x, y, 27 - 5 * press, 0, 7); g.fillStyle = 'rgba(255,255,255,.26)'; g.fill()
    g.lineWidth = 3.5; g.strokeStyle = '#fff'; g.stroke()
  })
}
export function ripple(g, x, y, t, a) { const k = seg(t, a, a + .55); if (k > 0 && k < 1) save(g, 1 - k, () => { g.beginPath(); g.arc(x, y, 22 + 60 * out(k), 0, 7); g.lineWidth = 5; g.strokeStyle = COL.ice; g.stroke() }) }
const [grainC, gg] = canvas(256, 256); { const d = gg.createImageData(256, 256); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; d.data[i] = d.data[i + 1] = d.data[i + 2] = s & 255; d.data[i + 3] = 9 } gg.putImageData(d, 0, 0) }
export function backdrop(g, t) {
  g.fillStyle = COL.bg; g.fillRect(0, 0, W, H)
  glow(g, 160 + 90 * Math.sin(t * .21), 420 + 70 * Math.cos(t * .17), 900, '#1b46c9', .5)
  glow(g, 960 + 80 * Math.cos(t * .19), 1350 + 80 * Math.sin(t * .23), 900, '#5a2bc4', .42)
  g.fillStyle = g.createPattern(grainC, 'repeat'); g.fillRect(0, 0, W, H)
}
