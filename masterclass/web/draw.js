// Drawing kit: easing, kinetic type and the textured illustration style. Everything is a pure function of time.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lin = (t, a, d) => clamp((t - a) / d);
export const outC = x => 1 - (1 - x) ** 3, outQ = x => 1 - (1 - x) ** 5, inC = x => x ** 3, io = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
export const spring = (t, f = 2.1, k = 6.5) => t <= 0 ? 0 : 1 - Math.exp(-k * t) * Math.cos(2 * Math.PI * f * t);
export const mix = (a, b, x) => a + (b - a) * x;
export const INK = '#14151a', CREAM = '#f6eddc', CHAMP = '#ecd3a0';
export const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) };
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mixHex = (a, b, x) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], x)))})` };

// pop-in with volume-preserving squash and stretch, plus an optional quick exit
export function pop(g, x, y, t, a, out, body, { rot = 0, from = .2 } = {}) {
  if (t < a || t >= out) return;
  const s = spring(t - a), e = 1 - inC(lin(t, out - .2, .2)), v = Math.exp(-7 * (t - a)) * Math.sin(2 * Math.PI * 2.1 * (t - a));
  const k = mix(from, 1, s) * e; if (k <= .002) return;
  g.save(); g.translate(x, y); g.rotate(rot * (1 - s)); g.scale(k * (1 - .28 * v), k * (1 + .28 * v)); body(t - a); g.restore();
}
export const font = (size, w = 800, st = 'expanded') => `${w} ${st} ${size}px Arch`;
// letters rise out of their own baseline, stretched while fast
export function word(g, str, x, y, size, t, a, out, { color = CREAM, align = 'left', w = 800, st = 'expanded', stagger = .028 } = {}) {
  if (t < a || t >= out) return 0;
  g.save(); g.font = font(size, w, st); g.letterSpacing = (-size * .022).toFixed(2) + 'px'; g.textBaseline = 'alphabetic'; g.fillStyle = color;
  const W = g.measureText(str).width, x0 = align == 'left' ? x : align == 'right' ? x - W : x - W / 2;
  g.beginPath(); g.rect(x0 - size, y - size * 1.02, W + 2 * size, size * 1.3); g.clip();
  const e = inC(lin(t, out - .18, .18));
  [...str].forEach((c, i) => {
    const u = t - a - i * stagger; if (u <= 0) return;
    const s = spring(u, 1.7, 8.5), v = 1 - s, lx = x0 + g.measureText(str.slice(0, i + 1)).width - g.measureText(c).width;
    g.save(); g.translate(lx, y + v * size * 1.15 - e * size * 1.35); g.scale(1, 1 + .35 * Math.abs(v)); g.fillText(c, 0, 0); g.restore();
  });
  g.restore(); return W;
}

// ---- illustration style: flat shape + print-style dot shading on the lower right + dark ink line, slightly off register
export const rr = (x, y, w, h, r) => { const p = new Path2D; p.roundRect(x, y, w, h, r); return p };
export const cir = (x, y, r) => { const p = new Path2D; p.arc(x, y, r, 0, 7); return p };
export const P = d => new Path2D(d);
export function tone(g, p, fill, box, { shade = INK, amt = 1, ink = 5, off = 3 } = {}) {
  const [x, y, w, h] = box;
  g.save(); g.translate(off, off); g.fillStyle = fill; g.fill(p); g.clip(p); g.fillStyle = shade; g.globalAlpha *= .5; g.beginPath();
  const s = 7; for (let j = 0, v = y; v < y + h + s; v += s * .87, j++) for (let u = x + (j % 2) * s / 2; u < x + w + s; u += s) {
    const k = ((u - x) / w * .55 + (v - y) / h * .45 - .5) * 2, r = clamp(k) * 3.3 * amt; if (r > .35) { g.moveTo(u + r, v); g.arc(u, v, r, 0, 6.3) } }
  g.fill(); g.restore();
  if (ink) { g.lineWidth = ink; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(p) }
}
export function line(g, d, color, w = 7, prog = 1, len = 600) {
  if (prog <= 0) return; g.save(); g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = 'round';
  if (prog < 1) g.setLineDash([len * prog, len * 2]); g.stroke(d instanceof Path2D ? d : P(d)); g.restore();
}
export function spark(g, x, y, r, color, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = color; g.beginPath();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); g.quadraticCurveTo(0, 0, Math.cos(a + Math.PI / 2) * r, Math.sin(a + Math.PI / 2) * r) }
  g.fill(); g.restore();
}
const sub = (g, t, a, x, y, f) => pop(g, x, y, t, a, 1e9, f, { from: 0 });

// Each illustration is drawn around (0,0) in roughly a 260 px box. u = seconds since it appeared, c = accent colour.
export const art = {
  steps(g, u, c) {
    [[-130, 60, 1], [-45, 110, 2], [40, 160, 3]].forEach(([x, h], i) => { const s = spring(u - i * .32, 2, 7); if (s > 0) { const H = h * s; tone(g, rr(x, 110 - H, 84, H, 6), [CREAM, CHAMP, c][i], [x, 110 - H, 84, H]) } });
    const f = u - 1.3; if (f > 0) { const s = spring(f), w = Math.sin(u * 6) * 5; line(g, `M82 -52 V${-52 - 92 * s}`, CREAM, 7); if (f > .1) tone(g, P(`M85 ${-142 * s} q32 ${-14 + w} 66 2 l-14 22 l14 22 q-34 ${-14 - w} -66 0z`), c, [85, -145, 66, 50]) }
  },
  magnifier(g, u, c) {
    g.rotate(Math.sin(u * 3) * .1); g.save(); g.rotate(.75); tone(g, rr(88, -15, 100, 30, 14), c, [88, -15, 100, 30]); g.restore();
    tone(g, cir(0, 0, 96), CREAM, [-96, -96, 192, 192]); g.fillStyle = INK; g.fill(cir(3, 3, 74));
    line(g, 'M-50 -18 A54 54 0 0 1 -18 -50', CREAM, 9); const k = 1 + .15 * Math.sin(u * 9); spark(g, 8, 8, 44 * k, c, u * .8); spark(g, 40, -30, 15 * k, CREAM);
  },
  eye(g, u, c) {
    const bl = 1 - .92 * Math.exp(-(((u - .62) / .06) ** 2)); g.save(); g.scale(1, mix(.25, 1, bl));
    const e = P('M-130 0 Q0 -118 130 0 Q0 118 -130 0z'); tone(g, e, CREAM, [-130, -60, 260, 120]); const x = Math.sin(u * 4) * 20; tone(g, cir(x, 0, 47), c, [x - 47, -47, 94, 94]); g.fillStyle = INK; g.fill(cir(x, 0, 22)); g.fillStyle = CREAM; g.fill(cir(x + 12, -13, 8)); g.restore();
    [-.5, 0, .5].forEach((a, i) => { const s = outC(lin(u, .15 + i * .06, .3)); g.save(); g.rotate(a); line(g, `M0 -96 V${-96 - 36 * s}`, c, 9, s > 0 ? 1 : 0); g.restore() });
  },
  pin(g, u, c) {
    for (let i = 0; i < 3; i++) { const k = (u * .8 + i / 3) % 1; g.save(); g.globalAlpha *= (1 - k) * .9; g.strokeStyle = CREAM; g.lineWidth = 4; g.setLineDash([3, 12]); g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 105, 40 + 110 * k, 13 + 34 * k, 0, 0, 7); g.stroke(); g.restore() }
    const y = -240 * (1 - outC(lin(u, 0, .22))) - 34 * Math.abs(Math.sin((u - .22) * 9)) * Math.exp(-(u - .22) * 5) * (u > .22);
    g.save(); g.translate(0, y); tone(g, P('M0 105 C-30 50 -84 14 -84 -42 A84 84 0 0 1 84 -42 C84 14 30 50 0 105z'), c, [-84, -126, 168, 230]); tone(g, cir(0, -42, 34), CREAM, [-34, -76, 68, 68]); g.restore();
  },
  plant(g, u, c, big) {
    tone(g, P('M-62 50 H62 L46 128 H-46z'), CHAMP, [-62, 50, 124, 78]); tone(g, rr(-72, 32, 144, 28, 6), CREAM, [-72, 32, 144, 28]);
    const H = big ? 190 : 62, s = outC(lin(u, .1, big ? 1.1 : .6)), sw = Math.sin(u * 2.4) * 5; line(g, `M0 30 Q${-14} ${30 - H * s / 2} ${sw} ${30 - H * s}`, CREAM, 9);
    const leaf = (y, d, k, a) => { const q = spring(u - a, 1.8, 6); if (q <= 0) return; g.save(); g.translate(sw * .6, y); g.scale(d * k * q, k * q); tone(g, P('M0 0 C14 -50 66 -62 100 -46 C90 -8 48 18 0 0z'), d > 0 ? c : CREAM, [0, -55, 100, 60]); line(g, 'M8 -4 Q46 -18 80 -38', INK, 4); g.restore() };
    if (big) { leaf(-10, 1, .85, .3); leaf(-45, -1, .95, .5); leaf(-95, 1, .95, .7); leaf(-120, -1, .75, .9); leaf(-155, 1, .6, 1.1) } else { leaf(-26, 1, .62, .35); leaf(-26, -1, .62, .45) }
  },
  bulb(g, u, c) {
    const on = lin(u, .42, .08); [...Array(8)].forEach((_, i) => { const s = spring(u - .42 - i * .012, 2.4, 7); if (s <= 0) return; g.save(); g.rotate(-Math.PI / 2 + (i - 3.5) * .47); line(g, `M${112} -0 H${112 + 44 * s}`, i % 2 ? CREAM : c, 9); g.restore() });
    tone(g, P('M-36 72 C-36 38 -84 24 -84 -28 A84 84 0 0 1 84 -28 C84 24 36 38 36 72z'), on ? CHAMP : '#6b6a70', [-84, -112, 168, 184]); line(g, 'M-20 66 L-28 -6 L-9 12 L0 -8 L9 12 L28 -6 L20 66', on ? INK : '#3a3b42', 6);
    tone(g, rr(-36, 74, 72, 18, 6), CREAM, [-36, 74, 72, 18]); tone(g, rr(-36, 94, 72, 18, 6), CREAM, [-36, 94, 72, 18]); tone(g, rr(-20, 114, 40, 14, 7), c, [-20, 114, 40, 14]);
  },
  bubble(g, u, c, str, flip) {
    g.save(); if (flip) g.scale(-1, 1); tone(g, P('M-120 -88 H120 Q152 -88 152 -56 V36 Q152 68 120 68 H70 L104 122 L14 68 H-120 Q-152 68 -152 36 V-56 Q-152 -88 -120 -88z'), c, [-152, -88, 304, 200], { amt: .7 }); g.restore();
    g.font = font(76, 800); g.textAlign = 'center'; g.fillStyle = c == CREAM ? INK : CREAM; g.fillText(str, 0, 18); g.textAlign = 'left';
  },
  shake(g, u, c) {
    const d = 130 * (1 - outQ(lin(u, 0, .3))), y = u > .3 ? Math.sin((u - .3) * 15) * 13 * Math.exp(-(u - .3) * 2.4) : 0; g.translate(0, y);
    // left arm with sleeve, right arm with sleeve, clasped mitts and four fingers on top
    g.save(); g.translate(d, 0); g.rotate(-.12); tone(g, rr(58, -38, 84, 76, 8), c, [58, -38, 84, 76]); tone(g, rr(48, -44, 24, 88, 6), CREAM, [48, -44, 24, 88]); tone(g, P('M50 -30 H-6 Q-52 -38 -66 -4 Q-64 30 -22 36 H50z'), CHAMP, [-66, -34, 116, 70]); g.restore();
    g.save(); g.translate(-d, 0); g.rotate(.12); tone(g, rr(-142, -38, 84, 76, 8), CREAM, [-142, -38, 84, 76]); tone(g, rr(-72, -44, 24, 88, 6), c, [-72, -44, 24, 88]); tone(g, P('M-50 -30 H-8 Q28 -36 40 -12 L8 4 L-6 34 H-50z'), '#f0b98c', [-50, -34, 90, 70]);
    for (let i = 0; i < 4; i++) tone(g, rr(-2 + i * 13, -4 + i * 1 - i * i * 1.3, 15, 46 - i * 5, 8), '#f0b98c', [0, 0, 60, 46], { amt: .5, ink: 4 }); g.restore();
    if (u > .32) [-.5, 0, .5].forEach(a => { g.save(); g.rotate(a); const s = outC(lin(u, .32, .25)); line(g, `M0 ${-66 - 10 * s} V${-66 - 42 * s}`, c, 8); g.restore() });
  },
  target(g, u, c) {
    [[118, CREAM], [84, c], [50, CREAM], [20, c]].forEach(([r, f], i) => { const s = spring(u - i * .05); if (s > 0) tone(g, cir(0, 0, r * s), f, [-r, -r, 2 * r, 2 * r], { amt: .8 }) });
    const k = outQ(lin(u, .32, .16)), wob = u > .48 ? Math.sin((u - .48) * 40) * .07 * Math.exp(-(u - .48) * 7) : 0; if (k > 0) { g.save(); g.translate(260 * (1 - k), -260 * (1 - k)); g.rotate(-Math.PI / 4 + wob); line(g, 'M0 0 H150', INK, 15); line(g, 'M0 0 H150', CHAMP, 7); tone(g, P('M118 0 L136 -24 H178 L160 0 L178 24 H136z'), CHAMP, [118, -24, 60, 48], { ink: 4 }); g.restore() }
  },
  gauge(g, u, c) {
    tone(g, P('M-136 62 A136 136 0 0 1 136 62 Q136 80 118 80 H-118 Q-136 80 -136 62z'), CREAM, [-136, -74, 272, 154]);
    const n = spring(u - .15, 1.5, 4.5); g.lineCap = 'butt'; for (let i = 0; i < 7; i++) { const a = Math.PI * (1.06 + i * .13); g.strokeStyle = i / 7 < n * .84 ? c : '#b9b0a0'; g.lineWidth = 26; g.beginPath(); g.arc(0, 58, 98, a, a + Math.PI * .1); g.stroke() }
    g.save(); g.translate(0, 56); g.rotate(mix(-1.45, .95, n)); tone(g, P('M-9 8 L0 -96 L9 8z'), INK, [-9, -96, 18, 100], { off: 0 }); g.restore(); tone(g, cir(0, 56, 17), c, [-17, 39, 34, 34]);
  },
  business(g, u, c) {
    [46, 78, 112].forEach((h, i) => { const s = spring(u - .22 - i * .09); if (s > 0) tone(g, rr(-62 + i * 46, -28 - h * s, 36, h * s + 30, 5), [CREAM, CHAMP, CREAM][i], [-62 + i * 46, -28 - h, 36, h]) });
    line(g, 'M-34 -22 V-36 Q-34 -50 -20 -50 H20 Q34 -50 34 -36 V-22', INK, 20); line(g, 'M-34 -22 V-36 Q-34 -50 -20 -50 H20 Q34 -50 34 -36 V-22', CREAM, 10);
    tone(g, rr(-118, -24, 236, 142, 18), c, [-118, -24, 236, 142]); line(g, 'M-114 38 Q0 74 116 38', INK, 6); tone(g, rr(-18, 38, 36, 32, 6), CREAM, [-18, 38, 36, 32]);
  },
  health(g, u, c) {
    line(g, 'M-44 -22 C-60 -112 60 -112 44 -22', INK, 38); line(g, 'M-44 -22 C-60 -112 60 -112 44 -22', CREAM, 27);
    tone(g, P('M-52 -32 H52 Q104 2 96 62 Q90 118 58 118 H-58 Q-90 118 -96 62 Q-104 2 -52 -32z'), c, [-98, -32, 196, 150]);
    const d = 'M-128 48 H-46 L-26 8 L0 90 L24 24 L38 48 H128', p = lin(u, .2, .5); line(g, d, INK, 17, p, 420); line(g, d, CREAM, 8, p, 420); if (p >= 1) { const q = (u * 1.3) % 1; g.fillStyle = CREAM; g.fill(cir(128, 48, 8 + 7 * (1 - q))) }
  },
  hearts(g, u, c) {
    const b = 1 + .09 * Math.max(0, Math.sin(u * 8)), H = 'M0 30 C-58 -8 -34 -50 0 -22 C34 -50 58 -8 0 30z';
    sub(g, u, 0, -44, -26, () => { tone(g, P('M-64 -62 H64 Q86 -62 86 -40 V30 Q86 52 64 52 H-22 L-56 88 V52 H-64 Q-86 52 -86 30 V-40 Q-86 -62 -64 -62z'), CREAM, [-86, -62, 172, 140]); g.scale(b, b); tone(g, P(H), c, [-45, -45, 90, 75], { off: 1 }) });
    sub(g, u, .22, 54, 44, () => { tone(g, P('M64 -62 H-64 Q-86 -62 -86 -40 V30 Q-86 52 -64 52 H22 L56 88 V52 H64 Q86 52 86 30 V-40 Q86 -62 64 -62z'), c, [-86, -62, 172, 140]); g.scale(b, b); tone(g, P(H), CREAM, [-45, -45, 90, 75], { off: 1 }) });
  },
  stroller(g, u, c) {
    g.save(); g.translate(-26, 0); line(g, 'M70 -14 L112 -74 H134', INK, 19); line(g, 'M70 -14 L112 -74 H134', CREAM, 9);
    tone(g, P('M-92 -14 A84 84 0 0 1 -8 -98 V-14z'), CHAMP, [-92, -98, 84, 84]); tone(g, P('M-92 -14 H78 Q72 62 -8 62 Q-88 62 -92 -14z'), c, [-92, -14, 170, 76]); line(g, 'M-46 60 L-58 88 M36 52 L50 88', CREAM, 9);
    for (const x of [-60, 52]) { tone(g, cir(x, 96, 25), CREAM, [x - 25, 71, 50, 50]); g.save(); g.translate(x, 96); g.rotate(u * 3); line(g, 'M-14 0 H14 M0 -14 V14', INK, 5); g.restore() } g.restore();
    [[82, 74, c, 0], [124, 74, CREAM, .12], [103, 32, CHAMP, .24]].forEach(([x, y, f, a]) => { const q = lin(u, .2 + a, .22); if (q > 0) { const yy = y - 150 * (1 - q * q); tone(g, rr(x, yy, 42, 42, 6), f, [x, yy, 42, 42]) } });
  },
  people(g, u, c) {
    [[-96, CREAM, 0], [0, c, .1], [96, CHAMP, .2]].forEach(([x, f, a], i) => { const s = spring(u - a, 1.9, 6); if (s <= 0) return; g.save(); g.translate(x, 110); const up = Math.abs(Math.sin(u * 5 + i * .7)) * 14; g.translate(0, -up); g.scale(1, s);
      const arm = -60 - 12 * Math.sin(u * 5 + i); for (const d of [-1, 1]) { const p = `M${d * 26} -84 Q${d * 52} -92 ${d * 50} ${-96 + arm}`; line(g, p, INK, 23); line(g, p, f, 13) }
      tone(g, P('M-36 0 V-66 Q-36 -102 0 -102 Q36 -102 36 -66 V0z'), f, [-36, -102, 72, 102]); tone(g, cir(0, -140, 30), i == 1 ? CREAM : '#f0b98c', [-30, -170, 60, 60]); g.restore() });
  },
};
