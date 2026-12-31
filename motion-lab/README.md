# Inbetween: a motion design lab

An interactive course on keyframes, masks, and easing graphs. It has 27 narrated demos, three working labs, 12 marked challenges, quizzes, and a final assessment with hands-on tasks.

```sh
npm install
npm run dev        # develop
npm run build      # type-check, then build to dist/
npm run preview    # serve the build on port 4173
```

`dist/` is a static site with relative paths, so it runs from any host or subfolder. It needs a web server: opening `index.html` straight from disk will not work.

## How it fits together

| Path | Purpose |
|---|---|
| `src/lib/curve.ts`, `track.ts` | The maths: Bezier easing, speed, keyframe tracks, motion paths. Every demo and lab uses these |
| `src/lib/narrator.ts` | Playback, and the audio clock that captions and demos follow |
| `src/lib/captions.ts` | Splits scripts into caption lines and finds the current word |
| `src/course/content.ts` | Lesson text, tips, and questions |
| `src/demos/` | One animated demo per chapter |
| `src/labs/` | Keyframe timeline, masking lab, graph editor, and their challenge checks |
| `narration/` | Voice scripts and the generator |

## Voice and captions

The audio is already generated and committed, so running the site needs no service, key, or fee. It was made with [Kokoro-82M](https://github.com/thewh1teagle/kokoro-onnx), an Apache-2.0 model that runs offline on a CPU.

Kokoro predicts how long each sound lasts before it renders it. `narrate.py` exposes that prediction and saves real start and end times for every word in `src/course/timings.json`. When the model runs two or three words together, such as "of the", their shared time is divided by length.

In the scripts, `^` marks a visual cue, `~` a longer pause, and `shown|spoken` a respelling. To change a script, edit `narration/scripts.json`, then:

```sh
pip install kokoro-onnx onnx soundfile     # ffmpeg is also needed
# Put kokoro-v1.0.onnx and voices-v1.0.bin in ./models, from
# https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
python narration/narrate.py models k3      # one clip, or leave the id off for all
```

If you add or remove a `^`, update the matching demo's `step` checks too.

Alternatives: the browser's own `speechSynthesis` is free, but voices differ by device and many do not report word timings. Paid services such as Amazon Polly and Azure Speech return word timings and would fit the same `timings.json` format.

## Tests

```sh
npm test                   # maths, captions, and script-to-audio consistency
npm run preview &          # then, with Playwright available to Node:
node tests/e2e.cjs         # every control, in Chromium. Add a suite name to run just one
```
