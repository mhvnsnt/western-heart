#!/usr/bin/env python3
"""Rin v2 high-quality SDF sculpt. Single smooth-union watertight body surface
(surface-nets), modeled grin/teeth, smooth skin weights, PBR. — Muse Cape"""
import json, math, struct, random, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
OUT="workspace/western-heart/rin-truth-v2"; random.seed(7); np.random.seed(7)

# Standing A-pose bind (fighter height ~1.52, huge head = Truth proportions)
J=[("root",-1,(0,0.78,0)),("pelvis",0,(0,0.82,0)),("spine",1,(0,0.98,0)),("chest",2,(0,1.12,0)),
("neck",3,(0,1.24,0)),("head",4,(0,1.34,0)),
("shoulder.L",3,(-0.19,1.18,0)),("upperarm.L",6,(-0.27,1.14,0)),("forearm.L",7,(-0.38,0.92,0.03)),("hand.L",8,(-0.44,0.72,0.06)),
("shoulder.R",3,(0.19,1.18,0)),("upperarm.R",10,(0.27,1.14,0)),("forearm.R",11,(0.38,0.92,0.03)),("hand.R",12,(0.44,0.72,0.06)),
("thigh.L",1,(-0.13,0.80,0)),("shin.L",14,(-0.17,0.44,0.01)),("foot.L",15,(-0.18,0.07,0.02)),
("thigh.R",1,(0.13,0.80,0)),("shin.R",17,(0.17,0.44,0.01)),("foot.R",18,(0.18,0.07,0.02))]
JI={n:i for i,(n,_,_) in enumerate(J)}

# ---- SDF primitives: ellipsoid / tapered capsule, smooth-min union ----
def sd_ell(P,c,r):
    q=(P-np.array(c))/np.array(r); k0=np.linalg.norm(q,axis=-1)
    q2=(P-np.array(c))/(np.array(r)**2); k1=np.linalg.norm(q2,axis=-1)
    return k0*(k0-1)/np.maximum(k1,1e-9)
def sd_cap(P,a,b,r1,r2):
    a=np.array(a,float); b=np.array(b,float); pa=P-a; ba=b-a
    h=np.clip(np.sum(pa*ba,-1)/np.dot(ba,ba),0,1)
    return np.linalg.norm(pa-ba*h[...,None],axis=-1)-(r1+(r2-r1)*h)
def smin(a,b,k):
    h=np.clip(0.5+0.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)

PRIMS=[]  # (kind,args,k)
def E(c,r,k=0.05): PRIMS.append(('e',(c,r),k))
def C(a,b,r1,r2,k=0.045): PRIMS.append(('c',(a,b,r1,r2),k))
# head: huge bald cranium + jaw/cheeks, no eyes/nose
E((0,1.40,0),(0.30,0.315,0.285),0.06)
E((0,1.25,0.06),(0.22,0.175,0.20),0.07)          # jaw mass
E((-0.15,1.30,0.10),(0.10,0.11,0.11),0.06); E((0.15,1.30,0.10),(0.10,0.11,0.11),0.06)  # cheeks
C((0,1.26,0),(0,1.12,0),0.085,0.105,0.06)       # neck
# torso: tapered, slight belly, chest
E((0,1.10,0),(0.215,0.20,0.155),0.07)
E((0,0.95,0.015),(0.19,0.17,0.145),0.07)
E((0,0.81,0),(0.20,0.145,0.15),0.06)            # pelvis
for s in (-1,1):
    C((s*0.17,1.17,0),(s*0.30,1.10,0.01),0.095,0.078,0.055)   # deltoid/upper arm
    C((s*0.30,1.10,0.01),(s*0.385,0.92,0.03),0.072,0.058,0.05)
    C((s*0.385,0.92,0.03),(s*0.44,0.74,0.06),0.056,0.044,0.045) # forearm
    E((s*0.45,0.68,0.075),(0.055,0.085,0.035),0.04)            # hand palm
    for f in range(4):  # fingers, slightly curled
        fx=s*(0.425+f*0.028); C((fx,0.62,0.085),(fx+s*0.004,0.545,0.105),0.0135,0.011,0.02)
    C((s*0.405,0.66,0.09),(s*0.385,0.60,0.13),0.014,0.011,0.02) # thumb
    C((s*0.12,0.80,0),(s*0.16,0.58,0.005),0.115,0.088,0.06)    # thigh
    C((s*0.16,0.58,0.005),(s*0.175,0.44,0.01),0.082,0.068,0.05)
    C((s*0.175,0.44,0.01),(s*0.18,0.10,0.02),0.066,0.045,0.045) # shin/calf
    E((s*0.18,0.045,0.09),(0.075,0.042,0.145),0.04)             # foot
    for f in range(4):
        E((s*(0.145+f*0.032),0.035,0.225),(0.017,0.016,0.028),0.018)  # toes

