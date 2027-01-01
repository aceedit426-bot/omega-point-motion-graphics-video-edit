import fs from 'fs'; import * as L from './lib.mjs'
const { W, H, C, LINES, S, TOTAL, COL, rec, edit, clamp, lerp, seg, out, io, rise, pop, move, win, track, clock, save, rr, text, width, scaled, glow, ripple, arrow, pill, pic, cy, mixPts, newLength, MAIN, REV, PRESET_FS, PRESET_SF, FLAT } = L
export const FAST = [], SFX = []
const sfx = (type, ...ts) => ts.forEach(t => SFX.push({ type, t }))
const say = id => LINES.find(l => l[0][1] >= S[id] - .01)[0][1]          // first spoken word of a section
const TITLES = { prep: ['STEP 1', 'LINE UP YOUR CLIPS'], curve: ['STEP 2', 'SHAPE THE SPEED CURVE'], dur: ['STEP 3', 'WATCH THE DURATION'], dup: ['STEP 4', 'DUPLICATE AND REVERSE'], flip: ['STEP 5', 'FLIP THE CURVE'], len: ['THE KEY RULE', 'MAIN LONGER, REVERSED SHORTER'], rep: ['STEP 6', 'SMOOTH IT AND REPEAT'], exp: ['STEP 7', 'CLEAN UP AND EXPORT'] }

// ---------- the recording: whole phone + a live magnified panel ----------
const PH = { x: 74, y: 138, w: 356, h: 789 }, SQ = { X: 490, Y: 138, W: 789, H: 789 }, WIDE = { X: 490, Y: 300, W: 1356, H: 560 }
function phone(g, n, lens, k = 1) {
  const im = rec(n); g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 60; g.shadowOffsetY = 22; rr(g, PH.x - 9, PH.y - 9, PH.w + 18, PH.h + 18, 38); g.fillStyle = '#23262f'; g.fill(); g.restore()
  rr(g, PH.x - 9, PH.y - 9, PH.w + 18, PH.h + 18, 38); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.22)'; g.stroke()
  g.save(); rr(g, PH.x, PH.y, PH.w, PH.h, 30); g.clip(); if (im) g.drawImage(im, PH.x, PH.y, PH.w, PH.h); g.restore()
  if (lens) save(g, k, () => {
    const q = PH.w / 792, h = lens.w * lens.H / lens.W, x = PH.x + (lens.cx - lens.w / 2) * q, y = PH.y + (lens.cy - h / 2) * q, w = lens.w * q
    const f = g.createLinearGradient(x + w, 0, lens.X, 0); f.addColorStop(0, 'rgba(255,255,255,.16)'); f.addColorStop(1, 'rgba(255,255,255,.03)')
    g.beginPath(); g.moveTo(x + w, y); g.lineTo(lens.X, lens.Y + 24); g.lineTo(lens.X, lens.Y + lens.H - 24); g.lineTo(x + w, y + h * q); g.closePath(); g.fillStyle = f; g.fill()
    rr(g, x + 1.5, y + 1.5, w - 3, h * q - 3, 10); g.lineWidth = 3; g.strokeStyle = COL.hot; g.stroke()
  })
}
function fixLens(l) { const h = l.w * l.H / l.W; return { ...l, cx: clamp(l.cx, l.w / 2, 792 - l.w / 2), cy: clamp(l.cy, h / 2, 1756 - h / 2), k: l.W / l.w } }
const P = (l, x, y) => [l.X + l.W / 2 + (x - l.cx) * l.k, l.Y + l.H / 2 + (y - l.cy) * l.k]
function panel(g, n, l) {
  const im = rec(n), h = l.w * l.H / l.W; g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 60; g.shadowOffsetY = 20; rr(g, l.X, l.Y, l.W, l.H, 30); g.fillStyle = '#242424'; g.fill(); g.restore()
  g.save(); rr(g, l.X, l.Y, l.W, l.H, 30); g.clip(); g.imageSmoothingQuality = 'high'; if (im) g.drawImage(im, l.cx - l.w / 2, l.cy - h / 2, l.w, h, l.X, l.Y, l.W, l.H); g.restore()
  rr(g, l.X, l.Y, l.W, l.H, 30); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.25)'; g.stroke()
}
/** Highlight ring on a control, with the rest of the panel dimmed, a ripple on the tap, and an arrowed label. dir = side the label sits on. */
function mark(g, l, t, a, b, [x, y, w, h], label, dir = 'up', o = {}) {
  const v = win(t, a, b, .35, .25); if (v <= 0) return; const [px, py] = P(l, x, y), sw = w * l.k, sh = h * l.k, e = lerp(1.5, 1, out(seg(t, a, a + .45))), col = o.col ?? COL.hot, r = o.r ?? 18, gap = o.gap ?? 92
  if (!o.nodim) save(g, v * .5, () => { g.beginPath(); g.roundRect(l.X, l.Y, l.W, l.H, 30); g.roundRect(px - sw / 2, py - sh / 2, sw, sh, r); g.fillStyle = '#05060a'; g.fill('evenodd') })
  save(g, v, () => {
    const q = 1 + .012 * Math.sin((t - a) * 7); g.save(); g.shadowColor = col; g.shadowBlur = 26; rr(g, px - sw * e * q / 2, py - sh * e * q / 2, sw * e * q, sh * e * q, r); g.lineWidth = 6; g.strokeStyle = col; g.stroke(); g.restore()
    if (o.tap) ripple(g, px, py, t, o.tap, '#fff')
    if (!label) return
    const k = rise(t, a + .12, .4), [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir], sz = o.size ?? 34, lw = width(g, label, sz, 'Display', 1) + sz * 1.3
    const ex = px + dx * (sw / 2 + 14), ey = py + dy * (sh / 2 + 14); let lx = ex + dx * (gap * .78 + (dx ? lw / 2 : 0)), ly = ey + dy * (gap * .78 + sz * .87); lx = dx ? lx : clamp(lx, l.X + lw / 2 + 14, l.X + l.W - lw / 2 - 14)
    save(g, k, () => { arrow(g, dx ? lx - dx * lw / 2 : ex, dy ? ly - dy * sz * .87 : ey, ex, ey, col, k); pill(g, label, lx, ly, sz, { bg: col, fill: o.ink }) })
  })
}
function header(g, t, a, id) { const [n, s] = TITLES[id], k = rise(t, a, .6); save(g, k, () => { const x = 74 - 40 * (1 - k); const w = width(g, n, 24, 'Display', 2) + 32; rr(g, x, 54, w, 46, 12); g.fillStyle = COL.hot; g.fill(); text(g, n, x + 16, 86, 24, { font: 'Display', ls: 2, fill: '#0b0c12' }); text(g, s, x + w + 22, 90, 36, { font: 'Display', ls: 1 }) }) }
function card(g, x, y, w, h, a = .78) { g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; g.shadowOffsetY = 14; rr(g, x, y, w, h, 26); g.fillStyle = `rgba(18,21,31,${a})`; g.fill(); g.restore(); rr(g, x, y, w, h, 26); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.13)'; g.stroke() }
function graph(g, x, y, w, h, p, col, o = {}) {
  save(g, .9, () => { g.lineWidth = 2; for (const [v, s] of [[1, '10x'], [.5, '1x'], [0, '0.2x']]) { g.strokeStyle = v === .5 ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(x, y + h - v * h); g.lineTo(x + w, y + h - v * h); g.stroke(); if (!o.bare) text(g, s, x - 12, y + h - v * h + 8, 22, { align: 'right', fill: COL.dim, font: 'UI' }) } })
  const to = o.to ?? 1, N = 90, path = () => { g.beginPath(); for (let i = 0; i <= N * to; i++) g[i ? 'lineTo' : 'moveTo'](x + i / N * w, y + h - cy(p, i / N) * h) }
  path(); g.lineTo(x + Math.floor(N * to) / N * w, y + h); g.lineTo(x, y + h); g.closePath(); const f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, col + '66'); f.addColorStop(1, col + '08'); g.fillStyle = f; g.fill()
  g.save(); g.shadowColor = col; g.shadowBlur = 18; path(); g.lineWidth = o.lw ?? 7; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = col; g.stroke(); g.restore()
  if (o.pts) for (const [i, q] of p.entries()) { const hot = o.hot === i; g.beginPath(); g.arc(x + q[0] * w, y + h - cy(p, q[0]) * h, hot ? 17 : 12, 0, 7); g.fillStyle = hot ? COL.hot : '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = col; g.stroke() }
  if (o.dot != null) for (let j = 8; j >= 0; j--) { const q = clamp(o.dot - j * .012); save(g, j ? .1 : 1, () => { g.beginPath(); g.arc(x + q * w, y + h - cy(p, q) * h, 13, 0, 7); g.fillStyle = '#fff'; g.fill() }) }
}
/** The finished edit (30 fps frames). Each shot: [first frame, where the reversed clip starts, end]. */
const SHOTS = [[63, 78, 85], [85, 98, 105], [105, 120, 127], [127, 141, 149], [149, 164, 171]]
const KICK = SHOTS[0], fwd = k => KICK[0] + clamp(k) * (KICK[1] - KICK[0]), bwd = k => KICK[1] + clamp(k) * (KICK[2] - 1 - KICK[1])
const cues = (type, ...names) => sfx(type, ...names.map(n => C[n]))

