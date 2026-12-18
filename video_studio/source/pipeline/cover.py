import bpy, os
s=bpy.context.scene;root=os.path.dirname(bpy.data.filepath)
s.frame_set(117)
s.render.resolution_x=3840;s.render.resolution_y=2160;s.render.resolution_percentage=100
s.cycles.samples=32;s.render.threads=2
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
s.render.filepath=os.path.join(root,'shots','hero_cover_raw.png')
bpy.ops.render.render(write_still=True)
