// Drives the built site in Chromium. Start `npm run preview` first, then: node tests/e2e.cjs [suite]
// Needs Playwright available to Node (npm i -g playwright).
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const T = require('../src/course/timings.json')
const URL = process.env.URL ?? 'http://localhost:4173/'

const near = (a, b, e, m = '') => assert.ok(Math.abs(a - b) <= e, `${m}: ${a} should be within ${e} of ${b}`)
const setRange = (loc, v) => loc.evaluate((e, x) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); e.dispatchEvent(new Event('input', { bubbles: true })) }, v)
async function drag(page, from, to, steps = 6) { await page.mouse.move(...from); await page.mouse.down(); await page.mouse.move(...to, { steps }); await page.mouse.up() }
const centre = async (loc) => { await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
const slider = (page, name) => page.locator('#lab').getByRole('slider', { name, exact: true })
async function challenge(page, title, wrong, solve) {
  const card = page.locator('li', { has: page.getByRole('button', { name: title }) }).last()
  await page.getByRole('button', { name: title }).click()
  const check = card.getByRole('button', { name: 'Check my work' })
  if (wrong) { await check.click(); await card.locator('.text-bad').waitFor(); assert.match(await card.locator('.text-bad').last().innerText(), wrong, title) }
  await solve()
  await check.click()
  await card.locator('.text-good').waitFor({ timeout: 3000 }).catch(async () => { throw new Error(`${title}: ${await card.innerText()}`) })
  assert.match(await card.getByRole('button').first().innerText(), /Completed/)
}
/** Colour of a point in the mask lab, in its own 640 x 400 coordinates. */
async function pixel(page, x, y) {
  await page.getByTestId('mask-stage').scrollIntoViewIfNeeded()
  const box = await page.getByTestId('mask-stage').boundingBox()
  const s = box.width / 640
  const png = await page.screenshot({ clip: { x: box.x + x * s - 1, y: box.y + y * s - 1, width: 3, height: 3 } })
  return page.evaluate(async (b64) => { const i = new Image(); i.src = `data:image/png;base64,${b64}`; await i.decode(); const c = new OffscreenCanvas(3, 3).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(1, 1, 1, 1).data[0] }, png.toString('base64'))
}

const suites = {
  async keyframes(page) {
    await page.goto(`${URL}#keyframes`)
    const keys = (p) => page.locator(`[data-key=${p}]`)
    const time = async (loc) => +(await loc.getAttribute('aria-label')).match(/at ([\d.]+)/)[1]
    const readout = page.getByTestId('readout')
    // Moving a keyframe changes the timing, and so the speed.
    const before = +(await readout.innerText()).match(/(\d+) px\/s/)[1]
    let [x, y] = await centre(keys('position').nth(1))
    await drag(page, [x, y], [x - 60, y])
    assert.ok(await time(keys('position').nth(1)) < 1.1)
    await page.getByTestId('ruler').focus()
    for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowLeft')
    assert.ok(+(await readout.innerText()).match(/(\d+) px\/s/)[1] > before, 'closer keyframes are faster')
    // Scrub, then drag the plane: a keyframe appears.
    const ruler = await page.getByTestId('ruler').boundingBox()
    await page.mouse.click(ruler.x + ruler.width * 0.95, ruler.y + 10)
    ;[x, y] = await centre(page.getByTestId('plane'))
    await drag(page, [x, y], [x - 80, y - 60])
    assert.equal(await keys('position').count(), 4)
    // Add and remove at the playhead, values, undo.
    await page.getByRole('button', { name: 'Add opacity keyframe at playhead' }).click()
    assert.equal(await keys('opacity').count(), 1)
    await page.getByRole('button', { name: 'Remove opacity keyframe at playhead' }).click()
    assert.equal(await keys('opacity').count(), 0)
    await setRange(slider(page, 'Scale'), 150)
    assert.equal(await keys('scale').count(), 1)
    assert.match(await page.getByTestId('plane').locator('g').first().getAttribute('transform'), /scale\(1\.5\)/)
    await setRange(slider(page, 'Rotation'), 90)
    assert.match(await page.getByTestId('plane').locator('g').first().getAttribute('transform'), /rotate\(90\)/)
    await setRange(slider(page, 'Opacity'), 40)
    assert.equal(await page.getByTestId('plane').locator('g').first().getAttribute('opacity'), '0.4')
    const n = await keys('position').count()
    await keys('position').last().click()
    await page.getByRole('button', { name: 'Delete keyframe' }).click()
    assert.equal(await keys('position').count(), n - 1)
    await page.locator('#lab').getByRole('button', { name: 'Undo' }).click()
    assert.equal(await keys('position').count(), n)
    // Play and pause.
    await page.locator('#lab').getByRole('button', { name: 'Play', exact: true }).click()
    const a = await page.getByTestId('plane').getAttribute('transform')
    await page.waitForTimeout(500)
    assert.notEqual(await page.getByTestId('plane').getAttribute('transform'), a)
    await page.locator('#lab').getByRole('button', { name: 'Pause', exact: true }).click()
    const held = await page.getByTestId('plane').getAttribute('transform')
    await page.waitForTimeout(200)
    assert.equal(await page.getByTestId('plane').getAttribute('transform'), held)
    await page.getByRole('button', { name: 'Reset the demonstration' }).click()
    assert.deepEqual([await keys('position').count(), await keys('scale').count()], [3, 0])

    const at = async (t) => { const r = await page.getByTestId('ruler').boundingBox(); await page.getByTestId('ruler').scrollIntoViewIfNeeded(); const q = await page.getByTestId('ruler').boundingBox(); await page.mouse.click(q.x + (q.width * t) / 3, q.y + 10); return r }
    const put = async (px, py) => { await page.getByTestId('plane').scrollIntoViewIfNeeded(); const s = await page.locator('svg[aria-label=Composition]').boundingBox(); const k = s.width / 640; await drag(page, await centre(page.getByTestId('plane')), [s.x + px * k, s.y + py * k]) }
    await page.getByRole('button', { name: 'Empty' }).click()
    await challenge(page, 'Make it snappy', /no movement/, async () => { await at(0.2); await put(80, 200); await at(0.6); await put(560, 200) })
    await challenge(page, 'Fade it in', /two opacity keyframes/, async () => { await at(0.2); await setRange(slider(page, 'Opacity'), 0); await at(0.8); await setRange(slider(page, 'Opacity'), 100) })
    await challenge(page, 'Three things at once', /Only/, async () => { await at(0.3); await setRange(slider(page, 'Scale'), 50); await at(0.7); await setRange(slider(page, 'Scale'), 150) })
    await challenge(page, 'Give it a soft landing', /still a diamond/, async () => { await keys('position').last().click(); await page.locator('#lab').getByText('Smooth', { exact: true }).click() })
  },

  async masks(page) {
    await page.goto(`${URL}#masks`)
    const lab = page.locator('#lab')
    const pick = (t) => lab.getByText(t, { exact: true }).click()
    await pick('Matte')
    await page.getByTestId('mask-stage').scrollIntoViewIfNeeded()
    await page.waitForTimeout(500) // let the page fade in before reading colours
    const P = (x, y) => pixel(page, x, y)
    near(await P(300, 190), 255, 4, 'inside'); near(await P(40, 40), 0, 4, 'outside')
    near(await P(400, 285), 0, 4, 'ellipse corner is hidden')
    await pick('Rectangle'); near(await P(400, 285), 255, 4, 'rectangle corner is shown')
    await setRange(slider(page, 'Feather'), 80)
    near((await P(300, 60) + await P(300, 70)) / 2, 128, 6, 'feather is half way across at the path')
    assert.ok(await P(300, 85) > 170 && await P(300, 47) < 90 && await P(300, 47) > 8, 'and spreads both ways')
    await setRange(slider(page, 'Feather'), 0)
    await setRange(slider(page, 'Expansion'), 40); near(await P(300, 40), 255, 4, 'expanded')
    await setRange(slider(page, 'Expansion'), -40); near(await P(300, 90), 0, 4, 'contracted')
    await setRange(slider(page, 'Expansion'), 0)
    await setRange(slider(page, 'Mask opacity'), 50); near(await P(300, 190), 128, 4, 'half opacity')
    await setRange(slider(page, 'Mask opacity'), 100)
    await setRange(slider(page, 'Size'), 100); near(await P(300, 100), 0, 4, 'smaller'); await setRange(slider(page, 'Size'), 250)
    await pick('Conceal (Subtract)'); near(await P(300, 190), 0, 4, 'subtract hides'); near(await P(40, 40), 255, 4, 'and keeps the rest')
    // Custom shape, contracted and expanded.
    await pick('Reveal (Add)'); await pick('Custom'); near(await P(300, 190), 255, 4, 'star'); near(await P(200, 90), 0, 4, 'between star points')
    await setRange(slider(page, 'Expansion'), -40); near(await P(300, 90), 0, 4, 'star contracts'); await setRange(slider(page, 'Expansion'), 0)
    // Pen.
    await lab.getByRole('button', { name: 'Draw with the pen' }).click()
    const s = await page.getByTestId('mask-stage').boundingBox(), k = s.width / 640
    for (const [x, y] of [[60, 60], [260, 60], [60, 260], [62, 62]]) await page.mouse.click(s.x + x * k, s.y + y * k)
    near(await P(100, 100), 255, 4, 'pen inside'); near(await P(240, 240), 0, 4, 'pen outside')
    const v = await centre(page.locator('[data-vertex="1"]')); await drag(page, v, [v[0] + 200 * k, v[1]])
    near(await P(320, 72), 255, 4, 'vertex moved')
    // Every way to combine two masks, checked in each region.
    await page.getByRole('button', { name: 'Reset the lab' }).click(); await pick('Matte')
    await lab.getByRole('button', { name: 'Add a second mask' }).click()
    const [A, B, both, none] = [[215, 190], [460, 160], [370, 170], [600, 380]]
    const table = { Add: [255, 255, 255, 0], Subtract: [255, 0, 0, 0], Intersect: [0, 0, 255, 0], Difference: [255, 255, 0, 0] }
    const inverted = { Add: [0, 255, 255, 255], Subtract: [0, 0, 0, 255], Intersect: [0, 255, 0, 0], Difference: [0, 0, 255, 255] }
    for (const [mode, want] of Object.entries(table)) { await pick(mode); for (const [i, p] of [A, B, both, none].entries()) near(await P(...p), want[i], 4, `${mode} region ${i}`) }
    await lab.locator('button', { hasText: 'Mask 1' }).click(); await pick('Conceal (Subtract)')
    await lab.locator('button[aria-pressed]', { hasText: 'Mask 2' }).click()
    for (const [mode, want] of Object.entries(inverted)) { await pick(mode); for (const [i, p] of [A, B, both, none].entries()) near(await P(...p), want[i], 4, `inverted ${mode} region ${i}`) }
    // Animation.
    await page.getByRole('button', { name: 'Reset the lab' }).click(); await pick('Matte'); await pick('Grow')
    await page.waitForTimeout(300)
    await setRange(slider(page, 'Playhead'), 0); near(await P(300, 190), 0, 4, 'iris closed')
    await setRange(slider(page, 'Playhead'), 100); for (const c of [[4, 4], [636, 4], [4, 396], [636, 396]]) near(await P(...c), 255, 4, 'iris covers the corners')
    await pick('Slide across'); await setRange(slider(page, 'Playhead'), 50); near(await P(320, 190), 255, 4, 'slide middle')
    await lab.getByRole('button', { name: 'Play mask animation' }).click()
    const x1 = await page.locator('[data-mask="0"] ellipse').getAttribute('cx'); await page.waitForTimeout(250)
    assert.notEqual(await page.locator('[data-mask="0"] ellipse').getAttribute('cx'), x1)

    const reset = () => page.getByRole('button', { name: 'Reset the lab' }).click()
    const to = async (i, x, y) => { await page.getByTestId('mask-stage').scrollIntoViewIfNeeded(); const b = await page.getByTestId('mask-stage').boundingBox(), q = b.width / 640; await drag(page, await centre(page.locator(`[data-mask="${i}"]`)), [b.x + x * q, b.y + y * q]) }
    await reset()
    await challenge(page, 'Spotlight the moon', /off centre/, async () => { await setRange(slider(page, 'Size'), 150); await to(0, 452, 104); await setRange(slider(page, 'Feather'), 60) })
    await challenge(page, 'Make the moon vanish', /Conceal/, async () => { await pick('Conceal (Subtract)') })
    await reset()
    await challenge(page, 'Cut a crescent', /needs two/, async () => { await lab.getByRole('button', { name: 'Add a second mask' }).click() })
    await reset()
    await challenge(page, 'Open an iris', /not moving/, async () => { await pick('Grow') })
  },

  async graphs(page) {
    await page.goto(`${URL}#graphs`)
    const lab = page.locator('#lab')
    const css = async () => (await page.getByTestId('bezier').innerText()).match(/\(([^)]*)\)/)[1].split(',').map(Number)
    const lane = async (n) => +(await page.locator(`[data-lane=${n}]`).getAttribute('data-value'))
    const move = async (h, dx, dy) => { const p = await centre(page.locator(`[data-handle=${h}]`)); await drag(page, p, [p[0] + dx, p[1] + dy]) }
    const c0 = await css()
    await move('value-0', 60, -40)
    const c1 = await css()
    assert.ok(c1[0] > c0[0] + 0.05 && c1[1] > 0.1, `value handle ${c1}`)
    await move('value-1', -50, -30); assert.ok((await css())[2] < c1[2])
    const c2 = await css(); await move('speed-0', 0, -60); assert.ok((await css())[1] > c2[1], 'speed handle changes the same curve')
    await page.locator('[data-handle=value-0]').focus(); const c3 = await css(); await page.keyboard.press('ArrowRight'); near((await css())[0], c3[0] + 0.02, 0.011, 'keyboard')
    await lab.getByRole('button', { name: 'Undo' }).click(); assert.deepEqual(await css(), c3)
    // The curve drives the badge: compare with an independent solve.
    const solve = ([a, b, c, d], x) => { const f = (p, q, s) => 3 * p * s * (1 - s) ** 2 + 3 * q * s * s * (1 - s) + s ** 3; let s = x; for (let i = 0; i < 2000; i++) s += (x - f(a, c, s)) * 0.2; return f(b, d, s) }
    for (const [name, c] of [['Linear', [0.333, 0.333, 0.667, 0.667]], ['Ease in', [0.42, 0, 1, 1]], ['Ease out', [0, 0, 0.58, 1]], ['Ease in and out', [0.42, 0, 0.58, 1]], ['Overshoot', [0.34, 1.56, 0.64, 1]]]) {
      await lab.getByRole('button', { name, exact: true }).click()
      for (const u of [25, 60]) { await setRange(slider(page, 'Playhead'), u); near(await lane('yours'), solve(c, u / 100), 0.004, `${name} at ${u}%`); near(await lane('linear'), u / 100, 0.002, 'linear lane') }
    }
    await setRange(slider(page, 'Duration'), 3); assert.match(await lab.innerText(), /3\.0 s/)
    await lab.getByRole('button', { name: 'Play preview' }).click(); const v = await lane('yours'); await page.waitForTimeout(400); assert.notEqual(await lane('yours'), v)
    for (const k of ['Scale', 'Rotation', 'Opacity', 'Position']) await lab.getByText(k, { exact: true }).click()
    await lab.getByRole('button', { name: 'Hear the speed' }).click(); await lab.getByRole('button', { name: 'Speed is now a sound' }).click()
    const preset = (n) => () => lab.getByRole('button', { name: n, exact: true }).click()
    await preset('Linear')()
    await challenge(page, 'Build an ease in', /too brisk/, preset('Ease in'))
    await challenge(page, 'Make it land softly', /hard stop/, preset('Ease out'))
    await challenge(page, 'Overshoot, then settle', /highest point/, preset('Overshoot'))
    await preset('Ease in and out')()
    await challenge(page, 'Match the dotted curve', /Off by/, async () => { const w = (await page.locator('svg[aria-label="Value graph editor"]').boundingBox()).width - 58; await move('value-0', w * 0.36, -2); await move('value-1', -w * 0.22, 2) })
  },

  async narration(page) {
    await page.addInitScript(() => { const A = window.Audio; window.Audio = function (...a) { const x = new A(...a); window.__audio = x; return x } })
    await page.goto(`${URL}#keyframes`)
    const now = () => page.evaluate(() => ({ t: window.__audio.currentTime, paused: window.__audio.paused, word: document.querySelector('[data-now]')?.textContent, step: +document.querySelector('[data-step]').dataset.step }))
    await page.getByRole('button', { name: 'Play narration', exact: true }).click()
    // Sample for a while: the lit word must be the one the audio clock is on.
    const seen = new Set(); let checked = 0
    for (let i = 0; i < 60; i++) {
      await page.waitForTimeout(90)
      const { t, word, step } = await now()
      if (!word) continue
      // Allow for one frame of drawing between the clock and the page.
      const ok = [t, t - 0.05].some((x) => { const w = T.k1.words.filter((q) => q[1] <= x).pop(); return w && w[0] === word })
      assert.ok(ok, `at ${t} the page lit "${word}"`)
      assert.ok([t, t - 0.05].some((x) => T.k1.cues.filter((c) => c <= x).length === step), `cue at ${t}`)
      seen.add(word); checked++
    }
    assert.ok(checked > 45 && seen.size > 10, `${checked} checks, ${seen.size} words`)
    await page.getByRole('button', { name: 'Pause narration' }).click()
    const p = await now(); assert.ok(p.paused); await page.waitForTimeout(250); assert.equal((await now()).t, p.t)
    await page.getByRole('button', { name: 'Mute narration' }).click(); assert.ok(await page.evaluate(() => window.__audio.muted))
    await page.getByRole('button', { name: 'Unmute narration' }).click(); assert.ok(!(await page.evaluate(() => window.__audio.muted)))
    await page.getByRole('button', { name: 'Replay narration' }).first().click(); await page.waitForTimeout(300); assert.ok((await now()).t < 1.5 && !(await now()).paused)
    const guide = page.getByRole('region', { name: 'Guided demonstrations' })
    await guide.getByText('Sentence', { exact: true }).click(); await page.waitForTimeout(150)
    assert.equal(await page.locator('[data-now]').count(), 0); assert.ok(await page.locator('[data-captions=sentence]').count())
    await guide.getByText('Off', { exact: true }).click(); assert.equal(await page.locator('[data-captions]').count(), 0)
    await guide.getByText('Word by word', { exact: true }).click()
    // The end of a chapter ticks it off and moves on.
    await setRange(guide.getByRole('slider', { name: 'Narration progress' }), T.k1.dur - 0.4)
    await page.waitForFunction(() => document.querySelector('[aria-current=step]')?.textContent.includes('Gaps') && !window.__audio.paused, null, { timeout: 5000 })
    assert.match(await guide.locator('ol button').first().innerText(), /Completed/)
    // Every clip loads and lasts as long as its timings say.
    const lengths = await page.evaluate((ids) => Promise.all(ids.map((id) => new Promise((ok, no) => { const a = document.createElement('audio'); a.preload = 'metadata'; a.onloadedmetadata = () => ok([id, a.duration]); a.onerror = () => no(new Error(id)); a.src = `./audio/${id}.mp3` }))), Object.keys(T))
    for (const [id, d] of lengths) near(d, T[id].dur, 0.12, id)
  },

  async silent(page) {
    await page.route('**/*.mp3', (r) => r.abort())
    await page.goto(`${URL}#masks`)
    await page.getByRole('button', { name: 'Play narration', exact: true }).click()
    await page.getByText('running on their own clock').waitFor()
    await page.waitForTimeout(1500)
    assert.ok(await page.locator('[data-now]').innerText())
    return ['Failed to load resource']
  },

  async final(page) {
    await page.goto(`${URL}#final`)
    await page.getByRole('button', { name: 'Start the assessment' }).click()
    const next = () => page.getByRole('button', { name: 'Next task' }).click()
    await page.getByRole('button', { name: 'A is twice as fast' }).click(); await next()
    const key = async (n, dx) => { const p = await centre(page.locator(`[data-final-key="${n}"]`)); const k = (await page.locator('svg[aria-label^="Two keyframes"]').boundingBox()).width / 640; await drag(page, p, [p[0] + dx * 260 * k, p[1]]) }
    await page.getByRole('button', { name: 'Check' }).click(); await page.getByText('One more try').waitFor()
    await key(0, 0.3); await key(1, -0.9); await page.getByRole('button', { name: 'Check' }).click(); await page.locator('.text-good').waitFor(); await next()
    await page.getByRole('button', { name: 'The first shape with a bite' }).click(); await next()
    await setRange(page.getByRole('slider', { name: 'Feather' }), 60); await setRange(page.getByRole('slider', { name: 'Expansion' }), 20)
    await page.getByRole('button', { name: 'Check' }).click(); await page.locator('.text-good').waitFor(); await next()
    await page.getByRole('button', { name: 'Curve A' }).click(); assert.ok(await page.getByRole('button', { name: 'Curve B' }).isDisabled()); await next()
    const w = (await page.locator('svg[aria-label="Value graph editor"]').boundingBox()).width - 58, unit = 228 / 1.9
    for (const [h, dx, dy] of [['value-0', -0.4 * w, 0], ['value-1', -0.4 * w, -0.3 * unit]]) { const p = await centre(page.locator(`[data-handle=${h}]`)); await drag(page, p, [p[0] + dx, p[1] + dy]) }
    await page.getByRole('button', { name: 'Check' }).click(); await page.locator('.text-good').waitFor(); await next()
    await page.getByRole('button', { name: 'The object slows down as it reaches' }).click()
    await page.getByRole('button', { name: 'See your result' }).click()
    await page.getByRole('heading', { name: 'Course complete' }).waitFor()
    assert.match(await page.getByTestId('score').innerText(), /6 of 7/)
    await page.reload(); await page.getByText('Best score: 6 of 7').waitFor()
  },

  async quiz(page) {
    await page.goto(`${URL}#graphs`)
    const q = page.locator('#quiz > ol > li').first()
    await q.getByRole('button', { name: 'Curve A' }).click(); await q.locator('.text-bad').waitFor()
    await q.getByRole('button', { name: 'Curve C' }).click(); await q.locator('.text-good').waitFor()
    const total = await page.getByTestId('total').innerText(); assert.notEqual(total, '0%')
    await page.reload(); assert.equal(await page.getByTestId('total').innerText(), total)
    for (const r of ['home', 'keyframes', 'masks', 'final']) { await page.locator(`nav a[href="#${r}"]`).click(); await page.locator(`nav a[href="#${r}"][aria-current=page]`).waitFor() }
    await page.getByRole('button', { name: 'Reset progress' }).click(); await page.getByRole('button', { name: 'Clear', exact: true }).click()
    assert.equal(await page.getByTestId('total').innerText(), '0%')
  },

  async phone(page) {
    for (const width of [360, 390, 768]) {
      await page.setViewportSize({ width, height: 800 })
      for (const r of ['home', 'keyframes', 'masks', 'graphs', 'final']) {
        await page.goto(`${URL}#${r}`); await page.waitForTimeout(120)
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${r} overflows at ${width}`)
      }
    }
    await page.setViewportSize({ width: 390, height: 800 })
    await page.getByRole('button', { name: 'Open course menu' }).tap()
    await page.getByRole('dialog').getByRole('link', { name: /Graphs and easing/ }).tap()
    await page.getByRole('heading', { name: 'Graphs and easing', level: 1 }).waitFor(); await page.waitForTimeout(400)
    // A real finger drag on a handle.
    const css = () => page.getByTestId('bezier').innerText()
    const before = await css(); const [x, y] = await centre(page.locator('[data-handle=value-0]'))
    const cdp = await page.context().newCDPSession(page)
    const touch = (type, px, py) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: px, y: py }] })
    await touch('touchStart', x, y); for (let i = 1; i < 6; i++) await touch('touchMove', x + i * 10, y - i * 8); await touch('touchEnd')
    assert.notEqual(await css(), before, 'touch drag')
    const word = page.locator('[data-captions]').first()
    await page.getByRole('button', { name: 'Play narration', exact: true }).tap(); await page.waitForTimeout(1500)
    assert.ok(parseFloat(await word.locator('p').evaluate((e) => getComputedStyle(e).fontSize)) >= 20, 'captions stay large')
    assert.ok((await word.boundingBox()).width <= 390)
  },
}

;(async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(suites)
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const run = async (name) => {
    const context = await browser.newContext(name === 'phone' ? { viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 1000 } })
    const page = await context.newPage(); page.setDefaultTimeout(6000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(m.text()))
    try { const expected = (await suites[name](page)) ?? []; assert.deepEqual(errors.filter((e) => !expected.some((x) => e.includes(x))), []); console.log(`ok   ${name}`) }
    catch (e) { console.log(`FAIL ${name}: ${e.message.slice(0, 700)}\n${(e.stack.match(/e2e\.cjs:\d+/g) ?? []).join(' ')}`); process.exitCode = 1 }
    await context.close()
  }
  // Two at a time keeps the audio clock honest on small machines.
  const queue = [...names]
  await Promise.all([0, 1].map(async () => { while (queue.length) await run(queue.shift()) }))
  await browser.close()
})()
