import bpy, math, random, os, sys
from mathutils import Vector, Quaternion, noise
from mathutils.geometry import intersect_line_plane
from math import sin,cos,pi
ROOT=os.path.dirname(os.path.abspath(__file__))
r=random.Random(82170)
S=bpy.context.scene
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
# Shape the dunes, sunlit architecture, and motion before introducing the cast.
def material(n,c,m=0,rough=.5,e=0):
 a=bpy.data.materials.new(n);a.use_nodes=True;a.diffuse_color=(*c,1)
 p=a.node_tree.nodes.get('Principled BSDF')
 for k,v in [('Base Color',(*c,1)),('Metallic',m),('Roughness',rough),('Emission Color',(*c,1)),('Emission Strength',e)]:p.inputs[k].default_value=v
 return a
def rocks(name,c0,c1,scale,detail,bump):
 m=material(name,c1,rough=.84);nt=m.node_tree;n=nt.nodes;l=nt.links;p=n.get('Principled BSDF')
 tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=scale;tex.inputs['Detail'].default_value=detail
 xyz=n.new('ShaderNodeTexCoord');l.new(xyz.outputs['Object'],tex.inputs['Vector'])
 ra=n.new('ShaderNodeValToRGB');ra.color_ramp.elements[0].position=.21;ra.color_ramp.elements[0].color=(*c0,1);ra.color_ramp.elements[1].position=.77;ra.color_ramp.elements[1].color=(*c1,1)
 l.new(tex.outputs['Fac'],ra.inputs[0]);l.new(ra.outputs[0],p.inputs['Base Color'])
 b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.37;b.inputs['Distance'].default_value=bump;l.new(tex.outputs['Fac'],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal'])
 return m
stone=rocks('Weathered honey sandstone',(.205,.082,.024),(.76,.40,.16),3.2,4,.12)
stone2=rocks('Reddish layered sandstone',(.16,.053,.021),(.64,.277,.09),4.8,4,.15)
sand=rocks('Fine ochre sand',(.56,.254,.073),(.92,.56,.20),6,3,.055)
nt=sand.node_tree;n=nt.nodes;l=nt.links;p=n.get('Principled BSDF');old=p.inputs['Normal'].links[0].from_node
xy=n.new('ShaderNodeTexCoord');w=n.new('ShaderNodeTexWave');w.bands_direction='X';w.inputs['Scale'].default_value=2.2;w.inputs['Distortion'].default_value=8;w.inputs['Detail Scale'].default_value=.9;l.new(xy.outputs['Object'],w.inputs['Vector']);b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.25;b.inputs['Distance'].default_value=.09;l.new(w.outputs['Color'],b.inputs['Height']);l.new(old.outputs['Normal'],b.inputs['Normal']);l.new(b.outputs['Normal'],p.inputs['Normal'])
f=n.new('ShaderNodeCameraData');fade=n.new('ShaderNodeMapRange');fade.clamp=True;fade.interpolation_type='SMOOTHERSTEP'
fade.inputs['From Min'].default_value=10.3;fade.inputs['From Max'].default_value=29.0
l.new(f.outputs['View Distance'],fade.inputs[0]);trans=n.new('ShaderNodeBsdfTransparent');mix=n.new('ShaderNodeMixShader');l.new(fade.outputs[0],mix.inputs[0]);l.new(p.outputs[0],mix.inputs[1]);l.new(trans.outputs[0],mix.inputs[2]);l.new(mix.outputs[0],n.get('Material Output').inputs['Surface'])

gold=material('Warm alloy',(.66,.334,.061),.74,.28,.04)
metal=material('Obsidian inlay',(.050,.040,.033),.66,.33,.02)
amber=material('Honey ion',(.99,.42,.055),.17,.28,3.2)
cyan=material('Ice blue ion',(.096,.55,.91),.18,.29,2.1)
cloth=material('Blue gate banner',(.024,.115,.23),.1,.8)
patched=material('Sun-disk thread',(.91,.58,.21),.2,.5,.10)
dustm=material('Dust fleck',(.64,.30,.09),0,.63,.05)
def use(o,name,m):
 o.name=name
 if m:o.data.materials.append(m)
 return o
def connect_mesh(n,vs,fs,m):
 data=bpy.data.meshes.new(n);data.from_pydata(vs,[],fs);data.update();o=bpy.data.objects.new(n,data);S.collection.objects.link(o);data.materials.append(m);return o
def ico(n, xyz, scale, m, sub=2):
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1,location=xyz);o=use(bpy.context.object,n,m);o.scale=scale;return o
def block(n,pos,scale,m,ang=0,bevel=.1):
 bpy.ops.mesh.primitive_cube_add(size=1,location=pos);o=use(bpy.context.object,n,m);o.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler.y=ang
 if bevel:
  k=o.modifiers.new('Stone corner wear','BEVEL');k.width=bevel;k.segments=2
  k=o.modifiers.new('Face normals','WEIGHTED_NORMAL')
 return o
