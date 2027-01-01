"""python3 verify.py OUT_DIR FPS SOURCE [FINAL.mp4]   (run after rendering)
Face: the output inside the tracked face box must match the source frame for that instant (identity, lip-sync, nothing on top).
Audio: the packets in the final file must be the source's own, untouched."""
import sys, os, glob, json, subprocess, cv2, numpy as np
from multiprocessing import Pool
H = os.path.dirname(os.path.abspath(__file__)); out, fps = sys.argv[1], int(sys.argv[2]); mul = fps // 30
def f(p):
    cv2.setNumThreads(1); n = int(os.path.basename(p)[:5]); i = min(n // mul, json.load(open(H + '/spec.json'))['frames'] - 1)
    x0, y0, x1, y1 = json.load(open(f'{H}/work/geo/{i:05d}.json'))['face']
    a = cv2.resize(cv2.imread(p), (1280, 720), interpolation=cv2.INTER_AREA).astype(float); w, h = x1 - x0, y1 - y0
    s = np.s_[y0 + h // 8:y1 - h // 12, x0 + w // 5:x1 - w // 5]
    e = [abs(a[s] - cv2.imread(f'{H}/work/src/{j:05d}.jpg')[s]).mean() for j in (max(0, i - 2), i, min(1003, i + 2))]
    return n, e[1], e[1] <= min(e[0], e[2]) + .05
if __name__ == '__main__':
    fs = sorted(glob.glob(out + '/*.jpg'))[::mul]
    with Pool(4) as p: r = p.map(f, fs)
    d = np.array([x[1] for x in r]); late = [x[0] for x in r if not x[2]]
    print(f'face: {len(r)} frames, mean difference {d.mean():.2f}/255, worst {d.max():.2f} at frame {r[int(d.argmax())][0]}; out of sync: {len(late)}'); ok = d.max() < 4 and not late
    if len(sys.argv) > 4:
        md = [subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-map', '0:a', '-c', 'copy', '-f', 'md5', '-'], capture_output=True, text=True).stdout.strip() for v in sys.argv[3:5]]
        print('audio packets identical:', md[0] == md[1] != '', md[0]); ok &= md[0] == md[1]
    sys.exit(0 if ok else 1)
