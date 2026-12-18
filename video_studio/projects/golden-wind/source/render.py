import bpy,os,time
S=bpy.context.scene;root=os.path.dirname(bpy.data.filepath)
engine=os.getenv('ENGINE','CYCLES').upper()
tag=os.getenv('TAG','frames'); start=int(os.getenv('START','1'));end=int(os.getenv('END','1152'));step=int(os.getenv('STEP','1'));sat=int(os.getenv('SAMPLES','6'))
S.render.resolution_percentage=int(os.getenv('SCALE','100'))
S.render.threads_mode='FIXED';S.render.threads=int(os.getenv('THREADS','8'))
if engine=='EEVEE':
 S.render.engine='BLENDER_EEVEE_NEXT';S.eevee.taa_render_samples=sat
else:
 S.render.engine='CYCLES';S.cycles.samples=sat;S.cycles.use_denoising=False
S.render.use_persistent_data=True
S.render.image_settings.file_format='PNG';S.render.image_settings.compression=38
os.makedirs(os.path.join(root,tag),exist_ok=True)
frames=range(start,end+1,step)
if os.getenv('FRAME_RANGES'):
 frames=sorted({f for part in os.environ['FRAME_RANGES'].split(',') for a,b in [tuple(map(int,(part+'-'+part if '-' not in part else part).split('-')))] for f in range(a,b+1)})
 end=frames[-1]
for f in frames:
 path=os.path.join(root,tag,f'{f:04}.png')
 if os.path.isfile(path) and os.stat(path).st_size>7000:
  with open(path,'rb') as fp:
   fp.seek(-12,2)
   if fp.read().endswith(b'IEND\xaeB`\x82'):continue
 t=time.monotonic();S.frame_set(f)
 S.render.filepath=path[:-4]+'.part.png';bpy.ops.render.render(write_still=True)
 os.replace(S.render.filepath,path)
 print(f'FINISHED {f}/{end} {time.monotonic()-t:.2f} s',flush=True)
