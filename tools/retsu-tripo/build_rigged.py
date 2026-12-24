#!/usr/bin/env python3
"""Retsu owner Tripo FULL-RES: NO simplify/flat/texture-clean. Original topology/
pos/normal/tangent/uv/indices + 3 PBR textures byte-identical. Additions only:
rig/weights, chest-mouth aperture cut, chest tongue/cavity, black-liquid ooze (liquid-library blackOoze), clips.
NO spider/tentacle limbs — owner makes transformation model separately
(like other tentacle-transformation fighters); base form only. Gigas wiring in manifest/doc.
— Muse Cape"""
import json,struct,math,os,hashlib
import numpy as np, meshoptimizer as mo
B=os.path.expanduser("~/workspace/western-heart/retsu-tripo"); SRC=f"{B}/gen/armored_warrior_3d_model.glb"
d=open(SRC,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]; g=json.loads(d[20:20+ln]); off=20+ln; bln=struct.unpack('<I',d[off:off+4])[0]; buf=d[off+8:off+8+bln]
prim=g['meshes'][0]['primitives'][0]
def dec(attr):
 a=g['accessors'][prim['attributes'][attr]]; e=g['bufferViews'][a['bufferView']]['extensions']['EXT_meshopt_compression']
 raw=mo.decode_vertex_buffer(e['count'],e['byteStride'],buf[e['byteOffset']:e['byteOffset']+e['byteLength']])
 if e.get('filter')=='EXPONENTIAL': raw=mo.decode_filter_exp(raw,e['count'],e['byteStride'])
 return raw
pos=np.frombuffer(dec('POSITION'),np.float32).reshape(-1,3).copy()
nrm=np.frombuffer(dec('NORMAL'),np.int8).reshape(-1,4).copy(); tan=np.frombuffer(dec('TANGENT'),np.int8).reshape(-1,4).copy()
uv=np.frombuffer(dec('TEXCOORD_0'),np.float32).reshape(-1,2).copy()
ia=g['accessors'][prim['indices']]; e=g['bufferViews'][ia['bufferView']]['extensions']['EXT_meshopt_compression']
idx=np.frombuffer(mo.decode_index_buffer(e['count'],e['byteStride'],buf[e['byteOffset']:e['byteOffset']+e['byteLength']]),np.uint32).copy().reshape(-1,3)
tex_raw=[]
for im in g['images']:
 bv=g['bufferViews'][im['bufferView']]; raw=buf[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]; tex_raw.append((im,raw)); print('tex',im['name'],len(raw),hashlib.sha256(raw).hexdigest()[:16])
print('ORIGINAL verts',len(pos),'tris',len(idx),'bounds',pos.min(0),pos.max(0))
# game frame: x=span(z orig), y=up, z=front(x orig); scale 1.85 (height ~1.81m)
S=1.85; gp=np.stack([pos[:,2],pos[:,1],pos[:,0]],1)*S
def to_orig(v): v=np.asarray(v,float); return np.stack([v[:,2],v[:,1],v[:,0]],1)/S
# joints game frame (y: feet -0.91, hips -0.05 approx from proportions: hips y orig ~-0.02)
J=[("Hips",-1,(0,-0.04,0)),("Spine",0,(0,0.10,0)),("Chest",1,(0,0.26,0)),("Neck",2,(0,0.44,0)),("Head",3,(0,0.55,0)),("Jaw",4,(0,0.58,0.05)),("HeadTop",4,(0,0.91,0)),
("chestFace",2,(0,0.24,0.13)),("chestJaw",7,(0,0.10,0.14)),("chestTongue",8,(0,0.10,0.10)),("chestEye_L",7,(0.07,0.30,0.13)),("chestEye_R",7,(-0.07,0.30,0.13)),("coreOrb",7,(0,0.36,0.13))]
for side,sg in [('Left',1),('Right',-1)]:
 base=len(J); J+= [(f"{side}Shoulder",2,(sg*0.16,0.40,0)),(f"{side}Arm",base,(sg*0.24,0.40,0)),(f"{side}ForeArm",base+1,(sg*0.46,0.40,0)),(f"{side}Hand",base+2,(sg*0.64,0.40,0))]
 for fi in range(5):
  p=base+3
  for k in range(3):
   J.append((f"finger_{side}{fi}_{k}",p,(sg*(0.68+0.035*k),0.40+(fi-2)*0.022,0.01*(fi-2)))); p=len(J)-1
