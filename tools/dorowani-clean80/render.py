import bpy, sys, math
from mathutils import Vector
argv=sys.argv[sys.argv.index('--')+1:]
glb,out,view=argv[0],argv[1],argv[2]
action_name=argv[3] if len(argv)>3 else 'Stance_T3_Gon_t3_neutral'
frame=int(argv[4]) if len(argv)>4 else 16
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=24
scene.cycles.use_denoising=True
scene.cycles.device='CPU'
scene.render.resolution_x=640; scene.render.resolution_y=800
scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
world=bpy.data.worlds.new('W'); scene.world=world; world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(0.32,0.34,0.38,1)
world.node_tree.nodes['Background'].inputs[1].default_value=0.55
arm=[o for o in scene.objects if o.type=='ARMATURE'][0]
act=next((a for a in bpy.data.actions if a.name.startswith(action_name)),None)
scene.render.fps=30
print('ACTIONS',[a.name for a in bpy.data.actions])
if act:
    if not arm.animation_data: arm.animation_data_create()
    arm.animation_data.action=act
if arm.animation_data:
    for tr in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(tr)
scene.frame_set(frame)
bpy.context.view_layer.update()
for bn in ('Hips','Head','LeftHand','RightHand','LeftFoot','LeftToeBase'):
    if bn in arm.pose.bones:
        p=arm.matrix_world @ arm.pose.bones[bn].head
        print('BONE',bn,[round(float(x),3) for x in p])
# ground disc at z=0 (Blender Z-up)
bpy.ops.mesh.primitive_circle_add(vertices=64,radius=1.6,fill_type='NGON',location=(0,0,0))
disc=bpy.context.object
mat=bpy.data.materials.new('ground'); mat.use_nodes=True
mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(0.16,0.17,0.19,1)
mat.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=0.95
disc.data.materials.append(mat)
# lights
def area(name,loc,energy,size):
    d=bpy.data.lights.new(name,'AREA'); d.energy=energy; d.shape='DISK'; d.size=size
    o=bpy.data.objects.new(name,d); scene.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector((0,0,0.85))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
area('key',(2.2,-2.6,3.2),900,2.2)
area('fill',(-2.4,-1.8,1.6),350,2.6)
area('rim',(0.4,2.8,2.6),700,1.8)
# character faces -Y in Blender after glTF import (glTF +Z -> Blender -Y)
cams={'front':(0,-3.4,0.95),'three-quarter':(2.35,-2.55,1.15),'side':(3.4,0,0.95),'back':(0,3.4,0.95)}
cam_data=bpy.data.cameras.new('cam'); cam_data.lens=55
cam=bpy.data.objects.new('cam',cam_data); scene.collection.objects.link(cam)
cam.location=cams[view]
cam.rotation_euler=(Vector((0,0,0.82))-Vector(cams[view])).to_track_quat('-Z','Y').to_euler()
scene.camera=cam
scene.render.filepath=out
bpy.ops.render.render(write_still=True)
print('RENDERED',out)
