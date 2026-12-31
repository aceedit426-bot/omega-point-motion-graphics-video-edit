#!/bin/bash
# Full build. PY = a python with numpy scipy pillow soundfile kokoro-onnx onnx; KOKORO = model folder (see motion-lab/README.md)
set -e; cd "$(dirname "$0")"; mkdir -p build
if [ -z "$SKIP_VOICE" ]; then $PY voice.py "$KOKORO"; fi
$PY prep.py; node render.mjs sfx build/sfx.json; $PY audio.py &
pids=($!); edges=(0 850 1750 2650 3600)
for i in 0 1 2 3; do node render.mjs part build/p$i.mp4 ${edges[i]} ${edges[i+1]} & pids+=($!); done
for p in "${pids[@]}"; do wait $p; done
printf "file 'p%d.mp4'\n" 0 1 2 3 > build/list.txt
L=$(ffmpeg -hide_banner -i build/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p' | $PY -c "import json,sys;d=json.load(sys.stdin);print(':'.join(['measured_I='+d['input_i'],'measured_TP='+d['input_tp'],'measured_LRA='+d['input_lra'],'measured_thresh='+d['input_thresh'],'offset='+d['target_offset']]))")
ffmpeg -y -loglevel error -f concat -i build/list.txt -i build/mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:$L,aresample=48000,atrim=0:120" \
  -c:v libx264 -preset medium -crf 18 -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -g 60 \
  -c:a aac -b:a 256k -frames:v 3600 -t 120 -movflags +faststart INSHOT_MOTION_MASTERCLASS.mp4
