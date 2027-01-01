"""Original score, sound effects and final mix. Everything is synthesised here, so there is nothing to license."""
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly
M = json.load(open('build/timing.json')); SEC, CUE, TOT = M['sec'], M['cues'], M['total']
SR = 48000; N = round(TOT * SR); rng = np.random.default_rng(4)
T = lambda d: np.arange(int(d * SR)) / SR
flt = lambda x, f, k="low", o=2: sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(bus, x, at, g=1, pan=0):
    i = int(at * SR); x = x[:max(0, N - i)]
    if x.ndim == 1: x = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.414
    bus[i:i + len(x)] += x * g
def env(n, a, r): t = np.arange(n) / SR; return np.clip(t / a, 0, 1) * np.clip((n / SR - t) / r, 0, 1)
ir = np.stack([flt(rng.normal(size=int(2.8 * SR)), 5200) for _ in "lr"], 1) * np.exp(-T(2.8) * 2.3)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
rev = lambda x: np.stack([fftconvolve(x[:, i], ir[:, i])[:N] for i in (0, 1)], 1)

# ---- score: 96 bpm soft electronic. Drums drop out for the hook, the key rule and the sign-off; the finished edit gets the full beat. ----
NB = int(TOT / 2.5); bar = lambda t: int(t / 2.5)
QUIET = {*range(0, 3), *range(bar(SEC['dur']), bar(CUE['e2'])), *range(bar(SEC['len']), bar(CUE['h3'])), bar(SEC['result']), *range(bar(SEC['outro']), NB + 2)}; FULL = range(bar(SEC['recap']), bar(CUE['l1']))
CH = [(45, 60, 64, 67, 71), (41, 60, 64, 65, 69), (48, 60, 64, 67, 74), (43, 59, 62, 67, 69)]
pad, pluck, low, drum = (np.zeros((N, 2)) for _ in range(4)); beat = .625
for b in range(NB + 1):
    t0, c = b * 2.5, CH[b % 4] if b < NB - 2 else CH[0]
    lvl = .75 if b < 4 else 1; t = T(3.6 if b < NB else 2.5); e = env(len(t), .9, 1.1 if b < NB else 1.8)
    for ch in (0, 1):
        x = sum(sum(np.sin(2 * np.pi * hz(m) * (1 + d) * t * h + rng.uniform(0, 6)) / h ** 1.6 for h in range(1, 7)) for m in c[1:] for d in (-.0022, .0026 if ch else .0019))
        y = np.zeros((len(t), 2)); y[:, ch] = flt(x, 1500) * e * .02 * lvl; add(pad, y, t0)
    add(low, np.tanh(1.6 * np.sin(2 * np.pi * hz(c[0] - 12) * t)) * env(len(t), .03, 1.2) * .1 * lvl, t0)
    if b >= 1 and b < NB - 1 and b % 16 != 15:
        for k in range(8):
            m = (c[1:] + (c[1] + 12,))[[0, 2, 4, 1, 3, 2, 4, 3][k]] + 12; q = T(1.1)
            add(pluck, (np.sin(2 * np.pi * hz(m) * q) + .35 * np.sin(4 * np.pi * hz(m) * q)) * np.exp(-q * 6) * env(len(q), .004, .1) * .035 * (1.2 if k % 4 == 0 else .8), t0 + k * beat / 2, 1, .55 * (-1) ** k)
    if b not in QUIET:
        dg = 1.35 if b in FULL else 1
        for k in (0, 2):
            q = T(.4); add(drum, np.sin(2 * np.pi * (46 * q + 9 * (1 - np.exp(-q * 32)))) * np.exp(-q * 9) * .3 * dg, t0 + k * beat)
        for k in (1, 3): q = T(.18); add(drum, flt(rng.normal(size=len(q)), 1800, "high") * np.exp(-q * 30) * .035 * dg, t0 + k * beat, 1, .15)
        for k in range(8): q = T(.05); add(drum, flt(rng.normal(size=len(q)), 7500, "high") * np.exp(-q * 90) * .014, t0 + k * beat / 2, 1, .3 * (-1) ** k)
music = pad + pluck + low + drum + .5 * rev(pad * .5 + pluck)

