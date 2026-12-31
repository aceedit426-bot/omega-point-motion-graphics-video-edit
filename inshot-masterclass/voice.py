"""Script -> narration WAV + absolute word times. Usage: python voice.py KOKORO_DIR"""
import json, sys, re
from pathlib import Path
import numpy as np, soundfile as sf
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "motion-lab/narration"))
import narrate
from kokoro_onnx import Kokoro
narrate.LEAD = narrate.TAIL = 0.0
narrate.SPEED = 1.0
d = Path(sys.argv[1])
k = Kokoro(str(narrate.timed_model(d)), str(d / "voices-v1.0.bin"))
SR = 24000
out, words, cues, lines = np.zeros(120 * SR), [], {}, []
for sec in json.loads((HERE / "script.json").read_text()):
    done = []
    for text in sec["lines"]:
        names = re.findall(r"\^(\w+):", text)
        pcm, w, c, joined = narrate.render(k, re.sub(r"\^\w+:", "^", text))
        a, b = w[0][1], w[-1][2]                      # trim silence round the speech
        i, j = max(0, int((a - .06) * SR)), min(len(pcm), int((b + .22) * SR))
        done.append((pcm[i:j], w, c, names, i / SR, joined))
    total = sum(len(x[0]) for x in done) / SR
    gap = (sec["to"] - sec["from"] - total) / max(1, len(done) - 1)
    print(sec["id"], f"speech {total:.1f}s  gap {gap:.2f}s", [x[5] for x in done])
    at = sec["from"]
    g = min(gap, 0.95)
    for pcm, w, c, names, off, _ in done:
        s = int(at * SR)
        out[s:s + len(pcm)] += pcm
        L = [[x, round(at + a - off, 3), round(at + b - off, 3)] for x, a, b in w]
        lines.append(L)
        cues.update({n: round(at + t - off, 3) for n, t in zip(names, c, strict=True)})
        at += len(pcm) / SR + g
sf.write(HERE / "build/voice.wav", out, SR)
(HERE / "build/timing.json").write_text(json.dumps({"lines": lines, "cues": cues}))
