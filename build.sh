#!/usr/bin/env bash
# Rebuild the edit: ./build.sh path/to/source.mp4
# Timings, shot cuts and frame ranges in the scripts are specific to the original clip.
set -euo pipefail
V=$(realpath "$1"); cd "$(dirname "$0")"
mkdir -p src fgr pha models
[ -f models/rvm.onnx ] || curl -fL -o models/rvm.onnx https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx
ffmpeg -v error -y -i "$V" -an -q:v 1 -qmin 1 src/%05d.jpg      # frames
bash runmatte.sh                                                # cut the speaker out
python3 prep.py                                                 # clean backgrounds, head tracking
(cd web && npm ci && npx esbuild main.js --bundle --minify --outfile=bundle.js)
node render.js out 0-1055 4                                     # skips frames already in out/
python3 sfx.py
ffmpeg -v error -y -i "$V" -i sfx.wav -filter_complex "[0:a]aresample=48000,highpass=f=70,loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,apad,atrim=0:35.2,asplit[v][k];[1:a]volume=0.9[s];[s][k]sidechaincompress=threshold=0.03:ratio=4:attack=15:release=220[d];[v][d]amix=inputs=2:normalize=0,alimiter=limit=0.89:level=0[m]" -map "[m]" mix.wav
ffmpeg -v error -y -framerate 30000/1001 -i out/%05d.jpg -i mix.wav -af apad -t 35.2 -c:v libx264 -preset medium -crf 20 -vf "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -movflags +faststart omega-point-edit.mp4
