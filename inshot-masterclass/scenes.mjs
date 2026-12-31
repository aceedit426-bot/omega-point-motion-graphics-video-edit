import * as L from './lib.mjs'
import { phone, AT, tile } from './phone.mjs'
const { W, H, C, LINES, COL, ART, NIGHT, clamp, lerp, seg, out, io, back, rise, move, win, preset, loop, save, rr, text, fit, art, mix, tri, curvePath, glow, touch, ripple } = L
export const SFX = []; const sfx = (type, t) => SFX.push({ type, t })
export const FAST = []; const fast = (a, b) => FAST.push([a, b])     // windows that get motion blur

// ---------- virtual camera over the phone ----------
const CX = 540, CY = 850
const SHOT = { wide: [360, 893, .9], low: [360, 1270, 1.42], pic: [360, 690, 1.24], both: [360, 893, .9], ease: [360, 1075, 1.38] }
function track(list) {                                                // [time, shot, duration]
  for (const [t, , d] of list.slice(1)) { fast(t + d * .15, t + d * .85); sfx('whoosh', t + d * .3) }
  return t => { let v = SHOT[list[0][1]] ?? list[0][1]; for (const [a, s, d] of list.slice(1)) { const k = move(t, a, d), n = SHOT[s] ?? s; v = v.map((q, i) => lerp(q, n[i], k)) } return v }
}
const toScreen = ([cx, cy, s], [x, y]) => [CX + (x - cx) * s, CY + (y - cy) * s]
function withCam(g, cam, f) { g.save(); g.translate(CX, CY); g.scale(cam[2], cam[2]); g.translate(-cam[0], -cam[1]); f(); g.restore() }

/** Dim everything but one control, ring it and name it. Label sits above or below, never on the control. */
function callout(g, cam, t, a, b, [x, y], label, o = {}) {
  const k = win(t, a, b, .35, .25); if (k <= 0) return
  const [sx, sy] = toScreen(cam, [x, y]), rw = (o.w ?? 62) * cam[2], rh = (o.h ?? o.w ?? 62) * cam[2], grow = lerp(1.5, 1, rise(t, a, .45)) + .025 * Math.sin((t - a) * 6)
  save(g, k * (o.dim ?? .7), () => { g.beginPath(); g.rect(0, 0, W, H); g.roundRect(sx - rw, sy - rh, 2 * rw, 2 * rh, 26 * cam[2]); g.fillStyle = '#05060c'; g.fill('evenodd') })
  save(g, k, () => {
    g.shadowColor = COL.blue; g.shadowBlur = 34; g.lineWidth = 7; g.strokeStyle = COL.blue
    rr(g, sx - rw * grow, sy - rh * grow, 2 * rw * grow, 2 * rh * grow, 26 * cam[2]); g.stroke(); g.shadowColor = 'transparent'
    const up = o.up ?? 1, len = 92 * rise(t, a + .12, .4), y0 = sy - up * (rh + 16), y1 = y0 - up * len
    g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, y1); g.lineTo(sx, y0); g.moveTo(sx - 15, y0 - up * 17); g.lineTo(sx, y0); g.lineTo(sx + 15, y0 - up * 17); g.strokeStyle = '#fff'; g.stroke(); g.lineCap = 'butt'
    g.font = '46px Body'; const tw = g.measureText(label).width, lx = clamp(sx, 72 + tw / 2, W - 72 - tw / 2)
    if (label) save(g, rise(t, a + .2, .3), () => { const ly = up > 0 ? y1 - 34 : y1 + 66; rr(g, lx - tw / 2 - 26, ly - 54, tw + 52, 76, 38); g.fillStyle = COL.blue; g.fill(); text(g, label, lx, ly, 46, { align: 'center' }) })
  })
}
const tap = (g, cam, t, at, p) => { const [x, y] = toScreen(cam, p); touch(g, x, y, win(t, at - .4, at + .4, .25, .25), seg(t, at - .1, at) - seg(t, at, at + .15)); ripple(g, x, y, t, at) }
function note(g, s, y, k) { save(g, k, () => { g.font = '32px Body'; const w = g.measureText(s).width + 52; rr(g, 540 - w / 2, y - 40, w, 60, 30); g.fillStyle = 'rgba(7,8,15,.86)'; g.fill(); text(g, s, 540, y, 32, { align: 'center', fill: '#d5daee' }) }) }
function timeline(g, x, w, y, keys, head, a = 1) {
  save(g, a, () => {
    rr(g, x, y - 5, w, 10, 5); g.fillStyle = '#2a2f4a'; g.fill()
    if (keys.length > 1) { const [p, q] = keys; g.fillStyle = COL.blue; g.fillRect(x + p.k * w, y - 5, (q.k - p.k) * w * q.a, 10) }
    if (head != null) { g.fillStyle = '#fff'; rr(g, x + head * w - 4, y - 62, 8, 124, 4); g.fill() }
    for (const q of keys) save(g, q.a, () => tri(g, x + q.k * w, y - 60 * (1 - back(q.a)), 2.1, head != null && Math.abs(head - q.k) < .012 ? COL.teal : '#fff', '#fff'))
  })
}
function frameArt(g, src, x, y, w, h, p, r = 28) { g.save(); rr(g, x, y, w, h, r); g.clip(); g.fillStyle = '#000'; g.fillRect(x, y, w, h); g.translate(x + w / 2, y + h / 2); art(g, src, w, h, p); g.restore() }
function shadowCard(g, x, y, w, h, r = 28) { g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 50; g.shadowOffsetY = 20; rr(g, x, y, w, h, r); g.fillStyle = '#0b0d17'; g.fill(); g.restore() }

