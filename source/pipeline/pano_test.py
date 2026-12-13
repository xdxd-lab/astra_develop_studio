import bpy,math,os
from mathutils import Vector
s=bpy.context.scene
root=os.path.dirname(bpy.data.filepath)
s.frame_set(73)
for ob in bpy.data.objects['Surfer Rig'].children:ob.hide_render=True
def body(name,loc,rad,c):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=rad,location=loc)
 o=bpy.context.object;o.name=name
 for p in o.data.polygons:p.use_smooth=True
 m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree
 bs=nt.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.67
 q=nt.nodes.new('ShaderNodeTexWave');q.wave_type='BANDS';q.bands_direction='Z';q.inputs['Scale'].default_value=4.4;q.inputs['Distortion'].default_value=10
 color=nt.nodes.new('ShaderNodeValToRGB');color.color_ramp.elements[0].color=(*(v*.35 for v in c),1);color.color_ramp.elements[1].color=(*(v*1.75 for v in c),1)
 nt.links.new(q.outputs['Fac'],color.inputs[0]);nt.links.new(color.outputs['Color'],bs.inputs['Base Color']);nt.links.new(color.outputs['Color'],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=.17
 o.data.materials.append(m);return o
from mathutils import Euler
p=body('Halcyon | glacial gas giant',(114,33,39),26,(.11,.31,.43))
pivot=bpy.data.objects.new('Ring plane',None);s.collection.objects.link(pivot);pivot.location=p.location;pivot.rotation_euler=(.5,-.52,.24)
for i,(rad,w) in enumerate([(33,.19),(35,.16),(36,.13),(39,.11),(42,.15),(45,.22),(46,.13),(48,.12)]):
 cv=bpy.data.curves.new('Ice orbit','CURVE');cv.dimensions='3D';cv.bevel_depth=w;cv.bevel_resolution=1
 sp=cv.splines.new('POLY');sp.points.add(127);sp.use_cyclic_u=True
 for j,a in enumerate(sp.points):
  ang=2*math.pi*j/128;a.co=(rad*math.cos(ang),rad*math.sin(ang),0,1)
 o=bpy.data.objects.new('Ice orbit',cv);s.collection.objects.link(o);o.parent=pivot
 m=bpy.data.materials.new('Ice band');m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF');val=[.28,.33,.23,.40][i%4];bs.inputs['Base Color'].default_value=(val,val*.92,val*.72,1);bs.inputs['Emission Color'].default_value=(val,val*.87,val*.72,1);bs.inputs['Emission Strength'].default_value=.48
 cv.materials.append(m)
body('Amber moon',(-36,-80,28),13,(.23,.11,.073))
body('Shepherd moon',(-59,-83,13),5,(.21,.19,.17))

bpy.data.objects['Distant concept matte (no panorama stitching)'].hide_render=True
s.world.use_nodes=True
nt=s.world.node_tree;nt.nodes.clear()
tc=nt.nodes.new('ShaderNodeTexCoord')
def noisy(scale,detail):
 k=nt.nodes.new('ShaderNodeTexNoise');k.inputs['Scale'].default_value=scale;k.inputs['Detail'].default_value=detail;nt.links.new(tc.outputs['Normal'],k.inputs['Vector']);return k
def ramp(source,colors):
 k=nt.nodes.new('ShaderNodeValToRGB'); rr=k.color_ramp
 for i,(p,c) in enumerate(colors):
  e=rr.elements[i] if i<2 else rr.elements.new(p);e.position=p;e.color=(*c,1)
 nt.links.new(source,k.inputs[0]);return k.outputs[0]
cloud=ramp(noisy(4.5,7).outputs['Fac'],[(.27,(.001,.002,.009)),(.45,(.004,.009,.032)),(.59,(.016,.028,.11)),(.68,(.075,.034,.20)),(.77,(.13,.18,.33))])
star=nt.nodes.new('ShaderNodeTexVoronoi');star.inputs['Scale'].default_value=102;nt.links.new(tc.outputs['Normal'],star.inputs['Vector'])
spark=ramp(star.outputs['Distance'],[(.012,(4.0,3.8,3.3)),(.058,(.04,.08,.14)),(.115,(0,0,0))])
mix=nt.nodes.new('ShaderNodeMixRGB');mix.blend_type='ADD';mix.inputs[0].default_value=1
nt.links.new(cloud,mix.inputs[1]);nt.links.new(spark,mix.inputs[2])
bg=nt.nodes.new('ShaderNodeBackground');bg.inputs['Strength'].default_value=.85;nt.links.new(mix.outputs[0],bg.inputs[0]);o=nt.nodes.new('ShaderNodeOutputWorld');nt.links.new(bg.outputs[0],o.inputs[0])
cd=bpy.data.cameras.new('Fixed station | equirectangular');cp=bpy.data.objects.new('Fixed station | equirectangular',cd);s.collection.objects.link(cp)
s.camera=cp;cp.location=(0,16,3.2);cp.rotation_euler=(Vector((.5,41,3))-cp.location).to_track_quat('-Z','Y').to_euler()
cd.type='PANO';cd.panorama_type='EQUIRECTANGULAR';cd.clip_end=1000
s.render.resolution_x=4096;s.render.resolution_y=2048;s.render.resolution_percentage=100
s.cycles.samples=10;s.render.threads=2
s.use_nodes=False
s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=94
s.render.filepath=os.path.join(root,'Starlight_360_equirectangular.jpg')
bpy.ops.render.render(write_still=True)
