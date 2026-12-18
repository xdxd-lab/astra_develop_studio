#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
in=Starlight_360_equirectangular.jpg
mkdir -p pano_views
for spec in 000:0:0 060:60:0 120:120:0 180:180:0 240:-120:0 300:-60:0 up:18:34 down:-12:-34; do
 IFS=: read -r n y p <<< "$spec"
 ffmpeg -v error -y -i "$in" -vf "v360=input=equirect:output=flat:yaw=$y:pitch=$p:h_fov=76:v_fov=47:w=960:h=540" -frames:v 1 "pano_views/$n.png"
done
python - <<'PY'
from PIL import Image,ImageDraw,ImageFont,ImageOps
out=Image.new('RGB',(1600,1080),'#0e1729');d=ImageDraw.Draw(out)
a=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',50,index=3);b=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',20,index=3)
d.text((60,37),'一張圖，環顧星門',font=a,fill='#fff1d6')
d.text((62,111),'固定同一位置｜來自同一張 4096 × 2048 球面全景｜每格重新取景，不移動鏡頭位置',font=b,fill='#c8dce6')
for i,(file,desc) in enumerate([('000','正前方 0°'),('060','右轉 60°'),('120','右轉 120°'),('180','身後 180°'),('240','右轉 240°'),('300','右轉 300°'),('up','仰角 34°'),('down','俯角 34°')]):
 x=61+(i%3)*501;y=160+(i//3)*302
 im=ImageOps.fit(Image.open(f'pano_views/{file}.png').convert('RGB'),(476,268))
 out.paste(im,(x,y));d.text((x+3,y+270),desc,font=b,fill='#c8dce6')
out.save('Starlight_360_Viewfinder.jpg',quality=93,subsampling=0)
PY