const P0 = { s: 1, x: 0, y: 0, r: 0 }, P1 = { s: 1.62, x: .2, y: .27, r: -.07 }

// ================= INTRO 0-10 =================
const TITLE = ['MASTER INSHOT', 'MOTION', 'GRAPHICS']
fast(.1, 1.5); fast(4, 4.7); sfx('boom', .25); TITLE.forEach((_, i) => sfx('whoosh', .2 + i * .22)); ['i1', 'i2', 'i3'].forEach(k => sfx('key', C[k]))
function intro(g, t) {
  L.backdrop(g, t)
  const push = 1.9 - .55 * out(seg(t, 0, 3)) + .02 * t
  save(g, rise(t, 0, 1), () => { g.save(); g.translate(540, 900); art(g, ART, W, H, { s: push, x: .08 + .012 * t, y: .3, r: -.05 + .008 * t }); g.restore()
    const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, 'rgba(7,8,20,.55)'); q.addColorStop(.45, 'rgba(10,14,48,.72)'); q.addColorStop(1, 'rgba(7,8,15,.97)'); g.fillStyle = q; g.fillRect(0, 0, W, H) })
  const up = move(t, 4, .8), y0 = lerp(620, 420, up); let y = y0
  TITLE.forEach((s, i) => { const size = fit(g, s, 916), h = size * .74, k = rise(t, .2 + i * .22, .8); g.save(); g.beginPath(); g.rect(0, y - 8, W, h + 16); g.clip(); text(g, s, 82 - size * .03, y + h + (1 - k) * (h + 40), size, { font: 'Display', fill: i === 0 ? COL.ice : '#fff' }); g.restore(); y += h + 34 })
  const words = [['KEYFRAMES', C.i1], ['MASKS', C.i2], ['GRAPHS', C.i3]]; g.font = '48px Body'
  const ws = words.map(w => g.measureText(w[0]).width), gap = (916 - ws.reduce((a, b) => a + b)) / 2; let x = 82; const yy = y + 80
  words.forEach(([s, a], i) => {
    save(g, .35 * rise(t, 1.3, .6) + .65 * rise(t, a, .3), () => text(g, s, x, yy, 48))
    if (i) save(g, rise(t, 1.3, .6), () => { g.beginPath(); g.arc(x - gap / 2, yy - 17, 7, 0, 7); g.fillStyle = COL.blue; g.fill() })
    x += ws[i] + gap
  })
  const gy = yy + 175                                                 // one small working example of each technique
  const T = [235, 540, 845]
  T.forEach((cx, i) => save(g, rise(t, words[i][1], .35), () => {
    const k = back(seg(t, words[i][1], words[i][1] + .5)); g.save(); g.translate(cx, gy); g.scale(k, k)
    rr(g, -125, -110, 250, 220, 34); g.fillStyle = 'rgba(12,15,32,.88)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(150,175,255,.35)'; g.stroke()
    const l = loop(t, words[i][1], 1.2, .5)
    if (i === 0) { g.fillStyle = '#39405f'; g.fillRect(-80, 34, 160, 6); tri(g, -80, 37, 1.5); tri(g, 80, 37, 1.5); g.save(); g.translate(lerp(-72, 72, io(l)), -34); g.rotate(io(l) * Math.PI / 2); rr(g, -26, -26, 52, 52, 10); g.fillStyle = COL.blue; g.fill(); g.restore() }
    if (i === 1) { const r = lerp(18, 84, io(l)); g.beginPath(); g.arc(0, 0, r, 0, 7); g.save(); g.clip(); art(g, ART, 210, 210, { s: 1.1, x: 0, y: .1 }); g.restore(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke() }
    if (i === 2) { g.strokeStyle = '#39405f'; g.lineWidth = 3; g.strokeRect(-80, -66, 160, 132); g.strokeStyle = COL.violet; g.lineWidth = 9; g.lineCap = 'round'; curvePath(g, preset(2), -80, -66, 160, 132); g.stroke(); g.lineCap = 'butt'; g.beginPath(); g.arc(-80 + 160 * l, 66 - 132 * preset(2)(l), 13, 0, 7); g.fillStyle = '#fff'; g.fill() }
    g.restore()
  }))
}

