import bpy, os, time
s=bpy.context.scene
root=os.path.dirname(bpy.data.filepath)
s.render.resolution_percentage=int(os.getenv('SCALE','100'));s.cycles.samples=int(os.getenv('SAMPLES','32'))
tag=os.getenv('TAG','frames'); beg=int(os.getenv('START','1')); end=int(os.getenv('END','456')); step=int(os.getenv('STEP','1'))
s.render.use_persistent_data=True
os.makedirs(os.path.join(root,tag),exist_ok=True)
for f in range(beg,end+1,step):
 p=os.path.join(root,tag,f'{f:04d}.png')
 if os.path.isfile(p) and os.stat(p).st_size>10000:
  with open(p,'rb') as r:
   r.seek(-12,2)
   if r.read().endswith(b'IEND\xaeB`\x82'):continue
 t=time.time();s.frame_set(f);s.render.filepath=os.path.splitext(p)[0]+'.part.png'
 bpy.ops.render.render(write_still=True)
 os.replace(s.render.filepath,p)
 print(f'FINISHED {f}/{end} {time.time()-t:.2f}s',flush=True)
