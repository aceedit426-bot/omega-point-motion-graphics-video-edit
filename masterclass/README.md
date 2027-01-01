# Masterclass motion-graphics edit

Kinetic type, textured micro-illustrations and four shirt-dye moments over the 33 s host clip. The host's face, hands, watch and voice are the source's own.

    ./build.sh preview path/to/16064.mp4          # 5 s dry run (5.0-10.0 s, covers the first dye ripple) -> preview.mp4
    ./build.sh preview path/to/16064.mp4 0 8      # the 0-8 s intro test
    ./build.sh full    path/to/16064.mp4          # 1080p, 60 fps graphics -> masterclass-edit.mp4
    node render.js dev                            # scrub any frame at http://127.0.0.1:8123/?dev (needs masks first)

Needs ffmpeg, Node with Playwright and Chromium, and Python with `numpy scipy opencv-python-headless onnxruntime ai-edge-litert`. Models download on first run.

| File | Purpose |
|---|---|
| `spec.json` | Cuts, dye colours and times, whip-pan times. Change a shirt colour or beat here |
| `mask.py` | Person matte, fabric-only matte and fabric shading for every frame |
| `plates.py` | Clean backdrop per shot, collar track that anchors the dye ripple |
| `web/main.js` | Timeline (seconds on the audio clock) and the WebGL compositor |
| `web/draw.js` | Easing, kinetic type, illustrations |
| `render.js` | Renders frames in headless Chromium |
| `check_mask.py`, `verify.py` | QA: fabric missed, skin touched, face unchanged, lips in sync, audio packets identical |

## How it is put together

- **Why not Remotion:** the dye needs a per-pixel shader and the repo already had a deterministic Chromium renderer, so one WebGL page does dye, type and depth ordering.
- **Dye:** `mask.py` combines a person matte, a clothing model used only as a rough zone, and a per-pixel colour test, so blurred fingers get a fractional mask. The dye is shaded by the fabric's own luminance.
- **Depth:** graphics sit between the backdrop and the host. Only the name tag, badge, brackets and blurred corner shapes are in front.
- **Lip-sync:** the source video starts one frame after its audio. Frame extraction keeps that delay.

Timings in `web/main.js` come from `../words.json` and only fit this clip.