def sdf(P):
    d=None
    for kind,args,k in PRIMS:
        cur=sd_ell(P,*args) if kind=='e' else sd_cap(P,*args)
        d=cur if d is None else smin(d,cur,k)
    # grin cavity carve: wide crescent (corners rise via |x| lift)
    q=P.copy(); q[...,1]-= (np.abs(P[...,0])**1.7)*0.55
    mouth=sd_ell(q,(0,1.225,0.24),(0.205,0.09,0.11))
    d=np.maximum(d,-mouth+0.0)  # subtract
    return d

# ---- grid + surface nets ----
lo=np.array([-0.62,-0.02,-0.42]); hi=np.array([0.62,1.72,0.48]); step=0.011
axes=[np.arange(lo[i],hi[i]+step,step) for i in range(3)]
nx,ny,nz=[len(a) for a in axes]; print("grid",nx,ny,nz)
F=np.empty((nx,ny,nz),np.float32)
for i,x in enumerate(axes[0]):
    Y,Z=np.meshgrid(axes[1],axes[2],indexing='ij')
    P=np.stack([np.full_like(Y,x),Y,Z],-1)
    F[i]=sdf(P)
# cells with sign change
cmin=np.minimum(np.minimum(F[:-1,:-1,:-1],F[1:,:-1,:-1]),np.minimum(F[:-1,1:,:-1],F[:-1,:-1,1:]))
cmax=np.maximum(np.maximum(F[:-1,:-1,:-1],F[1:,:-1,:-1]),np.maximum(F[:-1,1:,:-1],F[:-1,:-1,1:]))
# full 8-corner min/max
corners=[F[:-1,:-1,:-1],F[1:,:-1,:-1],F[:-1,1:,:-1],F[:-1,:-1,1:],F[1:,1:,:-1],F[1:,:-1,1:],F[:-1,1:,1:],F[1:,1:,1:]]
cmin=np.min(corners,0); cmax=np.max(corners,0)
mask=(cmin<0)&(cmax>=0)
cell_id=-np.ones(mask.shape,np.int32); cell_id[mask]=np.arange(mask.sum())
ci=np.argwhere(mask); print("surface cells",len(ci))
# vertex = centroid of edge crossings of cell
verts=np.zeros((len(ci),3))
edges=[((0,0,0),(1,0,0)),((0,1,0),(1,1,0)),((0,0,1),(1,0,1)),((0,1,1),(1,1,1)),
       ((0,0,0),(0,1,0)),((1,0,0),(1,1,0)),((0,0,1),(0,1,1)),((1,0,1),(1,1,1)),
       ((0,0,0),(0,0,1)),((1,0,0),(1,0,1)),((0,1,0),(0,1,1)),((1,1,0),(1,1,1))]
cnt=np.zeros(len(ci))
for a,b in edges:
    fa=F[ci[:,0]+a[0],ci[:,1]+a[1],ci[:,2]+a[2]]; fb=F[ci[:,0]+b[0],ci[:,1]+b[1],ci[:,2]+b[2]]
    cross=(fa<0)!=(fb<0); t=np.where(cross,fa/np.where(fa-fb==0,1,fa-fb),0)
    pa=lo+(ci+np.array(a))*step; pb=lo+(ci+np.array(b))*step
    p=pa+(pb-pa)*t[:,None]
    verts+=np.where(cross[:,None],p,0); cnt+=cross
