#!/usr/bin/env bash
# four independent stretches in parallel
python3 matte.py 0 200 6 & python3 matte.py 200 400 10 & python3 matte.py 400 600 10 & python3 matte.py 600 799 10 & wait
