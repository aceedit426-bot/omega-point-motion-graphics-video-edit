#!/usr/bin/env bash
# ./build.sh source.mp4 poster.png   (timings are specific to the CPC '27 clip)
# needs: ffmpeg, node + playwright/chromium, python with numpy scipy opencv-python-headless onnxruntime "torch==2.7.1" fonttools brotli
set -euo pipefail
V=$(realpath "$1"); P=$(realpath "$2"); cd "$(dirname "$0")"; mkdir -p src models fonts
get(){ [ -f "$1" ] || curl -fL -o "$1" "$2"; }
get models/rvmr.onnx https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_resnet50_fp32.onnx
get models/big-lama.pt https://github.com/Sanster/models/releases/download/add_big_lama/big-lama.pt
(cd fonts; for p in montserrat anton; do [ -d $p ] || { mkdir $p; tar xzf "$(npm pack -s @fontsource/$p)" -C $p; }; done)
ffmpeg -v error -y -i "$V" -an -q:v 1 -qmin 1 src/%05d.jpg
ffmpeg -v error -y -i "$V" -ac 1 -ar 16000 a.wav
ffmpeg -v error -y -ss 29 -i "$V" -frames:v 1 lastframe.png
python3 clean.py 0 200 & python3 clean.py 200 400 & python3 clean.py 400 600 & python3 clean.py 600 799 & wait   # remove old captions
./runmatte.sh                                     # cut the people out
python3 track.py                                  # heads for HUD / split screen
python3 assets.py "$P" lastframe.png fonts        # logo, seals, photo layers, EQ data
(cd web && npm ci && npx esbuild main.js --bundle --minify --outfile=bundle.js)
node render.js out 0-1800 4                       # resumes; skips frames already in out/
python3 sfx.py && ./mix.sh "$V" && ./encode.sh
