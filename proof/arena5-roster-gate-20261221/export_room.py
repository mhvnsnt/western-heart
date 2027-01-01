import bpy, json, os
objs=[(o.name,o.type) for o in bpy.data.objects]
print('OBJECTS',json.dumps(objs))
for o in list(bpy.data.objects):
    if o.type in ('CAMERA','LIGHT','ARMATURE') or o.name.startswith('CapeJones') or o.name in ('Ceiling','sky_backdrop','VolumeBox_Room') or o.name.startswith(('ext_','tree_')):
        bpy.data.objects.remove(o,do_unlink=True)
out=os.path.abspath('/home/hatch/workspace/wh-arena5-dec21/living-room.glb')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_apply=True,export_yup=True,export_cameras=False,export_lights=False,export_animations=False)
print('EXPORTED',out,os.path.getsize(out))
