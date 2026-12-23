#!/usr/bin/env python3
"""Rin owner Tripo FULL-RES rebuild — owner correction 2026-12-23.
NO simplify, NO flat shading, NO texture clean. Original topology,
positions, normals, tangents, UVs, indices and all 3 original 4096 PBR
textures byte-identical. Only additions: skin weights/rig, aperture faces
cut between existing teeth, GNM mouth_sock/tongue, uvula, goo, clips.
Aura = engine after-effect only. — Muse Cape"""
import json, struct, math, os, hashlib
import numpy as np
import meshoptimizer as mo
B=os.path.expanduser("~/workspace/western-heart/rin-v6-tripo")
SRC=f"{B}/gen/creepy_smiley_character_3d_model.glb"
d=open(SRC,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]
g=json.loads(d[20:20+ln]); off=20+ln; bln=struct.unpack('<I',d[off:off+4])[0]; buf=d[off+8:off+8+bln]
prim=g['meshes'][0]['primitives'][0]
def decode_attr(attr):
    a=g['accessors'][prim['attributes'][attr]]; bv=g['bufferViews'][a['bufferView']]
    ext=bv['extensions']['EXT_meshopt_compression']
    raw=mo.decode_vertex_buffer(ext['count'],ext['byteStride'],buf[ext['byteOffset']:ext['byteOffset']+ext['byteLength']])
    if ext.get('filter')=='EXPONENTIAL': raw=mo.decode_filter_exp(raw,ext['count'],ext['byteStride'])
    return raw,a