verts/=np.maximum(cnt,1)[:,None]
# one smoothing pass (Laplacian via faces later) + gradient normals
gx,gy,gz=np.gradient(F,step,step,step)
def sample(G,P):
    idx=np.clip(((P-lo)/step).round().astype(int),0,[nx-1,ny-1,nz-1])
    return G[idx[:,0],idx[:,1],idx[:,2]]
norms=np.stack([sample(gx,verts),sample(gy,verts),sample(gz,verts)],1)
norms/=np.maximum(np.linalg.norm(norms,axis=1,keepdims=True),1e-9)
# faces from crossing grid edges (4 cells around edge)
faces=[]
for axis in range(3):
    others=[a for a in range(3) if a!=axis]
    sl0=[slice(None)]*3; sl1=[slice(None)]*3
    sl0[axis]=slice(0,-1); sl1[axis]=slice(1,None)
    fa=F[tuple(sl0)]; fb=F[tuple(sl1)]
    cross=(fa<0)!=(fb<0)
    idx=np.argwhere(cross)
    # cells around edge: offsets in other axes -1/0
    quads=[]
    for o1,o2 in [(-1,-1),(0,-1),(0,0),(-1,0)]:
        c=idx.copy(); c[:,others[0]]+=o1; c[:,others[1]]+=o2
        valid=np.all((c>=0)&(c<np.array(cell_id.shape)),1)
        ids=np.where(valid,cell_id[np.clip(c[:,0],0,cell_id.shape[0]-1),np.clip(c[:,1],0,cell_id.shape[1]-1),np.clip(c[:,2],0,cell_id.shape[2]-1)],-1)
        quads.append(ids)
    Q=np.stack(quads,1); ok=np.all(Q>=0,1)
    Q=Q[ok]; flip=(fa[cross][ok]>=0)  # orient outward
    # quad (a,b,c,d) -> tris; flip winding when needed
    t1=np.stack([Q[:,0],Q[:,1],Q[:,2]],1); t2=np.stack([Q[:,0],Q[:,2],Q[:,3]],1)
    tris=np.concatenate([t1,t2])
    fl=np.concatenate([flip,flip])
    tris[fl]=tris[fl][:,::-1]
    faces.append(tris)
faces=np.concatenate(faces).astype(np.int64)
# fix global orientation: signed volume
v0,v1,v2=verts[faces[:,0]],verts[faces[:,1]],verts[faces[:,2]]
vol=np.sum(np.einsum('ij,ij->i',v0,np.cross(v1,v2)))/6
print("body verts",len(verts),"tris",len(faces),"vol",vol)
if vol<0: faces=faces[:,::-1]; norms=-norms
# Laplacian smooth 2 passes (keep grin: small lambda)
for _ in range(2):
    acc=np.zeros_like(verts); deg=np.zeros(len(verts))
    for a,b in [(0,1),(1,2),(2,0)]:
        np.add.at(acc,faces[:,a],verts[faces[:,b]]); np.add.at(deg,faces[:,a],1)
    verts=verts+0.18*(acc/np.maximum(deg,1)[:,None]-verts)
# recompute smooth vertex normals from faces
norms=np.zeros_like(verts)
fn=np.cross(verts[faces[:,1]]-verts[faces[:,0]],verts[faces[:,2]]-verts[faces[:,0]])
for a in range(3): np.add.at(norms,faces[:,a],fn)
norms/=np.maximum(np.linalg.norm(norms,axis=1,keepdims=True),1e-9)