for side,sg in [('Left',1),('Right',-1)]:
 base=len(J); J+=[(f"{side}UpLeg",0,(sg*0.10,-0.08,0)),(f"{side}Leg",base,(sg*0.11,-0.48,0)),(f"{side}Foot",base+1,(sg*0.11,-0.86,0)),(f"{side}ToeBase",base+2,(sg*0.11,-0.90,0.10))]
spider_roots=[]; tent_roots=[]  # owner: transformation model separate, none added here
print('joints',len(J))
jp_game=np.array([j[2] for j in J],float); jp=to_orig(jp_game)
# weights: body joints only (exclude extra limbs  (spider/tentacle) and chest tongue/eyes small)
extra=set()
segs=[(jp_game[par] if par>=0 else jp_game[i],jp_game[i]) for i,(n,par,_) in enumerate(J)]
bj=np.empty((len(gp),4),np.uint8); bw=np.empty((len(gp),4),np.float32)
for s in range(0,len(gp),200000):
 P=gp[s:s+200000]; W=np.zeros((len(P),len(J)))
 for i,(aa,bb) in enumerate(segs):
  if i in extra: continue
  ab=bb-aa; L2=ab@ab; t=np.clip(((P-aa)@ab)/L2,0,1) if L2>1e-9 else np.zeros(len(P))
  W[:,i]=1.0/(np.linalg.norm(P-(aa+np.outer(t,ab)),axis=1)+0.03)**4
 # chest jaw falloff around chest mouth (game y~0.08,z front)
 fall=np.clip((0.14-P[:,1])/0.05,0,1)*np.clip((P[:,2]-0.08)/0.06,0,1)*np.clip((0.07-np.abs(P[:,0]))/0.04,0,1)
 fall[P[:,1]<0.0]=0; W[:,8]=W[:,8]*0.001+fall*2.0; W[:,9]*=0.0001; W[:,10]*=0.0001; W[:,11]*=0.0001
 # side masks approximate by joint name
 for i,(n,par,_) in enumerate(J):
  if n.startswith('Left') or '_L' in n: W[P[:,0]<0,i]*=0.001
  if n.startswith('Right') or '_R' in n: W[P[:,0]>0,i]*=0.001
 i4=np.argsort(-W,axis=1)[:,:4]; w4=np.take_along_axis(W,i4,1); w4/=w4.sum(1,keepdims=True)
 bj[s:s+len(P)]=i4.astype(np.uint8); bw[s:s+len(P)]=w4.astype(np.float32); print('weights',s)
# chest mouth aperture: slit in red oval (orig y~0.045,z~0,x front)
cent=pos[idx].mean(1)
slit=((cent[:,2]/0.020)**2+((cent[:,1]-0.048)/0.006)**2<1.0)&(cent[:,0]>0.055)
print('chest aperture faces cut',int(slit.sum())); idx_cut=idx[~slit]
def smooth_normals(v,f):
 n=np.zeros_like(v,dtype=float); fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
 for k in range(3): np.add.at(n,f[:,k],fn)
 n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; return n.astype(np.float32)
def tube(points,r0,r1,joint_ids,seg=10):
 vs,fs,jj=[],[],[]
 pts=[np.array(p,float) for p in points]
 for i,p in enumerate(pts):
  # frame: use z-ish tangent
  t=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]); t/=np.linalg.norm(t)+1e-9
  a=np.cross(t,[0,0,1]);
  if np.linalg.norm(a)<0.1: a=np.cross(t,[0,1,0])
  a/=np.linalg.norm(a); b=np.cross(t,a); r=r0+(r1-r0)*i/(len(pts)-1)
  for k in range(seg):
   th=2*math.pi*k/seg; vs.append(p+r*(math.cos(th)*a+math.sin(th)*b)); jj.append(joint_ids[min(i,len(joint_ids)-1)])
 for i in range(len(pts)-1):
  for k in range(seg):
   a1=i*seg+k; b1=i*seg+(k+1)%seg; c1=(i+1)*seg+k; d1=(i+1)*seg+(k+1)%seg; fs += [[a1,c1,b1],[b1,c1,d1]]
 return to_orig(np.array(vs)).astype(np.float32),np.array(fs,np.uint32),np.array(jj,np.uint8)
