// node render.mjs still OUT.png t1 t2 ...  |  node render.mjs part OUT.mp4 fromFrame toFrame  |  node render.mjs sfx OUT.json
import fs from 'fs'; import { spawn } from 'child_process'; import { once } from 'events'
import { canvas, W, H, FPS } from './lib.mjs'; import { scene, overlay, FAST, CUT, SFX } from './scenes.mjs'
const [a, ga] = canvas(), [b, gb] = canvas()
function frame(n) {
  const t = n / FPS + 1e-6, cut = CUT.some(b => t >= b && t <= b + .8), N = cut ? 12 : FAST.some(([x, y]) => t >= x && t <= y) ? 6 : 1     // 180-degree shutter on fast moves
  for (let i = 0; i < N; i++) { scene(gb, t + i / N * (cut ? .3 : .5) / FPS); ga.setTransform(1, 0, 0, 1, 0, 0); ga.globalAlpha = 1 / (i + 1); ga.drawImage(b, 0, 0) }
  ga.globalAlpha = 1; overlay(ga, t); return a
}
const [mode, file, ...r] = process.argv.slice(2)
if (mode === 'sfx') fs.writeFileSync(file, JSON.stringify(SFX.sort((x, y) => x.t - y.t)))
if (mode === 'still') { const cols = Math.min(6, r.length), w = 360, h = 640, [s, g] = canvas(cols * w, Math.ceil(r.length / cols) * h); r.forEach((t, i) => { frame(Math.round(t * FPS)); g.drawImage(a, (i % cols) * w, (i / cols | 0) * h, w - 4, h - 4) }); fs.writeFileSync(file, s.toBuffer('image/png')) }
if (mode === 'full') { frame(Math.round(r[0] * FPS)); fs.writeFileSync(file, a.toBuffer('image/png')) }
if (mode === 'part') {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', FPS, '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-threads', '1', file], { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let n = +r[0]; n < +r[1]; n++) if (!ff.stdin.write(Buffer.from(frame(n).data()))) await once(ff.stdin, 'drain')
  ff.stdin.end(); await once(ff, 'close')
}
