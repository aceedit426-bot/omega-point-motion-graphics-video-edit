#!/usr/bin/env bash
ffmpeg -v error -y -framerate 60 -i out/%05d.jpg -i mix.wav -t 30 -c:v libx264 -preset medium -crf 19 -maxrate 24M -bufsize 48M -vf "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -movflags +faststart cpc27-edit.mp4
