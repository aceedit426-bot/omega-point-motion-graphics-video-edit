# omega-point-motion-graphics-video-edit

3D "omega point" motion graphics composited around a talking-head clip. Every element collapses into, or bursts from, one point of light behind the speaker's head, and the video ends on a giant Ω.

**Finished video:** `omega-point-edit.mp4` (1080p, 35 s)

| File | Purpose |
|---|---|
| `web/main.js` | The Three.js scene: timeline, particles, 3D type, icons, compositing |
| `render.js` | Renders frames in headless Chromium |
| `matte.py`, `runmatte.sh` | Cut the speaker out of each frame (Robust Video Matting) |
| `prep.py` | Clean background plates and head tracking (`web/track.json`) |
| `sfx.py` | Synthesised sound design |
| `asr.py`, `asr2.py`, `words.json` | Transcription and word timings used to time the graphics |
| `shots.py` | Finds the cuts in the source clip |
| `build.sh` | Runs the full pipeline |

## Rebuild

Needs ffmpeg, Node with Playwright and Chromium, and Python with `numpy scipy opencv-python-headless onnxruntime`.

    ./build.sh path/to/source.mp4

The source clip is not in this repository. The timings and frame ranges only fit that clip.
The two `asr` scripts are optional. They also need `sherpa-onnx`, a 16 kHz mono `a.wav`, and its Whisper and Parakeet models under `models/`.

The Archivo font is under the SIL Open Font License (`web/OFL.txt`).

## Motion lab

[`motion-lab/`](motion-lab/) is a separate project: an interactive course on keyframes, masks, and easing graphs.