parts=[]  # name, verts(orig), faces, color, joint array or int, rough
# NO spider/tentacle meshes (owner transformation model)
# chest tongue + cavity
th,ph=np.meshgrid(np.linspace(0,2*np.pi,16),np.linspace(0,np.pi,12))
tg=np.stack([0.028*np.sin(ph)*np.cos(th),0.075-0.05*(1-np.cos(ph))/2,0.125+0.02*np.sin(ph)*np.sin(th)],-1).reshape(-1,3)
tf=np.array([[i*16+j,i*16+(j+1)%16,i*16+j+16] for i in range(11) for j in range(16)]+[[i*16+(j+1)%16,i*16+(j+1)%16+16,i*16+j+16] for i in range(11) for j in range(16)],np.uint32)
parts.append(("chest_tongue_red",to_orig(tg).astype(np.float32),tf,(0.55,0.05,0.05),9,0.15))
cav=np.stack([0.04*np.sin(ph)*np.cos(th),0.09-0.07*(1-np.cos(ph))/2,0.09+0.03*np.sin(ph)*np.sin(th)],-1).reshape(-1,3)
parts.append(("chest_mouth_cavity_black",to_orig(cav).astype(np.float32),tf,(0.01,0.01,0.01),8,0.5))
# ooze drips armor/chest/limbs
goo_vs,goo_fs,goo_j=[],[],[]; offv=0
# blackOoze emitters: chest mouth, core, pauldrons, forearms, skirt, shins, helm
for gx,gy,gz,gl in [(0,0.06,0.16,0.16),(-0.03,0.05,0.16,0.11),(0.03,0.05,0.16,0.13),(0,0.33,0.15,0.07),
 (-0.2,0.38,0.12,0.14),(0.22,0.36,0.12,0.17),(-0.35,0.40,0.06,0.11),(0.38,0.40,0.06,0.13),
 (-0.55,0.40,0.03,0.10),(0.58,0.40,0.03,0.12),(-0.14,-0.18,0.13,0.15),(0.15,-0.16,0.13,0.12),
 (0,-0.24,0.14,0.18),(-0.11,-0.62,0.08,0.10),(0.12,-0.60,0.08,0.13),(0.06,0.60,0.10,0.08)]:
 th2,ph2=np.meshgrid(np.linspace(0,2*np.pi,12),np.linspace(0,np.pi,10)); r=0.012*(0.55+0.45*np.sin(ph2))
 v=np.stack([gx+r*np.cos(th2),gy-gl*(1-np.cos(ph2))/2,gz+0.6*r*np.sin(th2)],-1).reshape(-1,3)
 f=np.array([[i*12+j,i*12+(j+1)%12,i*12+j+12] for i in range(9) for j in range(12)]+[[i*12+(j+1)%12,i*12+(j+1)%12+12,i*12+j+12] for i in range(9) for j in range(12)],np.uint32)
 goo_fs.append(f+offv); goo_vs.append(to_orig(v)); offv+=len(v)
parts.append(("ooze_black_drips",np.vstack(goo_vs).astype(np.float32),np.vstack(goo_fs),(0.015,0.015,0.02),2,0.08))
bin_parts,views,accs=[],[],[]; fallback=[0]
def add_acc(arr,typ,comp,normalized=False):
 raw=np.ascontiguousarray(arr).tobytes(); off=sum(len(b) for b in bin_parts); bin_parts.append(raw+b"\x00"*(-len(raw)%4))
 views.append({"buffer":0,"byteOffset":off,"byteLength":len(raw)})
 a={"bufferView":len(views)-1,"componentType":comp,"count":len(arr),"type":typ}
 if normalized:a["normalized"]=True
 if typ=="VEC3" and comp==5126:a["min"]=arr.min(0).tolist();a["max"]=arr.max(0).tolist()
 if typ=="SCALAR" and comp==5126:a["min"]=[float(arr.min())];a["max"]=[float(arr.max())]
 accs.append(a);return len(accs)-1
def add_mo(arr,typ,comp,normalized=False,mode="ATTRIBUTES"):
 arr=np.ascontiguousarray(arr); raw=arr.tobytes(); stride=arr.shape[1]*arr.dtype.itemsize if arr.ndim>1 else arr.dtype.itemsize
 enc=mo.encode_index_buffer(arr.ravel()) if mode=="TRIANGLES" else mo.encode_vertex_buffer(arr)
 off=sum(len(b) for b in bin_parts); bin_parts.append(enc+b"\x00"*(-len(enc)%4))
 views.append({"buffer":1,"byteOffset":fallback[0],"byteLength":len(raw),"byteStride":stride,"extensions":{"EXT_meshopt_compression":{"buffer":0,"byteOffset":off,"byteLength":len(enc),"byteStride":stride,"mode":mode,"count":len(arr)}}})
 fallback[0]+=len(raw); a={"bufferView":len(views)-1,"componentType":comp,"count":len(arr),"type":typ}
 if normalized:a["normalized"]=True
 if typ=="VEC3" and comp==5126:a["min"]=arr.min(0).tolist();a["max"]=arr.max(0).tolist()
 accs.append(a);print('meshopt',typ,len(raw),'->',len(enc));return len(accs)-1