// ================= CHAPTER CARD =================
function card(g, t, at, n, name) {
  const k = win(t, at + .1, at + 1.45, .3, .35); if (k <= 0) return
  const z = 1 + .05 * seg(t, at, at + 1.6) + .25 * io(seg(t, at + 1.1, at + 1.45))
  save(g, k, () => { g.save(); g.translate(540, 820); g.scale(z, z)
    text(g, String(n), 0, 40, 520, { font: 'Display', align: 'center', fill: COL.blue })
    const s = Math.min(170, fit(g, name, 900)); g.save(); g.beginPath(); g.rect(-540, 100, 1080, s * .9 + 20); g.clip(); text(g, name, 0, 110 + s * .74 + (1 - rise(t, at + .2, .6)) * s, s, { font: 'Display', align: 'center' }); g.restore(); g.restore() })
}
function header(g, t, at, n, name) {
  save(g, rise(t, at + 1.35, .5), () => {
    const q = g.createLinearGradient(0, 0, 0, 262); q.addColorStop(0, 'rgba(7,8,15,.96)'); q.addColorStop(.82, 'rgba(7,8,15,.93)'); q.addColorStop(1, 'rgba(7,8,15,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 262)
    text(g, String(n), 72, 172, 46, { font: 'Display', fill: '#6fa4ff' }); text(g, name, 122, 172, 42)
    const starts = [10, 45, 80], ends = [45, 80, 110]
    starts.forEach((s, i) => { const x = 72 + i * 315, k = seg(t, s, ends[i]); rr(g, x, 196, 306, 6, 3); g.fillStyle = '#2a2f4a'; g.fill(); if (k > 0) { rr(g, x, 196, Math.max(6, 306 * k), 6, 3); g.fillStyle = COL.blue; g.fill() } })
  })
}

// ================= 1 KEYFRAMES 10-45 =================
const cam1 = track([[0, 'wide', 0], [15.75, 'low', .8], [C.k7 - .75, 'both', .75], [C.k10 - .15, 'low', .7], [C.k11 + .35, 'both', .7], [C.k12 - .25, [360, 690, 1.24], .8]])
const kSel = C.k2 + .1, kAdd = C.k4 + 1, kPlay = C.k11 + .35, kAuto = C.k7 + .45
sfx('boom', 10); sfx('shutter', C.k1 + .1); sfx('tap', kSel); sfx('tap', kAdd); sfx('key', kAdd + .05); sfx('key', kAuto); sfx('tap', kPlay); sfx('chime', C.k10 + .5); sfx('slide', C.k13 + .3); sfx('slide', C.k6 + .1); sfx('slide', C.k3)
function chapter1(g, t) {
  L.backdrop(g, t); card(g, t, 10, 1, 'KEYFRAMES')
  // what a keyframe is: a remembered moment
  const a = win(t, 11.35, 15.75, .5, .35)
  save(g, a, () => { g.translate(0, 55);
    const hold = seg(t, 11.3, C.k1 + .1), p = mix({ s: 1.05, x: 0, y: .02, r: 0 }, { s: 1.35, x: .12, y: .16, r: -.03 }, out(hold)), y = 290
    shadowCard(g, 230, y, 620, 720); frameArt(g, ART, 230, y, 620, 720, p)
    const f = seg(t, C.k1 + .1, C.k1 + .5); if (f > 0) save(g, .85 * (1 - f), () => { rr(g, 230, y, 620, 720, 28); g.fillStyle = '#fff'; g.fill() })
    save(g, rise(t, C.k1 + .1, .3), () => { rr(g, 230, y, 620, 720, 28); g.lineWidth = 7; g.strokeStyle = COL.teal; g.stroke() })
    const kk = rise(t, C.k1 + .15, .35), head = lerp(.12, .42, out(hold)); timeline(g, 130, 820, 1130, [{ k: .42, a: kk }], head)
    ;[['Scale', '135%'], ['Position', 'x 74  y 99'], ['Rotation', '−2°']].forEach(([n, v], i) => save(g, rise(t, C.k1 + .45 + i * .22, .4), () => { const x = 130 + i * 300; text(g, n, x, 1262, 34, { fill: COL.dim }); text(g, v, x, 1314, 44) }))
  })
  // the real workflow, on the learner's screen
  const b = win(t, 15.45, 39.75, .5, .35)
  if (b > 0) {
    const time = t < C.k3 ? 1.6 : t < C.k6 ? lerp(1.6, 0, move(t, C.k3, 1)) : t < kPlay ? lerp(0, 3, move(t, C.k6, 1.1)) : t < kPlay + 3.3 ? clamp(t - kPlay - .1, 0, 3) : clamp((t - C.k12 + .1) * 1.15, 0, 3)
    const mk = { s: lerp(1, P1.s, move(t, C.k7 + .2, 1)), x: P1.x * move(t, C.k8 + .1, 1), y: P1.y * move(t, C.k8 + .1, 1), r: P1.r * move(t, C.k9 + .1, 1) }
    const pose = t < kPlay ? mk : mix(P0, P1, t < C.k12 - .1 ? time / 3 : preset(2)(time / 3))
    const cam = cam1(t)
    save(g, b, () => {
      withCam(g, cam, () => phone(g, { time, sel: rise(t, kSel, .2), pose, keys: [{ t: 0, a: rise(t, kAdd, .3) }, { t: 3, a: rise(t, kAuto, .35) }] }))
      tap(g, cam, t, kSel, [420, 1424])
      callout(g, cam, t, C.k3 + .1, C.k4 - .35, [360, 1438], 'Playhead', { w: 26, h: 76, dim: .6 })
      callout(g, cam, t, C.k4 - .1, C.k5 - .1, AT.keyBtn, 'Add keyframe', { w: 40 }); tap(g, cam, t, kAdd, AT.keyBtn)
      callout(g, cam, t, C.k5, C.k6 - .1, [360, 1424], 'Starting keyframe', { w: 34, h: 40, dim: .6 })
      const c = ([x, y]) => toScreen(cam, [x, y])
      const two = (x, y, d, ang, al) => [-1, 1].forEach(q => { const [sx, sy] = c([x + q * d * Math.cos(ang), y + q * d * Math.sin(ang)]); touch(g, sx, sy, al, 1) })
      two(360, 640, lerp(60, 210, move(t, C.k7 + .2, 1)), -.8, win(t, C.k7 - .1, C.k8, .3, .2))
      { const k = move(t, C.k8 + .1, 1), [x, y] = c([270 + 144 * k, 500 + 194 * k]); touch(g, x, y, win(t, C.k8 - .05, C.k9 - .1, .2, .2), 1) }
      two(360, 640, 170, -.5 - .5 * move(t, C.k9 + .1, 1), win(t, C.k9 - .05, C.k9 + 1.5, .2, .3))
      callout(g, cam, t, C.k10 + .35, C.k11 - .1, [360, 1424], 'Added automatically', { w: 34, h: 40, dim: .6 })
      tap(g, cam, t, kPlay, AT.play)
    })
    const chips = [['Pinch: scale', C.k7], ['Drag: position', C.k8], ['Twist: rotation', C.k9]]; chips.forEach(([s, a2], i) => save(g, win(t, a2, chips[i + 1]?.[1] ?? C.k10 - .3, .25, .15), () => { rr(g, 330, 292, 420, 84, 42); g.fillStyle = COL.blue; g.fill(); text(g, s, 540, 349, 44, { align: 'center' }) }))
  }
  // spacing = speed
  const d = win(t, 39.55, 45.8, .45, .3)
  save(g, d, () => { g.translate(0, 55);
    const close = move(t, C.k13 + .35, .9), ks = [.06, .94], kf = [lerp(.06, .3, close), lerp(.94, .62, close)], u = ((t - 39.6) % 2.6) / 2.4, f = clamp(u)
    ;[[ks, 270, 'Far apart: slow'], [kf, 830, 'Close together: fast']].forEach(([[p, q], y, s], i) => {
      const e = clamp((f - p) / (q - p)), o = mix({ s: 1, x: 0, y: 0, r: 0 }, { s: 1.7, x: .14, y: .32, r: -.05 }, io(e))
      save(g, i ? .25 + .75 * rise(t, C.k13, .4) : 1, () => { shadowCard(g, 72, y, 430, 480); frameArt(g, ART, 72, y, 430, 480, o)
        const [x1, x2] = i ? ['Close together', 'Fast'] : ['Far apart', 'Slow']; text(g, x1, 552, y + 130, 46, { fill: COL.dim }); text(g, x2, 550, y + 215, 92, { font: 'Display' })
        timeline(g, 552, 450, y + 350, [{ k: p, a: 1 }, { k: q, a: 1 }], f) })
    })
  })
  header(g, t, 10, 1, 'Keyframes')
}

// ================= 2 MASKS 45-80 =================
const tPip = C.m4 + .45, tMask = C.m5 + .55
const cam2 = track([[0, 'low', 0], [tPip + .25, 'both', .7], [C.m5 - .75, 'low', .7], [tMask + .35, 'pic', .8]])
sfx('boom', 45); sfx('key', C.m1); sfx('slide', C.m3); sfx('tap', tPip); sfx('pop', tPip + .75); sfx('slide', C.m5 - .3); sfx('tap', tMask); sfx('pop', C.m6); sfx('flip', C.m9 + .1); sfx('flip', C.m9 + 2.4); sfx('key', C.m11); sfx('key', C.m12); sfx('tap', C.m13); sfx('reveal', C.m13 + .35); sfx('reveal', 76.75); fast(56.3, 57)
fast(C.m5 - .35, C.m5 + .3)
const LAY = [500, 625]                                                // the PIP layer inside the 720x900 preview
function layer(g, t, w, h) {                                          // base clip + masked PIP layer, live
  art(g, NIGHT, w, h, {})
  const k = back(seg(t, tPip + .7, tPip + 1.15)); if (t < tPip + .7) return
  const mk = rise(t, C.m6 + .05, .5), drag = move(t, C.m7 + .1, 1), size = move(t, C.m8 + .1, .8), rev = move(t, C.m9 + .1, .5) - move(t, C.m9 + 2.4, .5)
  const cx = lerp(95, -10, drag), cy = lerp(150, -70, drag), r = lerp(130, 215, size)
  g.save(); g.scale(k, k)
  const pic = () => art(g, ART, ...LAY, {})
  const box = () => g.rect(-LAY[0] / 2, -LAY[1] / 2, ...LAY)
  g.save(); g.beginPath(); box(); g.clip()
  save(g, 1 - Math.min(1, mk), pic)
  save(g, mk * (1 - rev), () => { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); pic() })
  save(g, mk * rev, () => { g.beginPath(); box(); g.arc(cx, cy, r, 0, 7); g.clip('evenodd'); pic() })
  g.restore()
  save(g, mk, () => { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke() })
  g.lineWidth = 3; g.setLineDash([10, 8]); g.strokeStyle = 'rgba(255,255,255,.8)'; g.strokeRect(-LAY[0] / 2, -LAY[1] / 2, ...LAY); g.setLineDash([]); g.restore()
  const al = win(t, C.m7 - .1, C.m8 - .05, .2, .15); touch(g, cx, cy, al, 1)
  const a2 = win(t, C.m8 - .05, C.m8 + 1.3, .2, .3); [-1, 1].forEach(q => touch(g, cx + q * r * .72, cy - q * r * .72, a2, 1))
}
const RL = 330                                                        // mask radius when the layer is at 100%
function reveal(g, w, h, s) {                                         // same masked layer, only its scale is keyframed
  art(g, NIGHT, w, h, { s: 1.02 }); g.save(); g.beginPath(); g.arc(0, 0, RL * s, 0, 7); g.clip(); art(g, ART, 720, 900, { s, y: .05 * s }); g.restore()
  g.beginPath(); g.arc(0, 0, RL * s, 0, 7); g.lineWidth = 6; g.shadowColor = COL.blue; g.shadowBlur = 40; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke(); g.shadowColor = 'transparent'
}
let checker
function checks(g, x, y, w, h) { if (!checker) { const [c, q] = L.canvas(64, 64); q.fillStyle = '#1b1f31'; q.fillRect(0, 0, 64, 64); q.fillStyle = '#252a41'; q.fillRect(0, 0, 32, 32); q.fillRect(32, 32, 32, 32); checker = c } g.fillStyle = g.createPattern(checker, 'repeat'); rr(g, x, y, w, h, 28); g.fill() }
function chapter2(g, t) {
  L.backdrop(g, t); card(g, t, 45, 2, 'MASKS')
  const a = win(t, 46.3, 51.75, .4, .35)
  save(g, a, () => { g.translate(0, 55);
    const x = 150, y = 270, w = 780, h = 975, gone = move(t, C.m3, .9), k = back(seg(t, C.m1 - .1, C.m1 + .45)), th = Math.max(0, t - C.m3 - .7)
    const cx = 540 + 110 * Math.sin(th * 1.25), cy = 660 - 70 * Math.sin(th * 1.9), r = 265 * Math.max(0, k)
    shadowCard(g, x, y, w, h); checks(g, x, y, w, h); save(g, 1 - gone, () => frameArt(g, ART, x, y, w, h, {}))
    save(g, .5 * rise(t, C.m2, .4) * (1 - gone), () => { rr(g, x, y, w, h, 28); g.fillStyle = '#05060c'; g.fill() })
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); frameArt(g, ART, x, y, w, h, {}); g.restore()
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.lineWidth = 7; g.strokeStyle = '#fff'; g.shadowColor = COL.blue; g.shadowBlur = 40; g.stroke(); g.shadowColor = 'transparent'
    save(g, win(t, C.m2, C.m3 - .1, .3, .2), () => text(g, 'Inside: visible', 540, 1010, 50, { align: 'center' }))
    save(g, rise(t, C.m3 + .35, .4), () => text(g, 'Outside: hidden', 540, 1170, 50, { align: 'center' }))
  })
  const b = win(t, 51.5, 67.6, .5, .35)
  if (b > 0) {
    const cam = cam2(t)
    save(g, b, () => {
      withCam(g, cam, () => phone(g, { time: 0, sel: 1 - rise(t, tPip + .7, .3), clip: NIGHT, swipe: move(t, C.m5 - .35, .65), preview: (q, w, h) => layer(q, t, w, h) }))
      callout(g, cam, t, C.m4 - .45, tPip + .4, [329, 1303], 'Add a layer with PIP', { w: 56, h: 52 }); tap(g, cam, t, tPip, AT.pip)
      callout(g, cam, t, C.m5 + .05, tMask + .5, [342, 1303], 'Mask', { w: 56, h: 52 }); tap(g, cam, t, tMask, AT.mask)
    })
    save(g, win(t, tPip + .8, C.m5 - .7, .3, .25), () => note(g, 'Selected layer', 330, 1))
    const ch = [['Circle mask', C.m6], ['Drag to position', C.m7], ['Resize', C.m8], ['Reverse mask', C.m9 + .1]]
    ch.forEach(([s, q], i) => save(g, win(t, q, ch[i + 1]?.[1] ?? 67.3, .25, .15), () => { g.font = '44px Body'; const w = g.measureText(s).width + 90; rr(g, 540 - w / 2, 292, w, 84, 42); g.fillStyle = COL.blue; g.fill(); text(g, s, 540, 349, 44, { align: 'center' }) }))
    note(g, 'Mask panel layout varies by app version', 1440, win(t, tMask + 1, 67.3, .4, .3))
  }
  const c = win(t, 67.35, 80.8, .45, .1)
  if (c > 0) save(g, c, () => {
    const full = move(t, 76.1, .7), pl = clamp((t - C.m13 - .3) / 2.1), ed = t < C.m13 ? move(t, C.m12 - .1, .9) : t < 76.1 ? preset(2)(pl) : 0
    const x = lerp(200, 0, full), y = lerp(310, 0, full), w = lerp(680, W, full), h = lerp(850, H, full), s0 = .3
    const s = t < 76.1 ? lerp(s0, 1.75, ed) : lerp(lerp(1.75, .28, move(t, 76.05, .6)), 3.6, preset(2)(seg(t, 76.75, 79.1)))
    shadowCard(g, x, y, w, h, 28 * (1 - full)); g.save(); rr(g, x, y, w, h, 28 * (1 - full)); g.clip(); g.translate(x + w / 2, y + h / 2); reveal(g, w, h, s); g.restore()
    save(g, 1 - full, () => {
      const head = t < C.m13 ? lerp(.08, .92, move(t, C.m12 - .1, .7)) : lerp(.08, .92, pl)
      timeline(g, 130, 820, 1265, [{ k: .08, a: rise(t, C.m11, .35) }, { k: .92, a: rise(t, C.m12 + .3, .35) }], head)
      save(g, rise(t, C.m11 + .1, .3), () => text(g, 'Small', 196, 1385, 48, { align: 'center' })); save(g, rise(t, C.m12 + .4, .3), () => text(g, 'Huge', 884, 1385, 48, { align: 'center' }))
    })
    save(g, full * .8, () => { const q = g.createLinearGradient(0, 0, 0, 330); q.addColorStop(0, 'rgba(7,8,15,.85)'); q.addColorStop(1, 'rgba(7,8,15,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 330) })
  })
  header(g, t, 45, 2, 'Masks')
}
fast(76.05, 77)

// ================= 3 GRAPHS 80-110 =================
const cam3 = track([[0, 'ease', 0], [84.35, 'ease', .01]])
const PICK = [[C.g3 - .1, 0, 'Linear', 'One constant speed'], [C.g4, 5, 'Ease in', 'Slow start, fast finish'], [C.g6, 6, 'Ease out', 'Fast start, soft landing'], [C.g8 - .05, 2, 'Ease in + out', 'Soft at both ends'], [C.g9, 7, 'Overshoot', 'Goes past, then settles'], [C.g9 + 1.6, 9, 'Bounce', 'Several small rebounds'], [C.g10, 2, 'Ease in + out', 'Soft at both ends']]
sfx('boom', 80); PICK.forEach(p => sfx('tap', p[0] + .12)); sfx('tap', C.g11 + .1); sfx('chime', C.g11 + .2); sfx('whoosh', 107.1); fast(107.0, 107.5)
function dots(g, y, f, u, col, label) {
  text(g, label, 130, y - 96, 46); g.fillStyle = '#2a2f4a'; rr(g, 130, y - 4, 820, 8, 4); g.fill()
  for (let i = 0; i <= 14; i++) if (i / 14 <= u) { g.beginPath(); g.arc(130 + 820 * f(i / 14), y, 13, 0, 7); g.fillStyle = col; save(g, .55, () => g.fill()) }
  tri(g, 130, y + 62, 1.8, '#fff'); tri(g, 950, y + 62, 1.8, '#fff')
  g.beginPath(); g.arc(130 + 820 * f(u), y, 34, 0, 7); g.fillStyle = '#fff'; g.shadowColor = col; g.shadowBlur = 40; g.fill(); g.shadowColor = 'transparent'
}
function chapter3(g, t) {
  L.backdrop(g, t); card(g, t, 80, 3, 'GRAPHS')
  save(g, win(t, 81.35, 84.5, .4, .25), () => { g.translate(0, 55); const u = loop(t, 81.7, 1.9, .9); dots(g, 560, k => k, u, COL.blue, 'Constant speed'); dots(g, 900, preset(2), u, COL.violet, 'Eased speed'); save(g, rise(t, C.g1 + .9, .4), () => text(g, 'Same two keyframes', 540, 1140, 56, { align: 'center' })) })
  const b = win(t, 84.45, 107.5, .5, .4)
  if (b > 0) {
    const i = PICK.findLastIndex(p => t >= p[0] + .12), cur = PICK[Math.max(0, i)], [at, id, name, sub] = cur, sel = id, u = loop(t, at + .2, id > 6 ? 1.35 : 1.25, .4), f = preset(id), cam = cam3(t)
    save(g, b, () => {
      withCam(g, cam, () => phone(g, { mode: 'ease', sel, tick: t }))
      // our annotation card floats over the preview area; the panel below stays untouched
      const q = g.createLinearGradient(0, 765, 0, 835); q.addColorStop(0, 'rgba(7,8,15,1)'); q.addColorStop(1, 'rgba(7,8,15,0)'); g.fillStyle = COL.bg; g.fillRect(0, 0, W, 766); g.fillStyle = q; g.fillRect(0, 765, W, 72)
      const intro = rise(t, C.g3 - .3, .5)
      save(g, 1 - seg(t, C.g3 - .55, C.g3 - .32), () => { text(g, 'The Ease panel', 540, 500, 92, { font: 'Display', align: 'center' }); text(g, 'Ten ready-made speed curves', 540, 580, 46, { align: 'center', fill: COL.dim }) })
      save(g, intro, () => {
        const pop = rise(t, at + .1, .3)
        text(g, name, 72, 338, Math.min(66, fit(g, name, 480)), { font: 'Display' }); text(g, sub, 72, 392, 37, { fill: '#c3c9dd' })
        const gx = 118, gy = 492, gw = 392, gh = 200
        g.strokeStyle = '#262c47'; g.lineWidth = 2; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(gx + gw * k / 4, gy); g.lineTo(gx + gw * k / 4, gy + gh); g.moveTo(gx, gy + gh * k / 4); g.lineTo(gx + gw, gy + gh * k / 4); g.stroke() }
        g.strokeStyle = COL.blue; g.lineWidth = 10; g.lineJoin = 'round'; g.shadowColor = COL.blue; g.shadowBlur = 24; curvePath(g, f, gx, gy, gw, gh, pop); g.stroke(); g.shadowColor = 'transparent'
        const v = f(u); g.setLineDash([8, 8]); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(gx + gw * u, gy + gh); g.lineTo(gx + gw * u, gy + gh - gh * v); g.stroke(); g.setLineDash([])
        g.beginPath(); g.arc(gx + gw * u, gy + gh - gh * v, 17, 0, 7); g.fillStyle = '#fff'; g.fill()
        text(g, 'time', gx + gw, gy + gh + 42, 32, { align: 'right', fill: COL.dim }); g.save(); g.translate(gx - 18, gy + gh); g.rotate(-Math.PI / 2); text(g, 'movement', 0, 0, 32, { fill: COL.dim }); g.restore()
        shadowCard(g, 580, 278, 428, 472); frameArt(g, ART, 580, 278, 428, 472, { s: 1 + .62 * v, x: .14 * v, y: .3 * v, r: -.05 * v })
      })
      const lab = (a, z, k) => { const [x, y] = tile(k); callout(g, cam, t, a, z, [x + 46, y + 46], '', { w: 56, dim: 0, up: k < 5 ? -1 : 1 }) }
      PICK.forEach((p, j) => { const [x, y] = tile(p[1]), [sx, sy] = toScreen(cam, [x + 46, y + 46]), e = PICK[j + 1]?.[0] ?? 107, k = win(t, p[0], e, .25, .15)
        save(g, k, () => { const z = 62 * cam[2] * lerp(1.4, 1, rise(t, p[0], .4)); g.lineWidth = 7; g.strokeStyle = COL.blue; g.shadowColor = COL.blue; g.shadowBlur = 30; rr(g, sx - z, sy - z, 2 * z, 2 * z, 34); g.stroke() }); tap(g, cam, t, p[0] + .12, [x + 46, y + 46]) })
      callout(g, cam, t, C.g11 - .3, 107.2, AT.tick, 'Apply', { w: 36, dim: .6, up: -1 }); tap(g, cam, t, C.g11 + .1, AT.tick)
    })
  }
  save(g, win(t, 107.1, 110.8, .4, .1), () => { g.translate(0, 55);
    const u = loop(t, 107.5, 1.15, .25)
    ;[['Linear', 0, 72, COL.dim], ['Eased', 2, 554, '#fff']].forEach(([s, id, x, col]) => { const v = preset(id)(u); shadowCard(g, x, 290, 454, 800); frameArt(g, ART, x, 290, 454, 800, { s: 1 + .7 * v, x: .2 * v, y: .5 * v, r: -.05 * v }); text(g, s, x + 227, 1182, 64, { font: 'Display', align: 'center', fill: col })
      g.strokeStyle = id ? COL.blue : '#5a607c'; g.lineWidth = 9; g.lineCap = 'round'; curvePath(g, preset(id), x + 127, 1225, 200, 110); g.stroke(); g.lineCap = 'butt'; g.beginPath(); g.arc(x + 127 + 200 * u, 1335 - 110 * v, 14, 0, 7); g.fillStyle = '#fff'; g.fill() })
  })
  header(g, t, 80, 3, 'Graphs')
}

// ================= OUTRO 110-120 =================
sfx('boom', 110); ['o1', 'o2', 'o3'].forEach(k => sfx('key', C[k])); sfx('whoosh', 114.7); sfx('whoosh', 117.35); sfx('chime', 118); fast(114.6, 115.4); fast(117.3, 118.2)
const END = LINES.at(-1)
function outro(g, t) {
  L.backdrop(g, t)
  save(g, win(t, 110.1, 115, .2, .35), () => { g.translate(0, 55);
    const ph = t < C.o2 - .1 ? 0 : t < C.o3 - .1 ? 1 : 2, at = [C.o1, C.o2, C.o3][ph], u = clamp((t - at) / 1.05), v = ph === 0 ? u : preset(2)(u)
    const X = 140, Y = 300, w = 800, h = 1000; shadowCard(g, X, Y, w, h, 34)
    g.save(); rr(g, X, Y, w, h, 34); g.clip(); g.translate(540, 800)
    if (ph === 0) art(g, ART, w, h, mix(P0, P1, io(u))); if (ph === 1) reveal(g, w, h, lerp(.3, 2.2, v))
    if (ph === 2) { art(g, ART, w, h, { s: lerp(2.2, 1.05, preset(6)(clamp((t - at) / 1.8))), x: 0, y: .1 }); g.fillStyle = 'rgba(7,8,20,.35)'; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = '#fff'; g.lineWidth = 16; g.lineCap = 'round'; g.shadowColor = COL.blue; g.shadowBlur = 40; curvePath(g, preset(2), -260, -230, 520, 460, clamp((t - at) / .9)); g.stroke(); g.lineCap = 'butt' }
    g.restore()
    if (ph === 0) timeline(g, 220, 640, 1210, [{ k: .06, a: 1 }, { k: .94, a: 1 }], lerp(.06, .94, u))
  })
  const e = win(t, 114.7, 117.75, .3, .4), z = 1 + .3 * io(seg(t, 117.3, 117.8)) + .015 * (t - 115)
  save(g, e, () => {
    g.save(); g.translate(540, 860); g.scale(z, z); g.translate(-540, -860)
    const rows = [['NOW GO', END[0][1]], ['CREATE', END[2][1]], ['SOMETHING', END[3][1]], ['AMAZING.', END[4][1]]]; let y = 440
    rows.forEach(([s, a], i) => { const size = fit(g, s, 916), hh = size * .74, k = rise(t, a - .06, .5); g.save(); g.beginPath(); g.rect(0, y - 8, W, hh + 16); g.clip(); text(g, s, 82 - size * .02, y + hh + (1 - k) * (hh + 40), size, { font: 'Display', fill: i === 3 ? '#5c95ff' : '#fff' }); g.restore(); y += hh + 36 }); g.restore()
  })
  save(g, rise(t, 117.45, .4), () => {                                // logo: circle mask + ease curve + keyframe
    const k = out(seg(t, 117.45, 118.3)), c = preset(2), R = 190 * back(seg(t, 117.45, 118.1)); g.save(); g.translate(540, 720); glow(g, 0, 0, 520, COL.blue, .45)
    g.beginPath(); g.arc(0, 0, Math.max(0, R), 0, 7); const q = g.createLinearGradient(-190, 190, 190, -190); q.addColorStop(0, COL.blue); q.addColorStop(1, COL.violet); g.fillStyle = q; g.fill(); g.save(); g.clip()
    g.strokeStyle = '#fff'; g.lineWidth = 26; g.lineCap = 'round'; const d = io(seg(t, 117.7, 118.45)); curvePath(g, c, -118, -100, 236, 200, d); g.stroke(); g.restore(); g.lineCap = 'butt'
    tri(g, -118 + 236 * d, 100 - 200 * c(d) - 4, 2.6 * k, '#fff', '#fff'); g.restore()
    const s = fit(g, 'MOTION LAB', 760), m = rise(t, 117.95, .6); g.save(); g.beginPath(); g.rect(0, 1000, W, s); g.clip(); text(g, 'MOTION LAB', 540, 1010 + s * .74 + (1 - m) * s, s, { font: 'Display', align: 'center' }); g.restore()
  })
  save(g, seg(t, 119.45, 119.95), () => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H) })
}