def tube(n,pts,m,r=.028):
 cv=bpy.data.curves.new(n,'CURVE');cv.dimensions='3D';cv.resolution_u=1;cv.bevel_depth=r;cv.bevel_resolution=1
 sp=cv.splines.new('POLY');sp.points.add(len(pts)-1)
 for p,(x,y,z) in zip(sp.points,pts):p.co=(x,y,z,1)
 o=bpy.data.objects.new(n,cv);S.collection.objects.link(o);cv.materials.append(m);return o
def ground(x,y):
 return -.48+.25*sin(.115*y+.058*x)+.28*cos(x*.19-y*.05)+.20*sin(.22*x+.075*y)
for row in range(6):
 start=-20+row*68
 vs=[];fs=[];nx=44;ny=36
 for j in range(ny+1):
  y=start+j*68/ny
  for i in range(nx+1):
   x=-54+i*108/nx;z=ground(x,y)+ max(0,abs(x)-5)*.040*sin(.15*x+.015*y)**2
   vs.append((x,y,z))
 for j in range(ny):
  for i in range(nx):
   a=j*(nx+1)+i;fs.append((a,a+1,a+nx+2,a+nx+1))
 a=connect_mesh('Dune floor',vs,fs,sand)
 for p in a.data.polygons:p.use_smooth=True
def stone_lump(x,y,z,s,i):
 rr=random.Random(i*27+8);a=ico('Wind eroded boulder',(x,y,z),(s*rr.uniform(.8,1.4),s*rr.uniform(.8,1.3),s*rr.uniform(.6,1.35)),stone if i%3 else stone2,3 if s>1 else 2)
 a.rotation_euler=(rr.random()*2,rr.random()*2,rr.random()*5)
 for v in a.data.vertices: v.co*=1+.27*noise.noise(v.co*2.4+Vector((i,.3,.9)))+.10*noise.noise(v.co*7.6)
 return a
for i in range(123):
 y=r.uniform(-7,378);x=r.choice([-1,1])*r.uniform(3.7,49)
 sz=r.uniform(.2,2.1)*(1+(abs(x)>15)*.7)
 stone_lump(x,y,ground(x,y)+sz*.23,sz,i)
for i,y in enumerate([9,28,64,89,107,140,173,201,209,239,252,274,310,328]):
 side=(-1)**i
 x=side*(5.8+2.1*sin(i))
 stone_lump(x,y,ground(x,y)+1.1,2.8,i+180)
 for j in range(4):
  t=.5+2.4*j;xx=x+side*(4.5+r.random())+r.uniform(-1.7,2)
  o=stone_lump(xx,y+r.uniform(-1.2,1.2),t,2.6+r.random()*1.35,300+i*5+j)
  o.scale.z*=1.23

