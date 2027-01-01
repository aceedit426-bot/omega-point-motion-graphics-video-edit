"""Per-frame masks: python3 mask.py FIRST LAST  (output frames [FIRST,LAST), 29.97 fps numbering)

work/src/N.jpg   source frame
work/pha/N.png   whole-person matte (Robust Video Matting)
work/shirt/N.png red: fabric-only matte (person AND clothes AND not skin or watch), green: fabric shading x4
work/geo/N.json  face box and collar point, source pixels

The shirt matte is solved per pixel. Skin is strongly red-over-blue and the polo is neutral
and nearly black, so a motion-blurred finger over fabric gets a fractional value, not a hard edge.
The 256px semantic model only decides *where* fabric can be; it never draws the edge.
"""
import sys, os, json, cv2, numpy as np
from multiprocessing import Pool
H = os.path.dirname(os.path.abspath(__file__)); W = H + '/work'; M = H + '/../models'
CUTS = json.load(open(H + '/spec.json'))['cuts']
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def job(seg):
    a, b, warm = seg
    import onnxruntime as ort
    from ai_edge_litert.interpreter import Interpreter
    cv2.setNumThreads(1)
    o = ort.SessionOptions(); o.intra_op_num_threads = o.inter_op_num_threads = 1
    rvm = ort.InferenceSession(M + '/rvm.onnx', o, providers=['CPUExecutionProvider'])
    it = Interpreter(M + '/multiclass.tflite', num_threads=1); it.allocate_tensors()
    ii, oi = it.get_input_details()[0]['index'], it.get_output_details()[0]['index']
    rec = [np.zeros((1, 1, 1, 1), np.float32)] * 4
    load = lambda i: cv2.imread(f'{W}/src/{i:05d}.jpg')[:, :, ::-1].astype(np.float32) / 255
    def matte(im):
        nonlocal rec
        _, p, *rec = rvm.run(None, dict(src=im.transpose(2, 0, 1)[None], r1i=rec[0], r2i=rec[1], r3i=rec[2], r4i=rec[3],
                                        downsample_ratio=np.array([.375], np.float32)))
        return p[0, 0]
    reuse = all(os.path.exists(f'{W}/pha/{i:05d}.png') for i in range(a, b))
    if not reuse:
        for i in warm: matte(load(i))
    w, h = 1280, 720; y0 = (w - h) // 2; yy = np.arange(h)[:, None]
    up = lambda c: cv2.resize(c.astype(np.float32), (w, w), interpolation=cv2.INTER_CUBIC)[y0:y0 + h].clip(0, 1)
    sem, box, spot = [], [], []
    for i in range(a, b):                                  # pass 1: matte, semantics, face, watch position
        im = load(i)
        if not reuse: cv2.imwrite(f'{W}/pha/{i:05d}.png', (matte(im) * 255 + .5).astype(np.uint8))
        sq = np.zeros((w, w, 3), np.float32); sq[y0:y0 + h] = im   # square letterbox keeps the aspect ratio honest
        it.set_tensor(ii, cv2.resize(sq, (256, 256), interpolation=cv2.INTER_AREA)[None]); it.invoke()
        q = it.get_tensor(oi)[0]; q = np.exp(q - q.max(-1, keepdims=True)); q /= q.sum(-1, keepdims=True); sem.append(q)
        # biggest face blob only: hands are sometimes labelled "face"
        n, lab, st, _ = cv2.connectedComponentsWithStats((up(q[..., 3]) > .5).astype(np.uint8))
        fx, fy, fw, fh = box_ = st[1 + np.argmax(st[1:, 4]), :4]; box.append(box_)
        # the watch is where "accessory" and bright neutral metal meet next to an arm, on his left wrist
        arm = up(q[..., 2]); mx, mn = im.max(-1), im.min(-1); sat = (mx - mn) / (mx + 1e-3)
        r = (up(q[..., 5]) + .03) * ss(.22, .36, mx) * (1 - ss(.26, .40, sat)) * cv2.dilate((arm > .4).astype(np.uint8), np.ones((25, 25))) * (arm + up(q[..., 5]) > .25)
        r = cv2.GaussianBlur((r * (yy > fy + fh * 1.3)).astype(np.float32), (0, 0), 7); r[:, :fx + fw] = 0
        wy, wx = np.unravel_index(r.argmax(), r.shape); spot.append((wx, wy) if r[wy, wx] > .01 else (np.nan, np.nan))
    spot = np.array(spot, float)
    import warnings; warnings.simplefilter('ignore')
    spot = np.array([np.nanmedian(spot[max(0, k - 2):k + 3], axis=0) for k in range(len(spot))])
    for i, q, (fx, fy, fw, fh), (wx, wy) in zip(range(a, b), sem, box, spot):
        im = load(i); p = cv2.imread(f'{W}/pha/{i:05d}.png', 0).astype(np.float32) / 255
        cloth, face, arm, hair, other = (up(q[..., c]) for c in (4, 3, 2, 1, 5))
        f = cv2.GaussianBlur(im, (0, 0), .8); R, G, B = f[..., 0], f[..., 1], f[..., 2]
        mx = f.max(-1); g = cv2.GaussianBlur(im, (0, 0), 1.6)
        # absolute redness for lit skin; redness relative to brightness for skin in deep shadow (inside of the wrist)
        wrist = np.zeros((h, w), np.float32)
        if wx == wx: cv2.circle(wrist, (int(wx), int(wy)), int(fw * .32), 1, -1)
        skin = np.maximum(ss(.030, .125, R - B), ss(.14, .30, (g[..., 0] - g[..., 2]) / (g.max(-1) + .055 - .030 * wrist)))
        below = ss(fy + fh * .62, fy + fh * .74, yy)   # collar sits beside the jaw
        torso = ss(fy + fh * 1.15, fy + fh * 1.3, yy)
        soft = lambda c: cv2.GaussianBlur(cv2.dilate(c, np.ones((9, 9))), (0, 0), 3)
        # near the neck the model must say "clothes"; lower down it only has to not say skin or hair,
        # because it loses the waist whenever the hands cross in front of it
        zone = np.maximum(ss(.10, .45, soft(cloth)), torso * (1 - ss(.70, .92, np.maximum(arm, hair))))
        # Lit collar and shoulders reach ~.2; the waist never passes .15, so there anything brighter is
        # watch dial, nail, or backdrop showing through the crook of an arm.
        waist = ss(fy + fh * 1.45, fy + fh * 1.7, yy); light = ss(.24 - .09 * waist, .40 - .21 * waist, mx)
        s = p * zone * below * (1 - skin) * (1 - light)
        s = np.where((face > .6) & (yy < fy + fh * 1.1), 0, s)
        # around the watch, anything not near-black that the model half-reads as arm or accessory stays undyed
        away = np.ones((h, w), np.float32)
        if wx == wx: cv2.circle(away, (int(wx), int(wy)), int(fw * .22), 0, -1)
        guard = cv2.GaussianBlur(1 - away, (0, 0), 5) * ss(.10, .28, arm + other) * (1 - ss(.5, .8, cloth)) * ss(.045, .085, mx)
        s = s * (1 - guard)
        core = (s > .5).astype(np.uint8)                   # drop islands: watch dial, beard, hair
        n, lab, st, _ = cv2.connectedComponentsWithStats(core)
        def ok(k):                                         # small pieces survive only as dark fabric away from the watch
            if st[k, 4] > 2500: return True
            m = lab == k; return st[k, 4] > 40 and wrist[m].mean() < .4 and (cloth[m].mean() > .6 or np.median(mx[m]) < .09)
        keep = np.isin(lab, [k for k in range(1, n) if ok(k)]).astype(np.uint8)
        el = lambda d: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (d, d))
        keep = cv2.dilate(cv2.morphologyEx(keep, cv2.MORPH_OPEN, el(5)), el(7))           # no slivers along arms
        s = s * keep
        # skin colour bleeds ~2px into fabric (chroma subsampling): reclaim pixels too dark to be skin
        s = np.maximum(s, cv2.GaussianBlur(cv2.dilate(s, el(7)), (0, 0), .7) * (1 - ss(.13, .22, mx)) * p * below * zone * (1 - guard))
        # pinholes where a lit fold crosses the brightness limit
        s = np.maximum(s, cv2.morphologyEx(s, cv2.MORPH_CLOSE, el(9)) * (1 - ss(.20, .28, mx)) * (1 - skin) * p * below * (1 - guard))
        # shade: fabric luminance with compression blocks (1-3 grey levels) smoothed and real folds kept.
        # Values are spread out from solid fabric, so a soft edge never borrows light from skin or backdrop.
        L = im @ np.array([.299, .587, .114], np.float32); k = s ** 6 + 1e-6; bl = lambda x, g: cv2.GaussianBlur(x, (0, 0), g)
        L, k = (cv2.resize(x.astype(np.float32), (w // 2, h // 2), interpolation=cv2.INTER_AREA) for x in (L, k))
        L = np.where(k > .8, L, (bl(L * k, 2) + 1e-5 * bl(L * k, 12)) / (bl(k, 2) + 1e-5 * bl(k, 12) + 1e-12)).astype(np.float32)
        for _ in range(2): L = cv2.bilateralFilter(L, 11, .016, 3.5)
        L = cv2.resize(L, (w, h), interpolation=cv2.INTER_CUBIC)
        cv2.imwrite(f'{W}/shirt/{i:05d}.png', (np.dstack([L * 0, L.clip(0, .25) * 4, s]) * 255 + .5).astype(np.uint8))
        top = np.where((s > .5).sum(1) > 30)[0]
        geo = dict(face=[int(v) for v in (fx, fy, fx + fw, fy + fh)], collar=[float(fx + fw / 2), float(top[0])])
        json.dump(geo, open(f'{W}/geo/{i:05d}.json', 'w'))
    return a, b

if __name__ == '__main__':
    A, B = int(sys.argv[1]), int(sys.argv[2])
    for d in ('pha', 'shirt', 'geo'): os.makedirs(f'{W}/{d}', exist_ok=True)
    segs = []
    for s, e in zip(CUTS, CUTS[1:]):                       # the matting model has memory: never let it cross a cut
        a, b = max(s, A), min(e, B)
        while a < b:
            c = min(a + 60, b)
            if not all(os.path.exists(f'{W}/geo/{i:05d}.json') for i in range(a, c)):
                segs.append((a, c, list(range(a - 10, a)) if a - 10 >= s else list(range(min(a + 8, e - 1), a, -1))))
            a = c
    with Pool(min(4, os.cpu_count())) as p:
        for r in p.imap_unordered(job, segs): print('masked', *r, flush=True)
