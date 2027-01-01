# CPC '27 – Connexional Prayer Conference promo

`cpc27-edit.mp4`: 1080×1920, 60 fps, 30 s.

| File | Purpose |
|---|---|
| `clean.py` | Removes the captions burned into the source clip (LaMa inpainting) |
| `matte.py`, `runmatte.sh` | Cuts the people out and builds a people-free background |
| `track.py` | Head positions for the split screen and HUD brackets |
| `assets.py` | Logo outline, seals, photo layers and EQ data from the poster and audio |
| `web/captions.js` | Word-by-word caption text and timings |
| `web/main.js` | Scene: grade, fire, embers, 3D type, card flip, captions, poster outro |
| `sfx.py`, `mix.sh` | Synthesised score and effects, mixed under the voice |
| `build.sh` | Runs everything: `./build.sh source.mp4 poster.png` |

To change the countdown, edit `word3D('06', …)` in `web/main.js`, delete the affected frames in `out/` (from 1580) and re-run `render.js` and `encode.sh`.

Fonts: Anton, Montserrat and Archivo, all under the SIL Open Font License.