pos_raw,_=decode_attr('POSITION'); pos=np.frombuffer(pos_raw,np.float32).reshape(-1,3).copy()
nrm_raw,_=decode_attr('NORMAL'); nrm=np.frombuffer(nrm_raw,np.int8).reshape(-1,4).copy()  # original quantized normals stride-4 verbatim
tan_raw,_=decode_attr('TANGENT'); tan=np.frombuffer(tan_raw,np.int8).reshape(-1,4).copy() # original tangents, preserved
uv_raw,_=decode_attr('TEXCOORD_0'); uv=np.frombuffer(uv_raw,np.float32).reshape(-1,2).copy()
ia=g['accessors'][prim['indices']]; iext=g['bufferViews'][ia['bufferView']]['extensions']['EXT_meshopt_compression']
idx=np.frombuffer(mo.decode_index_buffer(iext['count'],iext['byteStride'],buf[iext['byteOffset']:iext['byteOffset']+iext['byteLength']]),np.uint32).copy().reshape(-1,3)
print('ORIGINAL verts',len(pos),'tris',len(idx),'bounds',pos.min(0),pos.max(0))
# original textures byte-identical
tex_raw=[]
for im in g['images']:
    bv=g['bufferViews'][im['bufferView']]; raw=buf[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
    tex_raw.append((im,raw)); print('texture',im['name'],len(raw),hashlib.sha256(raw).hexdigest()[:16])
# game-frame view for rig/aperture math only (mesh data stays original frame):
# orig x=front,y=up,z=span -> game x=span,y=up,z=front, scale x2 (as prior lane)
gp=np.stack([pos[:,2],pos[:,1],pos[:,0]],1)*2.0
J=[("hips",-1,(0,-0.05,0)),("spine",0,(0,0.12,0)),("chest",1,(0,0.30,0)),("neck",2,(0,0.48,0)),
("head",3,(0,0.58,0)),("jaw",4,(0,0.64,0.0)),
("shoulder_L",2,(0.20,0.42,0)),("upperArm_L",6,(0.28,0.42,0)),("forearm_L",7,(0.56,0.42,0)),("hand_L",8,(0.84,0.42,0)),
("shoulder_R",2,(-0.20,0.42,0)),("upperArm_R",10,(-0.28,0.42,0)),("forearm_R",11,(-0.56,0.42,0)),("hand_R",12,(-0.84,0.42,0)),
("thigh_L",0,(0.09,-0.08,0)),("shin_L",14,(0.09,-0.50,0)),("foot_L",15,(0.09,-0.92,0)),("toe_L",16,(0.09,-0.97,0.10)),
("thigh_R",0,(-0.09,-0.08,0)),("shin_R",18,(-0.09,-0.50,0)),("foot_R",19,(-0.09,-0.92,0)),("toe_R",20,(-0.09,-0.97,0.10)),
("headTop",4,(0,0.94,0)),("tongue",5,(0,0.60,0.08))]
jp_game=np.array([j[2] for j in J],float)
# joints back to original frame: orig=(gz,gy,gx)/2
jp=np.stack([jp_game[:,2],jp_game[:,1],jp_game[:,0]],1)/2.0
segs=[(jp_game[par] if par>=0 else jp_game[i],jp_game[i]) for i,(n,par,_) in enumerate(J)]
bj=np.empty((len(gp),4),np.uint8); bw=np.empty((len(gp),4),np.float32)
for s in range(0,len(gp),200000):
    P=gp[s:s+200000]; W=np.zeros((len(P),len(J)))
    for i,(aa,bb) in enumerate(segs):
        ab=bb-aa; L2=ab@ab; t=np.clip(((P-aa)@ab)/L2,0,1) if L2>1e-9 else np.zeros(len(P))
        dist=np.linalg.norm(P-(aa+np.outer(t,ab)),axis=1); W[:,i]=1.0/(dist+0.03)**4
    fall=np.clip((0.632-P[:,1])/0.05,0,1)*np.clip((P[:,2]-0.02)/0.08,0,1)*np.clip((0.18-np.abs(P[:,0]))/0.06,0,1)
    fall[P[:,1]<0.50]=0; W[:,5]=W[:,5]*0.001+fall*2.0; W[:,23]*=0.0001
    W[np.ix_(P[:,0]<0,[6,7,8,9,14,15,16,17])]*=0.001
    W[np.ix_(P[:,0]>0,[10,11,12,13,18,19,20,21])]*=0.001
    i4=np.argsort(-W,axis=1)[:,:4]; w4=np.take_along_axis(W,i4,1); w4/=w4.sum(1,keepdims=True)
    bj[s:s+len(P)]=i4.astype(np.uint8); bw[s:s+len(P)]=w4.astype(np.float32)
    print('weights chunk',s)
# aperture: ONLY cut — slit between existing teeth + separator lines (game frame criteria)
cent=gp[idx].mean(1)
slit=((cent[:,0]/0.115)**2+((cent[:,1]-0.628)/0.010)**2<1.0)&(cent[:,2]>0.10)
sep=(np.abs(((cent[:,0]+0.12)%0.027)-0.0135)>0.0115)&(np.abs(cent[:,0])<0.12)&(cent[:,1]>0.605)&(cent[:,1]<0.652)&(cent[:,2]>0.14)
print('aperture faces cut slit',int(slit.sum()),'separators',int(sep.sum()),'of',len(idx))
idx_cut=idx[~(slit|sep)]
def to_orig(v_game):  # added parts built in game frame -> original frame
    v=np.asarray(v_game,float); return np.stack([v[:,2],v[:,1],v[:,0]],1)/2.0
_g=np.load(f"{B}/gen/gnm_head_v4.npz",allow_pickle=True); _gp=_g['template_vertex_positions'].astype(float); _gt=_g['triangles']
_gnames=list(_g['vertex_group_names'])
def gnm_part(group,scale,center):
    m=_g['vertex_groups'][_gnames.index(group)]>0.5
    faces=_gt[m[_gt].all(1)]; used=np.unique(faces); remap=np.full(len(_gp),-1); remap[used]=np.arange(len(used))
    v=(_gp[used]-_gp[used].mean(0))*np.array(scale)+np.array(center)
    return to_orig(v).astype(np.float32), remap[faces].astype(np.uint32)
cav_v,cav_f=gnm_part('mouth_sock',(2.9,1.9,1.7),(0,0.628,0.105))
tg_v,tg_f=gnm_part('tongue',(3.4,2.0,2.0),(0,0.612,0.105))
_th,_ph=np.meshgrid(np.linspace(0,2*np.pi,14),np.linspace(0,np.pi,10))
uv_v=to_orig(np.stack([0.016*np.sin(_ph)*np.cos(_th),0.652-0.030*(1-np.cos(_ph))/2,0.055+0.014*np.sin(_ph)*np.sin(_th)],-1).reshape(-1,3)).astype(np.float32)
uv_f=np.array([[i*14+j,i*14+(j+1)%14,i*14+j+14] for i in range(9) for j in range(14)]+[[i*14+(j+1)%14,i*14+(j+1)%14+14,i*14+j+14] for i in range(9) for j in range(14)],np.uint32)
goo_vs,goo_fs=[],[]; offv=0
for gx,gl in [(-0.105,0.035),(-0.04,0.055),(0.045,0.065),(0.108,0.032)]:
    th2,ph2=np.meshgrid(np.linspace(0,2*np.pi,12),np.linspace(0,np.pi,10)); r=0.010*(0.55+0.45*np.sin(ph2))
    v=np.stack([gx+r*np.cos(th2),0.615-gl*(1-np.cos(ph2))/2,0.175+0.6*r*np.sin(th2)],-1).reshape(-1,3)
    f=np.array([[i*12+j,i*12+(j+1)%12,i*12+j+12] for i in range(9) for j in range(12)]+[[i*12+(j+1)%12,i*12+(j+1)%12+12,i*12+j+12] for i in range(9) for j in range(12)],np.uint32)
    goo_fs.append(f+offv); goo_vs.append(to_orig(v)); offv+=len(v)
goo_v=np.vstack(goo_vs).astype(np.float32); goo_f=np.vstack(goo_fs)
def smooth_normals(v,f):
    n=np.zeros_like(v,dtype=float); fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for k in range(3): np.add.at(n,f[:,k],fn)
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; return n.astype(np.float32)
parts=[("gnm_mouth_sock_black",cav_v,cav_f,(0.01,0.01,0.015),4,0.55),
("gnm_tongue_black_gray_shiny",tg_v,tg_f,(0.08,0.08,0.09),23,0.12),
("uvula_black",uv_v,uv_f,(0.03,0.03,0.035),4,0.25),
("goo_black_ooze",goo_v,goo_f,(0.015,0.015,0.02),4,0.08)]  # head-bound so drips stay at lip]
bin_parts,views,accs=[],[],[]
def add_acc(arr,typ,comp,normalized=False):
    raw=np.ascontiguousarray(arr).tobytes(); off=sum(len(b) for b in bin_parts)
    bin_parts.append(raw+b"\x00"*(-len(raw)%4)); views.append({"buffer":0,"byteOffset":off,"byteLength":len(raw)})
    a={"bufferView":len(views)-1,"componentType":comp,"count":len(arr),"type":typ}
    if normalized: a["normalized"]=True
    if typ=="VEC3" and comp==5126: a["min"]=arr.min(0).tolist(); a["max"]=arr.max(0).tolist()
    if typ=="SCALAR" and comp==5126: a["min"]=[float(arr.min())]; a["max"]=[float(arr.max())]
    accs.append(a); return len(accs)-1
fallback_len=[0]
def add_acc_meshopt(arr,typ,comp,normalized=False,mode="ATTRIBUTES"):
    arr=np.ascontiguousarray(arr); raw=arr.tobytes(); stride=arr.shape[1]*arr.dtype.itemsize if arr.ndim>1 else arr.dtype.itemsize
    enc=mo.encode_index_buffer(arr.ravel()) if mode=="TRIANGLES" else mo.encode_vertex_buffer(arr)
    off=sum(len(b) for b in bin_parts); bin_parts.append(enc+b"\x00"*(-len(enc)%4))
    views.append({"buffer":1,"byteOffset":fallback_len[0],"byteLength":len(raw),"byteStride":stride,
      "extensions":{"EXT_meshopt_compression":{"buffer":0,"byteOffset":off,"byteLength":len(enc),"byteStride":stride,"mode":mode,"count":len(arr)}}})
    fallback_len[0]+=len(raw)
    a={"bufferView":len(views)-1,"componentType":comp,"count":len(arr),"type":typ}
    if normalized: a["normalized"]=True
    if typ=="VEC3" and comp==5126: a["min"]=arr.min(0).tolist(); a["max"]=arr.max(0).tolist()
    accs.append(a); print('meshopt',typ,len(raw),'->',len(enc)); return len(accs)-1
images=[]
for im,raw in tex_raw:
    off=sum(len(b) for b in bin_parts); bin_parts.append(raw+b"\x00"*(-len(raw)%4))
    views.append({"buffer":0,"byteOffset":off,"byteLength":len(raw)})
    images.append({"bufferView":len(views)-1,"mimeType":im['mimeType'],"name":im['name']})
meshes=[{"name":"body_tripo_original_topology_existing_teeth_gums","primitives":[{"attributes":{
  "POSITION":add_acc_meshopt(pos,"VEC3",5126),"NORMAL":add_acc_meshopt(nrm,"VEC3",5120,True),
  "TANGENT":add_acc_meshopt(tan,"VEC4",5120,True),"TEXCOORD_0":add_acc_meshopt(uv,"VEC2",5126),
  "JOINTS_0":add_acc_meshopt(bj,"VEC4",5121),"WEIGHTS_0":add_acc_meshopt(np.round(bw*255).astype(np.uint8),"VEC4",5121,True)},
  "indices":add_acc_meshopt(idx_cut.ravel(),"SCALAR",5125,mode="TRIANGLES"),"material":0}]}]
materials=[g['materials'][0]]  # original Tripo material verbatim
for name,v,f,color,joint,rough in parts:
    jj=np.zeros((len(v),4),np.uint8); jj[:,0]=joint; ww=np.zeros((len(v),4),np.float32); ww[:,0]=1
    meshes.append({"name":name,"primitives":[{"attributes":{
      "POSITION":add_acc(v,"VEC3",5126),"NORMAL":add_acc(smooth_normals(v,f),"VEC3",5126),
      "JOINTS_0":add_acc(jj,"VEC4",5121),"WEIGHTS_0":add_acc(ww,"VEC4",5126)},
      "indices":add_acc(f.ravel(),"SCALAR",5125),"material":len(materials)}]})
    materials.append({"name":name+"_mat","pbrMetallicRoughness":{"baseColorFactor":[*color,1],"roughnessFactor":rough,"metallicFactor":0.1 if rough<0.2 else 0},"doubleSided":True})
ibm=np.tile(np.eye(4,dtype=np.float32),(len(J),1,1))
for i in range(len(J)): ibm[i,3,:3]=-jp[i]
ibm_acc=add_acc(ibm.reshape(len(J),16),"MAT4",5126)
nodes=[]
for i,(n,par,_) in enumerate(J):
    local=jp[i]-(jp[par] if par>=0 else 0)
    nodes.append({"name":n,"translation":local.tolist(),"children":[k for k,j in enumerate(J) if j[1]==i]})
mn=len(nodes)
for mi in range(len(meshes)): nodes.append({"name":meshes[mi]["name"]+"_node","mesh":mi,"skin":0})
nodes.append({"name":"RinTripoFullRes","children":[0]+list(range(mn,mn+len(meshes)))})
def quat(axis,deg):
    a=math.radians(deg)/2; s=math.sin(a); return [axis[0]*s,axis[1]*s,axis[2]*s,math.cos(a)]
# NOTE clips authored in original frame: jaw hinge = span axis = Z; body axes x=front
CLIPS={
 "mouth_open":{5:[(0,quat((0,0,1),0)),(0.5,quat((0,0,-1),22)),(1.0,quat((0,0,1),0))]},
 "talk":{5:[(t/10,quat((0,0,-1),a)) for t,a in enumerate([0,14,4,18,6,16,2,12,0])],
         23:[(t/10,quat((0,0,1),a)) for t,a in enumerate([0,8,-4,10,-2,6,0,-4,0])]},
 "creepy_tongue":{5:[(0,quat((0,0,-1),6)),(0.6,quat((0,0,-1),26)),(1.4,quat((0,0,-1),26)),(2.0,quat((0,0,-1),4))],
         23:[(0,quat((0,1,0),0)),(0.6,quat((0,0,1),28)),(1.0,quat((0,1,0),24)),(1.4,quat((0,1,0),-24)),(2.0,quat((0,1,0),0))],
         4:[(0,quat((1,0,0),0)),(1.0,quat((1,0,0),7)),(2.0,quat((1,0,0),-5))]},
 "goo_ooze":{5:[(0,quat((0,0,-1),4)),(0.8,quat((0,0,-1),20)),(2.2,quat((0,0,-1),20)),(3.0,quat((0,0,-1),4))],
         23:[(0,quat((0,0,1),0)),(1.2,quat((0,0,1),18)),(2.4,quat((0,1,0),16)),(3.0,quat((0,1,0),0))]},
 "grin_taunt":{4:[(0,quat((1,0,0),0)),(0.5,quat((1,0,0),9)),(1.0,quat((1,0,0),-9)),(1.5,quat((1,0,0),0))],
         5:[(0,quat((0,0,-1),2)),(0.75,quat((0,0,-1),12)),(1.5,quat((0,0,-1),2))]},
 "fight_stance":{7:[(0,quat((1,0,0),-55))],11:[(0,quat((1,0,0),55))],8:[(0,quat((0,1,0),35))],12:[(0,quat((0,1,0),-35))],14:[(0,quat((0,0,1),18))],18:[(0,quat((0,0,-1),14))]},
 "crouch":{14:[(0,quat((0,0,-1),72))],18:[(0,quat((0,0,-1),72))],15:[(0,quat((0,0,1),108))],19:[(0,quat((0,0,1),108))],16:[(0,quat((0,0,-1),36))],20:[(0,quat((0,0,-1),36))],1:[(0,quat((0,0,-1),24))],7:[(0,quat((1,0,0),-30))],11:[(0,quat((1,0,0),30))]},
}
anims=[]
for cname,tracks in CLIPS.items():
    samplers,channels=[],[]
    for node,keys in tracks.items():
        times=np.array([k[0] for k in keys],np.float32); quats=np.array([k[1] for k in keys],np.float32)
        samplers.append({"input":add_acc(times.reshape(-1,1),"SCALAR",5126),"output":add_acc(quats,"VEC4",5126),"interpolation":"LINEAR"})
        channels.append({"sampler":len(samplers)-1,"target":{"node":node,"path":"rotation"}})
    anims.append({"name":cname,"samplers":samplers,"channels":channels})
gltf={"asset":{"version":"2.0","generator":"WH Rin Tripo FULL-RES pipeline — Muse Cape"},"scene":0,"scenes":[{"nodes":[len(nodes)-1]}],
"nodes":nodes,"meshes":meshes,"materials":materials,"images":images,
"samplers":[{"magFilter":9729,"minFilter":9987,"wrapS":10497,"wrapT":10497}],
"textures":[{"source":0,"sampler":0},{"source":1,"sampler":0},{"source":2,"sampler":0}],
"skins":[{"name":"RinRig","joints":list(range(len(J))),"inverseBindMatrices":ibm_acc,"skeleton":0}],
"animations":anims,"accessors":accs,"bufferViews":views,"buffers":[{"byteLength":sum(len(b) for b in bin_parts)},{"byteLength":fallback_len[0]}],
"extensionsUsed":["EXT_meshopt_compression","KHR_mesh_quantization"],"extensionsRequired":["EXT_meshopt_compression"],
"extras":{"source":"owner Tripo share 25221924-1e92-42ac-9300-f9b88ee4c1f6",
"preservation":"NO simplify/flat-shading/texture-clean: original pos/normal/tangent/uv/indices + 3 original PBR textures byte-identical; only aperture faces cut + rig weights + GNM mouth parts/goo added",
"originalVerts":int(len(pos)),"originalTris":int(len(idx)),"apertureFacesCut":int((slit|sep).sum()),
"aura":"black aura engine after-effect only, not baked","goo":"goo_ooze clip + goo_black_ooze mesh"}}
js=json.dumps(gltf).encode(); js+=b" "*(-len(js)%4); blob=b"".join(bin_parts)
glb=struct.pack("<III",0x46546C67,2,12+8+len(js)+8+len(blob))+struct.pack("<I4s",len(js),b"JSON")+js+struct.pack("<I4s",len(blob),b"BIN\x00")+blob
out=f"{B}/gen/rin-tripo-fullres-rigged.glb"; open(out,"wb").write(glb)
np.savez(f"{B}/gen/fullres_meta.npz",slit=slit,sep=sep)
print('WROTE',out,len(glb),'verts',len(pos),'tris kept',len(idx_cut),'cut',int((slit|sep).sum()))
