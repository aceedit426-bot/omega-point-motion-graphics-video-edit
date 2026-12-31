# GHAMSU Season's Greetings

1080x1920, 30 fps, 84 s. Vector motion graphics composited behind and in front of the speaker.

- `web/words.js`: the captions, one line per word with start and end time. **Edit this to add or correct words.**
- `web/main.js`: scenes, transitions, camera, captions, logo coins
- `web/art.js`: the illustrations
- `sfx.py`: synthesised sound effects, timed from `main.js` and `words.js`
- `prep.py`: logo cut-outs, speech envelope, head tracking
- `tools/`: speaker matte (Robust Video Matting), voice separation (UVR MDX-Net), transcription
- `build.sh`: render, mix, encode

`$WORK` must hold `src.mp4`, `fgr/`, `pha/` (from `tools/matte.py`, frames 188-2391) and `stem0.wav` (from `tools/sep.py`).
After a caption change, delete `$WORK/out` and run `WORK=/path ./build.sh`.

Captions cover only words that could be verified. The speech from about 0:07 to 0:56 mixes a Ghanaian language with
English and is mostly uncaptioned; it needs a transcript from a speaker of the language.

Fonts: Archivo (`../web/OFL.txt`) and Fraunces (`web/assets/LICENSE`), both SIL Open Font License.
