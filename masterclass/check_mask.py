"""Mask QA: python3 check_mask.py FIRST LAST. Reports fabric the matte missed and skin it touched."""
import sys, os, json, cv2, numpy as np
from multiprocessing import Pool
W = os.path.dirname(os.path.abspath(__file__)) + '/work'
def f(i):
    cv2.setNumThreads(1)
    im = cv2.imread(f'{W}/src/{i:05d}.jpg').astype(int); p = cv2.imread(f'{W}/pha/{i:05d}.png', 0); s = cv2.imread(f'{W}/shirt/{i:05d}.png')[..., 2]
    x0, y0, x1, y1 = json.load(open(f'{W}/geo/{i:05d}.json'))['face']; y = np.arange(720)[:, None]
    fab = (p > 250) & (im.max(-1) < 42) & (im[..., 2] <= im[..., 0] + 2) & (y > y1 + 60)
    fab = cv2.erode(fab.astype(np.uint8), np.ones((5, 5))) > 0
    skin = (im[..., 2] - im[..., 0] > 40) & (p > 250)
    return i, (fab & (s < 128)).sum() / max(1, fab.sum()), (skin & (s > 64)).sum() / max(1, skin.sum())
if __name__ == '__main__':
    with Pool(4) as p: r = np.array(p.map(f, range(int(sys.argv[1]), int(sys.argv[2]))))
    for k, n in ((1, 'fabric missed'), (2, 'skin touched')):
        w = r[np.argsort(-r[:, k])[:6]]; print(f'{n}: mean {r[:, k].mean():.3%}  worst', ' '.join(f'{int(x[0])}:{x[k]:.2%}' for x in w))
