import bpy, math, os
from mathutils import Vector
root=os.path.dirname(bpy.data.filepath); s=bpy.context.scene;s.frame_set(201)
candidates=[]
for o in list(s.objects):
 if o.type not in ('MESH','CURVE'):continue
 if not o.name.startswith(('Inner gold edge','Outer gold edge','Pulse conductor','Outer fine marking','Reverse face','Segment shell','Engraved gold inlay','Runic spine','Radial clasp','Clasp light','Paired heraldic filigree','Filigree tick','Flying buttress','Buttress bevel')):continue
 pts=[o.matrix_world@Vector(c) for c in o.bound_box]
 if all(39<q.y<43 for q in pts):candidates.append(o)
assert len(candidates)>80,len(candidates)
for o in list(s.objects):
 if o not in candidates:bpy.data.objects.remove(o,do_unlink=True)
for o in candidates:
 o.location-=Vector((.5,41,2))
 if o.type=='CURVE':o.data.bevel_resolution=2
 o.select_set(True)
bpy.context.view_layer.objects.active=candidates[0]
bpy.ops.object.convert(target='MESH')
meshes=list(s.objects);assert all(o.type=='MESH' for o in meshes)
for o in meshes:
 for m in o.data.materials:
  if m and m.use_nodes:m.node_tree.animation_data_clear()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.context.view_layer.objects.active=meshes[0]
bpy.ops.object.join();o=bpy.context.view_layer.objects.active;o.name='Stargate | Electrum & Ion'
assert len(o.data.polygons)>1000
bpy.ops.export_scene.gltf(filepath=os.path.join(root,'Starlight_Stargate.glb'),export_format='GLB',use_selection=True,export_animations=False)
bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(root,'Starlight_Stargate.glb'))
ob=[o for o in s.objects if o.type=='MESH'];assert len(ob)==1
o=ob[0];o.data.calc_loop_triangles()
pts=[o.matrix_world@Vector(c) for c in o.bound_box]
print('GATE_QA',o.name,len(o.data.loop_triangles),len(o.data.materials),[(round(min(v[i] for v in pts),3),round(max(v[i] for v in pts),3)) for i in range(3)])
