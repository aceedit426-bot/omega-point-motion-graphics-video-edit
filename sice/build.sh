#!/usr/bin/env bash
# Rebuild: ./build.sh path/to/source.mp4   (timings and frame ranges only fit that clip)
# Needs ffmpeg, Node + Playwright/Chromium, Python: numpy scipy opencv-python-headless onnxruntime potracer
set -euo pipefail
V=$(realpath "$1"); cd "$(dirname "$0")"; H=$PWD; mkdir -p work/{src,hd,pha,models}; cd work; cp ../cuts.json ../matte.py .
[ -f models/rvm.onnx ] || curl -fL -o models/rvm.onnx https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx
ffmpeg -v error -y -i "$V" -an -vf fps=30 -q:v 1 -qmin 1 src/%05d.jpg
ffmpeg -v error -y -i "$V" -an -vf "fps=30,hqdn3d=1.5:1.5:3:3,scale=1920:1080:flags=lanczos,unsharp=7:7:0.55:3:3:0,eq=contrast=1.04:saturation=1.05" -q:v 2 hd/%05d.jpg
ffmpeg -v error -y -i "$V" -ac 1 -ar 16000 a.wav
for k in 0 1 2 3; do python3 matte.py $k & done; wait
cd "$H"; W=$PWD/work
python3 trace.py $W/src; python3 timeline.py; python3 prep.py $W/pha $W/al $W/a.wav
(cd web && npm ci && npx esbuild main.js --bundle --minify --outfile=bundle.js)
node render.js $W/hd $W/al $W/out 0-3972 4
python3 sfx.py $W/sfx.wav
ffmpeg -v error -y -i "$V" -i $W/sfx.wav -filter_complex "[0:a]aresample=48000,highpass=f=60,volume=-3dB,afade=t=out:st=129.3:d=0.5,apad,atrim=0:132.4,asplit[v][k];[1:a]volume=0.8[s];[s][k]sidechaincompress=threshold=0.09:ratio=2.5:attack=8:release=180[d];[v][d]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.86:level=0[m]" -map "[m]" $W/mix.wav
ffmpeg -v error -y -framerate 30 -start_number 0 -i $W/out/%05d.jpg -i $W/mix.wav -t 132.4 -c:v libx264 -preset veryfast -crf 20 -maxrate 5000k -bufsize 10000k -vf "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 224k -movflags +faststart ../sice-health-screening-edit.mp4
