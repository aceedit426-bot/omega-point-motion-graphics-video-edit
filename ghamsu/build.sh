#!/usr/bin/env bash
# Renders, mixes and encodes. Needs $WORK holding fgr/ pha/ (speaker matte), src.mp4 and stem0.wav (separated voice, starts at 5 s).
set -euo pipefail
cd "$(dirname "$0")"; : "${WORK:?set WORK}"
[ "${1:-}" = mix ] || node render.js out 0-2519 4        # skips frames already in $WORK/out
python3 sfx.py && mv sfx.wav "$WORK/sfx.wav"; cd "$WORK"
ffmpeg -v error -y -i src.mp4 -i stem0.wav -i sfx.wav -filter_complex "[0:a]aresample=48000,volume='if(lt(t,5.6),2.8,if(lt(t,60.8),0.55,if(lt(t,79.8),1.0,2.6)))':eval=frame[m];[1:a]aresample=48000,adelay=5000:all=1,highpass=f=90,volume=13dB,acompressor=threshold=0.12:ratio=3:attack=6:release=140:makeup=1.7,equalizer=f=3000:t=q:w=1:g=3,apad,atrim=0:83.97,asplit[v][k];[m][k]sidechaincompress=threshold=0.05:ratio=2.5:attack=20:release=300[md];[2:a]volume='if(lt(t,6),0.8,if(lt(t,61),0.4,if(lt(t,79.7),0.2,0.7)))':eval=frame[s];[md][v][s]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000,atrim=0:83.97[o]" -map "[o]" mix.wav
[ "${1:-}" = mix ] && exit
ffmpeg -v error -y -framerate 30 -i out/%05d.jpg -i mix.wav -c:v libx264 -preset fast -crf 19 -maxrate 14M -bufsize 28M -vf "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -shortest -movflags +faststart ghamsu-seasons-greetings.mp4
