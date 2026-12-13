#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
kind=${1:-full}
folder=${2:-frames}
mkdir -p .cache
XDG_CACHE_HOME="$PWD/.cache"
export XDG_CACHE_HOME
case "$kind" in
 full) name=Golden_Wind_1440p; rate=2950k; buf=4000k; crf=16;;
 web) name=Golden_Wind_GitHub_1440p; rate=1730k; buf=2400k; crf=19;;
 draft) name=Golden_Wind_Timing_Draft; rate=1850k; buf=2400k; crf=19;;
 *) exit 1;;
esac
python - "$folder" <<'PY'
from pathlib import Path
import sys
p=Path(sys.argv[1]);count=1152
for f in range(1,count+1):
 a=p/f'{f:04d}.png'
 with a.open('rb') as q:
  q.seek(-12,2)
  assert q.read().endswith(b'IEND\xaeB`\x82'),a
PY
ffmpeg -hide_banner -loglevel warning -y -framerate 24 -start_number 1 -i "$folder/%04d.png" -i Golden_Wind_Original_Score.wav -t 48 -vf "scale=out_color_matrix=bt709,format=yuv420p,hqdn3d=1.1:0.8:1.55:1.0,ass=titles.ass,fade=t=in:st=0:d=0.7,fade=t=out:st=47.31:d=0.69" -c:v libx264 -preset medium -crf "$crf" -maxrate "$rate" -bufsize "$buf" -pix_fmt yuv420p -force_key_frames 24 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 144k -af "volume=1.9dB,alimiter=limit=0.87:level=disabled" -movflags +faststart "$name.temp.mp4"
mv "$name.temp.mp4" "$name.mp4"
ffmpeg -v error -xerror -i "$name.mp4" -f null -
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,channels:format=duration,size -of json "$name.mp4" > "$name.json"
