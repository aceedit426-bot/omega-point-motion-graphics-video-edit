# InShot football edit tutorial

`tutorial.mp4` is built from `edit.mp4` by `render.py`. The plan and checked timings are in `storyboard.md`.

    pip install skia-python opencv-python-headless scipy numpy   # also needs ffmpeg, libegl1, libgl1 and the Inter font
    python3 render.py            # everything
    python3 render.py 9 12       # only chapters 9 and 12, then rejoin
    python3 render.py --check 9,13.5   # still from chapter 9 at 13.5 s, saved in work/
    python3 render.py --durations

`engine.py` draws the phone editor and effects. `chapters.py` holds each chapter's script.
