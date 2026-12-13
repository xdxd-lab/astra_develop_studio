#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
for part in first:120 crossing:456; do
  folder=${part%:*}; count=${part#*:}
  python - "$folder" "$count" <<'PY'
import sys
from pathlib import Path
for i in range(1,int(sys.argv[2])+1):
 p=Path(sys.argv[1],f'{i:04d}.png')
 with open(p,'rb') as f:
  f.seek(-12,2)
  assert f.read().endswith(b'IEND\xaeB`\x82'), p
PY
done
python score_master.py
mkdir -p .cache
XDG_CACHE_HOME="$PWD/.cache" ffmpeg -hide_banner -loglevel warning -y -framerate 24 -i first/%04d.png -framerate 24 -i crossing/%04d.png -i Starlight_Crossing_master_score.wav \
-filter_complex "[0:v]scale=out_color_matrix=bt709,setsar=1,format=yuv420p,hqdn3d=1.3:1.1:2.1:1.5,fade=t=in:st=0:d=0.9[v0];[1:v]scale=out_color_matrix=bt709,setsar=1,format=yuv420p,hqdn3d=1.3:1.1:2.1:1.5[v1];[v0][v1]concat=n=2:v=1:a=0,ass=titles_master.ass,fade=t=out:st=23.24:d=0.76[v]" \
-map '[v]' -map 2:a -t 24 -c:v libx264 -preset slow -crf 17 -maxrate 5500k -bufsize 8000k -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 192k -movflags +faststart Starlight_Crossing_Master.temp.mp4
mv Starlight_Crossing_Master.temp.mp4 Starlight_Crossing_Master.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,channels:format=duration,size -of json Starlight_Crossing_Master.mp4 > verification.json
ffmpeg -v error -xerror -i Starlight_Crossing_Master.mp4 -f null -