def arch(x,y,z,d,R,w,intact=True,banner=False):
 for side in [-1,1]:
  for j in range(5):
   pitch=z-4.5+j*.92
   block('Layered sandstone pier',(x+side*(R+.02*j),y+(j%2)*.11,pitch),(w*(1.35-.045*j),d*(1.25-.05*j),.90),stone if j%3 else stone2,angle(side,j),.13)
  block('Pier capital',(x+side*R,y,z-.08),(w*1.5,d*1.18,.37),stone,.0,.10)
 for j in range(19):
  if not intact and 6<=j<=11:continue
  uu=pi*(j+.5)/19
  o=block('Carved voussoir',(x+R*cos(uu),y,z+R*sin(uu)),(w,d,R*pi/19*1.04),stone if j%4 else stone2,-uu,.075)
 for rr in [R-w*.42,R+w*.43]:
  for d0 in [-d*.51,d*.51]:
   if intact:tube('Sandstone carved trim',[(x+rr*cos(i*pi/57),y+d0,z+rr*sin(i*pi/57)) for i in range(58)],stone,.055)
 if banner:
  for side in [-1,1]:
   xx=x+side*(R+w*.04); yy=y-d*.68
   for base in [z+.50]:
    tube('Banner crossbar',[(xx-w*.51,yy,base),(xx+w*.51,yy,base)],gold,.046)
    vs=[];fs=[]
    for j in range(9):
     for i in range(7):
      u=i/6;v=j/8
      vs.append((xx+(u-.5)*w*.8,yy+.17*sin(u*2*pi+v*4),base-v*2.55+max(0,v-.74)*.56*abs(u-.5)*4))
    for j in range(8):
     for i in range(6):
      a=j*7+i;fs.append((a,a+1,a+8,a+7))
    connect_mesh('Cobalt cloth',vs,fs,cloth)
    tube('Embroidered sun',[(xx+.27*cos(k*pi/20),yy-.21,base-.83+.27*sin(k*pi/20)) for k in range(41)],patched,.025)
    for g in range(8):
     t=g*pi/4
     tube('Embroidered ray',[(xx+.33*cos(t),yy-.22,base-.83+.33*sin(t)),(xx+.42*cos(t),yy-.22,base-.83+.42*sin(t))],patched,.023)
def angle(s,j):return s*.012*sin(j*1.1)
for a in [(0,23,4.1,2.3,5.6,1.18,True,True),(-.4,91,4.2,2,5.2,1.16,False,False),(0,131,4.4,2.2,5.8,1.22,True,True),(1,181,4,1.9,6.0,1.22,True,False),(1,239,4.4,2.4,6.2,1.23,True,True),(-.8,278,4.6,2.4,6.3,1.34,True,True),(-.8,292,4.3,2.2,6.0,1.23,True,False),(-.8,308,4.1,2.0,5.6,1.1,True,False)]:arch(*a)
for i in range(23):
 y=14+i*15.7;x=(-1)**i*(10+r.uniform(1,13));n=r.randint(3,10)
 for j in range(n):
  q=1.9-(j/n)*.64;block('Lost tower masonry',(x+.03*j,y,ground(x,y)+j*.76),(q,q,.73),stone2 if j%4==0 else stone,bevel=.10)

# Large matte planes keep the submitted imagery as distance only. The scene/characters/camera are 3D.
def shotplate(i,plate_no,origin,direction):
 m=bpy.data.materials.new(f'Matte {plate_no}');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear()
 t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.join(ROOT,'plates',f'plate_{plate_no}.jpg'),check_existing=True)
 if not t.image.packed_file:t.image.pack()
 tc=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(tc.outputs['UV'],t.inputs[0]);e=nt.nodes.new('ShaderNodeEmission');e.inputs[1].default_value=.87;nt.links.new(t.outputs[0],e.inputs[0]);o=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(e.outputs[0],o.inputs[0])
 p=origin+direction*430
 bpy.ops.mesh.primitive_plane_add(size=2,location=p);h=use(bpy.context.object,f'Distant reference {plate_no} / shot {i}',m)
 h.scale=(340,192,1);h.rotation_euler=(-direction).to_track_quat('Z','Y').to_euler()
 for k in ['visible_diffuse','visible_glossy','visible_transmission','visible_shadow']:setattr(h,k,False)
 return h
