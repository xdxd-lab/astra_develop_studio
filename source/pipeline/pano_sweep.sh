#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
python sweep.py
ffmpeg -hide_banner -loglevel warning -y -filter_threads 2 -loop 1 -framerate 24 -i Starlight_360_equirectangular.jpg -t 10 \
-vf 'sendcmd=f=pano_sweep_commands.txt,v360=input=equirect:output=flat:h_fov=76:v_fov=47:w=960:h=540,format=yuv420p' \
-c:v libx264 -threads 2 -preset fast -crf 22 -maxrate 3200k -bufsize 4400k -movflags +faststart Starlight_360_Turn.mp4
ffmpeg -v error -xerror -i Starlight_360_Turn.mp4 -f null -
ffprobe -v error -show_entries stream=width,height,nb_frames:format=duration,size -of json Starlight_360_Turn.mp4
