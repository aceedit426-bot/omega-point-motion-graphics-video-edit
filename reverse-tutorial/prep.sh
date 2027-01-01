#!/bin/bash
# prep.sh SCREEN_RECORDING EXPORTED_EDIT : pulls only the ranges the tutorial uses. 6.5-8.2 s of the recording shows private notifications and is never extracted.
set -e; cd "$(dirname "$0")"; rm -rf build/rec build/edit; mkdir -p build/rec build/edit
one(){ ffmpeg -loglevel error -ss $2 -t $3 -i "$1" -an -vf "fps=30,hqdn3d=1:1:3:3,scale=792:1756:flags=lanczos,unsharp=5:5:0.7" -q:v 3 -start_number $(python3 -c "print(round($2*30))") build/rec/%05d.jpg; }
i=0; for r in "11 3" "24 3" "32.5 1" "41 15" "55 8" "72 6" "87 14" "103 15" "130 10" "193 7" "206 4" "231 8" "310 5" "363 4" "394 7" "424 7" "443 5" "466 5"; do one "$1" $r & i=$((i+1)); [ $((i%4)) = 0 ] && wait; done; wait
ffmpeg -loglevel error -i "$2" -an -vf "fps=30" -q:v 2 -start_number 0 build/edit/%05d.jpg
python3 handles.py   # needs numpy and pillow