def light(n,energy,color,rot,kind='SUN'):
 d=bpy.data.lights.new(n,kind);d.energy=energy;d.color=color
 if kind=='SUN':d.angle=.082
 o=bpy.data.objects.new(n,d);S.collection.objects.link(o);o.rotation_euler=rot
 return o
light('Afternoon sun',3.35,(1,.76,.47),(math.radians(36),math.radians(-35),math.radians(-41)))
light('Sky bounce',1.2,(.47,.69,1),(math.radians(27),math.radians(54),math.radians(115)))
S.world.use_nodes=True;bg=S.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.25,.34,.51,1);bg.inputs[1].default_value=.48

# Custom ceremonial surfboards, purely fantastical transport props.
def sword(parent,which):
 accent=amber if which=='pudding' else cyan
 for width,offset,m,z in [(1.27,0,gold,.03),(1.08,-.10,metal,.085),(.89,-.19,gold,.11)]:
  v=[(-width*.44,-1.65+offset,z),(width*.44,-1.65+offset,z),(width*.43,.47,z),(width*.26,1.22,z),(0,1.87+offset,z),(-width*.26,1.22,z),(-width*.43,.47,z)]
  a=connect_mesh('Ceremonial sand blade',v,[tuple(range(len(v)))],m);a.parent=parent
  k=a.modifiers.new('Blade thickness','SOLIDIFY');k.thickness=.065
  k=a.modifiers.new('Blade roundover','BEVEL');k.width=.055;k.segments=3
 for k in [-1,1]:
  a=tube('Inlaid guidance light',[(k*.53,-1.36,.105),(k*.54,-.92,.13),(k*.45,-.23,.13),(k*.31,.76,.13),(k*.22,1.16,.12),(0,1.72,.105)],accent,.024);a.parent=parent
  a=tube('Horizon rune',[(k*.20,-1.29,.13),(k*.25,-1.13,.13),(k*.20,-.97,.13),(k*.10,-1.13,.13),(k*.20,-1.29,.13)],accent,.03);a.parent=parent
 for i in range(7):
  a=tube('Blade etched chevron',[(-.16,.78-.16*i,.145),(0,.91-.16*i,.145),(.16,.78-.16*i,.145)],patched,.011);a.parent=parent
 for k in [-1,1]:
  a=tube('Trailing magic filament',[(k*(.3+.015*j),-1.64-j*.37,.08-.009*j+.05*sin(j*.33)) for j in range(20)],accent,.010);a.parent=parent
  for j in range(8):
   a=ico('Dust sparks',(k*(.32+r.random()*.33),-1.85-j*.34, -.07+r.random()*.17),(.021,.11,.022),accent,1);a.parent=parent

fpath=os.getenv('DUNE_CAST',os.path.join(ROOT,'characters.py'))
if not os.path.exists(fpath):raise RuntimeError('characters.py not yet ready')
scope={'__name__':'dune_characters','bpy':bpy,'S':S,'material':material,'ico':ico};exec(compile(open(fpath,encoding='utf-8').read(),fpath,'exec'),scope);cast=scope['make_characters']()
rigs={}
pivnames=['Pudding.Head','Pudding.Ear.L','Pudding.Ear.R','Pudding.Tail','Bear.Head','Bear.Arm.L','Bear.Arm.R','Bear.Scarf.A','Bear.Scarf.B']
pivots={n:(bpy.data.objects[n],bpy.data.objects[n].rotation_euler.copy()) for n in pivnames if n in bpy.data.objects}
for k in ('pudding','bear'):
 puppet=cast[k]
 board=bpy.data.objects.new(k.title()+' surf rig',None);S.collection.objects.link(board);puppet.parent=board;puppet.location=(0,0,.16)
 sword(board,k);rigs[k]=board