// ================= CAPTIONS =================
const TERMS = /^(keyframes?|masks?|graphs|easing|ease|in|out|linear|pip|circle|playhead|reverse|presets|scale|triangle|window|s|shape|zoom|drag|twist|pinch)$/
const PAIR = { in: 'ease', out: 'ease', shape: 's', s: 'the' }
const GROUPS = LINES.slice(0, -1).flatMap(l => {                      // short phrases, broken at punctuation
  const o = []; let cur = []
  l.forEach((w, i) => { cur.push({ s: w[0], a: w[1], b: w[2], hot: (n => TERMS.test(n) && (!PAIR[n] || (n === 's' ? w[0] === 'S' : l[i - 1]?.[0].toLowerCase() === PAIR[n])))(w[0].toLowerCase().replace(/[^a-z]/g, '')) })
    const len = cur.reduce((n, c) => n + c.s.length + 1, 0), next = l[i + 1]
    if (!next || /[.,?!]$/.test(w[0]) && (len > 8 || /[.?!]$/.test(w[0])) || len + next[0].length > 21) { o.push(cur); cur = [] } })
  return o
})
GROUPS.forEach((c, i) => { c.from = c[0].a - .04; c.to = Math.min(c.at(-1).b + .45, (GROUPS[i + 1]?.[0].a ?? 999) - .04) })
export const CAPY = 1560
function captions(g, t) {
  const c = GROUPS.find(c => t >= c.from && t < c.to); if (!c) return
  const size = 70, sp = 20; g.font = `${size}px Body`; const ws = c.map(w => g.measureText(w.s).width), tot = ws.reduce((a, b) => a + b) + sp * (c.length - 1), k = Math.min(1, 900 / tot)
  save(g, 1 - seg(t, c.to - .08, c.to), () => { g.save(); g.translate(540, CAPY); g.scale(k, k); let x = -tot / 2
    c.forEach((w, i) => { const a = seg(t, w.a - .04, w.a + .08); save(g, a, () => {
      const now = t < (c[i + 1]?.a ?? w.b + .1), z = lerp(.86, 1, out(a)); g.save(); g.translate(x + ws[i] / 2, 0); g.scale(z, z)
      if (w.hot) { rr(g, -ws[i] / 2 - 13, -66, ws[i] + 26, 90, 18); g.fillStyle = '#2464ea'; g.fill() }
      else { g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = 'rgba(5,6,12,.92)'; g.textAlign = 'center'; g.font = `${size}px Body`; g.strokeText(w.s, 0, 0) }
      text(g, w.s, 0, 0, size, { align: 'center', fill: now || w.hot ? '#fff' : '#b9c2de' }); g.restore() }); x += ws[i] + sp }); g.restore() })
}