images=[]
for im,raw in tex_raw:
 off=sum(len(b) for b in bin_parts); bin_parts.append(raw+b"\x00"*(-len(raw)%4)); views.append({"buffer":0,"byteOffset":off,"byteLength":len(raw)})
 images.append({"bufferView":len(views)-1,"mimeType":im['mimeType'],"name":im['name']})
meshes=[{"name":"retsu_body_tripo_original_topology","primitives":[{"attributes":{
 "POSITION":add_mo(pos,"VEC3",5126),"NORMAL":add_mo(nrm,"VEC3",5120,True),"TANGENT":add_mo(tan,"VEC4",5120,True),
 "TEXCOORD_0":add_mo(uv,"VEC2",5126),"JOINTS_0":add_mo(bj,"VEC4",5121),"WEIGHTS_0":add_mo(np.round(bw*255).astype(np.uint8),"VEC4",5121,True)},
 "indices":add_mo(idx_cut.ravel(),"SCALAR",5125,mode="TRIANGLES"),"material":0}]}]
materials=[g['materials'][0]]
for name,v,f,color,joint,rough in parts:
 jj=np.zeros((len(v),4),np.uint8); jj[:,0]=joint; ww=np.zeros((len(v),4),np.float32); ww[:,0]=1
 meshes.append({"name":name,"primitives":[{"attributes":{"POSITION":add_acc(v,"VEC3",5126),"NORMAL":add_acc(smooth_normals(v,f),"VEC3",5126),
  "JOINTS_0":add_acc(jj,"VEC4",5121),"WEIGHTS_0":add_acc(ww,"VEC4",5126)},"indices":add_acc(f.ravel(),"SCALAR",5125),"material":len(materials)}]})
 mat={"name":name+"_mat","pbrMetallicRoughness":{"baseColorFactor":[*color,1],"roughnessFactor":rough,"metallicFactor":0.1 if rough<0.2 else 0},"doubleSided":True}
 if name.startswith("ooze"):  # liquid-library blackOoze: density1400 visc8 surfTension0.9 rough0.08 IOR1.45
  mat["extensions"]={"KHR_materials_clearcoat":{"clearcoatFactor":1.0,"clearcoatRoughnessFactor":0.08},
   "KHR_materials_specular":{"specularFactor":1.0,"specularColorFactor":[0.9,0.9,1.0]},
   "KHR_materials_ior":{"ior":1.45}}
  mat["extras"]={"liquidPreset":"blackOoze","density":1400,"viscosity":8.0,"surfaceTension":0.9,"stretch":0.92,"dripRate":0.35,"solver":"PBF (Macklin&Muller 2013)+XSPH+cohesion; SSFR/metaball render (liquid-library.js)"}
 materials.append(mat)
ibm=np.tile(np.eye(4,dtype=np.float32),(len(J),1,1))
for i in range(len(J)): ibm[i,3,:3]=-jp[i]
ibm_acc=add_acc(ibm.reshape(len(J),16),"MAT4",5126)
nodes=[]
for i,(n,par,_) in enumerate(J):
 nodes.append({"name":n,"translation":(jp[i]-(jp[par] if par>=0 else 0)).tolist(),"children":[k for k,j in enumerate(J) if j[1]==i]})
mn=len(nodes)
for mi in range(len(meshes)): nodes.append({"name":meshes[mi]["name"]+"_node","mesh":mi,"skin":0})
nodes.append({"name":"RetsuTripoFullRes","children":[0]+list(range(mn,mn+len(meshes)))})
def quat(axis,deg):
 a=math.radians(deg)/2;s=math.sin(a);return [axis[0]*s,axis[1]*s,axis[2]*s,math.cos(a)]
