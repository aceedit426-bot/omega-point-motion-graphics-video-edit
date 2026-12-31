"""Screenshots -> clean plates: the artwork, a night grade of it, and the ten Ease curves traced from the panel."""
from PIL import Image, ImageFilter; import numpy as np, json
art = Image.open("assets/main.png").convert("RGB").crop((0, 206, 720, 1106))
big = art.resize((2160, 2700), Image.LANCZOS).filter(ImageFilter.UnsharpMask(3, 70, 3))
big.save("build/art.png")
a = np.asarray(big).astype(np.float32) / 255
l = (a @ np.array([.3, .59, .11], np.float32))[..., None]
c = np.clip((l * .75 + a * .25), 0, 1) ** 1.35
night = c * np.array([.26, .42, .95], np.float32) + np.array([.015, .02, .07], np.float32)
Image.fromarray((np.clip(night, 0, 1) * 255).astype(np.uint8)).save("build/night.png")
im = np.asarray(Image.open("assets/ease.png").convert("L")).astype(float); out = []
for y in (1162, 1333):
    for x in (64, 188, 313, 438, 562):
        g = im[y + 8:y + 84, x + 8:x + 84] - 60; g[g < 40] = 0
        cols = [i for i in range(76) if g[:, i].any()]
        v = np.array([(g[:, i] * np.arange(76)).sum() / g[:, i].sum() for i in cols])
        v[0] = max(v[0], np.nonzero(g[:, cols[0]])[0].max() - 1) if v[0] > 50 else v[0]
        f = (v[0] - v) / (v[0] - v[-1])
        u = np.linspace(0, 1, 61); f = np.interp(u, np.linspace(0, 1, len(f)), f)
        f = np.convolve(np.pad(f, 1, "edge"), [.25, .5, .25], "valid"); f[0], f[-1] = 0, 1
        out.append([round(float(k), 4) for k in f])
out[0] = [i / 60 for i in range(61)]
json.dump(out, open("build/curves.json", "w"))