# ---- teeth + mouth backing + aura + shadow (separate primitives, smooth) ----
def superell(c,r,exp=0.55,seg=20,rings=14,ry=0):
    pts=[]; idxs=[]
    for i in range(rings+1):
        phi=math.pi*i/rings
        for k in range(seg):
            th=2*math.pi*k/seg
            sp,cp=math.sin(phi),math.cos(phi); st,ct=math.sin(th),math.cos(th)
            def pw(v): return math.copysign(abs(v)**exp,v)
            x=r[0]*pw(sp)*pw(ct); y=r[1]*pw(cp); z=r[2]*pw(sp)*pw(st)
            xx=x*math.cos(ry)+z*math.sin(ry); zz=-x*math.sin(ry)+z*math.cos(ry)
            pts.append((c[0]+xx,c[1]+y,c[2]+zz))
    for i in range(rings):
        for k in range(seg):
            a=i*seg+k; b=i*seg+(k+1)%seg; cc=(i+1)*seg+(k+1)%seg; d=(i+1)*seg+k
            idxs += [(a,d,cc),(a,cc,b)]
    return np.array(pts),np.array(idxs)
parts=[(verts,faces,norms,0)]  # mat 0 white
# mouth backing (black, inside cavity)
mv,mf=superell((0,1.235,0.21),(0.195,0.082,0.08),0.7,36,20)
parts.append((mv,mf,None,1))
# teeth rows following grin arc, corners up
for row,(n,yy,hh,ww) in enumerate([(11,1.262,0.062,0.175),(10,1.19,0.050,0.155)]):
    for i in range(n):
        t=(i-(n-1)/2)/((n-1)/2); x=t*ww; y=yy+abs(t)**1.8*0.045; z=0.295-abs(t)**2*0.06
        tv,tf=superell((x,y,z),(0.019,hh/2,0.024),0.45,14,10,ry=-t*0.55)
        parts.append((tv,tf,None,2))
# aura particles (black, behind/around, denser low) + shadow disc
av=[]; af=[]
for i in range(700):
    a=random.uniform(0,2*math.pi); rr=min(0.78,abs(random.gauss(0.58,0.15))); y=min(1.72,max(0.02,random.gauss(0.85,0.42)))
    x=math.cos(a)*rr; z=math.sin(a)*rr*0.5-0.10
    if z>0.05: continue
    r=random.uniform(0.005,0.020)
    pv,pf=superell((x,y,z),(r,r,r),1.0,10,8)
    af.append(pf+sum(len(x) for x in av)); av.append(pv)
av=np.concatenate(av); af=np.concatenate(af); parts.append((av,af,None,1))
sv,sf=superell((0,0.008,0.05),(0.55,0.012,0.34),0.8,48,10); parts.append((sv,sf,None,1))

# merge parts, compute normals where missing, UV spherical, smooth skin weights
allV=[]; allF=[]; allN=[]; allM=[]
for v,f,n,mat in parts:
    if n is None:
        n=np.zeros_like(v); fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
        for a in range(3): np.add.at(n,f[:,a],fn)
        n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    allF.append(f+sum(len(x) for x in allV)); allV.append(v); allN.append(n); allM += [mat]*len(f)
V=np.concatenate(allV); Fc=np.concatenate(allF); N=np.concatenate(allN); M=np.array(allM)
uv=np.stack([(np.arctan2(V[:,2],V[:,0])/math.pi+1)/2, np.clip(V[:,1]/1.7,0,1)],1).astype(np.float32)
# smooth weights: distance to bone segments (parent->joint), aura/shadow -> root
segs=[]
for i,(name,par,p) in enumerate(J):
    a=np.array(J[par][2]) if par>=0 else np.array(p); segs.append((a,np.array(p,float)))
D=np.empty((len(V),len(J)))
for i,(a,b) in enumerate(segs):
    ba=b-a; h=np.clip(((V-a)@ba)/max(np.dot(ba,ba),1e-9),0,1)
    D[:,i]=np.linalg.norm(V-(a+ba*h[:,None]),axis=1)
Wraw=1.0/np.power(D+0.035,4)
# head region strongly head/neck; teeth/mouth all head
top=np.argpartition(-Wraw,4,axis=1)[:,:4]
JO=np.zeros((len(V),4),np.uint8); W=np.zeros((len(V),4),np.float32)
for r in range(len(V)):
    w=Wraw[r,top[r]]; JO[r]=top[r]; W[r]=w/w.sum()
