"""Script -> narration WAV + absolute word times. Usage: python voice.py KOKORO_DIR"""
import json, sys, re
from pathlib import Path
import numpy as np, soundfile as sf
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "motion-lab/narration"))
import narrate
from kokoro_onnx import Kokoro
narrate.LEAD = narrate.TAIL = 0.0; narrate.SPEED = 1.0
d = Path(sys.argv[1]); k = Kokoro(str(narrate.timed_model(d)), str(d / "voices-v1.0.bin"))
SR, GAP = 24000, 0.5
bits, lines, cues, sec, at = [], [], {}, {}, 0.0
for s in json.loads((HERE / "script.json").read_text()):
    sec[s["id"]] = round(at, 3); at += s["pre"]
    for text in s["lines"]:
        names = re.findall(r"\^(\w+):", text)
        pcm, w, c, joined = narrate.render(k, re.sub(r"\^\w+:", "^", text))
        i, j = max(0, int((w[0][1] - .06) * SR)), min(len(pcm), int((w[-1][2] + .22) * SR)); off = i / SR
        bits.append((at, pcm[i:j])); lines.append([[x, round(at + a - off, 3), round(at + b - off, 3)] for x, a, b in w])
        cues.update({n: round(at + t - off, 3) for n, t in zip(names, c, strict=True)}); at += (j - i) / SR + GAP
    at -= GAP
total = round((at + 5.2) * 30) / 30
out = np.zeros(int(total * SR) + 1)
for t, p in bits: out[int(t * SR):int(t * SR) + len(p)] += p
sf.write(HERE / "build/voice.wav", out, SR)
(HERE / "build/timing.json").write_text(json.dumps({"total": total, "sec": sec, "lines": lines, "cues": cues}))
print(total, sec, cues)
