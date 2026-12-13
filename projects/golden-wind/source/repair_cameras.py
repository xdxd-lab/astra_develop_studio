import bpy,math,json,os
from mathutils import Vector
from pathlib import Path
R=Path(__file__).parent;S=bpy.context.scene
(R/'qa').mkdir(exist_ok=True)
rigs=[bpy.data.objects[x] for x in ['Pudding surf rig','Bear surf rig']]
def art(o):
 return o and o.name.startswith(('Wind eroded','Layered sandstone','Pier capital','Carved voussoir','Sandstone carved','Cobalt cloth','Banner crossbar','Embroidered','Lost tower'))
def sm(x):
 x=max(0,min(1,x));return x*x*(3-2*x)
events=[(379,399,424,443),(777,798,822,846),(913,914,1152,1152)]
def calc(f,j,param,p,q,lens,rig):
 a,b,c,d=events[j];alpha=sm((f-a)/(b-a))*(sm((d-f)/(d-c)) if c<d else 1)
 direction=q@Vector((0,0,-1));aim=p+direction*((rig-p).dot(direction))
 if j==2:
  x,y,z=param
  t=sm((f-970)/182)
  new=Vector((rig.x+x-.9*t,rig.y+y-6.0*t,rig.z+z+1.6*t))
  aim=rig+Vector((0,4.0+3.1*t,.30+.55*t))
  return new,(aim-new).to_track_quat('-Z','Y'),37.5+2*t
 else:new=p+Vector(param)*alpha
 angle=direction.rotation_difference((aim-new).normalized())
 # Keep the riders near their original scale through the repair.
 desired=lens*min(1.15,max(.67,(aim-new).length/(aim-p).length))
 return new,angle@q,desired
def check(p,q,lens,pts,dg):
 total=0;hits=[]
 for pt in pts:
  d=pt-p;h,l,n,k,o,M=S.ray_cast(dg,p,d.normalized(),distance=max(.01,d.length-.84))
  if h and art(o):total+=24;hits.append(o.name)
 far=min((pt-p).length for pt in pts)
 for i in (-.40,0,.40):
  for j in (-.40,0,.40):
   v=(q@Vector((i*36/lens,j*36/lens*9/16,-1))).normalized()
   h,l,n,k,o,M=S.ray_cast(dg,p,v,distance=min(5,far*.8))
   if h and art(o):total+=1+max(0,2-(l-p).length)*2;hits.append(o.name)
 return total,hits
cands=[[ (x,y,z) for x in (-6.,-4.5,-3.0,0.) for y in (-3.,0.,3.) for z in (0.,1.35,2.75)],
       [(x,y,z) for x in (1.8,3.5,5.0,0.) for y in (-6.,-3.2,0.,3.0) for z in (0.,1.6,3.2)],
       [(x,y,z) for x in (-2.0,-.8,0.,.8,2.0,3.5) for y in (-8.5,-11.,-15.,-18.) for z in (1.9,3.3,4.7,6.3)]]
chosen=[]
for j,(a,b,c,d) in enumerate(events if not os.getenv('REPAIR_PARAMS') else []):
 opts=cands[j]; scores=[0.]*len(opts); worst=[0.]*len(opts)
 for f in range(a+1,d+1,2):
  S.frame_set(f);cam=S.camera;dg=bpy.context.evaluated_depsgraph_get()
  p=cam.matrix_world.translation;q=cam.matrix_world.to_quaternion()
  pts=[o.matrix_world.translation+Vector((0,0,1)) for o in rigs];rig=sum(pts,Vector())/2
  for i,pr in enumerate(opts):
   new,nq,nl=calc(f,j,pr,p,q,cam.data.lens,rig);score,_=check(new,nq,nl,pts,dg);scores[i]+=score;worst[i]=max(worst[i],score)
 ranked=sorted(zip(worst,scores,opts),key=lambda r:(r[0],r[1],abs(r[2][0])*.4+abs(r[2][1])*.05+abs(r[2][2])*.2))
 print('REPAIR OPTIONS',j,ranked[:10],flush=True);chosen.append(ranked[0][2])
