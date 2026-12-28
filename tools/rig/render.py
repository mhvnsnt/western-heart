import bpy,sys,math,os
from mathutils import Vector
argv=sys.argv[sys.argv.index('--')+1:]
src,outprefix=argv[0],argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
scene=bpy.context.scene
# find armature + stance action
arm=None
for o in bpy.data.objects:
 if o.type=='ARMATURE': arm=o
print('objects',[(o.name,o.type) for o in bpy.data.objects])
print('actions',[a.name for a in bpy.data.actions])
act=None
for a in bpy.data.actions:
 if a.name.startswith('Stance'): act=a
if arm and act:
 if not arm.animation_data: arm.animation_data_create()
 arm.animation_data.action=act
 fr=act.frame_range; mid=int((fr[0]+fr[1])//2)
 scene.frame_set(mid); print('action',act.name,fr,'frame',mid)
bpy.context.view_layer.update()
# bounds of meshes (evaluated)
import numpy as np
mins=np.array([1e9]*3); maxs=-mins
dg=bpy.context.evaluated_depsgraph_get()
for o in bpy.data.objects:
 if o.type=='MESH':
  eo=o.evaluated_get(dg)
  for c in eo.bound_box:
   w=np.array(eo.matrix_world@Vector(c)); mins=np.minimum(mins,w); maxs=np.maximum(maxs,w)
print('bounds',mins,maxs)
center=(mins+maxs)/2; height=maxs[2]-mins[2]
# ground disc (proof only)
bpy.ops.mesh.primitive_circle_add(vertices=48,radius=1.15,fill_type='NGON',location=(0,0,0.0))
disc=bpy.context.active_object
mat=bpy.data.materials.new('ground'); mat.use_nodes=True
mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(0.32,0.33,0.35,1)
mat.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=0.95
disc.data.materials.append(mat)
# lights
def light(name,typ,loc,energy,rot=None):
 d=bpy.data.lights.new(name,typ); d.energy=energy
 if typ=='SUN': d.angle=0.35
 o=bpy.data.objects.new(name,d); scene.collection.objects.link(o); o.location=loc
 if rot: o.rotation_euler=rot
 return o
light('key','SUN',(2,3,4),3.0,(math.radians(50),math.radians(10),math.radians(35)))
light('fill','SUN',(-3,2,2),0.9,(math.radians(65),0,math.radians(-50)))
light('rim','SUN',(0,-3,3),1.2,(math.radians(120),0,math.radians(180)))
world=bpy.data.worlds.new('W'); scene.world=world; world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(0.55,0.57,0.60,1)
world.node_tree.nodes['Background'].inputs[1].default_value=0.55
cam_data=bpy.data.cameras.new('cam'); cam=bpy.data.objects.new('cam',cam_data)
scene.collection.objects.link(cam); scene.camera=cam; cam_data.lens=55
def look(cam,target):
 d=Vector(target)-cam.location; cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
target=(0,0,0.82)
views={'front':(0,3.7,0.95),
       'three-quarter':(-2.5,2.9,1.0),
       'side':(3.7,0,0.95)}
scene.render.engine='CYCLES'; scene.cycles.samples=32; scene.cycles.use_denoising=True
scene.cycles.device='CPU'
scene.render.resolution_x=768; scene.render.resolution_y=960; scene.render.resolution_percentage=100
scene.view_settings.view_transform='Filmic'; scene.view_settings.look='Medium Contrast'
only=argv[2] if len(argv)>2 else None
for name,loc in views.items():
 if only and name!=only: continue
 cam.location=loc; look(cam,target)
 scene.render.filepath=f'{outprefix}-{name}.png'
 bpy.ops.render.render(write_still=True)
 print('rendered',scene.render.filepath)
# — Muse Cape
