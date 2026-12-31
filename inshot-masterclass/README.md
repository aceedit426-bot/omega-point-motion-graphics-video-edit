# InShot motion masterclass

`INSHOT_MOTION_MASTERCLASS.mp4` is a two-minute vertical tutorial (1080 x 1920, 30 fps, H.264 + AAC) on keyframes, masks and Ease presets in InShot.

- `script.json`: narration. `^name:word` marks a visual cue, `shown|spoken` a respelling.
- `voice.py`: local Kokoro voice with word timings. `audio.py`: original score, effects and mix.
- `prep.py`: artwork and the ten Ease curves, traced from the screenshots in `assets/`.
- `phone.mjs`: the InShot screen. `scenes.mjs`: every shot and the captions. `render.mjs`: stills or video.

Rebuild: `npm i`, then `PY=python KOKORO=model_dir ./build.sh` (voice setup is in `../motion-lab/README.md`).

InShot's inner Mask panel and the button that opens Ease are not in the reference screenshots, so the video does not depict them.