params=json.loads(os.getenv('REPAIR_PARAMS',json.dumps(chosen)))
rangeobs=[]
for j,(a,b,c,d) in enumerate(events):
 records=[]
 for f in range(a,d+1):
  S.frame_set(f);cam=S.camera;dg=bpy.context.evaluated_depsgraph_get();rig=sum([o.matrix_world.translation+Vector((0,0,1)) for o in rigs],Vector())/2
  p,q,l=calc(f,j,params[j],cam.matrix_world.translation,cam.matrix_world.to_quaternion(),cam.data.lens,rig)
  pts=[o.matrix_world.translation+Vector((0,0,1)) for o in rigs];score,names=check(p,q,l,pts,dg)
  if score>0:rangeobs.append([j,f,round(score,2),names])
  records.append((f,cam,p,q,l))
 for f,cam,p,q,l in records:
  cam.location=p;cam.rotation_quaternion=q;cam.data.lens=l
  for target,prop in [(cam,'location'),(cam,'rotation_quaternion'),(cam.data,'lens')]:target.keyframe_insert(prop,frame=f)
 print('REPAIR',j,params[j],a,d,flush=True)
# Existing plates must cover the revised wide or elevated paths.
from mathutils.geometry import intersect_line_plane
for j,(a,b,c,d) in enumerate(events):
 S.frame_set(b)
 cam=S.camera
 shot=(2,4,5)[j]
 plate=next(ob for ob in S.objects if ob.name.startswith('Distant reference ') and ob.name.endswith(f' / shot {shot}'))
 if j==2:
  S.frame_set(1032)
  org=cam.matrix_world.translation.copy();direction=cam.matrix_world.to_quaternion()@Vector((0,0,-1))
  org+=direction*430
  ori=(-direction).to_track_quat('Z','Y');inv=ori.inverted()
  pts=[]
  for f in range(913,1153):
   S.frame_set(f)
   for v in cam.data.view_frame(scene=S):
    o=cam.matrix_world.translation;worldray=cam.matrix_world@v
    hit=intersect_line_plane(o,worldray,org,direction)
    if hit is None or (hit-o).dot(worldray-o)<=0:raise ValueError(f'invalid matte ray {f}')
    pts.append(inv@(hit-org))
  lx,hx=min(v.x for v in pts),max(v.x for v in pts)
  ly,hy=min(v.y for v in pts),max(v.y for v in pts)
  plate.location=org+ori@Vector(((lx+hx)/2,(ly+hy)/2,0))
  plate.rotation_mode='QUATERNION';plate.rotation_quaternion=ori
  aspect=1672/941
  half=max((hx-lx)/2,(hy-ly)/2*aspect)*1.036;plate.scale=(half,half/aspect,1)
  print('MATTE REPAIR',j,plate.name,'rebuilt',round(half,2),flush=True)
  continue
 mat=plate.matrix_world.copy();org=mat.translation;ori=mat.to_quaternion();nor=ori@Vector((0,0,1))
 base_scale=plate.scale.copy();needs={};a-=18;d+=18
 for f in range(a,d+1):
  S.frame_set(f);required=1.
  for v in cam.data.view_frame(scene=S):
   hit=intersect_line_plane(cam.matrix_world.translation,cam.matrix_world@v,org,nor)
   if hit is None:raise ValueError(f'Parallel ray {f}')
   loc=mat.inverted()@hit;required=max(required,abs(loc.x)*1.014,abs(loc.y)*1.014)
  needs[f]=required
 factors={}
 for f in range(a,d+1):
  nearby=range(max(a,f-18),min(d,f+18)+1)
  factors[f]=1+max((needs[g]-1)*sm(1-abs(g-f)/19) for g in nearby)
 for f,fac in factors.items():
  plate.scale=(base_scale.x*fac,base_scale.y*fac,base_scale.z)
  plate.keyframe_insert('scale',frame=f)
 print('MATTE REPAIR',j,plate.name,round(max(factors.values()),4),round(factors[a],4),round(factors[d],4),flush=True)
(R/'qa'/'repair_check.json').write_text(json.dumps(rangeobs))
S.frame_set(722)
bpy.ops.wm.save_as_mainfile(filepath=str(R/'Riders_of_the_Golden_Wind_REPAIRED.blend'),compress=True)