def smooth(t):return t*t*(3-2*t)
# Shot choices deliberately use the supplied scenes as different valleys, not a false panorama.
# label, seconds, point, speed, lateral camera, forward camera, shot-height, focal length, plate
PLAN=[
 ('I The lookout',7,(0,-5),2.6,-7.3,-11.1,5.15,37,2),
 ('II Golden descent',7,(-.3,39),5.5,-6.8,-8.1,2.28,33,3),
 ('III Close pass',7,(.3,112),4.8,7.4,1.5,2.35,50,4),
 ('IV Between pillars',8,(0,156),4.9,3.5,-7.1,2.15,35,5),
 ('V Side by side',9,(0,204),4.8,-4.0,7.5,2.40,43,3),
 ('VI Roads beyond',10,(0,261),5.4,-7.8,-9.6,3.45,37,6),
]
FPS=24;start=1
for i,(name,sec,(cx,cy),speed,sx,sy,sz,lens,plate_no) in enumerate(PLAN):
 b=start;e=start+sec*FPS-1
 cd=bpy.data.cameras.new(name);cd.lens=lens;cd.clip_end=1000
 camera=bpy.data.objects.new(name,cd);S.collection.objects.link(camera)
 m=S.timeline_markers.new(name,frame=b);m.camera=camera
 p0=Vector((cx+sx,cy+sy,sz));c0=Vector((cx,cy+min(8,sy*.33+4),1.7));dir=(c0-p0).normalized()
 plate=shotplate(i,plate_no,p0,dir)
 for fr,hidden in [(1,b!=1),(b,False),(e,False),(e+1,True)]:
  plate.hide_render=hidden;plate.keyframe_insert('hide_render',frame=fr)
 for fr in list(range(b,e+1,3))+([e] if (e-b)%3 else []):
  t=(fr-b)/(e-b);now=(fr-b)/FPS; y=cy+speed*now+.20*now*now
  center_x=cx+.65*sin(t*pi*2.0+i*.6)
  low=ground(center_x,y);height=.54+.23*sin(t*pi)+(.93*smooth(t) if i==5 else .0)
  for j,k in enumerate(('pudding','bear')):
   side=(-1 if j==0 else 1);lateral=side*(1.20+.32*sin(t*pi*1.4+i*.51))
   lag=.74 if j==0 else -.70
   z=ground(center_x+lateral,y+lag)+height+.065*sin(now*3.4+j*1.7)
   o=rigs[k];o.location=(center_x+lateral,y+lag,z)
   o.rotation_euler=(.085*sin(now*1.80+j),.21*sin(now*2.05+j*.7),.11*sin(t*2*pi+i*.65+j*.22))
   o.keyframe_insert('location',frame=fr);o.keyframe_insert('rotation_euler',frame=fr)
   puppet=cast[k]
   puppet.rotation_euler=(.045*sin(now*2.80+j),.12*sin(now*2.05+j*.7),.13*sin(t*pi*2+j))
   puppet.keyframe_insert('rotation_euler',frame=fr)
  for pn,(po,rest) in pivots.items():
   po.rotation_euler=rest.copy()
   if 'Ear' in pn or 'Scarf' in pn:
    phase=1.4 if pn.endswith(('.R','.B')) else 0
    po.rotation_euler.x+=.13*sin(now*4.25+phase)+.06*sin(now*7.3+i)
    po.rotation_euler.z+=.09*sin(now*5.35+phase)
   elif 'Head' in pn:
    po.rotation_euler.x+=.054*sin(now*2.7+i)
    if i==4:po.rotation_euler.z+=.36*sin(pi*t)**4*(-1 if pn.startswith('Pudding') else 1)
   elif 'Tail' in pn:po.rotation_euler.z+=.20*sin(now*5.0)
   else:po.rotation_euler.y+=.075*sin(now*3.3)
   po.keyframe_insert('rotation_euler',frame=fr)
  dx=.8*sin(t*pi*1.4+i*.6)
  dy=1.6*sin(t*pi*1.1+i*.16)
  pull=(1.0+1.13*smooth(t) if i==5 else 1+.07*sin(t*pi*2))
  if i==0:pull=1.47-.44*smooth(t)
  camera.location=(center_x+sx*pull+dx,y+sy*pull+dy,low+sz+(2.92*smooth(t) if i==5 else .10*sin(now*1.15)))
  target=Vector((center_x+(.58 if i==2 else .16),y+(2.0 if i in (0,1,3,5) else -.30),low+1.60+height*.26))
  camera.rotation_mode='QUATERNION'
  camera.rotation_quaternion=(target-camera.location).to_track_quat('-Z','Y')@Quaternion((0,0,1),.045*sin(t*pi*2+i*.5))
  camera.keyframe_insert('location',frame=fr);camera.keyframe_insert('rotation_quaternion',frame=fr)
  cd.lens=lens+(2.5*sin(t*pi) if i==5 else .8*sin(t*pi));cd.keyframe_insert('lens',frame=fr)

 # Frame the matte around the median camera ray, then verify all four corners
 # from every camera position. Preserve the source aspect ratio.
 S.frame_set((b+e)//2)
 mid=camera.matrix_world.translation.copy();forward=camera.matrix_world.to_quaternion()@Vector((0,0,-1))
 orient=(-forward).to_track_quat('Z','Y')
 org=mid+forward*430
 extrema=[]
 for qf in range(b,e+1):
  S.frame_set(qf)
  for v in cd.view_frame(scene=S):
   hit=intersect_line_plane(camera.matrix_world.translation,camera.matrix_world@v,org,forward)
   if hit is None:raise RuntimeError(f'{name} invalid camera ray at {qf}')
   extrema.append(orient.inverted()@(hit-org))
 lowx,hix=min(v.x for v in extrema),max(v.x for v in extrema)
 lowy,hiy=min(v.y for v in extrema),max(v.y for v in extrema)
 aspect=1672/941
 plate.location=org+orient@Vector(((lowx+hix)*.5,(lowy+hiy)*.5,0))
 plate.rotation_mode='QUATERNION';plate.rotation_quaternion=orient
 half=max((hix-lowx)*.5,(hiy-lowy)*.5*aspect)*1.025
 plate.scale=(half,half/aspect,1)
 print('MATTE COVERAGE',name,b,e,round(half,2),flush=True)
 start=e+1
S.render.fps=FPS;S.frame_start=1;S.frame_end=start-1
S.render.engine='CYCLES';S.cycles.samples=6;S.cycles.use_denoising=False;S.cycles.max_bounces=3;S.cycles.diffuse_bounces=1;S.cycles.transparent_max_bounces=5
S.render.threads_mode='FIXED';S.render.threads=8
S.render.resolution_x=2560;S.render.resolution_y=1440;S.render.resolution_percentage=100
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGB';S.render.image_settings.compression=10
S.use_nodes=True
nt=S.node_tree;nt.nodes.clear();rl=nt.nodes.new('CompositorNodeRLayers');gl=nt.nodes.new('CompositorNodeGlare');gl.glare_type='FOG_GLOW';gl.threshold=1.7;gl.quality='MEDIUM';gl.size=7;out=nt.nodes.new('CompositorNodeComposite');nt.links.new(rl.outputs['Image'],gl.inputs[0]);nt.links.new(gl.outputs[0],out.inputs[0])
S.frame_set(722)
for im in bpy.data.images:
 if im.packed_file: im.filepath='//plates/'+os.path.basename(im.filepath)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,os.getenv('DUNE_NAME','Riders_of_the_Golden_Wind.blend')),compress=True)
S.render.resolution_percentage=33;S.cycles.samples=20
for f in (68,249,421,597,788,1027):
 S.frame_set(f);S.render.filepath=os.path.join(ROOT,'shots',f'dune_{f:04}.png');bpy.ops.render.render(write_still=True)