const HAND = JSON.parse(fs.readFileSync(new URL('build/handles.json', import.meta.url)))
/** Measured position of a handle or clip edge in recording frame n (see handles.py), so rings follow the real finger. */
const H_ = (name, n) => { const h = HAND[name]; return h.v[clamp(n - h.from, 0, h.v.length - 1)] }
const SC = {}
// ---------- intro ----------
const T1 = LINES[1][0][1] - .25
sfx('whoosh', .05, T1 - .1); sfx('reveal', C.a1 - .9); sfx('flip', C.a2 - .05); sfx('boom', T1 + .1); FAST.push([T1 - .3, T1 + .7])
SC.intro = (g, t) => {
  const A = C.a1 - .1, B = C.a2 - .05
  const n = t < A ? 63 + t * 30 : t < B ? fwd(out(seg(t, A, B - .15)) * .999) : t < T1 ? bwd(io(seg(t, B, B + .75))) : 85 + (t - T1) * 30 % 86
  const im = edit(Math.floor(n)); L.blurred(g, im, t < T1 ? .45 : .72)
  const z = 1 + .03 * seg(t, 0, T1) + .05 * seg(t, A, B), q = move(t, T1 - .3, .6)
  if (q < 1) { g.save(); g.translate(W / 2, H / 2 - q * 1150); g.scale(z, z); g.rotate(q * -.05); pic(g, im, -400, -500, 800, 1000, 30); g.restore() }
  for (const [s, a, b, col, d] of [['FORWARD', A, B, COL.main, 1], ['REVERSE', B, T1 - .2, COL.rev, -1]]) { const v = win(t, a, b, .25, .15); save(g, v, () => { const x = d > 0 ? 262 : 1658; scaled(g, x, 500, lerp(.7, 1, pop(t, a, .4)), () => { text(g, s, x, 500, 62, { font: 'Display', align: 'center', fill: col, ls: 1 }); const o = ((t * 1.6) % 1) * 30 * d; for (let i = -1; i < 2; i++) save(g, .35 + .3 * (i * d + 1), () => { g.beginPath(); const cx = x + i * 62 + o; g.moveTo(cx - 20 * d, 540); g.lineTo(cx + 18 * d, 570); g.lineTo(cx - 20 * d, 600); g.closePath(); g.fillStyle = col; g.fill() }) }) }) }
  const k = t - T1; if (k > -.1) {
    const ln = (s, y, size, a, fill, x0) => { const e = out(seg(k, a, a + .55)); save(g, e, () => text(g, s, W / 2 + x0 * (1 - e), y, size, { font: 'Display', align: 'center', fill, ls: 2 })) }
    ln('HOW TO CREATE A', 370, 84, 0, '#fff', -500); ln('REVERSE EDIT', 560, 184, .1, COL.hot, 600); ln('IN INSHOT', 700, 110, .22, '#fff', -500)
    const u = io(seg(k, .4, 1.1)); g.fillStyle = COL.main; g.fillRect(W / 2 - 300 * u, 790, 300 * u, 10); g.fillStyle = COL.rev; g.fillRect(W / 2, 790, 300 * u, 10)
  }
}
// ---------- the idea ----------
const J = C.b4 - .1; sfx('pop', C.b1, C.b2, C.b3); sfx('whoosh', J - .1); sfx('chime', J + .7); FAST.push([J, J + .8], [C.b1 - .15, C.b1 + .55])
SC.idea = (g, t, a) => {
  const u = move(t, C.b1 - .15, .7), j = move(t, J, .8), loop = (x, run, hold) => clamp((Math.max(0, x) % (run + hold)) / run)
  const km = t < J ? (t < C.b2 ? 0 : loop(t - C.b2, 1.5, .5)) : loop(t - J - .8, 1.9, .5) / .62, kr = t < J ? (t < C.b3 ? 1 : loop(t - C.b3, 1.1, .6)) : (loop(t - J - .8, 1.9, .5) - .62) / .38
  const im = (k, c, d, x, name, col, sub, p, dot) => {
    const v = rise(t, c, .5); save(g, v, () => { g.save(); g.translate(x, 130 * (1 - u)); scaled(g, 0, 380, lerp(1.4, 1, u), () => scaled(g, 0, 500, lerp(.8, 1, pop(t, c, .55)), () => {
      if (d > 0 || u > .5) text(g, u < .5 ? 'ONE CLIP' : name, 0, 138, 42, { font: 'Display', align: 'center', fill: col, ls: 1 }); pic(g, edit(Math.floor(k)), -230, 165, 460, 430, 24, col)
      if (u > .5) pill(g, sub, 0, 580, 30, { bg: col, fill: '#fff' }); const gq = move(t, C.b1 + .3, .9); if (gq > 0) graph(g, -230, 660, 460, 200, p, col, { bare: true, to: gq, dot: gq >= 1 && dot >= 0 && dot <= 1 ? dot : null })
    })); g.restore() })
  }
  const gap = lerp(330 * u, 233, j)
  if (u > 0) im(bwd(clamp(kr)), C.b1 - .15, -1, W / 2 + gap, 'REVERSED CLIP', COL.rev, t < C.b3 ? 'COPY 2' : 'SLOW TO FAST', REV, kr)
  im(t < C.b1 ? fwd(seg(t, a, a + 1.4)) : fwd(clamp(km)), a + .05, 1, W / 2 - gap, 'MAIN CLIP', COL.main, t < C.b2 ? 'COPY 1' : 'FAST TO SLOW', MAIN, km)
  const v = rise(t, J + .8, .4); save(g, v, () => { g.setLineDash([10, 10]); g.strokeStyle = COL.hot; g.lineWidth = 5; g.beginPath(); g.moveTo(W / 2, 150); g.lineTo(W / 2, 880); g.stroke(); g.setLineDash([]); pill(g, 'THEY MEET IN SLOW MOTION', W / 2, 890, 32) })
}
// ---------- step 1: dots ----------
cues('pop', 'c1', 'c3'); cues('slide', 'c2'); sfx('chime', C.c2 + 2.6)
SC.prep = (g, t) => {
  const D = C.c2, n = t < D - .8 ? 990 : t < C.c3 - .5 ? clock(t, [[D - .8, 24.9], [D, 25.15], [D + 1.2, 25.5], [D + 2.6, 26.08], [D + 3, 26.1]]) : 990
  const l = fixLens({ ...WIDE, ...track(t, [[0, { cx: 396, cy: 1560, w: 792 }], [C.c1 - .7, { cx: 560, cy: 1590, w: 464 }], [D - .9, { cx: 470, cy: 1590, w: 560 }], [C.c3 - .6, { cx: 560, cy: 1580, w: 464 }]]) })
  phone(g, n, l); panel(g, n, l)
  for (const x of [394, 770]) mark(g, l, t, C.c1 + (x > 500 ? .25 : 0), D - .9, [x, 1624, 26, 26], x > 500 ? 'CUT LANDS ON THE DOT' : 'DOT', 'down', { nodim: true, r: 60, gap: 60, size: 30 })
  mark(g, l, t, D + .1, D + 1.9, [(485 + H_('over', n)) / 2, 1563, Math.max(20, H_('over', n) - 485), 104], 'TOO LONG', 'up', { nodim: true, gap: 46, size: 30 }); mark(g, l, t, D + 2.5, C.c3 - .6, [486, 1624, 28, 28], 'BACK ON THE DOT', 'down', { nodim: true, r: 60, gap: 60, size: 30, col: '#45e39a' })
  mark(g, l, t, C.c3, 99, [747, 1534, 44, 32], '0.7 SECONDS', 'left', { gap: 80 })
  const q = rise(t, say('prep'), .6); save(g, q, () => { text(g, 'Music markers', 490, 200, 46, { font: 'Display', fill: '#fff' }); text(g, 'The purple line is the music track. Cuts on dots stay on beat.', 492, 254, 32, { fill: COL.dim }) })
}
// ---------- steps 2, 3, 5: the curve ----------
const R_CURVE = [[0, 41.1], [C.d1 - .3, 42.1], [C.d1 + .1, 42.5], [C.d1 + .9, 43.2], [C.d2 + .25, 43.95], [C.d3 - .2, 45.1], [C.d3 + .2, 45.45], [C.d4, 46.6], [C.d4 + .4, 47.0], [C.d4 + 1.6, 48.4], [C.d5, 49.38], [C.d5 + 1.4, 49.72], [C.d5 + 2.2, 50.3], [C.d6 - .2, 50.85], [C.d6 + .1, 50.93], [C.d6 + 1.7, 51.45], [C.d6 + 3, 54.5]]
const curveLens = (t, ks) => fixLens({ ...SQ, ...track(t, [[0, { cx: 396, cy: 1330, w: 792 }], ...ks]) })
sfx('tap', C.d1 + .05, C.d2 + .05, C.d3 + .05, C.d4 + .15); sfx('slide', C.d5 + .2, C.d6 + .1); sfx('chime', C.d6 + 2.6)
function side(g, t, a, title, p, col, hot, chips) {
  const v = rise(t, a, .6); save(g, v, () => { g.save(); g.translate(60 * (1 - v), 0); card(g, 1326, 138, 520, 789); text(g, title, 1586, 212, 42, { font: 'Display', align: 'center', fill: col, ls: 1 }); graph(g, 1410, 270, 390, 330, p, col, { pts: true, hot }); text(g, 'start', 1410, 642, 24, { fill: COL.dim }); text(g, 'end', 1800, 642, 24, { fill: COL.dim, align: 'right' }); chips(); g.restore() })
}
const chip = (g, t, a, x, y, w, k, val, col) => save(g, rise(t, a, .4), () => scaled(g, x + w / 2, y + 60, lerp(.85, 1, pop(t, a, .45)), () => { rr(g, x, y, w, 190, 20); g.fillStyle = 'rgba(255,255,255,.06)'; g.fill(); text(g, k, x + w / 2, y + 52, 24, { align: 'center', fill: COL.dim }); text(g, val, x + w / 2, y + 132, 62, { font: 'Display', align: 'center', fill: col }) }))
SC.curve = (g, t) => {
  const n = clock(t, R_CURVE), yE = t < C.d5 ? 1237 : n > 1515 ? 1422 : H_('mainEnd', n), m0 = H_('mainMid', n), xM = t < C.d6 - .1 || m0 > 700 ? 327 : m0, l = curveLens(t, [[C.d1 - 1.1, { cx: 450, cy: 1480, w: 560 }], [C.d1 + .45, { cx: 396, cy: 1330, w: 792 }], [C.d4 - .7, { cx: 560, cy: 1300, w: 600 }, .7], [C.d4 + .6, { cx: 396, cy: 1330, w: 792 }]])
  phone(g, n, l); panel(g, n, l)
  mark(g, l, t, C.d1 - .35, C.d1 + .6, [487, 1425, 104, 124], 'TAP SPEED', 'up', { tap: C.d1 + .05 }); mark(g, l, t, C.d2 - .2, C.d2 + .4, [499, 1218, 204, 78], 'CURVE', 'up', { tap: C.d2 + .05 }); mark(g, l, t, C.d3 - .25, C.d3 + .6, [693, 1630, 118, 130], 'PRESET', 'left', { tap: C.d3 + .05 })
  mark(g, l, t, C.d4 - .25, C.d4 + .5, [705, 1488, 92, 78], 'LAST ONE', 'left', { tap: C.d4 + .15 })
  mark(g, l, t, C.d5 - .1, C.d6 - .9, [744, yE, 74, 74], 'PULL DOWN', 'left', { nodim: true, r: 60 })
  mark(g, l, t, C.d6, 999, [xM, 1146, 74, 74], 'DRAG RIGHT', 'down', { nodim: true, r: 60, gap: 60 })
  const k4 = move(t, C.d4 + .15, .6), k5 = (yE - 1237) / 185, k6 = (xM - 327) / (47 + .71 * 697 - 327)
  let p = k5 > 0 ? mixPts(PRESET_FS, [[0, 5], [.4, 5], [1, .2]], k5) : mixPts(FLAT, PRESET_FS, k4); if (k6 > 0) p = mixPts([[0, 5], [.4, 5], [1, .2]], MAIN, k6)
  side(g, t, S.curve + 1.3, t < C.d4 ? 'SPEED CURVE' : 'FAST TO SLOW', p, COL.main, t > C.d6 ? 1 : t > C.d5 ? 2 : -1, () => { chip(g, t, C.d6 + .6, 1362, 700, 215, 'middle point', '4-5x', COL.main); chip(g, t, C.d5 + 1.6, 1595, 700, 215, 'last point', '0.2x', COL.main) })
}
// ---------- step 3: the duration readout ----------
sfx('tap', C.e1, C.e1 + .45, C.e1 + .9); cues('pop', 'e2', 'e3', 'e6'); cues('slide', 'e4'); cues('key', 'e5'); sfx('boom', C.e1)
const R_DUR = [[0, 55.1], [C.e1 - .2, 55.5], [C.e1 + 2.6, 57.9], [C.e2 - .5, 57.95], [C.e2 - .5, 55.3], [C.e4 - .6, 55.3], [C.e4 - .6, 72.4], [C.e4 + .6, 73.3], [C.e4 + 2.6, 74.8], [C.e5 - .5, 76.9], [C.e5, 77], [999, 77]]
SC.dur = (g, t) => {
  const n = clock(t, R_DUR), E = t >= C.e6 - .9, l = fixLens({ ...SQ, W: 660, ...track(t, [[0, { cx: 396, cy: 1330, w: 792 }], [C.e1 - .5, { cx: 590, cy: 1530, w: 404 }], [C.e4 - .7, { cx: 420, cy: 1340, w: 740 }], [C.e5 - .6, { cx: 540, cy: 1480, w: 500 }]]) })
  phone(g, n, l); panel(g, n, l)
  mark(g, l, t, C.e1 - .1, C.e4 - .8, [655, 1550, 200, 44], t < C.e2 - .4 ? 'LOOK HERE' : '', 'up', { tap: C.e1 }); for (const d of [.45, .9]) ripple(g, ...P(l, 655, 1550), t, C.e1 + d)
  mark(g, l, t, C.e4 - .1, C.e5 - .7, [n < 2172 ? 585 : Math.min(590, H_('mainMid2', n)), 1155, 74, 74], 'MIDDLE POINT', 'down', { nodim: true, r: 60, gap: 56, size: 30 }); mark(g, l, t, C.e4 + .4, C.e5 - .7, [655, 1550, 200, 44], '', 'up', { nodim: true })
  mark(g, l, t, C.e5 - .1, 999, [655, 1550, 200, 44], 'ABOUT 0.5', 'up')
  save(g, win(t, say('dur'), C.e2 - .15, .5, .3), () => {
    card(g, 1190, 470, 656, 457); text(g, 'WHERE TO FIND IT', 1518, 540, 36, { font: 'Display', align: 'center' }); const q = .5 + .5 * Math.sin(t * 6)
    rr(g, 1240, 580, 190, 312, 24); g.fillStyle = '#242832'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke(); rr(g, 1252, 592, 166, 112, 12); g.fillStyle = '#3a4156'; g.fill(); graph(g, 1262, 730, 146, 84, MAIN, COL.teal, { bare: true, lw: 4 })
    glow(g, 1388, 842, 60, COL.hot, .5 * q); rr(g, 1350, 829, 64, 24, 8); g.fillStyle = COL.hot; g.fill()
    text(g, 'Speed', 1480, 660, 38, { font: 'Display' }); text(g, 'Curve', 1480, 720, 38, { font: 'Display' }); text(g, 'Bottom right', 1480, 780, 38, { font: 'Display', fill: COL.hot }); text(g, 'Just under the thumbnails', 1480, 846, 26, { fill: COL.dim })
  })
  const v = rise(t, C.e1 + .5, .6), X = 1190, WW = 656, k = 1 - move(t, C.e4 - .6, .6) + move(t, C.e4 + .6, 1.5), len = lerp(newLength([[0, 5], [.76, 4.9], [1, .2]]), newLength(MAIN), k), lab = n >= 1748 && n < 2220 ? '0.4' : '0.5'   // the readout in exactly these recording frames
  save(g, v, () => {
    card(g, X, 138, WW, 300); text(g, 'Total', X + WW / 2, 200, 30, { align: 'center', fill: COL.dim, font: 'UI' })
    const hl = (x, w, a, b, col) => save(g, win(t, a, b), () => { rr(g, x - w / 2, 222, w, 118, 18); g.fillStyle = col + '30'; g.fill(); g.lineWidth = 4; g.strokeStyle = col; g.stroke() })
    hl(X + 165, 250, C.e2 - .1, C.e3 - .2, '#ffffff'); hl(X + 491, 250, C.e3 - .1, 999, COL.hot)
    text(g, '0:00.7', X + 165, 308, 70, { font: 'UIBold', align: 'center', fill: t < C.e3 - .2 ? '#fff' : '#b9bfd0' }); arrow(g, X + 302, 284, X + 352, 284, COL.dim, 1, 5)
    scaled(g, X + 491, 284, 1 + .12 * win(t, C.e4 + 1.5, C.e4 + 2.3, .15, .4), () => text(g, '0:0' + '0.' + lab.slice(2), X + 491, 308, 70, { font: 'UIBold', align: 'center', fill: t > C.e3 ? COL.hot : '#fff' }))
    save(g, rise(t, C.e2, .4), () => text(g, 'ORIGINAL LENGTH', X + 165, 396, 26, { font: 'Display', align: 'center' })); save(g, rise(t, C.e3, .4), () => text(g, 'NEW LENGTH', X + 491, 396, 26, { font: 'Display', align: 'center', fill: COL.hot }))
  })
  const B = (y, w, col, s, a) => { rr(g, X + 40, y, w, 96, 14); g.fillStyle = col; g.fill(); text(g, s, X + 62, y + 62, 34, { font: 'Display' }); text(g, a, X + 40, y - 18, 26, { fill: COL.dim }) }, U = 576 / .7
  save(g, rise(t, C.e2, .5) * (1 - move(t, C.e6 - .9, .5)), () => { card(g, X, 470, WW, 457); B(556, 576 * out(seg(t, C.e2, C.e2 + .7)), '#4a5168', '0.7 s', 'Before the curve'); save(g, rise(t, C.e3, .3), () => { B(742, lerp(576, len * U, move(t, C.e3 + .1, .9)), COL.main, lab + ' s', 'After the curve'); const x = X + 40 + len * U; save(g, rise(t, C.e3 + .9, .3), () => { g.setLineDash([8, 8]); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; rr(g, x + 6, 744, 576 - len * U - 6, 92, 12); g.stroke(); g.setLineDash([]) }); text(g, 'Shorter clip = faster overall', X + 40, 892, 28, { fill: '#dfe3ee' }) }) })
  if (E) save(g, rise(t, C.e6 - .6, .5), () => {                                                       // why it matters: both clips share one gap between dots
    card(g, X, 470, WW, 457); text(g, 'ONE GAP, TWO CLIPS', X + WW / 2, 540, 36, { font: 'Display', align: 'center' }); const x0 = X + 40, m = .46 * U, r = rise(t, C.e6, .7)
    g.strokeStyle = COL.line; g.lineWidth = 6; g.beginPath(); g.moveTo(X + 20, 770); g.lineTo(X + WW - 20, 770); g.stroke(); for (const x of [x0, x0 + 576]) { g.beginPath(); g.arc(x, 770, 13, 0, 7); g.fillStyle = '#fff'; g.fill() }
    rr(g, x0, 610, m, 130, 14); g.fillStyle = COL.main; g.fill(); text(g, 'MAIN', x0 + m / 2, 690, 40, { font: 'Display', align: 'center' })
    save(g, r, () => { rr(g, x0 + m + 6 + 90 * (1 - r), 610, 576 - m - 6, 130, 14); g.fillStyle = COL.rev; g.fill(); text(g, 'REVERSED', x0 + m + 3 + (576 - m) / 2 + 90 * (1 - r), 687, 28, { font: 'Display', align: 'center' }) })
    text(g, 'dot', x0, 822, 26, { align: 'center', fill: COL.dim }); text(g, 'next dot', x0 + 576, 822, 26, { align: 'right', fill: COL.dim }); text(g, 'Main too long? No room to snap back.', X + WW / 2, 886, 28, { align: 'center', fill: '#dfe3ee' })
  })
}
// ---------- step 4 ----------
sfx('tap', C.f1 + .05, C.f2 + .05, C.f3 + .05, C.f5 + .05); cues('slide', 'f4'); sfx('flip', C.f5 + .15)
const R_DUP = [[0, 87.4], [C.f1, 88.0], [C.f2 - .2, 88.7], [C.f2 + .1, 89.05], [C.f2 + .7, 89.6], [C.f2 + 2.4, 92.8], [C.f2 + 3.4, 94.3], [C.f3 - 1.6, 95], [C.f3 - .5, 96.6], [C.f3, 97.45], [C.f4, 98.0], [C.f4 + 1, 98.5], [C.f5 - .2, 98.95], [C.f5 + .1, 99.1], [C.f5 + 1.3, 100.4], [999, 100.5]]
SC.dup = (g, t) => {
  const n = clock(t, R_DUP), l = curveLens(t, [[C.f2 + .5, { cx: 396, cy: 1000, w: 792 }], [C.f3 - 2.3, { cx: 290, cy: 1480, w: 560 }], [C.f3 + .7, { cx: 470, cy: 1480, w: 560 }]])
  phone(g, n, l); panel(g, n, l)
  mark(g, l, t, C.f1 - .5, C.f1 + .7, [96, 1634, 120, 140], 'SMOOTH ON', 'up', { tap: C.f1 + .05 }); mark(g, l, t, C.f2 - .25, C.f2 + .5, [738, 967, 84, 74], 'CHECK MARK', 'down', { tap: C.f2 + .05 })
  mark(g, l, t, C.f3 - .3, C.f3 + .8, [140, 1428, 120, 124], 'DUPLICATE', 'up', { tap: C.f3 + .05 }); mark(g, l, t, C.f4 - .2, C.f5 - 1.1, [538, 1563, 284, 110], 'THE COPY', 'up', { gap: 60 }); mark(g, l, t, C.f5 - .3, 999, [610, 1428, 110, 124], 'REVERSE', 'up', { tap: C.f5 + .05 })
  const v = rise(t, say('dup') + .2, .5), X = 1326, Y = 138; save(g, v, () => {
    card(g, X, Y, 520, 789); const d = move(t, C.f4, .7), r = move(t, C.f5 + .15, .6), c = t > C.f3 - .6; text(g, c ? 'ON YOUR TIMELINE' : 'WHAT SMOOTH DOES', X + 260, 212, 36, { font: 'Display', align: 'center' })
    if (!c) { for (const [y, N, s] of [[300, 5, 'Smooth off'], [590, 15, 'Smooth on']]) save(g, N > 5 ? rise(t, C.f1, .5) : 1, () => { text(g, s, X + 40, y, 30, { fill: N > 5 ? COL.hot : COL.dim }); for (let i = 0; i < N; i++) { rr(g, X + 40 + i * (440 / N) + 3, y + 26, 440 / N - 6, 96, 6); g.fillStyle = N > 5 ? COL.main : '#4a5168'; g.fill() } const q = Math.floor(((t * .5) % 1) * N) / (N - 1); g.beginPath(); g.arc(X + 60 + q * 400, y + 176, 22, 0, 7); g.fillStyle = '#fff'; g.fill() }) ; text(g, 'Fills in the slow part', X + 260, 866, 28, { align: 'center', fill: '#dfe3ee' }) }
    else { const B = (x, y, s, col, a) => save(g, a, () => { const mir = s !== 'MAIN' ? 1 - 2 * r : 1; g.save(); g.translate(x + 105, y); g.scale(Math.abs(mir) < .05 ? .05 : mir, 1); pic(g, edit(s === 'MAIN' ? fwd((t * .6) % 1) : r > .5 ? bwd((t * .8) % 1) : fwd((t * .6) % 1)), -105, 0, 210, 262, 16, col); g.restore(); text(g, s, x + 105, y + 320, 34, { font: 'Display', align: 'center', fill: col }) }); B(X + 40, 330, 'MAIN', COL.main, 1); B(lerp(X + 40, X + 270, d), 330, r > .5 ? 'REVERSED' : 'COPY', r > .5 ? COL.rev : '#aeb6cc', d); if (d > .5) { arrow(g, X + 70, 730, X + 220, 730, COL.main, 1, 8); save(g, r, () => arrow(g, X + 450, 730, X + 300, 730, COL.rev, r, 8)) } text(g, r > .5 ? 'Same clip, playing backwards' : 'Same clip, right beside it', X + 260, 830, 28, { align: 'center', fill: '#dfe3ee' }) }
  })
}
// ---------- step 5 ----------
sfx('tap', C.g2 + .05, C.g3 + .1, C.g6, C.g6 + .5); sfx('flip', C.g1); sfx('slide', C.g4 + .2, C.g5 + .1); cues('key', 'g7')
const R_FLIP = [[0, 103.1], [C.g1, 103.6], [C.g2 - .3, 105], [C.g2 + .1, 105.55], [C.g3 - .1, 106.35], [C.g3 + .5, 106.65], [C.g3 + .9, 106.95], [C.g4, 107.85], [C.g4 + 1.3, 108.12], [C.g4 + 2.3, 108.7], [C.g5, 108.95], [C.g5 + 1.5, 109.5], [C.g5 + 2.6, 110.5], [C.g6 - .2, 110.9], [C.g6 + 1.6, 112], [C.g7, 117], [999, 117.5]]
SC.flip = (g, t) => {
  const n = clock(t, R_FLIP), yS = t < C.g4 ? 1237 : n > 3267 ? 1422 : H_('revStart', n), r0 = H_('revMid', n), xR = t < C.g5 || n < 3267 || r0 < 60 ? 460 : r0, l = curveLens(t, [[C.g3 - .7, { cx: 560, cy: 1300, w: 600 }, .7], [C.g3 + 1.2, { cx: 396, cy: 1330, w: 792 }], [C.g6 - .8, { cx: 590, cy: 1510, w: 404 }]])
  phone(g, n, l); panel(g, n, l)
  mark(g, l, t, C.g2 - .25, C.g2 + .5, [693, 1630, 118, 130], 'PRESET', 'left', { tap: C.g2 + .05 }); mark(g, l, t, C.g3 - .25, C.g3 + .5, [705, 1393, 92, 78], 'FIFTH ONE', 'left', { tap: C.g3 + .1 })
  mark(g, l, t, C.g4 - .1, C.g5 - 1, [48, yS, 74, 74], 'PULL DOWN', 'right', { nodim: true, r: 60 }); mark(g, l, t, C.g5, C.g6 - .9, [xR, 1141, 74, 74], 'DRAG LEFT', 'down', { nodim: true, r: 60, gap: 60 })
  mark(g, l, t, C.g6 - .1, 999, [655, 1550, 200, 44], t > C.g7 - .1 ? 'ABOUT 0.3' : 'CHECK AGAIN', 'up', { tap: C.g6 }); ripple(g, ...P(l, 655, 1550), t, C.g6 + .5)
  const k0 = move(t, C.g1 - .1, .8), k3 = move(t, C.g3 + .15, .6), k4 = (yS - 1237) / 185, k5 = (460 - xR) / 330, MM = MAIN.map(([x, y]) => [1 - x, y]).reverse(), D = [[0, .2], [.6, 5], [1, 5]]
  let p = k5 > 0 ? mixPts(D, REV, k5) : k4 > 0 ? mixPts(PRESET_SF, D, k4) : k3 > 0 ? mixPts(MM, PRESET_SF, k3) : MM
  const rev = k0 > .5; side(g, t, say('flip'), t < C.g1 ? 'THE MAIN CURVE' : 'SLOW TO FAST', rev ? p : MAIN, rev ? COL.rev : COL.main, t > C.g5 ? 1 : t > C.g4 ? 0 : -1, () => {
    if (t < C.g3) { text(g, rev ? 'A mirror image of the' : 'The reversed clip still has', 1586, 760, 30, { align: 'center', fill: '#dfe3ee' }); text(g, rev ? 'main clip\'s curve' : 'this curve', 1586, 802, 30, { align: 'center', fill: '#dfe3ee' }) }
    chip(g, t, C.g4 + 1.1, 1362, 700, 215, t > C.g7 ? 'original' : 'first point', t > C.g7 ? '0.7' : '0.2x', t > C.g7 ? '#fff' : COL.rev); chip(g, t, C.g5 + .6, 1595, 700, 215, t > C.g7 ? 'new length' : 'middle point', t > C.g7 ? '0.3' : '5x', t > C.g7 ? COL.hot : COL.rev)
  })
}
// ---------- the key rule ----------
cues('boom', 'h2'); cues('pop', 'h1', 'h3', 'h7', 'h8'); sfx('flip', C.h5); sfx('shutter', C.h6 + .9); cues('slide', 'h4', 'h9'); sfx('chime', C.h9 + 1.9)
SC.len = (g, t) => {
  const Z = C.h7 - 1.9
  if (t < Z) {
    const U = 2600, x0 = 150, mw = .5 * U, rw = .3 * U, km = out(seg(t, C.h1 - .15, C.h1 + .6)), kr = out(seg(t, C.h3 - .1, C.h3 + .6)), bad = win(t, C.h6 + .1, Z - .35, .5, .35), w2 = lerp(rw, mw, bad)
    const q = rise(t, say('len'), .5) * (1 - rise(t, C.h1 - .3, .25)); save(g, q, () => { text(g, 'THE PART MOST', W / 2, 460, 120, { font: 'Display', align: 'center' }); text(g, 'PEOPLE MISS', W / 2, 620, 150, { font: 'Display', align: 'center', fill: COL.hot }) })
    const clip = (y, w, k, col, name, sub, a, p, dir) => save(g, clamp(k * 3), () => {
      const ww = w * k; g.save(); g.shadowColor = col; g.shadowBlur = 40; rr(g, x0, y, ww, 230, 22); g.fillStyle = col; g.fill(); g.restore()
      g.save(); rr(g, x0, y, ww, 230, 22); g.clip(); const N = Math.ceil(w / 184); for (let i = 0; i < N; i++) { const im = edit(Math.round(dir > 0 ? fwd(i / (N - 1)) : bwd(i / (N - 1)))); if (im) g.drawImage(im, 0, 260, 1080, 1000, x0 + i * 184, y, 184 * 1.35, 230) } g.fillStyle = 'rgba(8,10,20,.52)'; g.fillRect(x0, y, ww, 230)
      const c = out(seg(t, a, a + .9)); if (c > 0) graph(g, x0 + 12, y + 20, w - 24, 190, p, col, { bare: true, to: c, lw: 9 }); g.restore()
      rr(g, x0, y, ww, 230, 22); g.lineWidth = 8; g.strokeStyle = col; g.stroke()
      text(g, name, x0, y - 24, 62, { font: 'Display', fill: col, ls: 1 }); const nw = width(g, name, 62, 'Display', 1); save(g, rise(t, dir > 0 ? C.h2 : C.h3 + .3, .4), () => text(g, sub, x0 + nw + 26, y - 26, 38, { fill: '#fff' })); text(g, (dir > 0 || w > rw + 200 ? '0.5' : '0.3') + ' s', x0 + ww + 30, y + 100, 72, { font: 'Display', fill: col }) })
    save(g, move(t, C.h1 - .2, .2), () => {
      clip(250, mw, km, COL.main, 'MAIN CLIP', 'slightly longer', C.h4 - .1, MAIN, 1); clip(620, w2, kr, bad > .05 ? '#ff3b3b' : COL.rev, 'REVERSED CLIP', bad > .5 ? 'same length: no snap' : 'slightly shorter', C.h5 - .1, REV, -1)
      save(g, rise(t, C.h3 + .5, .5) * (1 - bad), () => { g.setLineDash([12, 12]); g.lineWidth = 4; g.strokeStyle = COL.hot; for (const x of [x0 + rw, x0 + mw]) { g.beginPath(); g.moveTo(x, x > x0 + rw ? 490 : 852); g.lineTo(x, 860); g.stroke() } g.setLineDash([]); arrow(g, x0 + rw + 250, 812, x0 + rw + 12, 812, COL.hot); arrow(g, x0 + mw - 250, 812, x0 + mw - 12, 812, COL.hot); pill(g, 'THE DIFFERENCE', (x0 + rw + x0 + mw) / 2, 812, 30) })
      save(g, bad, () => scaled(g, 1775, 700, lerp(1.6, 1, pop(t, C.h6 + .4, .35)), () => { g.strokeStyle = '#ff3b3b'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(1732, 650); g.lineTo(1818, 736); g.moveTo(1818, 650); g.lineTo(1732, 736); g.stroke() }))
    }); return
  }
  const T = t >= C.h9 - .5, n = T ? clock(t, [[C.h9 - .5, 206.4], [C.h9 + .4, 206.9], [C.h9 + 2, 207.75], [999, 207.8]]) : clock(t, [[Z, 364.05], [C.h8 - .5, 364.2], [C.h8 - .5, 365.45], [999, 365.55]])
  const l = fixLens({ ...WIDE, ...track(t, [[0, { cx: 396, cy: 1560, w: 792 }], [C.h7 - .7, { cx: 400, cy: 1560, w: 620 }]]) }); phone(g, n, l); panel(g, n, l)
  mark(g, l, t, C.h7 - .1, C.h8 - .55, [376, 1563, 336, 110], 'MAIN CLIP  0.4', 'up', { col: COL.main, ink: '#fff', gap: 50 }); mark(g, l, t, C.h8 - .1, C.h9 - .55, [490, 1563, 290, 110], 'REVERSED CLIP  0.3', 'up', { col: COL.rev, ink: '#fff', gap: 50 })
  const e = H_('trim', n); mark(g, l, t, C.h9 + .1, C.h9 + 1.9, [e + 25, 1563, 56, 104], 'TRIM THE END', 'up', { nodim: true, gap: 50 }); mark(g, l, t, C.h9 + 1.9, 999, [471, 1624, 28, 28], 'STOPS ON THE DOT', 'down', { nodim: true, r: 60, gap: 60, col: '#45e39a' })
  save(g, rise(t, Z + .1, .5), () => { text(g, T ? 'Fit it to the beat' : 'The real timeline', 490, 200, 46, { font: 'Display' }); text(g, T ? 'Trim the reversed clip, never the main one.' : 'Straight from the recording: same scale, two lengths.', 492, 254, 32, { fill: COL.dim }) })
}
// ---------- step 6 ----------
sfx('tap', C.j1 + .05, C.j1 + 1.5, C.j2 + .05); cues('whoosh', 'j3'); sfx('pop', C.j3 + .1, C.j3 + .3, C.j3 + .5, C.j3 + .7)
SC.rep = (g, t) => {
  const M = move(t, C.j3 - .25, .7), n = clock(t, [[0, 130.3], [C.j1 - .1, 131.3], [C.j1 + .5, 131.75], [C.j1 + 1.4, 132.1], [C.j1 + 2, 133], [C.j2 - .3, 137.2], [C.j2 + .1, 137.7], [999, 137.7 + 999 - C.j2 - .1]].slice(0, 7).concat([[C.j2 + 2.2, 139.7]]))
  if (M < 1) save(g, 1 - M, () => {
    const l = curveLens(t, [[C.j2 - .9, { cx: 396, cy: 1000, w: 792 }]]); phone(g, n, l); panel(g, n, l)
    mark(g, l, t, C.j1 - .4, C.j1 + .9, [96, 1634, 120, 140], 'SMOOTH ON', 'up', { tap: C.j1 + .05 }); mark(g, l, t, C.j1 + 1.1, C.j1 + 1.9, [738, 967, 84, 74], '', 'down', { tap: C.j1 + 1.5 }); mark(g, l, t, C.j2 - .3, C.j2 + .5, [397, 1307, 90, 90], 'PLAY', 'up', { tap: C.j2 + .05 })
    save(g, rise(t, say('rep'), .5), () => { card(g, 1326, 138, 520, 789); text(g, 'SMOOTH', 1586, 212, 42, { font: 'Display', align: 'center', fill: COL.hot }); [['Main clip', 'ON', '#45e39a', say('rep')], ['After Reverse', 'OFF', '#ff5a5a', say('rep') + .5], ['Turn it back', 'ON', '#45e39a', C.j1]].forEach(([s, v, c, a], i) => save(g, rise(t, a, .4), () => { rr(g, 1362, 270 + i * 190, 448, 150, 20); g.fillStyle = 'rgba(255,255,255,.06)'; g.fill(); text(g, s, 1392, 357 + i * 190, 34, { fill: '#dfe3ee' }); text(g, v, 1780, 362 + i * 190, 52, { font: 'Display', align: 'right', fill: c }) })); text(g, 'InShot cancels it on reverse', 1586, 880, 28, { align: 'center', fill: COL.dim }) })
  })
  if (M > 0) save(g, M, () => { text(g, 'SAME STEPS, EVERY CLIP', W / 2, 220, 64, { font: 'Display', align: 'center' }); SHOTS.slice(1).forEach((s, i) => { const k = pop(t, C.j3 + .1 + i * .2, .5), x = 130 + i * 425, f = s[0] + ((t - C.j3) * 30 * .6) % (s[2] - s[0]), r = f >= s[1]; save(g, clamp(k), () => scaled(g, x + 192, 540, lerp(.7, 1, k), () => { pic(g, edit(Math.floor(f)), x, 290, 385, 481, 24, r ? COL.rev : COL.main); pill(g, r ? 'REVERSED' : 'MAIN', x + 192, 826, 30, { bg: r ? COL.rev : COL.main, fill: '#fff' }) })) }) })
}
// ---------- step 7 ----------
sfx('tap', C.k1 + .05, C.k1 + .8, C.k2 + .05, C.k3 + .1, C.k4 + .1)
SC.exp = (g, t) => {
  const X = t > C.k2 - .9, n = clock(t, [[0, 443.5], [C.k1 - .3, 444.9], [C.k1 + .1, 445.5], [C.k1 + .8, 446.1], [C.k1 + 1.6, 446.9], [C.k2 - .9, 447.1], [C.k2 - .9, 466.1], [C.k2, 466.9], [C.k2 + .35, 467.15], [C.k3 - .25, 468.25], [C.k3 + .25, 468.87], [C.k3 + .75, 469.5], [C.k4 - .05, 469.85], [C.k4 + .25, 470.2], [C.k4 + .8, 470.75]])
  const l = curveLens(t, [[C.k2 - .9, { cx: 396, cy: 400, w: 792 }, .01]]); phone(g, n, l); panel(g, n, l)
  mark(g, l, t, C.k1 - .3, C.k1 + 1.2, [738, 1428, 104, 124], 'DELETE', 'left', { tap: C.k1 + .05 }); mark(g, l, t, C.k2 - .3, C.k2 + .3, [702, 132, 140, 70], 'EXPORT', 'down', { tap: C.k2 + .05 }); mark(g, l, t, C.k3 - .25, C.k3 + .4, [384, 404, 130, 66], '1080p', 'down', { tap: C.k3 + .2 }); mark(g, l, t, C.k4 - .2, C.k4 + .4, [420, 531, 110, 60], '30 fps', 'down', { tap: C.k4 + .2 })
  save(g, rise(t, say('exp'), .5), () => { card(g, 1326, 138, 520, 789); if (!X) { text(g, 'PROJECT LENGTH', 1586, 212, 36, { font: 'Display', align: 'center' }); const k = move(t, C.k1 + .1, 1); text(g, lerp(7.8, 5.7, k).toFixed(1), 1586, 560, 230, { font: 'Display', align: 'center', fill: k > .95 ? '#45e39a' : '#fff' }); text(g, 'seconds', 1586, 630, 36, { align: 'center', fill: COL.dim }); text(g, 'Leftover clips removed', 1586, 860, 30, { align: 'center', fill: '#dfe3ee' }) } else { text(g, 'EXPORT SETTINGS', 1586, 212, 36, { font: 'Display', align: 'center' });[['Resolution', '1080p', C.k3], ['Frame rate', '30 fps', C.k4], ['Format', 'MP4', C.k4 + .3]].forEach(([s, v, a], i) => { text(g, s, 1366, 350 + i * 190, 30, { fill: COL.dim }); save(g, rise(t, a, .35), () => text(g, v, 1366, 424 + i * 190, 74, { font: 'Display', fill: COL.hot })) }) } })
}
// ---------- finished edit ----------
const RA = S.recap - .1, RB = RA + 5.9; sfx('reveal', RA - 1.5); sfx('boom', RA)
SC.result = SC.recap = (g, t) => {
  if (t < RA) { L.blurred(g, edit(70), .7); const k = win(t, S.result + .1, RA + .1, .4, .2); save(g, k, () => scaled(g, W / 2, 540, 1 + .05 * seg(t, say('result'), RA), () => { text(g, 'THE FINISHED EDIT', W / 2, 575, 150, { font: 'Display', align: 'center', ls: 2 }); g.fillStyle = COL.main; g.fillRect(W / 2 - 260, 640, 260, 10); g.fillStyle = COL.rev; g.fillRect(W / 2, 640, 260, 10) })); return }
  const z = RB + 5.8
  if (t < z) {
    const two = t >= RB, f = Math.min(170, Math.floor((t - (two ? RB : RA)) * 30)), im = edit(f); L.blurred(g, im, .5); g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 80; g.fillRect(528, 0, 864, 1080); g.restore(); if (im) g.drawImage(im, 528, 0, 864, 1080)
    if (two) { const s = SHOTS.find(s => f >= s[0] && f < s[2]); if (s) { const r = f >= s[1], x = r ? 1656 : 264, col = r ? COL.rev : COL.main; text(g, r ? 'REVERSED' : 'MAIN', x, 520, 62, { font: 'Display', align: 'center', fill: col }); text(g, r ? 'slow to fast' : 'fast to slow', x, 570, 32, { align: 'center' }); const k = r ? seg(f, s[1], s[2] - 1) : seg(f, s[0], s[1]); graph(g, x - 170, 620, 340, 150, r ? REV : MAIN, col, { bare: true, dot: k }) } }
    save(g, 1 - rise(t, z - .25, .25) , () => {}); if (t > z - .3) { g.fillStyle = `rgba(7,8,13,${seg(t, z - .3, z)})`; g.fillRect(0, 0, W, H) } return
  }
  save(g, rise(t, z, .5), () => text(g, 'QUICK RECAP', W / 2, 170, 72, { font: 'Display', align: 'center', ls: 2 }))
  const Q = [[C.l1, 'MAIN CLIP', 'fast to slow', COL.main], [C.l2, 'REVERSED CLIP', 'slow to fast', COL.rev], [C.l3, 'LENGTH', 'main slightly longer', COL.hot], [C.l4, 'TIMING', 'cut on the dot', '#45e39a']]
  Q.forEach(([a, s, d, col], i) => { const x = 74 + i * 450, v = rise(t, z + .15 + i * .1, .5), on = rise(t, a - .1, .4); save(g, v * lerp(.4, 1, on), () => scaled(g, x + 211, 530, lerp(.95, 1, pop(t, a - .1, .4)), () => {
    card(g, x, 240, 422, 600); if (on > 0) save(g, on, () => { rr(g, x, 240, 422, 600, 26); g.lineWidth = 5; g.strokeStyle = col; g.stroke() }); text(g, s, x + 211, 320, 40, { font: 'Display', align: 'center', fill: col }); text(g, d, x + 211, 790, 32, { align: 'center' })
    const k = out(seg(t, a, a + 1)); if (i < 2) graph(g, x + 40, 400, 342, 300, i ? REV : MAIN, col, { bare: true, to: Math.max(.02, k), dot: k > .9 ? seg(t, a + .9, a + 2) : null })
    if (i === 2) for (const [y, w, c, n] of [[420, 330, COL.main, 'MAIN'], [570, 200, COL.rev, 'REV.']]) { rr(g, x + 46, y, Math.max(20, w * k), 110, 14); g.fillStyle = c; g.fill(); text(g, n, x + 66, y + 68, 36, { font: 'Display' }) }
    if (i === 3) { g.strokeStyle = COL.line; g.lineWidth = 7; g.beginPath(); g.moveTo(x + 30, 640); g.lineTo(x + 392, 640); g.stroke(); for (const q of [90, 332]) { g.beginPath(); g.arc(x + q, 640, 14, 0, 7); g.fillStyle = '#fff'; g.fill() } const e = lerp(50, 0, k); rr(g, x + 90, 470, 150, 130, 12); g.fillStyle = COL.main; g.fill(); rr(g, x + 246, 470, 86 + e, 130, 12); g.fillStyle = COL.rev; g.fill() }
  })) })
}
// ---------- outro ----------
const MK = "COBY'S TUTORIALS"; cues('boom', 'm1'); sfx('reveal', C.m1 - 1.5); sfx('chime', C.m1 + .5); sfx('whoosh', S.outro); FAST.push([C.m1 - .2, C.m1 + .5])
SC.outro = (g, t) => {
  const q = move(t, C.m1 - .5, .7), f = Math.floor(63 + (t - S.outro) * 30 * (q > .5 ? .5 : 1)) % 171, im = edit(f < 63 ? f + 63 : f); L.blurred(g, im, lerp(.5, .86, q))
  if (q < 1) { const v = rise(t, S.outro, .6); save(g, v, () => { g.save(); g.translate(0, q * 1000); pic(g, im, W / 2 - 340, 50, 680, 850, 28); g.restore() }) }
  const k = t - C.m1 + .1; if (k > 0) {
    glow(g, W / 2, 520, 900, COL.main, .28 * out(seg(k, 0, .8))); const ls = 4, sz = 100 * 1640 / width(g, MK, 100, 'Display', 2), tw = width(g, MK, sz, 'Display', ls); let x = W / 2 - tw / 2
    scaled(g, W / 2, 520, 1 + .03 * seg(k, 0, 6), () => {
      const gr = g.createLinearGradient(W / 2 - tw / 2, 0, W / 2 + tw / 2, 0); gr.addColorStop(0, '#6aa8ff'); gr.addColorStop(.45, '#ffffff'); gr.addColorStop(.6, '#ffffff'); gr.addColorStop(1, '#ff7aa8')
      const done = k > 1.6; if (done) text(g, MK, x, 580, sz, { font: 'Display', ls, fill: gr }); else [...MK].forEach((c, i) => { const px = x + width(g, MK.slice(0, i), sz, 'Display', ls), e = out(seg(k, i * .035, i * .035 + .6)); save(g, e, () => text(g, c, px, 580 + 130 * (1 - e), sz, { font: 'Display', fill: gr })) })
      const s = (k - 1.3) / 1.1; if (s > 0 && s < 1) { const [c2, g2] = glint; g2.globalCompositeOperation = 'source-over'; g2.clearRect(0, 0, W, 300); text(g2, MK, x, 220, sz, { font: 'Display', ls }); g2.globalCompositeOperation = 'source-in'; const sx = lerp(x - 200, x + tw + 200, s), l = g2.createLinearGradient(sx - 130, 0, sx + 130, 60); l.addColorStop(0, 'rgba(255,207,58,0)'); l.addColorStop(.5, 'rgba(255,230,140,1)'); l.addColorStop(1, 'rgba(255,207,58,0)'); g2.fillStyle = l; g2.fillRect(0, 0, W, 300); g.drawImage(c2, 0, 360) }
      const u = io(seg(k, .7, 1.5)); g.fillStyle = COL.main; g.fillRect(W / 2 - tw / 2 * u, 640, tw / 2 * u, 12); g.fillStyle = COL.rev; g.fillRect(W / 2, 640, tw / 2 * u, 12)
    })
  }
  const e = seg(t, TOTAL - .7, TOTAL - .05); if (e) { g.fillStyle = `rgba(0,0,0,${e})`; g.fillRect(0, 0, W, H) }
}
const glint = L.canvas(W, 300)
// ---------- assembly ----------
const ORDER = Object.keys(S), START = Object.fromEntries(ORDER.map(k => [k, S[k] + (TITLES[k] ? .36 : 0)]))
for (const k in TITLES) { FAST.push([S[k], S[k] + .42], [S[k] + 1.2, S[k] + 1.65]); sfx('whoosh', S[k] - .05); sfx('slide', S[k] + 1.15) }
sfx('whoosh', S.idea - .1, S.recap + 12.3)
function slash(g, t, s) {      // chapter card: a slanted panel sweeps in, names the step, sweeps on
  const a = S[s], i = io(seg(t, a, a + .36)), o = io(seg(t, a + 1.22, a + 1.62)); if (t < a || t > a + 1.63) return; const M = W + 500, x0 = lerp(-M, -250, i) + o * (M + 250)
  const shape = d => { g.beginPath(); g.moveTo(x0 + 250 + d, 0); g.lineTo(x0 + M + 250 + d, 0); g.lineTo(x0 + M + d, H); g.lineTo(x0 + d, H); g.closePath() }
  shape(46); g.fillStyle = COL.rev; g.fill(); shape(0); g.fillStyle = COL.main; g.fill(); shape(-46); const f = g.createLinearGradient(0, 0, W, H); f.addColorStop(0, '#0c1020'); f.addColorStop(1, '#1a0f22'); g.fillStyle = f; g.fill()
  g.save(); shape(-46); g.clip(); const [n, h] = TITLES[s], k = rise(t, a + .18, .5), sz = Math.min(130, 130 * 1640 / width(g, h, 130, 'Display', 2)); save(g, k, () => { pill(g, n, W / 2, 420 - 30 * (1 - k), 40, { ls: 3 }); text(g, h, W / 2 - 200 * (1 - k) + 30 * seg(t, a + .3, a + 1.3), 600, sz, { font: 'Display', align: 'center', ls: 2 }) }); g.restore()
}
export function scene(g, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; L.backdrop(g, t); let id = ORDER[0]; for (const k of ORDER) if (t >= START[k]) id = k
  const a = START[id], v = TITLES[id] || id === 'intro' || id === 'recap' ? 1 : rise(t, a, .35), e = TITLES[id] ? 1.02 - .02 * rise(t, S[id] + 1.25, .8) : 1
  save(g, Math.max(.001, v), () => scaled(g, W / 2, H / 2, e, () => { SC[id](g, t, a); if (TITLES[id]) header(g, t, S[id] + 1.3, id) }))
  for (const k in TITLES) slash(g, t, k)
}
// ---------- captions: real word times from the voice model ----------
const GROUPS = []; for (const ln of LINES) { let c = []; const flush = () => { if (c.length) GROUPS.push(c); c = [] }; ln.forEach((w, i) => { c.push(w); const s = c.map(x => x[0]).join(' '), rest = ln.length - i - 1; if (/[.?!]$/.test(w[0]) || (/,$/.test(w[0]) && c.length > 2 && rest > 1) || (s.length > 27 && rest > 1) || (c.length >= 7 && rest > 1)) flush() }); flush() }
function captions(g, t) {
  let i = GROUPS.findLastIndex(q => t >= q[0][1] - .08); if (i < 0) return; const q = GROUPS[i], end = Math.min(q.at(-1)[2] + .3, (GROUPS[i + 1]?.[0][1] ?? 1e9) - .08); if (t > end) return
  const sz = 54, sp = 20, ws = q.map(w => width(g, w[0], sz, 'Body')), tw = ws.reduce((a, b) => a + b + sp, -sp), y = 1018, v = Math.min(rise(t, q[0][1] - .08, .18), 1 - seg(t, end - .1, end)); let x = W / 2 - tw / 2, cur = q.findLastIndex(w => t >= w[1] - .03)
  save(g, v, () => { rr(g, x - 34, y - 62, tw + 68, 88, 24); g.fillStyle = 'rgba(6,7,12,.78)'; g.fill(); q.forEach((w, j) => { const on = j === cur, k = on ? lerp(1.08, 1.03, seg(t, w[1], w[1] + .2)) : 1; scaled(g, x + ws[j] / 2, y - 18, k, () => text(g, w[0], x, y, sz, { fill: on ? COL.hot : j < cur ? '#ffffff' : 'rgba(255,255,255,.55)' })); x += ws[j] + sp }) })
}
export function overlay(g, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); const v = Math.min(seg(t, 1, 1.6), 1 - seg(t, C.m1 - .8, C.m1 - .4)) * .62
  save(g, v, () => { g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 10; text(g, MK, W - 74, 88, 28, { font: 'Display', align: 'right', ls: 2 }) }); captions(g, t)
}
