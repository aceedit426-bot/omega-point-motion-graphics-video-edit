// The learner's own InShot screen. Screenshots supply every pixel that does not
// move; the parts that must move (preview, clip, playhead, markers) are redrawn to match.
import { MAIN, TOOLS, EASE, ART, art, rr, text, tri, save, lerp, clamp, seg, out, preset, curvePath, COL } from './lib.mjs'
const PX = 60                                             // timeline: 60 px per second, playhead fixed at x=360
export const AT = { keyBtn: [588, 1192], play: [362, 1192], pip: [329, 1300], mask: [342, 1300], tick: [664, 1092] }
export const tile = i => [64 + (i % 5) * 124.6, i < 5 ? 1162 : 1333]

export function phone(g, p) {
  g.save()
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 60; g.shadowOffsetY = 24
  rr(g, -9, 59, 738, 1550, 54); g.fillStyle = '#0b0c12'; g.fill(); g.shadowColor = 'transparent'
  g.lineWidth = 2; g.strokeStyle = 'rgba(150,170,255,.38)'; g.stroke()
  rr(g, 0, 68, 720, 1532, 46); g.clip()
  if (p.mode === 'ease') easePanel(g, p); else editor(g, p)
  g.restore()
}
function preview(g, p, x, y, w, h) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#000'; g.fillRect(x, y, w, h)
  g.translate(x + w / 2, y + h / 2); (p.preview ?? (() => art(g, ART, w, h, p.pose)))(g, w, h); g.restore()
}
function editor(g, p) {
  g.drawImage(MAIN, 0, 0)
  preview(g, p, 0, 206, 720, 900)
  const onKey = (p.keys ?? []).some(k => Math.abs(k.t - p.time) < .06 && k.a > .5)
  g.fillStyle = '#232323'                                 // keyframe button: "+" off a key, "-" on one
  if (!onKey) { g.fillRect(594, 1196, 20, 18); g.fillStyle = '#fff'; rr(g, 597, 1203.3, 12, 3.6, 1.8); g.fill(); rr(g, 601.2, 1199.1, 3.6, 12, 1.8); g.fill() }
  g.fillStyle = '#272727'; g.fillRect(0, 1242, 720, 112)  // toolbar, swiped by p.swipe 0..1
  const s = p.swipe ?? 0
  g.save(); g.beginPath(); g.rect(0, 1242, 720, 112); g.clip()
  g.drawImage(MAIN, 0, 1242, 720, 112, -s * 760, 1242, 720, 112); g.drawImage(TOOLS, 0, 1242, 720, 112, 760 - s * 760, 1242, 720, 112); g.restore()
  g.fillStyle = '#272727'; g.fillRect(118, 1360, 602, 214); g.fillRect(0, 1505, 720, 70)
  const x0 = 360 - p.time * PX, len = 3 * PX, sel = p.sel ?? 1
  g.save(); rr(g, x0, 1382, len, 84, 2); g.clip()
  for (let i = 0; i < 2; i++) { g.save(); g.translate(x0 + 63 + i * 126, 1424); g.beginPath(); g.rect(-63, -42, 126, 84); g.clip(); art(g, p.clip ?? ART, 134, 84); g.restore() }
  g.fillStyle = 'rgba(60,20,20,.45)'; g.fillRect(x0 + len - 36, 1384, 36, 28); text(g, '3.0', x0 + len - 31, 1404, 16, { font: 'UIBold' }); g.restore()
  save(g, sel, () => {
    g.lineWidth = 4; g.strokeStyle = '#fff'; g.strokeRect(x0 + 2, 1382, len - 4, 84); g.fillStyle = '#fff'
    rr(g, x0 - 42, 1392, 42, 64, [10, 2, 2, 10]); g.fill(); rr(g, x0 + len, 1392, 43, 64, [2, 10, 10, 2]); g.fill()
    g.fillStyle = '#272727'; rr(g, x0 - 24, 1409, 8, 30, 4); g.fill()
    g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#272727'; g.beginPath(); g.moveTo(x0 + len + 19, 1413); g.lineTo(x0 + len + 24, 1424); g.lineTo(x0 + len + 19, 1435); g.stroke(); g.lineCap = 'butt'
  })
  for (const k of p.keys ?? []) save(g, k.a, () => tri(g, x0 + k.t * PX, 1424 - 34 * (1 - k.a), 1, Math.abs(k.t - p.time) < .06 ? COL.teal : '#fff', '#fff'))
  g.fillStyle = '#fff'; rr(g, 357, 1368, 6, 140, 3); g.fill()
  for (let i = 0; i < 4; i++) { const x = x0 + i * PX; if (x < 740) i % 2 ? text(g, '·', x, 1530, 26, { font: 'UIBold', align: 'center', fill: '#6d6d6d' }) : text(g, `00:0${i}`.slice(-5), x, 1528, 17.5, { font: 'UI', align: 'center', fill: '#7b7b7b' }) }
  text(g, `0:0${p.time.toFixed(1)}`, 360, 1564, 18, { font: 'UIBold', align: 'center' }); text(g, '0:03.0', 675, 1564, 18, { font: 'UIBold', align: 'center', fill: '#7b7b7b' })
}
function easePanel(g, p) {
  g.fillStyle = '#232323'; g.fillRect(0, 0, 720, 1600); g.drawImage(EASE, 0, 12, 720, 1588, 0, 12, 720, 1588)
  preview(g, p, 22, 84, 676, 846)
  for (let i = 0; i < 10; i++) {
    const [x, y] = tile(i), a = p.sel === i ? 1 : 0
    if (i === 0 && !a) { g.fillStyle = '#272727'; g.fillRect(x - 3, y - 3, 98, 98); rr(g, x, y, 92, 92, 18); g.fillStyle = '#383838'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; curvePath(g, preset(0), x + 18, y + 21, 57, 50); g.stroke() }
    if (a) { rr(g, x + 2, y + 2, 88, 88, 17); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke() }
    // the little sample bar under each preset, animated by that preset's own curve
    g.save(); rr(g, x, y + 108, 92, 21, 6); g.fillStyle = '#424242'; g.fill(); g.clip()
    for (let j = 5; j >= 0; j--) save(g, j ? .16 : 1, () => tri(g, x + 17 + 52 * preset(i)(clamp((p.tick % 1.7) / 1.1 - j * .035)), y + 119, .38)); g.restore()
  }
}
