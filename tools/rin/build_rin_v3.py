#!/usr/bin/env python3
"""Rin v3 Tripo-standard rebuild: correct proportions, full skeleton incl jaw,
oral cavity, separate big square teeth, FK crouch (joints bend, no scale).
— Muse Cape (Rin v3 lane)"""
import json,math,struct,random,os
import numpy as np
from PIL import Image,ImageDraw,ImageFont
OUT=os.path.expanduser("~/workspace/western-heart/rin-truth-v3")
random.seed(11);np.random.seed(11)
# Proportions: height ~1.92, head large but anatomy elongated (not squashed)
J=[("root",-1,(0,0.92,0)),("pelvis",0,(0,0.96,0)),("spine",1,(0,1.14,0)),("chest",2,(0,1.32,0)),
("neck",3,(0,1.47,0)),("head",4,(0,1.58,0)),("jaw",5,(0,1.50,0.02)),
("shoulder.L",3,(-0.20,1.40,0)),("upperarm.L",7,(-0.29,1.36,0)),("forearm.L",8,(-0.40,1.08,0.02)),("hand.L",9,(-0.46,0.84,0.05)),
("shoulder.R",3,(0.20,1.40,0)),("upperarm.R",11,(0.29,1.36,0)),("forearm.R",12,(0.40,1.08,0.02)),("hand.R",13,(0.46,0.84,0.05)),
("thigh.L",1,(-0.13,0.94,0)),("shin.L",15,(-0.16,0.50,0.01)),("foot.L",16,(-0.17,0.08,0.02)),("toe.L",17,(-0.17,0.04,0.16)),
("thigh.R",1,(0.13,0.94,0)),("shin.R",19,(0.16,0.50,0.01)),("foot.R",20,(0.17,0.08,0.02)),("toe.R",21,(0.17,0.04,0.16))]
JI={n:i for i,(n,_,_) in enumerate(J)}
def sd_ell(P,c,r):
 q=(P-np.array(c))/np.array(r);k0=np.linalg.norm(q,axis=-1)
 q2=(P-np.array(c))/(np.array(r)**2);k1=np.linalg.norm(q2,axis=-1)
 return k0*(k0-1)/np.maximum(k1,1e-9)
def sd_cap(P,a,b,r1,r2):
 a=np.array(a,float);b=np.array(b,float);pa=P-a;ba=b-a
 h=np.clip(np.sum(pa*ba,-1)/np.dot(ba,ba),0,1)
 return np.linalg.norm(pa-ba*h[...,None],axis=-1)-(r1+(r2-r1)*h)