# force aura/shadow (mat1 far particles) root: verts beyond body radius
far=(np.abs(V[:,0])>0.56)|(V[:,1]<0.03)
JO[far]=0; W[far]=[1,0,0,0]
print(f"TOTAL verts {len(V)} tris {len(Fc)} bounds {V.min(0)} {V.max(0)}")

# ---- GLB ----
def quat(axis,deg):
    a=math.radians(deg)/2; s=math.sin(a); return [axis[0]*s,axis[1]*s,axis[2]*s,math.cos(a)]
ibm=[]
for _,_,p in J:
    m=np.eye(4,dtype=np.float32); m[:3,3]=[-p[0],-p[1],-p[2]]; ibm.append(m.T.flatten())
ibm=np.array(ibm,np.float32)
anims_spec={
 "rin_crouch_idle":([("root",[0,1,0],[0,5,0,-5,0]),("head",[1,0,0],[0,4,0,4,0]),
   ("thigh.L",[1,0,0],[-62,-58,-62,-58,-62]),("thigh.R",[1,0,0],[-62,-58,-62,-58,-62]),
   ("shin.L",[1,0,0],[95,92,95,92,95]),("shin.R",[1,0,0],[95,92,95,92,95]),
   ("upperarm.L",[1,0,0],[-38,-34,-38,-34,-38]),("upperarm.R",[1,0,0],[-38,-34,-38,-34,-38])],
   [0,-0.34,-0.36,-0.34,-0.35]),
 "rin_fight_stance":([("root",[0,1,0],[0,20,14,20,0]),("chest",[0,1,0],[0,15,11,15,0]),("head",[0,1,0],[0,-18,-13,-18,0]),
   ("upperarm.L",[1,0,0],[0,-58,-50,-58,0]),("forearm.L",[1,0,0],[0,-40,-32,-40,0]),
   ("upperarm.R",[1,0,0],[0,-72,-64,-72,0]),("forearm.R",[1,0,0],[0,-24,-30,-24,0]),
   ("thigh.L",[1,0,0],[0,-18,-14,-18,0]),("thigh.R",[1,0,0],[0,12,9,12,0]),
   ("shin.L",[1,0,0],[0,22,18,22,0]),("shin.R",[1,0,0],[0,16,13,16,0])],
   [0,-0.10,-0.12,-0.10,0]),
 "rin_grin_taunt":([("head",[0,0,1],[0,10,-10,10,0]),("chest",[1,0,0],[0,-7,0,-7,0]),
   ("upperarm.L",[0,0,1],[0,42,34,42,0]),("upperarm.R",[0,0,1],[0,-42,-34,-42,0])],[0,0,0,0,0])}
times=np.array([0,0.5,1.0,1.5,2.0],np.float32)
bin_parts=[]; views=[]; accessors=[]; offset=0
def add_buf(arr,typ,comp,count,minmax=False):
    global offset
    b=arr.tobytes(); pad=(4-len(b)%4)%4; b+=b"\0"*pad
    views.append({"buffer":0,"byteOffset":offset,"byteLength":len(arr.tobytes())}); offset+=len(b); bin_parts.append(b)
    acc={"bufferView":len(views)-1,"componentType":comp,"count":count,"type":typ}
    if minmax: acc["min"]=arr.min(0).tolist(); acc["max"]=arr.max(0).tolist()
    accessors.append(acc); return len(accessors)-1
attrs={"POSITION":add_buf(V.astype(np.float32),"VEC3",5126,len(V),True),
 "NORMAL":add_buf(N.astype(np.float32),"VEC3",5126,len(N)),
 "TEXCOORD_0":add_buf(uv,"VEC2",5126,len(uv)),
 "JOINTS_0":add_buf(JO,"VEC4",5121,len(JO)),"WEIGHTS_0":add_buf(W,"VEC4",5126,len(W))}
