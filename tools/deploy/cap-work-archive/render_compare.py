import bpy, sys, math
argv = sys.argv[sys.argv.index("--") + 1:]
inp, outp = argv[0], argv[1]
# clean scene
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=inp)
# bounds
import mathutils
mn = mathutils.Vector((1e9, 1e9, 1e9)); mx = mathutils.Vector((-1e9, -1e9, -1e9))
for o in bpy.context.scene.objects:
    if o.type == 'MESH':
        for c in o.bound_box:
            w = o.matrix_world @ mathutils.Vector(c)
            mn = mathutils.Vector(map(min, mn, w)); mx = mathutils.Vector(map(max, mx, w))
center = (mn + mx) / 2; size = max((mx - mn).x, (mx - mn).y, (mx - mn).z)
print('bounds center', tuple(round(v, 3) for v in center), 'size', round(size, 3))
# bright light: sun + fill
sun = bpy.data.objects.new('Sun', bpy.data.lights.new('Sun', 'SUN'))
sun.data.energy = 4.0
sun.rotation_euler = (math.radians(50), 0, math.radians(30))
bpy.context.scene.collection.objects.link(sun)
fill = bpy.data.objects.new('Fill', bpy.data.lights.new('Fill', 'AREA'))
fill.data.energy = 800; fill.data.shape = 'DISK'; fill.data.size = 3
fill.location = (center.x + 2, center.y - 3, center.z + 1)
fill.rotation_euler = (math.radians(70), 0, math.radians(20))
bpy.context.scene.collection.objects.link(fill)
# camera: front 3/4
cam = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam'))
cam.location = (center.x + size * 0.9, center.y - size * 1.6, center.z + size * 0.35)
d = center - cam.location
cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
bpy.context.scene.collection.objects.link(cam)
bpy.context.scene.camera = cam
cam.data.lens = 50
# render: workbench textured, bright plain background
scene = bpy.context.scene
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.light = 'STUDIO'
scene.display.shading.color_type = 'TEXTURE'
scene.display.shading.show_cavity = False
scene.world = bpy.data.worlds.new('W')
scene.world.color = (0.92, 0.92, 0.94)
scene.render.resolution_x = 512; scene.render.resolution_y = 640
scene.render.filepath = outp
scene.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True)
print('rendered', outp)
