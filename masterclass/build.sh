#!/usr/bin/env bash
# Preview a slice first, then the whole thing:
#   ./build.sh preview SOURCE.mp4 [START=5] [SECONDS=5]   30 fps, only masks and renders that slice
#   ./build.sh full    SOURCE.mp4                          60 fps graphics, original audio stream copied
# Re-runs reuse masks. Frames are always re-rendered, so edits to web/ show up.
set -euo pipefail
mode=${1:?preview or full}; V=$(realpath "${2:?source video}"); S=${3:-5}; D=${4:-5}
cd "$(dirname "$0")"; mkdir -p work ../models
need() { [ -f "../models/$1" ] || { curl -fL -o "../models/$1.part" "$2" && mv "../models/$1.part" "../models/$1"; }; }
need rvm.onnx https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx
need multiclass.tflite https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite

id=$(sha256sum "$V" | cut -c1-16)
if [ "$(cat work/source.id 2>/dev/null)" != "$id" ]; then      # different clip: nothing cached is valid
  rm -rf work/src work/pha work/shirt work/geo work/plate; mkdir -p work/src
  # constant frame rate from t=0 repeats frame 0 once, which keeps the source's one-frame video delay, so lips stay in sync
  ffmpeg -v error -y -i "$V" -an -start_number 0 -q:v 1 -qmin 1 work/src/%05d.jpg; echo "$id" > work/source.id
fi
N=$(python3 -c "import json;print(json.load(open('spec.json'))['frames'])"); have=$(ls work/src | wc -l)
[ "$have" = "$N" ] || { echo "spec.json is timed for $N frames, this clip has $have: update frames, cuts and timings first"; exit 1; }

enc=(-c:v libx264 -preset medium -vf "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart)
if [ "$mode" = preview ]; then
  read -r A B T < <(python3 -c "import sys;a=round(float(sys.argv[1])*30000/1001);b=min($N,a+round(float(sys.argv[2])*30000/1001));print(a,b,a*1001/30000)" "$S" "$D")
  python3 mask.py "$A" "$B" 2>/dev/null; python3 check_mask.py "$A" "$B"; python3 plates.py "$A" "$B"
  rm -rf work/preview; node render.js work/preview 30 "$A-$B"; python3 verify.py work/preview 30 "$V"
  ffmpeg -v error -y -framerate 30000/1001 -start_number "$A" -i work/preview/%05d.jpg -ss "$T" -i "$V" -map 0:v -map 1:a "${enc[@]}" -crf 18 -c:a aac -b:a 192k -shortest preview.mp4
  echo "wrote masterclass/preview.mp4"
else
  python3 mask.py 0 "$N" 2>/dev/null; python3 check_mask.py 0 "$N"; python3 plates.py 0 "$N"
  rm -rf work/full; node render.js work/full 60 "0-$((N * 2))"
  ffmpeg -v error -y -framerate 60000/1001 -i work/full/%05d.jpg -i "$V" -map 0:v -map 1:a "${enc[@]}" -crf 19 -c:a copy masterclass-edit.mp4
  python3 verify.py work/full 60 "$V" masterclass-edit.mp4; echo "wrote masterclass/masterclass-edit.mp4"
fi
