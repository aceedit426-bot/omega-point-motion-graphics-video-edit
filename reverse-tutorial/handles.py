"""Measures where the curve handles and clip edges really are in each used recording frame, so highlight rings follow them exactly."""
import json, numpy as np
from PIL import Image
from pathlib import Path
def im(n): return np.asarray(Image.open(Path(__file__).parent / f"build/rec/{n:05d}.jpg").convert("RGB")).astype(int)
out = {}
def run(name, a, b, f):
    v = [f(im(n)) for n in range(round(a * 30), round(b * 30) + 1)]; i = [k for k, x in enumerate(v) if x is not None]
    v = np.interp(range(len(v)), i, [v[k] for k in i]); out[name] = {"from": round(a * 30), "v": [round(float(x), 1) for x in v]}; print(name, [round(x) for x in v[::6]])
def line(a):                                        # the white playhead follows the handle being dragged
    c = a[1300:1400].min(2).mean(0); x = int(c[30:770].argmax()) + 30; return x if c[x] > 190 else None
def teal(x0, x1):
    def f(a):
        p = a[1060:1440, x0:x1]; m = (p[..., 2] > 170) & (p[..., 1] > 170) & (p[..., 0] < 110); y = np.nonzero(m.sum(1) >= 12)[0]; return 1060 + y.mean() if len(y) > 8 else None
    return f
def edge(a):                                        # right end of the white frame around the selected clip
    r = a[1514:1519].min(2).mean(0) > 185; x = np.nonzero(r)[0]; return float(x.max()) if len(x) > 40 else None
run("mainMid", 50.6, 55.9, line); run("mainMid2", 72.4, 77, line); run("revMid", 108.9, 111, line)
run("mainEnd", 48.5, 50.5, teal(728, 758)); run("revStart", 107, 108.9, teal(32, 62))
run("over", 24.6, 26.2, edge); run("trim", 206.2, 207.9, edge)
json.dump(out, open(Path(__file__).parent / "build/handles.json", "w"))
