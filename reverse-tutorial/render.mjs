// node render.mjs still OUT.png t1 t2 ...  |  full OUT.png t  |  part OUT.mp4 fromFrame toFrame  |  sfx OUT.json
import fs from 'fs'; import { spawn } from 'child_process'; import { once } from 'events'
import { canvas, W, H, FPS, TOTAL, load } from './lib.mjs'; import { scene, overlay, FAST, SFX } from './scenes.mjs'
const [a, ga] = canvas(), [b, gb] = canvas()
async function frame(n) {
  const t = n / FPS + 1e-6, N = FAST.some(([x, y]) => t >= x && t <= y) ? 6 : 1     // 180-degree shutter on fast moves
  do { for (let i = 0; i < N; i++) { scene(gb, t + i / N * .5 / FPS); ga.setTransform(1, 0, 0, 1, 0, 0); ga.globalAlpha = 1 / (i + 1); ga.drawImage(b, 0, 0) } } while (await load())
  ga.globalAlpha = 1; overlay(ga, t); return a
}
const [mode, file, ...r] = process.argv.slice(2)
if (mode === 'sfx') fs.writeFileSync(file, JSON.stringify(SFX.sort((x, y) => x.t - y.t)))
if (mode === 'still') { const cols = 3, w = 800, h = 450, [s, g] = canvas(cols * w, Math.ceil(r.length / cols) * h); for (const [i, t] of r.entries()) { await frame(Math.round(t * FPS)); g.drawImage(a, (i % cols) * w, (i / cols | 0) * h, w - 4, h - 4); g.font = '20px Body'; g.fillStyle = '#ff0'; g.fillText(t, (i % cols) * w + 380, (i / cols | 0) * h + 20) } fs.writeFileSync(file, s.toBuffer('image/png')) }
if (mode === 'full') { await frame(Math.round(r[0] * FPS)); fs.writeFileSync(file, a.toBuffer('image/png')) }
if (mode === 'part') {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', FPS, '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-threads', '1', file], { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let n = +r[0]; n < Math.min(+r[1], Math.round(TOTAL * FPS)); n++) if (!ff.stdin.write(Buffer.from((await frame(n)).data()))) await once(ff.stdin, 'drain')
  ff.stdin.end(); await once(ff, 'close')
}
