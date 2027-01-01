"""Clean backdrop per shot (work/plate/K.png) and smoothed collar/face track (work/track.json).
python3 plates.py FIRST LAST"""
import sys, os, json, cv2, numpy as np
from scipy.ndimage import gaussian_filter1d as G
W = os.path.dirname(os.path.abspath(__file__)) + '/work'
S = json.load(open(W + '/../spec.json')); C = S['cuts']; A, B = map(int, sys.argv[1:3])
os.makedirs(W + '/plate', exist_ok=True)
def poly(h, w):
    y, x = np.mgrid[0:h, 0:w]; x = x / (w / 2) - 1; y = y / (h / 2) - 1
    return np.stack([x**i * y**j for i in range(6) for j in range(4) if i + j < 6], -1)
track = [None] * S['frames']
for k, (a, b) in enumerate(zip(C, C[1:])):
    a, b = max(a, A), min(b, B)
    if a >= b: continue
    acc = np.zeros((180, 320, 3)); n = np.zeros((180, 320))
    for i in range(a, b, 6):
        im = cv2.resize(cv2.imread(f'{W}/src/{i:05d}.jpg'), (320, 180), interpolation=cv2.INTER_AREA).astype(float)
        p = cv2.resize(cv2.imread(f'{W}/pha/{i:05d}.png', 0), (320, 180), interpolation=cv2.INTER_AREA)
        m = (cv2.dilate(p, np.ones((9, 9))) < 4) * 1.; acc += im * m[..., None]; n += m
    ok = n > 0; P = poly(180, 320)[ok]; Q = poly(720, 1280)
    # fit a smooth surface to the visible backdrop: fills in behind the host without inventing detail
    out = np.stack([Q @ np.linalg.lstsq(P, acc[..., c][ok] / n[ok], rcond=None)[0] for c in range(3)], -1)
    out += np.random.default_rng(1).uniform(-.5, .5, out.shape)
    cv2.imwrite(f'{W}/plate/{k}.png', out.clip(0, 255).round().astype(np.uint8))
    g = [json.load(open(f'{W}/geo/{i:05d}.json')) for i in range(a, b)]
    v = G(np.array([x['collar'] + x['face'] for x in g], float), 6, axis=0, mode='nearest').round(2).tolist()
    for i, x in zip(range(a, b), v): track[i] = x
json.dump(track, open(W + '/track.json', 'w'))