# original frame axes: x front, z span -> hinge rotations about z; arm swing about x
CLIPS={
 "gigas_stance":{13:[(0,quat((1,0,0),-40))],44:[(0,quat((1,0,0),40))],1:[(0,quat((0,0,1),10))]},
 "chest_mouth_open":{8:[(0,quat((0,0,1),0)),(0.6,quat((0,0,-1),26)),(1.2,quat((0,0,1),0))],9:[(0,quat((0,0,1),0)),(0.6,quat((0,0,1),20)),(1.2,quat((0,0,1),0))]},
 "chest_emote_roar":{8:[(0,quat((0,0,-1),30))],4:[(0,quat((1,0,0),-12))],2:[(0,quat((0,0,-1),8))]},
 "ooze_escalation":{8:[(0,quat((0,0,-1),6)),(2.0,quat((0,0,-1),24))]},
 "crouch":{75:[(0,quat((0,0,-1),70))],79:[(0,quat((0,0,-1),70))],76:[(0,quat((0,0,1),105))],80:[(0,quat((0,0,1),105))],1:[(0,quat((0,0,-1),22))]},
}
# fix crouch indices by name lookup
name2i={n:i for i,(n,_,_) in enumerate(J)}
CLIPS["crouch"]={name2i["LeftUpLeg"]:[(0,quat((0,0,-1),70))],name2i["RightUpLeg"]:[(0,quat((0,0,-1),70))],name2i["LeftLeg"]:[(0,quat((0,0,1),105))],name2i["RightLeg"]:[(0,quat((0,0,1),105))],1:[(0,quat((0,0,-1),22))]}
CLIPS["gigas_stance"]={name2i["LeftArm"]:[(0,quat((1,0,0),-40))],name2i["RightArm"]:[(0,quat((1,0,0),40))],1:[(0,quat((0,0,1),10))]}
anims=[]
for cname,tracks in CLIPS.items():
 samplers,channels=[],[]
 for node,keys in tracks.items():
  times=np.array([k[0] for k in keys],np.float32); quats=np.array([k[1] for k in keys],np.float32)
  samplers.append({"input":add_acc(times.reshape(-1,1),"SCALAR",5126),"output":add_acc(quats,"VEC4",5126),"interpolation":"LINEAR"})
  channels.append({"sampler":len(samplers)-1,"target":{"node":int(node),"path":"rotation"}})
 anims.append({"name":cname,"samplers":samplers,"channels":channels})
gltf={"asset":{"version":"2.0","generator":"WH Retsu Tripo FULL-RES — Muse Cape"},"scene":0,"scenes":[{"nodes":[len(nodes)-1]}],
"nodes":nodes,"meshes":meshes,"materials":materials,"images":images,
"samplers":[{"magFilter":9729,"minFilter":9987,"wrapS":10497,"wrapT":10497}],
"textures":[{"source":0,"sampler":0},{"source":1,"sampler":0},{"source":2,"sampler":0}],
"skins":[{"name":"RetsuRig","joints":list(range(len(J))),"inverseBindMatrices":ibm_acc,"skeleton":0}],
"animations":anims,"accessors":accs,"bufferViews":views,"buffers":[{"byteLength":sum(len(b) for b in bin_parts)},{"byteLength":fallback[0]}],
"extensionsUsed":["EXT_meshopt_compression","KHR_mesh_quantization","KHR_materials_clearcoat","KHR_materials_specular","KHR_materials_ior"],"extensionsRequired":["EXT_meshopt_compression"],
"extras":{"source":"owner Tripo https://msapi.tripo3d.ai/s/c9H8jQj project 685d977d-d4b6-4016-8943-975e61d14d20",
"preservation":"NO simplify/flat-shading/texture-clean: original pos/normal/tangent/uv/indices + 3 PBR textures byte-identical; only chest aperture faces cut + rig/weights + ooze/chest parts added; NO tentacles/spider legs",
"originalVerts":int(len(pos)),"originalTris":int(len(idx)),"chestApertureFacesCut":int(slit.sum()),"joints":len(J),
"gigas":"Retsu=Gigas lock PR#2031; retarget t7 crz bank onto this skeleton; Skull sole Bryan",
"transformation":"NONE in base model by owner direction — owner makes transformation model (tentacles/spider) separately like other tentacle-transformation fighters; base carries black-liquid ooze escalation + chest-face emotes"}}
js=json.dumps(gltf).encode(); js+=b" "*(-len(js)%4); blob=b"".join(bin_parts)
glb=struct.pack("<III",0x46546C67,2,12+8+len(js)+8+len(blob))+struct.pack("<I4s",len(js),b"JSON")+js+struct.pack("<I4s",len(blob),b"BIN\x00")+blob
out=f"{B}/gen/model-tripo-rigged.glb"; open(out,"wb").write(glb)
json.dump({"joints":[j[0] for j in J],"spider_roots":spider_roots,"tent_roots":tent_roots,"verts":len(pos),"tris":len(idx),"cut":int(slit.sum())},open(f"{B}/gen/meta.json","w"),indent=1)
print('WROTE',out,len(glb),'joints',len(J))
