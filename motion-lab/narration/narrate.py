"""Turn scripts.json into narration MP3s plus word-level timings.

Voice: Kokoro-82M (Apache-2.0), run locally. No account, API key or fee.
Timing: the model predicts how many audio frames each phoneme lasts, then
renders exactly that many. We expose that internal tensor as a second output,
so the caption times come from the synthesis itself instead of being guessed.

Script markup:  ^word  visual cue     ~  longer pause     shown|spoken  respelling

Usage: python narrate.py MODEL_DIR [clip ids...]    (see README for the setup)
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, onnx, soundfile as sf
from kokoro_onnx import Kokoro

HERE = Path(__file__).parent
AUDIO, OUT = HERE.parent / "public/audio", HERE.parent / "src/course/timings.json"
VOICE, SPEED, PAUSE, LEAD, TAIL = "af_heart", 0.98, 0.6, 0.12, 0.45


def timed_model(folder: Path) -> Path:
    path = folder / "kokoro-timed.onnx"
    if not path.exists():
        model = onnx.load(str(folder / "kokoro-v1.0.onnx"))
        clip = next(n for n in model.graph.node if n.name == "/encoder/Clip")
        cast = onnx.helper.make_node("Cast", [clip.output[0]], ["duration"], to=onnx.TensorProto.INT64)
        model.graph.node.append(cast)
        model.graph.output.append(onnx.helper.make_tensor_value_info("duration", onnx.TensorProto.INT64, None))
        onnx.save(model, str(path))
    return path


def match(words, groups, phon):
    """Espeak sometimes joins words ("of the" -> one group). Align the two lists
    by length, letting one group cover up to three words or a word two groups."""
    size = [len(re.sub(r"\W", "", phon(w))) or 1 for w in words]
    n, m = len(words), len(groups)
    best = {(0, 0): (0, None)}
    for i in range(n + 1):
        for j in range(m + 1):
            if (i, j) not in best:
                continue
            cost = best[i, j][0]
            for a, b in ((1, 1), (2, 1), (3, 1), (1, 2), (1, 3)):
                if i + a <= n and j + b <= m:
                    d = abs(sum(size[i:i + a]) - sum(len(g["p"]) for g in groups[j:j + b])) + (a + b - 2) * 1.5
                    if (i + a, j + b) not in best or cost + d < best[i + a, j + b][0]:
                        best[i + a, j + b] = (cost + d, (i, j))
    spans, at = [], (n, m)
    while at != (0, 0):
        prev = best[at][1]
        part, total = groups[prev[1]:at[1]], sum(size[prev[0]:at[0]])
        s, e, acc, rows = part[0]["s"], part[-1]["e"], 0, []
        for k in range(prev[0], at[0]):
            rows.append((s + (e - s) * acc / total, s + (e - s) * (acc + size[k]) / total))
            acc += size[k]
        spans = rows + spans
        at = prev
    return spans


def render(kokoro, script):
    audio, words, cues, now, joined = [np.zeros(int(LEAD * 24000))], [], [], LEAD, 0
    for n, part in enumerate(script.split("~")):
        shown, spoken = [], []
        for raw in part.split():
            if raw.startswith("^"):
                cues.append(len(words) + len(shown))
                raw = raw[1:]
            show, _, say = raw.partition("|")
            shown.append(show)
            spoken.append(say or show)
        if n:
            audio.append(np.zeros(int(PAUSE * 24000)))
            now += PAUSE
        pcm, rate, marks = kokoro.create_timed(" ".join(spoken), VOICE, SPEED, "en-us", sentence_pause=0.32, clause_pause=0.1)
        groups = [{"p": "", "s": 0, "e": 0}]
        for mark in marks:
            if mark.phoneme == " ":
                groups.append({"p": "", "s": 0, "e": 0})
            elif re.match(r"[\w]", mark.phoneme):
                g = groups[-1]
                if not g["p"]:
                    g["s"] = mark.start
                g["p"] += mark.phoneme
                g["e"] = mark.end
        groups = [g for g in groups if g["p"]]
        joined += len(groups) != len(spoken)
        spans = match(spoken, groups, lambda w: kokoro.tokenizer.phonemize(w, "en-us"))
        words += [[w, round(now + s, 3), round(now + e, 3)] for w, (s, e) in zip(shown, spans, strict=True)]
        audio.append(pcm)
        now += len(pcm) / rate
    audio.append(np.zeros(int(TAIL * 24000)))
    pcm = np.concatenate(audio)
    return pcm / np.abs(pcm).max() * 0.89, words, [words[c][1] for c in cues], joined


def main():
    folder = Path(sys.argv[1])
    kokoro = Kokoro(str(timed_model(folder)), str(folder / "voices-v1.0.bin"))
    scripts = json.loads((HERE / "scripts.json").read_text())
    done = json.loads(OUT.read_text()) if OUT.exists() else {}
    AUDIO.mkdir(parents=True, exist_ok=True)
    for key in sys.argv[2:] or scripts:
        pcm, words, cues, joined = render(kokoro, scripts[key])
        with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
            sf.write(wav.name, pcm, 24000)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav.name, "-ac", "1", "-b:a", "56k", str(AUDIO / f"{key}.mp3")], check=True)
        bars = [float(np.sqrt(np.mean(c ** 2))) for c in np.array_split(pcm, 72)]
        done[key] = {"dur": round(len(pcm) / 24000, 3), "cues": cues, "words": words,
                     "peaks": [round(b / max(bars), 2) for b in bars]}
        print(f"{key:8} {done[key]['dur']:6.1f}s  {len(words):3} words  joined groups: {joined}", flush=True)
    done = {k: done[k] for k in scripts if k in done}
    OUT.write_text("{\n" + ",\n".join(f"{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}" for k, v in done.items()) + "\n}\n")


if __name__ == "__main__":
    main()
