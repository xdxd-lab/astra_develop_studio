import bpy,json
from mathutils import Vector
from mathutils.geometry import intersect_line_plane
s=bpy.context.scene
matte=bpy.data.objects['Distant concept matte (no panorama stitching)'];cam=s.camera
plane=matte.matrix_world.translation
normal=matte.matrix_world.to_quaternion()@Vector((0,0,1))
inv=matte.matrix_world.inverted()
max_x=max_y=0;warnings=[]
for f in range(s.frame_start,s.frame_end+1):
 s.frame_set(f)
 corners=[inv@p for v in cam.data.view_frame(scene=s) if (p:=intersect_line_plane(cam.matrix_world.translation,cam.matrix_world@v,plane,normal)) is not None]
 if len(corners)!=4 or max([max(abs(p.x),abs(p.y)) for p in corners],default=999)>1: warnings.append(f)
 max_x=max(max_x,max([abs(p.x) for p in corners],default=999));max_y=max(max_y,max([abs(p.y) for p in corners],default=999))
print('GEOMETRY_QA',json.dumps(dict(file=bpy.data.filepath,frames=s.frame_end-s.frame_start+1,objects=len(s.objects),mesh_count=sum(o.type=='MESH' for o in s.objects),curves=sum(o.type=='CURVE' for o in s.objects),packed=[(i.name,list(i.size)) for i in bpy.data.images if i.packed_file],matte_bounds_violations_count=len(warnings),first_violations=warnings[:15],normalized_max_corner=[max_x,max_y]),ensure_ascii=False))
