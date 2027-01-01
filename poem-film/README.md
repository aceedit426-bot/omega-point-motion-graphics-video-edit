# Poem film

Kinetic typography film of a spoken poem. **Finished video:** `we-made-it-poem-film.mp4` (1080x1920, 30 fps, 50.6 s).
`audio-before-after.m4a`: the first 22 s raw, then the same 22 s restored, at matched loudness.

| File | Purpose |
|---|---|
| `AUDIT.md`, `words_final.json` | Transcript, line metrics, word timings |
| `audio.py` | Voice restoration (DeepFilterNet, EQ, de-ess, compression, -14 LUFS) |
| `corp.py`, `cmp.py` | Montreal Forced Aligner input, and consensus over three audio versions |
| `glyphs.py` | Extracts letter outlines at each weight from Newsreader and Instrument Sans |
| `film.py` | The film: layout, motion, render (`film.py out.mp4`, `film.py still 12.2`, `film.py check`) |
| `qa.py` | Checks sync and stillness on the finished MP4 |

To change a word, edit its `s_('...')` or `g_('...')` entry in `film.py` and render again.
Rebuilding needs the source clip as `src.mp4`, the `deep-filter` 0.5.6 binary in `dl/`, both fonts
(`@fontsource-variable/newsreader`, `@fontsource-variable/instrument-sans`) unpacked in `fonts/`, and
`numpy scipy soundfile skia-python uharfbuzz fonttools brotli`. Run `audio.py`, `glyphs.py`, `film.py`.
Fonts are under the SIL Open Font License.