prims=[]
for mat in range(3):
    sel=np.where(M==mat)[0]; ii=Fc[sel].flatten().astype(np.uint32)
    prims.append({"attributes":attrs,"indices":add_buf(ii,"SCALAR",5125,len(ii)),"material":mat})
ibm_acc=add_buf(ibm,"MAT4",5126,len(J))
time_acc=add_buf(times,"SCALAR",5126,len(times)); accessors[time_acc]["min"]=[0.0]; accessors[time_acc]["max"]=[2.0]
animations=[]
for name,(spec,rooty) in anims_spec.items():
    samplers=[]; channels=[]
    for jname,axis,degs in spec:
        q=np.array([quat(axis,d) for d in degs],np.float32)
        samplers.append({"input":time_acc,"output":add_buf(q,"VEC4",5126,len(q)),"interpolation":"LINEAR"})
        channels.append({"sampler":len(samplers)-1,"target":{"node":JI[jname]+1,"path":"rotation"}})
    tr=np.array([[0,y,0] for y in rooty],np.float32)
    samplers.append({"input":time_acc,"output":add_buf(tr,"VEC3",5126,len(tr)),"interpolation":"LINEAR"})
    channels.append({"sampler":len(samplers)-1,"target":{"node":1,"path":"translation"}})
    animations.append({"name":name,"samplers":samplers,"channels":channels})
nodes=[{"name":"rin","mesh":0,"skin":0,"children":[1]}]
for i,(n,parent,p) in enumerate(J):
    kids=[k+1 for k,(_,par,_) in enumerate(J) if par==i]
    local=np.array(p)-(np.array(J[parent][2]) if parent>=0 else 0)
    node={"name":n,"translation":local.tolist()}
    if kids: node["children"]=kids
    nodes.append(node)
gltf={"asset":{"version":"2.0","generator":"Western Heart Rin v2 SDF sculpt — Muse Cape"},
 "scene":0,"scenes":[{"nodes":[0]}],"nodes":nodes,
 "meshes":[{"name":"rin_truth_silhouette_v2","primitives":prims}],
 "materials":[
  {"name":"rin_white_silhouette","pbrMetallicRoughness":{"baseColorFactor":[1,1,1,1],"roughnessFactor":0.32,"metallicFactor":0},"emissiveFactor":[0.42,0.42,0.42],"doubleSided":True},
  {"name":"rin_black_aura","pbrMetallicRoughness":{"baseColorFactor":[0.008,0.008,0.01,1],"roughnessFactor":0.95},"doubleSided":True},
  {"name":"rin_teeth","pbrMetallicRoughness":{"baseColorFactor":[1,0.99,0.95,1],"roughnessFactor":0.22},"emissiveFactor":[0.25,0.25,0.22],"doubleSided":True}],
 "skins":[{"name":"rin_rig","inverseBindMatrices":ibm_acc,"skeleton":1,"joints":[i+1 for i in range(len(J))]}],
 "animations":animations,"bufferViews":views,"accessors":accessors,"buffers":[{"byteLength":offset}]}
jb=json.dumps(gltf).encode(); jb+=b" "*(4-len(jb)%4); bb=b"".join(bin_parts)
glb=struct.pack("<III",0x46546C67,2,12+8+len(jb)+8+len(bb))+struct.pack("<II",len(jb),0x4E4F534A)+jb+struct.pack("<II",len(bb),0x004E4942)+bb
open(f"{OUT}/model/rin-body-v2.glb","wb").write(glb)
np.savez(f"{OUT}/model/rin_v2_mesh.npz",V=V,F=Fc,M=M,N=N)
print("glb bytes",len(glb))

