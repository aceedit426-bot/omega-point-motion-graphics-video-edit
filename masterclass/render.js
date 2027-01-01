// node render.js OUT_DIR FPS FIRST-LAST|n,n,n [workers]     renders frames (resumes: existing files are skipped)
// node render.js dev                                        scrubbable preview on http://127.0.0.1:8123/?dev
const http = require('http'), fs = require('fs'), path = require('path');
const [, , out, fps = '30', list = '', workers = '4'] = process.argv, here = __dirname, dev = out == 'dev';
const F = { 30: 30000 / 1001, 60: 60000 / 1001 }[fps], dir = path.resolve(out), name = n => path.join(dir, String(n).padStart(5, '0') + '.jpg');
const ty = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (q.method == 'POST' && !dev) { const c = []; q.on('data', d => c.push(d)); q.on('end', () => { const f = name(+u.split('/').pop()); fs.writeFileSync(f + '.t', Buffer.concat(c)); fs.renameSync(f + '.t', f); r.end('ok') }); return }
  const p = u == '/' ? '/web/index.html' : u.startsWith('/fonts/') ? '/../web/' + path.basename(u) : /^\/(work\/|spec\.json$)/.test(u) ? u : '/web' + u, f = path.join(here, p);
  if (!f.startsWith(path.dirname(here) + path.sep)) { r.statusCode = 403; return r.end() }
  fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end() } r.setHeader('content-type', ty[path.extname(f)] || 'application/octet-stream'); r.end(d) });
});
if (dev) srv.listen(8123, '127.0.0.1', () => console.log('http://127.0.0.1:8123/?dev'));
else srv.listen(0, '127.0.0.1', async () => {
  const { chromium } = require('playwright'); fs.mkdirSync(dir, { recursive: true });
  let fr = list.includes('-') ? (([a, b]) => Array.from({ length: b - a }, (_, i) => a + i))(list.split('-').map(Number)) : list.split(',').map(Number);
  const total = fr.length; fr = fr.filter(n => !fs.existsSync(name(n))); const todo = fr.length, t0 = Date.now(); let bad = 0;
  await Promise.all(Array.from({ length: Math.min(+workers, todo) }, async () => {
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    p.on('pageerror', e => { bad++; console.error('page error:', e.message) }); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction(() => window.ready); await p.evaluate(() => init());
    while (fr.length) { const batch = fr.splice(0, 8); await p.evaluate(async ([b, f]) => { for (const n of b) { await frame(n, f); await post('/out/' + n) } }, [batch, F]) } await b.close();
  })).catch(e => { bad++; console.error(e.message) });
  console.log(`rendered ${todo} of ${total} frames, ${((Date.now() - t0) / Math.max(1, todo)) | 0} ms each`); srv.close(); process.exit(bad ? 1 : 0);
});
