# How to create a reverse edit in InShot

`REVERSE_EDIT_TUTORIAL.mp4`: 3:28, 1920×1080, 30 fps, H.264 + AAC. Built from one InShot screen recording and the edit exported from it.

| Time | Chapter |
| --- | --- |
| 0:00 | Hook and title |
| 0:10 | The idea: one clip, two copies |
| 0:25 | 1. Line up your clips |
| 0:41 | 2. Shape the speed curve |
| 1:02 | 3. Watch the duration |
| 1:25 | 4. Duplicate and reverse |
| 1:44 | 5. Flip the curve |
| 2:07 | The key rule: main longer, reversed shorter |
| 2:32 | 6. Smooth it and repeat |
| 2:44 | 7. Clean up and export |
| 2:53 | The finished edit, recap and sign-off |

## Rebuild
The recording and the exported edit are not in the repository.

```
npm install
export PY=python3 KOKORO=/path/to/kokoro      # see ../motion-lab/README.md for the voice model
./prep.sh RECORDING.mp4 EDIT.mp4              # pulls only the ranges used
./build.sh                                    # SKIP_VOICE=1 reuses the narration
python3 check.py ASR_MODEL_DIR REVERSE_EDIT_TUTORIAL.mp4
```

- `script.json`: narration. `^name:word` marks the word an on-screen event is tied to; `shown|spoken` sets a pronunciation.
- `voice.py`: narration and word times from the voice model. `audio.py`: original score, effects and mix.
- `handles.py`: measures handle and clip-edge positions in the footage, so the highlight rings follow them.
- `scenes.mjs`: every scene, caption and label. `node render.mjs still OUT.png 12 45.5` previews any moment.
- The recording's audio and the edit's song are not used anywhere.