// ================= COMPOSITE =================
const SC = [[0, intro], [10, chapter1], [45, chapter2], [80, chapter3], [110, outro]]
export const CUT = SC.slice(1).map(([b]) => b)
const wipe = [null,
  (g, k) => { const s = 95 * k ** 2.2 + .01; g.translate(540, 840); g.beginPath(); g.moveTo(-14 * s, -17 * s); g.lineTo(14 * s, -17 * s); g.lineTo(0, 13 * s); g.closePath(); g.translate(-540, -840) },     // keyframe
  (g, k) => { g.beginPath(); g.arc(540, 820, 1250 * io(k), 0, 7) },                                                                                                                                              // circle mask
  (g, k) => { const c = preset(2), y = 2900 * io(k); g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 40; i++) g.lineTo(W * i / 40, H + 60 - y + 900 * (1 - c(i / 40))); g.lineTo(W, 6000); g.lineTo(0, 6000); g.closePath() },   // ease curve
  (g, k) => { g.beginPath(); g.arc(540, 820, 1250 * io(k), 0, 7) }]
export function scene(g, t) {
  g.setTransform(1, 0, 0, 1, 0, 0)
  const i = SC.findLastIndex(s => t >= s[0]), k = i ? seg(t, SC[i][0], SC[i][0] + .8) : 1
  if (k < 1) { SC[i - 1][1](g, t); g.save(); wipe[i](g, k); g.save(); g.lineWidth = 16; g.strokeStyle = COL.ice; g.shadowColor = COL.blue; g.shadowBlur = 60; g.stroke(); g.restore(); g.clip(); SC[i][1](g, t); g.restore() } else SC[i][1](g, t)
  if (t < 114.8) save(g, 1 - win(t, 76.2, 80.4, .6, .4), () => { const q = g.createLinearGradient(0, 1400, 0, 1530); q.addColorStop(0, 'rgba(7,8,15,0)'); q.addColorStop(1, 'rgba(7,8,15,.985)'); g.fillStyle = q; g.fillRect(0, 1400, W, H - 1400) })
}
export function overlay(g, t) { g.setTransform(1, 0, 0, 1, 0, 0); captions(g, t) }