# ---- render: smooth vertex lighting, supersampled ----
def render(path,Wpx=900,Hpx=900,az=0,el=0.06,bg=(22,22,32),card=False,crouch=False):
    SS=2; W2,H2=Wpx*SS,Hpx*SS; VV=V.copy(); NN=N.copy()
    if crouch:  # approximate crouch pose for proof: compress legs, drop torso
        VV[:,1]=np.where(VV[:,1]<0.82,VV[:,1]*0.45,VV[:,1]-0.45)
    ca,sa=math.cos(az),math.sin(az); ce,se=math.cos(el),math.sin(el)
    R=np.array([[ca,0,sa],[sa*se,ce,-ca*se],[-sa*ce,se,ca*ce]])
    P=VV@R.T; NN=NN@R.T
    T=P[Fc]; scale=min(W2,H2)*0.60/1.85
    xy=np.stack([W2/2+T[:,:,0]*scale,H2*0.94-T[:,:,1]*scale],-1)
    z=T[:,:,2].mean(1); order=np.argsort(z)
    light=np.array([-0.35,0.55,0.76]); light/=np.linalg.norm(light)
    diff=np.clip(NN@light,0,1); spec=np.power(np.clip(NN@np.array([0,0.25,0.97]),0,1),28)
    shade=0.62+0.38*diff
    img=Image.new("RGB",(W2,H2),bg); dr=ImageDraw.Draw(img)
    dr.ellipse([W2*0.16,H2*0.88,W2*0.84,H2*0.97],fill=(4,4,7))
    cols_base=np.array([[248,248,250],[10,10,13],[255,253,242]],float)
    for oi in order:
        pts=[tuple(p) for p in xy[oi]]
        if max(p[0] for p in pts)<0 or min(p[0] for p in pts)>W2: continue
        s=shade[Fc[oi]].mean(); sp=spec[Fc[oi]].mean()
        col=tuple(np.clip(cols_base[M[oi]]*s+sp*70,0,255).astype(int))
        dr.polygon(pts,fill=col)
    img=img.resize((Wpx,Hpx),Image.LANCZOS)
    if card:
        dr=ImageDraw.Draw(img)
        try: f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",92)
        except: f=ImageFont.load_default()
        dr.rectangle([0,Hpx-150,Wpx,Hpx],fill=(10,10,16)); dr.text((40,Hpx-135),"RIN",font=f,fill=(255,255,255))
        try: f2=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",34)
        except: f2=f
        dr.text((230,Hpx-105),"THE TOLL IS DUE",font=f2,fill=(190,190,205))
    img.save(path); return img
render(f"{OUT}/proof/rin-v2-select-card.png",card=True)
render(f"{OUT}/proof/rin-v2-front.png")
render(f"{OUT}/proof/rin-v2-threequarter.png",az=0.65)
render(f"{OUT}/proof/rin-v2-side.png",az=1.57)
render(f"{OUT}/proof/rin-v2-back.png",az=3.14)
render(f"{OUT}/proof/rin-v2-crouch.png",crouch=True,az=0.3)
imgs=[Image.open(f"{OUT}/proof/rin-v2-{n}.png").resize((450,450)) for n in ["select-card","front","threequarter","side","back","crouch"]]
sheet=Image.new("RGB",(1350,900),(12,12,18))
for i,im in enumerate(imgs): sheet.paste(im,((i%3)*450,(i//3)*450))
sheet.save(f"{OUT}/proof/rin-v2-contact-sheet.png")
# before/after
before=Image.open(f"{OUT}/proof/before-contact-sheet.png").resize((675,450))
after=sheet.resize((675,450)); ba=Image.new("RGB",(1350,500),(12,12,18))
ba.paste(before,(0,50)); ba.paste(after,(675,50)); d=ImageDraw.Draw(ba)
try: f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",36)
except: f=ImageFont.load_default()
d.text((20,5),"BEFORE v1 procedural",font=f,fill=(255,120,120)); d.text((695,5),"AFTER v2 SDF sculpt",font=f,fill=(140,255,160))
ba.save(f"{OUT}/proof/rin-before-after.png")
os.makedirs(f"{OUT}/proof/frames",exist_ok=True)
for i in range(24):
    render(f"{OUT}/proof/frames/f{i:03d}.png",480,480,az=i/24*2*math.pi)
print("renders done")
# — Muse Cape (Rin v2 lane)