# ---- effects ----
def sweep(d, a, b, peak=.5):
    n = rng.normal(size=(int(d * SR), 2)); k = np.linspace(0, 1, len(n)); o = np.zeros_like(n); B = 960
    for i in range(0, len(n), B):                    # short overlapped blocks of band-passed noise
        f = a * (b / a) ** k[i]; w = n[max(0, i - B):i + 2 * B]; y = sosfilt(butter(2, [f * .6, min(f * 1.6, 20000)], "band", fs=SR, output="sos"), w, axis=0)[min(i, B):]; y = y[:2 * B] * np.hanning(2 * B)[:len(y[:2 * B]), None]; o[i:i + len(y)] += y
    return o * (np.where(k < peak, k / peak, (1 - k) / (1 - peak)) ** 1.8)[:, None]
def tone(fs, d, dec): q = T(d); return sum(np.sin(2 * np.pi * f * q) * np.exp(-q * dec * (1 + i * .4)) / (1 + i * .5) for i, f in enumerate(fs)) * env(len(q), .002, .05)
def boom(): q = T(2.2); return np.tanh(1.5 * np.sin(2 * np.pi * (38 * q + 10 * (1 - np.exp(-q * 14)))) * np.exp(-q * 2.4)) * .8
FX = {"tap": (lambda: tone([1900, 3100], .06, 80) + .5 * tone([240], .06, 60), .16), "key": (lambda: tone([hz(76), hz(83), hz(88)], .9, 7), .1), "chime": (lambda: tone([hz(76), hz(79), hz(83), hz(88)], 1.6, 3.5), .1),
      "pop": (lambda: np.sin(2 * np.pi * np.cumsum(np.geomspace(300, 820, int(.11 * SR))) / SR) * env(int(.11 * SR), .004, .07), .16), "slide": (lambda: sweep(.45, 700, 2600, .6), .11), "flip": (lambda: sweep(.35, 2600, 700, .4), .13),
      "whoosh": (lambda: sweep(.75, 260, 2400, .45), .2), "reveal": (lambda: sweep(1.9, 200, 3800, .72), .2), "shutter": (lambda: np.concatenate([tone([2600], .05, 90), np.zeros(1500), tone([1700], .06, 80)]), .22), "boom": (boom, .5)}
fx = np.zeros((N, 2))
for s in json.load(open("build/sfx.json")): f, g = FX[s["type"]]; add(fx, f(), max(0, s["t"]), g)
for c in (CUE['h2'], SEC['recap'], CUE['m1']): r = sweep(1.5, 250, 5200, .93); add(fx, r, c - 1.5, .15)      # riser into each chapter
fx += .3 * rev(fx)

# ---- voice and mix ----
v, sr = sf.read("build/voice.wav"); v = resample_poly(v, 2, 1)[:N]; v = flt(v, 75, "high") + .22 * flt(v, 3200, "high", 1)
lev = np.sqrt(np.maximum(sosfiltfilt(butter(1, 12, fs=SR, output="sos"), v ** 2), 1e-9)); th = .09; v *= np.where(lev > th, (lev / th) ** -.45, 1); v *= .13 / np.sqrt(np.mean(v[np.abs(v) > .01] ** 2))
act = sosfiltfilt(butter(1, 1.6, fs=SR, output="sos"), (lev > .006).astype(float)).clip(0, 1); duck = 10 ** (-7.5 * act / 20)
k = np.arange(N) / SR; fade = np.clip(k / .6, 0, 1) * np.clip((TOT - .1 - k) / 2, 0, 1)
gain = .5; m = music * (gain * duck * fade)[:, None]; e = fx * (10 ** (-3 * act / 20) * np.clip((TOT - .02 - k) / .5, 0, 1))[:, None]
mix = np.stack([v, v], 1) + m + e
sf.write("build/mix.wav", mix * .8 / np.abs(mix).max(), SR, subtype="FLOAT"); s = act > .9
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print("voice %.1f  music under voice %.1f  fx under voice %.1f  music in gaps %.1f dB" % (db(v[s]), db(m[s]), db(e[s]), db(m[act < .1])))
