import math
def s(lo,hi,q):return lo+(hi-lo)*(q*q*(3-2*q))
# Pan right, through the rear, then return to the same forward view.
with open('pano_sweep_commands.txt','w') as o:
 for k in range(1,240):
  t=k/24
  yaw=(s(0,360,t/10)+180)%360-180
  pitch=17*math.sin(2*math.pi*t/10)**3
  print(f'{(k-.1)/24:.6f} v360 yaw {yaw:.4f}, v360 pitch {pitch:.4f};', file=o)
