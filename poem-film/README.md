# Poem film

One finished video: `we-made-it-poem-film.mp4` (1080x1920, 30 fps, 50.4 s). The original footage, word-by-word captions,
illustrations and the restored voice are composited in a single pass.
`audio-before-after.m4a`: the first 22 s raw, then the same 22 s restored, at matched loudness.

| File | Purpose |
|---|---|
| `AUDIT.md`, `words_final.json` | Transcript, line metrics, word timings |
| `audio.py` | Voice restoration |
| `corp.py`, `cmp.py` | Forced-alignment input and consensus |
| `matte.py` | Separates the speaker from the wall (Robust Video Matting) |
| `track.py`, `track.json` | Follows the wall and the speaker's head through the handheld shot |
| `plate.py` | Clean wall plate, used to clean the hair edges |
| `glyphs.py` | Letter outlines at each weight |
| `illus.py` | The illustrations, their timing, and the colour grade |
| `film.py` | Captions, compositing and render (`film.py out.mp4`, `film.py still 12.2`, `film.py check`) |
| `qa.py` | Checks on the finished MP4 |

To change a word, edit its `s_('...')` or `g_('...')` entry in `film.py`. To change an illustration, edit its entry in
`draw()` at the end of `illus.py`.

Rebuilding needs the source frames in `src/` (`ffmpeg -i src.mp4 -vf fps=30 src/%05d.jpg`), `models/rvm.onnx`
(RobustVideoMatting v1.0.0, mobilenetv3 fp32), the `deep-filter` 0.5.6 binary in `dl/`, both fonts
(`@fontsource-variable/newsreader`, `@fontsource-variable/instrument-sans`) in `fonts/`, and
`numpy scipy soundfile opencv-python-headless onnxruntime skia-python uharfbuzz fonttools brotli`.
Order: `audio.py`, `glyphs.py`, `matte.py 0 1422`, `track.py`, `plate.py`, `film.py out.mp4`.
Fonts are under the SIL Open Font License.
