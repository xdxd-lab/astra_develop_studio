from PIL import Image,ImageDraw,ImageFont
import numpy as np
a=Image.open('shots/hero_cover_raw.png').convert('RGB')
w,h=a.size
yy,xx=np.ogrid[:h,:w]
opacity=np.clip((yy/h-.49)*1.2,0,.62)*np.clip(1.15-xx/w*1.7,0,1)
base=np.array(a,np.float32)*(1-opacity[:,:,None])+np.array([5,12,35])[None,None,:]*opacity[:,:,None]
a=Image.fromarray(np.uint8(base)); d=ImageDraw.Draw(a)
title=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',191,index=3)
label=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',34)
small=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',48,index=3)
d.line((178,1578,393,1578),fill='#a5e4f4',width=4)
d.text((181,1604),'S T A R L I G H T   C R O S S I N G     /     F I L M   0 1',fill='#d7e8ed',font=label,stroke_width=1,stroke_fill='#0c152a')
d.text((154,1655),'穿越星潮',fill='#fff0d8',font=title,stroke_width=1,stroke_fill='#666052')
d.text((181,1941),'循著微光，飛向下一片星海。',fill='#deecf0',font=small,stroke_width=1,stroke_fill='#0f1723')
a.save('Starlight_Crossing_4K_Poster.jpg',quality=94,subsampling=0)