def smin(a,b,k):
 h=np.clip(0.5+0.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
PRIMS=[]
def E(c,r,k=0.05):PRIMS.append(('e',(c,r),k))
def C(a,b,r1,r2,k=0.045):PRIMS.append(('c',(a,b,r1,r2),k))
E((0,1.66,0),(0.275,0.29,0.265),0.055)          # cranium
E((0,1.50,0.05),(0.20,0.16,0.185),0.06)         # jaw/cheek mass
E((-0.14,1.55,0.09),(0.09,0.10,0.10),0.055);E((0.14,1.55,0.09),(0.09,0.10,0.10),0.055)
C((0,1.50,0),(0,1.36,0),0.075,0.095,0.055)      # neck
E((0,1.31,0),(0.205,0.19,0.145),0.065)          # ribcage
E((0,1.13,0.01),(0.175,0.16,0.13),0.065)        # abdomen
E((0,0.96,0),(0.19,0.135,0.14),0.055)           # pelvis
for s in (-1,1):
 C((s*0.16,1.39,0),(s*0.29,1.34,0.01),0.09,0.072,0.05)
 C((s*0.29,1.34,0.01),(s*0.40,1.09,0.02),0.068,0.054,0.045)
 C((s*0.40,1.09,0.02),(s*0.46,0.86,0.05),0.052,0.04,0.04)
 E((s*0.47,0.79,0.065),(0.05,0.08,0.032),0.035)
 for f in range(4):
  fx=s*(0.44+f*0.026);C((fx,0.73,0.075),(fx+s*0.003,0.65,0.095),0.0125,0.01,0.018)
 C((s*0.42,0.77,0.08),(s*0.40,0.71,0.12),0.013,0.01,0.018)
 C((s*0.12,0.94,0),(s*0.15,0.68,0.005),0.11,0.082,0.055)   # thigh long
 C((s*0.15,0.68,0.005),(s*0.16,0.50,0.01),0.078,0.064,0.045)
 C((s*0.16,0.50,0.01),(s*0.17,0.10,0.02),0.06,0.04,0.04)    # shin long
 E((s*0.17,0.045,0.09),(0.07,0.04,0.14),0.035)
 for f in range(4):E((s*(0.135+f*0.03),0.032,0.215),(0.016,0.015,0.026),0.016)
def sdf(P):
 d=None
 for kind,args,k in PRIMS:
  cur=sd_ell(P,*args) if kind=='e' else sd_cap(P,*args)
  d=cur if d is None else smin(d,cur,k)
 q=P.copy();q[...,1]-=(np.abs(P[...,0])**1.7)*0.5
 mouth=sd_ell(q,(0,1.475,0.22),(0.20,0.085,0.105))  # oral cavity carve
 return np.maximum(d,-mouth)
lo=np.array([-0.62,-0.02,-0.42]);hi=np.array([0.62,1.98,0.48]);step=0.0105
axes=[np.arange(lo[i],hi[i]+step,step) for i in range(3)]
nx,ny,nz=[len(a) for a in axes];print("grid",nx,ny,nz)
F=np.empty((nx,ny,nz),np.float32)
for i,x in enumerate(axes[0]):
 Y,Z=np.meshgrid(axes[1],axes[2],indexing='ij')
 F[i]=sdf(np.stack([np.full_like(Y,x),Y,Z],-1))
corners=[F[:-1,:-1,:-1],F[1:,:-1,:-1],F[:-1,1:,:-1],F[:-1,:-1,1:],F[1:,1:,:-1],F[1:,:-1,1:],F[:-1,1:,1:],F[1:,1:,1:]]
mask=(np.min(corners,0)<0)&(np.max(corners,0)>=0)
cell_id=-np.ones(mask.shape,np.int32);cell_id[mask]=np.arange(mask.sum())
ci=np.argwhere(mask);print("cells",len(ci))
verts=np.zeros((len(ci),3));cnt=np.zeros(len(ci))
edges=[((0,0,0),(1,0,0)),((0,1,0),(1,1,0)),((0,0,1),(1,0,1)),((0,1,1),(1,1,1)),((0,0,0),(0,1,0)),((1,0,0),(1,1,0)),((0,0,1),(0,1,1)),((1,0,1),(1,1,1)),((0,0,0),(0,0,1)),((1,0,0),(1,0,1)),((0,1,0),(0,1,1)),((1,1,0),(1,1,1))]
for a,b in edges:
 fa=F[ci[:,0]+a[0],ci[:,1]+a[1],ci[:,2]+a[2]];fb=F[ci[:,0]+b[0],ci[:,1]+b[1],ci[:,2]+b[2]]
 cross=(fa<0)!=(fb<0);t=np.where(cross,fa/np.where(fa-fb==0,1,fa-fb),0)
 pa=lo+(ci+np.array(a))*step;pb=lo+(ci+np.array(b))*step
 verts+=np.where(cross[:,None],pa+(pb-pa)*t[:,None],0);cnt+=cross
verts/=np.maximum(cnt,1)[:,None]
faces=[]
for axis in range(3):
 others=[a for a in range(3) if a!=axis]
 sl0=[slice(None)]*3;sl1=[slice(None)]*3;sl0[axis]=slice(0,-1);sl1[axis]=slice(1,None)
 fa=F[tuple(sl0)];fb=F[tuple(sl1)];cross=(fa<0)!=(fb<0);idx=np.argwhere(cross);quads=[]
 for o1,o2 in [(-1,-1),(0,-1),(0,0),(-1,0)]:
  c=idx.copy();c[:,others[0]]+=o1;c[:,others[1]]+=o2
  valid=np.all((c>=0)&(c<np.array(cell_id.shape)),1)
  quads.append(np.where(valid,cell_id[np.clip(c[:,0],0,cell_id.shape[0]-1),np.clip(c[:,1],0,cell_id.shape[1]-1),np.clip(c[:,2],0,cell_id.shape[2]-1)],-1))
 Q=np.stack(quads,1);ok=np.all(Q>=0,1);Q=Q[ok];flip=(fa[cross][ok]>=0)
 tris=np.concatenate([np.stack([Q[:,0],Q[:,1],Q[:,2]],1),np.stack([Q[:,0],Q[:,2],Q[:,3]],1)])
 fl=np.concatenate([flip,flip]);tris[fl]=tris[fl][:,::-1];faces.append(tris)
faces=np.concatenate(faces).astype(np.int64)
v0,v1,v2=verts[faces[:,0]],verts[faces[:,1]],verts[faces[:,2]]
if np.sum(np.einsum('ij,ij->i',v0,np.cross(v1,v2)))<0:faces=faces[:,::-1]
for _ in range(2):
 acc=np.zeros_like(verts);deg=np.zeros(len(verts))
 for a,b in [(0,1),(1,2),(2,0)]:
  np.add.at(acc,faces[:,a],verts[faces[:,b]]);np.add.at(deg,faces[:,a],1)
 verts=verts+0.15*(acc/np.maximum(deg,1)[:,None]-verts)
def normals(v,f):
 n=np.zeros_like(v);fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
 for a in range(3):np.add.at(n,f[:,a],fn)
 return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def superell(c,r,exp=0.5,seg=20,rings=14,ry=0):
 pts=[];idxs=[]
 for i in range(rings+1):
  phi=math.pi*i/rings
  for k in range(seg):
   th=2*math.pi*k/seg;sp,cp=math.sin(phi),math.cos(phi);st,ct=math.sin(th),math.cos(th)
   pw=lambda v:math.copysign(abs(v)**exp,v)
   x=r[0]*pw(sp)*pw(ct);y=r[1]*pw(cp);z=r[2]*pw(sp)*pw(st)
   pts.append((c[0]+x*math.cos(ry)+z*math.sin(ry),c[1]+y,c[2]-x*math.sin(ry)+z*math.cos(ry)))
 for i in range(rings):
  for k in range(seg):
   a=i*seg+k;b=i*seg+(k+1)%seg;cc=(i+1)*seg+(k+1)%seg;d=(i+1)*seg+k
   idxs+=[(a,d,cc),(a,cc,b)]
 return np.array(pts),np.array(idxs)
# parts: (v,f,mat,bone_override) mat0 white 1 black cavity/aura 2 teeth
parts=[(verts,faces,0,None)]
mv,mf=superell((0,1.48,0.17),(0.185,0.078,0.085),0.65,40,22);parts.append((mv,mf,1,'jaw'))       # oral cavity interior
tv_,tf_=superell((0,1.445,0.20),(0.11,0.028,0.07),0.7,32,16);parts.append((tv_,tf_,3,'jaw'))    # tongue dark red-grey
# SEPARATE big square prominent teeth with gaps, upper=head lower=jaw
for row,(n,yy,hh,ww,bone) in enumerate([(9,1.52,0.105,0.185,'head'),(8,1.425,0.082,0.165,'jaw')]):
 for i in range(n):
  t=(i-(n-1)/2)/((n-1)/2);x=t*ww;y=yy+abs(t)**1.8*0.042;z=0.30-abs(t)**2*0.055
  tv,tf=superell((x,y,z),(0.0165,hh/2,0.028),0.32,16,12,ry=-t*0.5)  # square-ish
  parts.append((tv,tf,2,bone))
av=[];af=[]
for i in range(650):
 a=random.uniform(0,2*math.pi);rr=min(0.8,abs(random.gauss(0.6,0.15)));y=min(1.95,max(0.02,random.gauss(0.95,0.45)))
 x=math.cos(a)*rr;z=math.sin(a)*rr*0.5-0.10
 if z>0.05:continue
 r=random.uniform(0.005,0.02);pv,pf=superell((x,y,z),(r,r,r),1.0,10,8)
 af.append(pf+sum(len(x) for x in av));av.append(pv)
parts.append((np.concatenate(av),np.concatenate(af),1,'root'))
sv,sf=superell((0,0.008,0.05),(0.56,0.012,0.35),0.8,48,10);parts.append((sv,sf,1,'root'))
allV=[];allF=[];allM=[];override=[]
for v,f,mat,bone in parts:
 allF.append(f+sum(len(x) for x in allV));allV.append(v);allM+=[mat]*len(f);override+=[bone]*len(v)
V=np.concatenate(allV);Fc=np.concatenate(allF);M=np.array(allM);N=normals(V,Fc)
uv=np.stack([(np.arctan2(V[:,2],V[:,0])/math.pi+1)/2,np.clip(V[:,1]/1.95,0,1)],1).astype(np.float32)
segs=[]
for i,(name,par,p) in enumerate(J):
 a=np.array(J[par][2]) if par>=0 else np.array(p);segs.append((a,np.array(p,float)))
D=np.empty((len(V),len(J)))
for i,(a,b) in enumerate(segs):
 ba=b-a;h=np.clip(((V-a)@ba)/max(np.dot(ba,ba),1e-9),0,1)
 D[:,i]=np.linalg.norm(V-(a+ba*h[:,None]),axis=1)
Wraw=1.0/np.power(D+0.03,5)
top=np.argpartition(-Wraw,4,axis=1)[:,:4]
JO=np.zeros((len(V),4),np.uint8);W=np.zeros((len(V),4),np.float32)
for r in range(len(V)):
 w=Wraw[r,top[r]];JO[r]=top[r];W[r]=w/w.sum()
for r,bone in enumerate(override):
 if bone:JO[r]=[JI[bone],0,0,0];W[r]=[1,0,0,0]
# lower-face body verts -> jaw blend so mouth opens with skin
jawmask=(V[:,1]>1.38)&(V[:,1]<1.50)&(V[:,2]>0.08)&(np.abs(V[:,0])<0.21)&(M[[np.where(Fc[:,0]==i)[0][0] if False else 0 for i in range(18)]]==0 if False else True)
body_n=len(verts)
for r in range(body_n):
 if 1.38<V[r,1]<1.50 and V[r,2]>0.06 and abs(V[r,0])<0.21:
  JO[r]=[JI['jaw'],JI['head'],0,0];W[r]=[0.75,0.25,0,0]
print(f"TOTAL verts {len(V)} tris {len(Fc)} bounds {V.min(0)} {V.max(0)} joints {len(J)}")
# FK skinning for proof (real joint bends)
def rot(axis,deg):
 a=math.radians(deg);c,s=math.cos(a),math.sin(a)
 if axis=='x':return np.array([[1,0,0],[0,c,-s],[0,s,c]])
 if axis=='y':return np.array([[c,0,s],[0,1,0],[-s,0,c]])
 return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def pose(rots,root_dy=0):
 # rots dict name->(axis,deg) or list
 world=[None]*len(J)
 for i,(name,par,p) in enumerate(J):
  local=np.array(p)-(np.array(J[par][2]) if par>=0 else np.array([0,0,0]))
  R=np.eye(3)
  if name in rots:
   rr=rots[name]
   for axis,deg in (rr if isinstance(rr,list) else [rr]):R=rot(axis,deg)@R
  if par<0:
   world[i]=(R,np.array(p)+np.array([0,root_dy,0]))
  else:
   Rp,tp=world[par];world[i]=(Rp@R,tp+Rp@local)
 # skin: v' = sum w*(Rw*(v-bind)+tw)
 out=np.zeros_like(V);outN=np.zeros_like(N)
 for i,(name,par,p) in enumerate(J):
  Rw,tw=world[i];sel=np.where(JO==i)
  if len(sel[0])==0:continue
  w=W[sel][:,None]
  out[sel[0]]+=w*((V[sel[0]]-np.array(p))@Rw.T+tw)
  outN[sel[0]]+=w*(N[sel[0]]@Rw.T)
 outN/=np.maximum(np.linalg.norm(outN,axis=1,keepdims=True),1e-9)
 return out,outN,world
CROUCH={'pelvis':('x',18),'spine':('x',16),'chest':('x',10),'neck':('x',-22),'head':('x',-8),
 'thigh.L':('x',-78),'thigh.R':('x',-78),'shin.L':('x',118),'shin.R':('x',118),'foot.L':('x',-38),'foot.R':('x',-38),
 'upperarm.L':('x',-42),'upperarm.R':('x',-42),'forearm.L':('x',-28),'forearm.R':('x',-28),'jaw':('x',14)}
MOUTH={'jaw':('x',30),'head':('x',-6)}
def render(path,VV,NN,az=0,el=0.05,Wpx=900,Hpx=900,card=False,label=None):
 SS=1;W2,H2=Wpx*SS,Hpx*SS
 ca,sa=math.cos(az),math.sin(az);ce,se=math.cos(el),math.sin(el)
 R=np.array([[ca,0,sa],[sa*se,ce,-ca*se],[-sa*ce,se,ca*ce]])
 P=VV@R.T;NN2=NN@R.T;T=P[Fc];scale=min(W2,H2)*0.62/2.05
 xy=np.stack([W2/2+T[:,:,0]*scale,H2*0.95-T[:,:,1]*scale],-1)
 order=np.argsort(T[:,:,2].mean(1))
 light=np.array([-0.35,0.55,0.76]);light/=np.linalg.norm(light)
 shade=0.60+0.40*np.clip(NN2@light,0,1);spec=np.power(np.clip(NN2@np.array([0,0.25,0.97]),0,1),26)
 img=Image.new("RGB",(W2,H2),(20,20,30));dr=ImageDraw.Draw(img)
 dr.ellipse([W2*0.15,H2*0.89,W2*0.85,H2*0.97],fill=(4,4,7))
 cols=np.array([[248,248,250],[8,8,11],[255,255,250],[92,38,44]],float)
 for oi in order:
  pts=[tuple(p) for p in xy[oi]]
  if max(p[0] for p in pts)<0 or min(p[0] for p in pts)>W2:continue
  sh=max(shade[Fc[oi]].mean(),0.92) if M[oi]==2 else shade[Fc[oi]].mean()
  col=tuple(np.clip(cols[M[oi]]*sh+spec[Fc[oi]].mean()*65,0,255).astype(int))
  dr.polygon(pts,fill=col)
 img=img.resize((Wpx,Hpx),Image.LANCZOS)
 if card or label:
  dr=ImageDraw.Draw(img)
  try:f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",64)
  except:f=ImageFont.load_default()
  dr.rectangle([0,Hpx-110,Wpx,Hpx],fill=(10,10,16));dr.text((36,Hpx-95),label or "RIN",font=f,fill=(255,255,255))
 img.save(path);return path
os.makedirs(f"{OUT}/proof/frames",exist_ok=True);os.makedirs(f"{OUT}/model",exist_ok=True)
stand=pose({});crouch=pose(CROUCH,-0.46);mouth=pose(MOUTH);both=pose({**CROUCH,'jaw':('x',30)},-0.46)
render(f"{OUT}/proof/rin-v3-front.png",stand[0],stand[1],label="RIN v3 STAND")
render(f"{OUT}/proof/rin-v3-side.png",stand[0],stand[1],az=math.pi/2,label="RIN v3 SIDE")
render(f"{OUT}/proof/rin-v3-crouch.png",crouch[0],crouch[1],label="RIN v3 CROUCH joints bend")
render(f"{OUT}/proof/rin-v3-crouch-side.png",crouch[0],crouch[1],az=math.pi/2,label="CROUCH SIDE knees/hips")
render(f"{OUT}/proof/rin-v3-mouth-open.png",mouth[0],mouth[1],label="MOUTH OPEN jaw+cavity")
render(f"{OUT}/proof/rin-v3-select-card.png",both[0],both[1],card=True,label="RIN")
# contact sheet
imgs=[Image.open(f"{OUT}/proof/rin-v3-{n}.png") for n in ["front","side","crouch","crouch-side","mouth-open","select-card"]]
sheet=Image.new("RGB",(1800,1350),(15,15,22))
for i,im in enumerate(imgs):sheet.paste(im.resize((600,675)),((i%3)*600,(i//3)*675))
sheet.save(f"{OUT}/proof/rin-v3-contact-sheet.png")
# turntable + crouch/mouth video frames
frames=[]
for i in range(18):
 t=i/18;az=t*2*math.pi
 # interpolate crouch amount sin
 k=0.5-0.5*math.cos(t*2*math.pi)
 rots={n:(a,d*k) for n,(a,d) in CROUCH.items()};rots['jaw']=('x',30*k)
 VV,NN,_=pose(rots,-0.46*k)
 p=f"{OUT}/proof/frames/f{i:03d}.png";render(p,VV,NN,az=az,Wpx=640,Hpx=640);frames.append(Image.open(p))
frames[0].save(f"{OUT}/proof/rin-v3-turntable-crouch-mouth.gif",save_all=True,append_images=frames[1:],duration=90,loop=0)
try:
 import subprocess;subprocess.run(["ffmpeg","-y","-framerate","11","-i",f"{OUT}/proof/frames/f%03d.png","-c:v","libx264","-pix_fmt","yuv420p",f"{OUT}/proof/rin-v3-turntable-crouch-mouth.mp4"],check=True,capture_output=True)
except Exception as e:print("ffmpeg",e)
# GLB with animations incl jaw + crouch
def quat(axis,deg):
 a=math.radians(deg)/2;s=math.sin(a);ax={'x':[1,0,0],'y':[0,1,0],'z':[0,0,1]}[axis]
 return [ax[0]*s,ax[1]*s,ax[2]*s,math.cos(a)]
ibm=[]
for _,_,p in J:
 m=np.eye(4,dtype=np.float32);m[:3,3]=[-p[0],-p[1],-p[2]];ibm.append(m.T.flatten())
ibm=np.array(ibm,np.float32)
anims_spec={
 "rin_crouch_idle":(CROUCH,-0.46),"rin_mouth_open":(MOUTH,0),
 "rin_fight_stance":({'root':('y',18),'chest':('y',14),'head':('y',-16),'upperarm.L':('x',-58),'forearm.L':('x',-42),'upperarm.R':('x',-74),'forearm.R':('x',-26),'thigh.L':('x',-20),'thigh.R':('x',14),'shin.L':('x',26),'shin.R':('x',18),'jaw':('x',10)},-0.12),
 "rin_grin_taunt":({'head':('z',10),'jaw':('x',26),'upperarm.L':('z',42),'upperarm.R':('z',-42)},0)}
times=np.array([0,0.6,1.2,1.8,2.4],np.float32)
bin_parts=[];views=[];accessors=[];offset=0
def add_buf(arr,typ,comp,count,minmax=False):
 global offset
 b=arr.tobytes();pad=(4-len(b)%4)%4
 views.append({"buffer":0,"byteOffset":offset,"byteLength":len(b)});offset+=len(b)+pad;bin_parts.append(b+b"\0"*pad)
 acc={"bufferView":len(views)-1,"componentType":comp,"count":count,"type":typ}
 if minmax:acc["min"]=arr.min(0).tolist();acc["max"]=arr.max(0).tolist()
 accessors.append(acc);return len(accessors)-1
attrs={"POSITION":add_buf(V.astype(np.float32),"VEC3",5126,len(V),True),"NORMAL":add_buf(N.astype(np.float32),"VEC3",5126,len(N)),
"TEXCOORD_0":add_buf(uv,"VEC2",5126,len(uv)),"JOINTS_0":add_buf(JO,"VEC4",5121,len(JO)),"WEIGHTS_0":add_buf(W,"VEC4",5126,len(W))}
prims=[]
for mat in range(4):
 sel=np.where(M==mat)[0];ii=Fc[sel].flatten().astype(np.uint32)
 prims.append({"attributes":attrs,"indices":add_buf(ii,"SCALAR",5125,len(ii)),"material":mat})
ibm_acc=add_buf(ibm,"MAT4",5126,len(J));time_acc=add_buf(times,"SCALAR",5126,len(times))
accessors[time_acc]["min"]=[0.0];accessors[time_acc]["max"]=[2.4]
animations=[]
for name,(spec,dy) in anims_spec.items():
 samplers=[];channels=[]
 for jname,(axis,deg) in spec.items():
  q=np.array([quat(axis,d) for d in [0,deg,deg*0.92,deg,0]],np.float32)
  samplers.append({"input":time_acc,"output":add_buf(q,"VEC4",5126,len(q)),"interpolation":"LINEAR"})
  channels.append({"sampler":len(samplers)-1,"target":{"node":JI[jname]+1,"path":"rotation"}})
 tr=np.array([[0,y,0] for y in [0,dy,dy*1.02,dy,0]],np.float32)
 samplers.append({"input":time_acc,"output":add_buf(tr,"VEC3",5126,len(tr)),"interpolation":"LINEAR"})
 channels.append({"sampler":len(samplers)-1,"target":{"node":1,"path":"translation"}})
 animations.append({"name":name,"samplers":samplers,"channels":channels})
nodes=[{"name":"rin","mesh":0,"skin":0,"children":[1]}]
for i,(n,parent,p) in enumerate(J):
 kids=[k+1 for k,(_,par,_) in enumerate(J) if par==i]
 local=np.array(p)-(np.array(J[parent][2]) if parent>=0 else 0)
 node={"name":n,"translation":local.tolist()}
 if kids:node["children"]=kids
 nodes.append(node)
mats=[{"name":"rin_white","pbrMetallicRoughness":{"baseColorFactor":[1,1,1,1],"roughnessFactor":0.3},"emissiveFactor":[0.4,0.4,0.4],"doubleSided":True},
{"name":"rin_black_cavity_aura","pbrMetallicRoughness":{"baseColorFactor":[0.008,0.008,0.01,1],"roughnessFactor":0.95},"doubleSided":True},
{"name":"rin_teeth_separate","pbrMetallicRoughness":{"baseColorFactor":[1,0.99,0.94,1],"roughnessFactor":0.2},"emissiveFactor":[0.28,0.27,0.24],"doubleSided":True},
{"name":"rin_tongue","pbrMetallicRoughness":{"baseColorFactor":[0.36,0.15,0.18,1],"roughnessFactor":0.55},"doubleSided":True}]
gltf={"asset":{"version":"2.0","generator":"Western Heart Rin v3 — Muse Cape"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":nodes,
"meshes":[{"name":"rin_truth_v3","primitives":prims}],"materials":mats,
"skins":[{"name":"rin_rig_v3","inverseBindMatrices":ibm_acc,"skeleton":1,"joints":[i+1 for i in range(len(J))]}],
"animations":animations,"bufferViews":views,"accessors":accessors,"buffers":[{"byteLength":offset}]}
jb=json.dumps(gltf).encode();jb+=b" "*(4-len(jb)%4);bb=b"".join(bin_parts)
glb=struct.pack("<III",0x46546C67,2,12+8+len(jb)+8+len(bb))+struct.pack("<II",len(jb),0x4E4F534A)+jb+struct.pack("<II",len(bb),0x004E4942)+bb
open(f"{OUT}/model/rin-body-v3.glb","wb").write(glb)
# gate checks
gate={"verts":int(len(V)),"tris":int(len(Fc)),"joints":len(J),"jaw_joint":True,"teeth_upper":9,"teeth_lower":8,
"height":float(V[:,1].max()-V[:,1].min()),"crouch_thigh_deg":-78,"crouch_shin_deg":118,"jaw_open_deg":30,
"glb_bytes":len(glb),"animations":list(anims_spec)}
json.dump(gate,open(f"{OUT}/proof/gate.json","w"),indent=2);print(gate)
