import bpy, math, random, os
from mathutils import Vector
random.seed(27)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def mat(name,color):
 m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True; m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*color,1); m.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.88; return m
sand=mat('Aged rose sandstone',(.52,.28,.15)); trim=mat('Sunlit limestone',(.76,.51,.28)); dark=mat('Recessed doors',(.11,.065,.05)); teal=mat('Oxidized copper',(.1,.32,.30))
def box(n,loc,scale,m):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.name=n; o.dimensions=scale; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(m); return o
def tower(x,y,h,r):
 bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=r,depth=h,location=(x,y,h/2)); bpy.context.object.data.materials.append(sand)
 for z in [h*.1,h*.75,h]:
  bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=r*1.12,depth=.8,location=(x,y,z)); bpy.context.object.data.materials.append(trim)
 bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=r*1.15,radius2=.3,depth=4,location=(x,y,h+2.3)); bpy.context.object.data.materials.append(teal)
# Blender coordinates: horizontal x/y, vertical z. Export maps to Three x/y/-z.
# Arch local coordinates, positioned in runtime.
for x in [-12,12]:
 box('Weathered arch pier',(x,0,7),(5,7,14),sand); box('Pier plinth',(x,0,1),(6,8,2),trim)
 for h in [3,11,14]: box('Carved collar',(x,0,h),(5.5,7.5,.7),trim)
for i in range(15):
 a=(i+.5)*math.pi/15; x=12*math.cos(a); z=14+12*math.sin(a)
 o=box('Arch voussoir',(x,0,z),(3.1,7,4.2),trim if i%3==0 else sand); o.rotation_euler.y=a-math.pi/2
for x in [-23,23]:
 box('Broken flank',(x,1,3),(12,5,6),sand)
base=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.save_as_mainfile(filepath=base+'/assets/desert-architecture.blend')
bpy.ops.export_scene.gltf(filepath=base+'/assets/arch.glb',export_format='GLB')
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
# Compact desert city, terraced massing and walls
for x in range(-5,6):
 for y in range(0,6):
  xx=x*17+random.uniform(-3,3); yy=y*20; h=random.uniform(8,20)+(5-y)*1.5
  box('Adobe courtyard house',(xx,yy,h/2),(random.uniform(11,16),random.uniform(13,19),h),sand)
  box('Roof parapet',(xx,yy,h),(15,18,.8),trim)
  box('Dark doorway',(xx,yy-9.1,3),(2,.2,5),dark)
for x in [-100,100]:
 tower(x,0,38,8); box('Outer city wall',(x,55,9),(5,110,18),sand)
for x in [-65,65]: tower(x,-12,29,6)
box('West gate wall',(-59,-12,10),(65,5,20),sand); box('East gate wall',(59,-12,10),(65,5,20),sand)
for x in range(-90,100,10): box('Wall merlon',(x,-12,21),(4,6,3),trim)
box('Central palace',(0,65,23),(48,48,46),trim)
bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=20,location=(0,65,46)); bpy.context.object.scale.z=.65; bpy.context.object.data.materials.append(teal)
for x in [-29,29]: tower(x,65,59,4)
bpy.ops.wm.save_as_mainfile(filepath=base+'/assets/ancient-city.blend')
bpy.ops.export_scene.gltf(filepath=base+'/assets/city.glb',export_format='GLB')
