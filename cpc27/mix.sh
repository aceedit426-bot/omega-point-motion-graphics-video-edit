#!/usr/bin/env bash
# voice + sfx/score, voice ducks the music
ffmpeg -v error -y -i "$1" -i sfx.wav -filter_complex "[0:a]aresample=48000,highpass=f=85,afftdn=nr=10:nf=-38,acompressor=threshold=0.08:ratio=3:attack=8:release=160:makeup=2,equalizer=f=3200:t=q:w=1.2:g=2.5,loudnorm=I=-15:TP=-2:LRA=8,aresample=48000,pan=stereo|c0=c0|c1=c0,apad,atrim=0:30,asplit[v][k];[1:a]volume=1.0[s];[s][k]sidechaincompress=threshold=0.035:ratio=4:attack=12:release=240[d];[v][d]amix=inputs=2:normalize=0,alimiter=limit=0.89:level=0[m]" -map "[m]" -t 30 mix.wav
