#!/usr/bin/env python3
"""Rin animated proof: kunimitsu_stance + creepy_smile, software render.

Uses gen/rin-kunimitsu-rigged-v9.glb (73 joints). Stance clip in the GLB is
stored in Tekken frame (faces +Z, left +X); Rin faces +X with L/R labels on
the mirrored sides, so stance rotations are retargeted by yaw conjugation
(axis (x,y,z)->(z,y,-x)) with L/R limb swap -- verified by FK: lead hand/foot
forward (+X), head facing opponent, toes grounded. Root bounce from the
clip's source stance.json root_t (GLB clip is rotation-only), scaled by leg
ratio. creepy_smile (jaw/mouth corners/tongue/head) layered on top, time-
scaled to the 128f@60 stance loop so the GIF loops clean.
Renderer: C skinning + PBR raster adapted from rin-v6-tripo/render_v8.py
(per-pixel UV, bilinear basecolor sRGB, ORM, tangent normal, GGX, ACES).
NOT in-engine. — Muse Cape"""
import json, struct, os, math, sys, subprocess
import numpy as np, meshoptimizer as mo
from PIL import Image, ImageDraw, ImageFont

B = os.path.expanduser("~/workspace/western-heart/rin-jaw-extreme-v21")
TAG = os.environ.get("RENDER_TAG","v21")
SCR = f"{B}/.scratch-{TAG}"
V6 = os.path.expanduser("~/workspace/western-heart/rin-v6-tripo")
GLB = os.environ.get("GLB_PATH", f"{B}/gen/rin-jaw-extreme-v21.glb")
os.makedirs(SCR, exist_ok=True)
PROOF = f"{B}/proof"; os.makedirs(PROOF, exist_ok=True)

d = open(GLB, 'rb').read(); ln = struct.unpack('<I', d[12:16])[0]
g = json.loads(d[20:20+ln]); off = 20+ln; bln = struct.unpack('<I', d[off:off+4])[0]
buf = d[off+8:off+8+bln]

def dec(ai):
    a = g['accessors'][ai]; bv = g['bufferViews'][a['bufferView']]
    ext = bv.get('extensions', {}).get('EXT_meshopt_compression')
    dt = {5126: np.float32, 5120: np.int8, 5121: np.uint8, 5125: np.uint32, 5123: np.uint16, 5122: np.int16}[a['componentType']]
    cols = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    if ext:
        comp = buf[ext['byteOffset']:ext['byteOffset']+ext['byteLength']]
        if ext['mode'] == 'TRIANGLES':
            return np.asarray(mo.decode_index_buffer(ext['count'], ext['byteStride'], comp)).ravel().reshape(-1, 3)
        raw = mo.decode_vertex_buffer(ext['count'], ext['byteStride'], comp)
        if ext.get('filter') == 'EXPONENTIAL':
            raw = mo.decode_filter_exp(raw, ext['count'], ext['byteStride'])
        raw = raw.tobytes() if hasattr(raw, 'tobytes') else bytes(raw)
        stride = ext['byteStride']; item = np.dtype(dt).itemsize
        arr = np.frombuffer(raw, np.uint8).reshape(ext['count'], stride)
        return arr[:, :cols*item].copy().view(dt).reshape(-1, cols).copy()
    o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(buf[o:o+a['count']*cols*np.dtype(dt).itemsize], dt).reshape(-1, cols).copy()

# ---------- static geometry dump (all 6 meshes, skinned) ----------
MORPH_ENV=[0.0]
AU_PEAK=[0.5,0.3,0.35,0.15,0.2,0.3,0.5,0.1,0.0,0.6]
_body_delta=[None]
def build_static(magenta=False, env=0.0):
    MORPH_ENV[0]=env; _body_delta[0]=None
    path = f"{SCR}/static_magenta.bin" if magenta else f"{SCR}/static_env{env:.3f}.bin"
    if os.path.exists(path) and os.path.getsize(path) > 1e8 and env==0.0:
        print("static cached"); return
    POS, NRM, TAN, UV, COL, RGH, JNT, WGT, IDX = [], [], [], [], [], [], [], [], []
    base = 0
    for mi, mesh in enumerate(g['meshes']):
     for pi, pr in enumerate(mesh['primitives']):
        at = pr['attributes']
        pos = dec(at['POSITION']).astype(np.float32)
        if env>0 and 'targets' in pr:
            if mi==0:
                if _body_delta[0] is None:
                    dlt=np.zeros_like(pos)
                    for ti,t in enumerate(pr['targets']):
                        dd=dec(t['POSITION']).astype(np.float32)
                        if dd.dtype==np.int16 or np.abs(dd).max()>2: dd=dd/32767.0
                        dlt+= (AU_PEAK[ti]*env)*dd
                    _body_delta[0]=dlt
                pos=pos+_body_delta[0]
            else:
                dd=dec(pr['targets'][0]['POSITION']).astype(np.float32)
                pos=pos+env*dd
        nrm = dec(at['NORMAL']).astype(np.float32)
        if np.abs(nrm).max() > 1.5: nrm /= 127.0
        mat0 = g['materials'][pr['material']]['pbrMetallicRoughness']
        if 'TANGENT' in at and 'baseColorFactor' not in mat0:
            tan = dec(at['TANGENT']).astype(np.float32); tan[:, :3] /= 127.0
            uv = dec(at['TEXCOORD_0']).astype(np.float32)
            col = np.zeros((len(pos), 3), np.float32); rgh = np.full(len(pos), 0.4, np.float32)
        else:
            tan = np.tile(np.array([0, 0, 1, 1], np.float32), (len(pos), 1))
            uv = np.full((len(pos), 2), -1, np.float32)
            mat = mat0
            base_col = [1.0,0.0,1.0] if (magenta and (mi in (1,2,4) or pi==1)) else mat['baseColorFactor'][:3]
            col = np.tile(np.array(base_col, np.float32), (len(pos), 1))
            rgh = np.full(len(pos), mat.get('roughnessFactor', 0.5), np.float32)
        jnt = dec(at['JOINTS_0']).astype(np.uint8)
        wgt = dec(at['WEIGHTS_0']).astype(np.float32)
        if wgt.max() > 1.5: wgt /= 255.0
        ws = wgt.sum(1, keepdims=True); wgt = wgt / np.maximum(ws, 1e-6)
        idx = dec(pr['indices']).astype(np.uint32).reshape(-1, 3)
        print(mesh['name'], len(pos), "verts", len(idx), "tris", "wsum", float(ws.min()), float(ws.max()))
        POS.append(pos); NRM.append(nrm); TAN.append(tan); UV.append(uv); COL.append(col)
        RGH.append(rgh); JNT.append(jnt); WGT.append(wgt); IDX.append(idx + base); base += len(pos)
    V = np.vstack(POS); F = np.vstack(IDX)
    with open(path, 'wb') as fh:
        fh.write(struct.pack('<ii', len(V), len(F)))
        for a in [V, np.vstack(NRM), np.vstack(TAN), np.vstack(UV), np.vstack(COL),
                  np.concatenate(RGH), np.vstack(WGT)]:
            fh.write(np.ascontiguousarray(a, np.float32).tobytes())
        fh.write(np.vstack(JNT).tobytes())
        fh.write(F.astype(np.uint32).tobytes())
    print("static", len(V), "verts", len(F), "tris", os.path.getsize(path)//2**20, "MB")

# ---------- animation sampling ----------
def qmat(q):
    x, y, z, w = q / np.linalg.norm(q)
    return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)],
                     [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)],
                     [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
def qmul(a, b):
    ax, ay, az, aw = a; bx, by, bz, bw = b
    return np.array([aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx,
                     aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz])
def slerp(q0, q1, t):
    q0 = q0/np.linalg.norm(q0); q1 = q1/np.linalg.norm(q1); dot = (q0*q1).sum()
    if dot < 0: q1 = -q1; dot = -dot
    if dot > 0.9995:
        q = q0 + t*(q1-q0); return q/np.linalg.norm(q)
    th = math.acos(min(1, dot))
    return (math.sin((1-t)*th)*q0 + math.sin(t*th)*q1)/math.sin(th)

ANIMS = {a['name']: a for a in g['animations']}
_chan_cache = {}
def sample(anim_name, t):
    if anim_name not in _chan_cache:
        chans = []
        for c in ANIMS[anim_name]['channels']:
            s = ANIMS[anim_name]['samplers'][c['sampler']]
            chans.append((g['nodes'][c['target']['node']]['name'],
                          dec(s['input']).ravel().astype(float),
                          dec(s['output']).astype(float)))
        _chan_cache[anim_name] = chans
    out = {}
    for name, times, vals in _chan_cache[anim_name]:
        if len(times) == 1 or t <= times[0]: q = vals[0]
        elif t >= times[-1]: q = vals[-1]
        else:
            i = int(np.searchsorted(times, t)) - 1
            q = slerp(vals[i], vals[i+1], (t-times[i])/(times[i+1]-times[i]))
        if vals.shape[1]==4: out[name] = q
    return out

SWAP = {}
for a, b in [('shoulder_L','shoulder_R'), ('upperArm_L','upperArm_R'), ('forearm_L','forearm_R'),
             ('hand_L','hand_R'), ('thigh_L','thigh_R'), ('shin_L','shin_R'),
             ('foot_L','foot_R'), ('toe_L','toe_R')]:
    SWAP[a] = b; SWAP[b] = a
STANCE_T = 128/60.0
root_t = np.array(json.load(open(os.path.expanduser("~/workspace/western-heart/rin-kunimitsu-rig/src/stance.json")))["root_t"], float)

POSE='stance'; JAWDEG=[0.0]; JAWTRANS=[None]
def qz_(deg):
    r=math.radians(deg)/2; return np.array([0,0,math.sin(r),math.cos(r)])
def qy_(deg):
    r=math.radians(deg)/2; return np.array([0,math.sin(r),0,math.cos(r)])
def qx_(deg):
    r=math.radians(deg)/2; return np.array([math.sin(r),0,0,math.cos(r)])
def pose_rots(t):
    if POSE=='extreme':
        e=JAWDEG[0]/52.0
        return {'jaw':qz_(-JAWDEG[0]),'mouthCorner_L':qz_(12*e),'mouthCorner_R':qz_(-12*e),
                'tongue':qy_(-18*e),'tongueTip':qy_(22*e),'head':qx_(8*e)}, np.zeros(3)
    if POSE=='smile':
        return {n:np.array(q,float) for n,q in sample('creepy_smile',t).items() if len(q)==4}, np.zeros(3)
    rots={}
    for name,q in sample('kunimitsu_stance',t).items():
        if len(q)==4: rots[name]=np.array(q,float)
    creepy=sample('creepy_smile',t/STANCE_T*3.0)
    for name,q in creepy.items():
        if name=='head' and name in rots: rots[name]=qmul(rots[name],q)
        else: rots[name]=q
    f=t*60.0; i=int(math.floor(f))%128; fr=f-math.floor(f)
    rt=root_t[i]*(1-fr)+root_t[(i+1)%128]*fr
    return rots, np.array([rt[2],rt[1]-1.15,-rt[0]])*0.43

parent = {}
for i, n in enumerate(g['nodes']):
    for c in n.get('children', []): parent[c] = i
IBM = dec(g['skins'][0]['inverseBindMatrices']).astype(float)  # 73x16 column-major
JOINT_NODES = g['skins'][0]['joints']

def joint_matrices(t):
    rots, root_off = pose_rots(t)
    world = {}
    def rec(i):
        if i in world: return world[i]
        n = g['nodes'][i]
        R = qmat(rots[n['name']]) if n['name'] in rots else np.eye(3)
        tr = np.array(n.get('translation', [0, 0, 0]), float)
        if n['name']=='jaw' and JAWTRANS[0] is not None: tr=np.array(JAWTRANS[0],float)
        if n['name'] == 'hips': tr = hips_tr(t_global) if False else tr + root_off
        if i in parent:
            Rp, tp = rec(parent[i]); Rw, tw = Rp @ R, tp + Rp @ tr
        else:
            Rw, tw = R, tr
        world[i] = (Rw, tw); return world[i]
    for i in range(len(g['nodes'])): rec(i)
    mats = np.zeros((len(JOINT_NODES), 12), np.float32)
    for k, ji in enumerate(JOINT_NODES):
        Rw, tw = world[ji]
        ibm = IBM[k].reshape(4, 4).T  # column-major -> row-major matrix
        M = np.eye(4); M[:3, :3] = Rw; M[:3, 3] = tw
        S = M @ ibm
        mats[k, :9] = S[:3, :3].ravel(); mats[k, 9:] = S[:3, 3]
    return mats

# ---------- C renderer (adapted from rin-v6-tripo rast_pbr) ----------
C_SRC = r'''
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
static float *BASE,*ORM,*NRM; static int TW=1024;
static void samp(float*T,float u,float v,float*out){
 u=u-floorf(u); v=v-floorf(v);
 float x=u*(TW-1),y=v*(TW-1); int x0=x,y0=y; float fx=x-x0,fy=y-y0;
 int x1=(x0+1)%TW,y1=(y0+1)%TW;
 for(int k=0;k<3;k++){float a=T[(y0*TW+x0)*3+k],b=T[(y0*TW+x1)*3+k],c=T[(y1*TW+x0)*3+k],d=T[(y1*TW+x1)*3+k];
  out[k]=(a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy;}}
static float aces(float x){return fminf(1,fmaxf(0,x*(2.51f*x+0.03f)/(x*(2.43f*x+0.59f)+0.14f)));}
/* args: static.bin joints.bin outprefix W H nframes scale cz cy yawdeg bgR bgG bgB texbase texorm texnrm */
int main(int argc,char**argv){
 FILE*f=fopen(argv[1],"rb"); int nv,nt; fread(&nv,4,1,f); fread(&nt,4,1,f);
 float*pos=malloc((size_t)nv*12); float*nrm=malloc((size_t)nv*12); float*tan=malloc((size_t)nv*16);
 float*uv=malloc((size_t)nv*8); float*col=malloc((size_t)nv*12); float*rgh=malloc((size_t)nv*4);
 float*wgt=malloc((size_t)nv*16); unsigned char*jnt=malloc((size_t)nv*4);
 unsigned int*idx=malloc((size_t)nt*12);
 fread(pos,4,(size_t)nv*3,f);fread(nrm,4,(size_t)nv*3,f);fread(tan,4,(size_t)nv*4,f);
 fread(uv,4,(size_t)nv*2,f);fread(col,4,(size_t)nv*3,f);fread(rgh,4,nv,f);
 fread(wgt,4,(size_t)nv*4,f);fread(jnt,1,(size_t)nv*4,f);fread(idx,4,(size_t)nt*3,f);fclose(f);
 int W=atoi(argv[4]),H=atoi(argv[5]),NF=atoi(argv[6]);
 float scale=atof(argv[7]),cz=atof(argv[8]),cy=atof(argv[9]),yaw=atof(argv[10])*3.14159265f/180.0f;
 int bgR=atoi(argv[11]),bgG=atoi(argv[12]),bgB=atoi(argv[13]);
 BASE=malloc((size_t)TW*TW*12);ORM=malloc((size_t)TW*TW*12);NRM=malloc((size_t)TW*TW*12);
 FILE*t; t=fopen(argv[14],"rb");fread(BASE,4,(size_t)TW*TW*3,t);fclose(t);
 t=fopen(argv[15],"rb");fread(ORM,4,(size_t)TW*TW*3,t);fclose(t);
 t=fopen(argv[16],"rb");fread(NRM,4,(size_t)TW*TW*3,t);fclose(t);
 float*JM=malloc((size_t)NF*73*12*4);
 f=fopen(argv[2],"rb"); fread(JM,4,(size_t)NF*73*12,f); fclose(f);
 float*xy=malloc((size_t)nv*8); float*dep=malloc((size_t)nv*4);
 float*sn=malloc((size_t)nv*12); float*st=malloc((size_t)nv*16);
 unsigned char*img=malloc((size_t)W*H*3); float*zb=malloc((size_t)W*H*4);
 float cyaw=cosf(yaw),syaw=sinf(yaw); float pitch=(argc>17?atof(argv[17]):0)*3.14159265f/180.0f; float cp=cosf(pitch),sp=sinf(pitch);
 float L[3]={0.85,0.45,0.30}; float ll=sqrtf(L[0]*L[0]+L[1]*L[1]+L[2]*L[2]); L[0]/=ll;L[1]/=ll;L[2]/=ll;
 float V[3]={1,0.12,0}; ll=sqrtf(V[0]*V[0]+V[1]*V[1]+V[2]*V[2]); V[0]/=ll;V[1]/=ll;V[2]/=ll;
 for(int fr=0;fr<NF;fr++){
  float*jm=JM+(size_t)fr*73*12;
  #pragma omp parallel for schedule(static)
  for(int i=0;i<nv;i++){
   float px=pos[i*3],py=pos[i*3+1],pz=pos[i*3+2];
   float ox=0,oy=0,oz=0,nx=0,ny=0,nz=0,tx=0,ty=0,tz=0;
   for(int k=0;k<4;k++){ float w=wgt[i*4+k]; if(w<1e-5f)continue;
    float*m=jm+jnt[i*4+k]*12;
    ox+=w*(m[0]*px+m[1]*py+m[2]*pz+m[9]);
    oy+=w*(m[3]*px+m[4]*py+m[5]*pz+m[10]);
    oz+=w*(m[6]*px+m[7]*py+m[8]*pz+m[11]);
    float vx=nrm[i*3],vy=nrm[i*3+1],vz=nrm[i*3+2];
    nx+=w*(m[0]*vx+m[1]*vy+m[2]*vz); ny+=w*(m[3]*vx+m[4]*vy+m[5]*vz); nz+=w*(m[6]*vx+m[7]*vy+m[8]*vz);
    vx=tan[i*4];vy=tan[i*4+1];vz=tan[i*4+2];
    tx+=w*(m[0]*vx+m[1]*vy+m[2]*vz); ty+=w*(m[3]*vx+m[4]*vy+m[5]*vz); tz+=w*(m[6]*vx+m[7]*vy+m[8]*vz);
   }
   /* yaw about Y: camera coords, depth=+x toward camera, screen right=+z */
   float rx0=ox*cyaw+oz*syaw, rz=-ox*syaw+oz*cyaw;
   float rx=rx0*cp-(oy-0.30f)*sp; float sy=(oy-0.30f)*cp+rx0*sp+0.30f;
   xy[i*2]=W/2.0f+(rz-cz)*scale; xy[i*2+1]=H/2.0f-(sy-cy)*scale; dep[i]=rx;
   float nnx=nx*cyaw+nz*syaw;
   sn[i*3]=nnx*cp-ny*sp; sn[i*3+1]=ny*cp+nnx*sp; sn[i*3+2]=-nx*syaw+nz*cyaw;
   st[i*3]=tx*cyaw+tz*syaw; st[i*3+1]=ty; st[i*3+2]=-tx*syaw+tz*cyaw; st[i*4+3]=tan[i*4+3];
  }
  for(size_t i=0;i<(size_t)W*H;i++){zb[i]=-1e9;img[i*3]=bgR;img[i*3+1]=bgG;img[i*3+2]=bgB;}
  for(int tr=0;tr<nt;tr++){
   int id[3]={idx[tr*3],idx[tr*3+1],idx[tr*3+2]};
   float x[3],y[3]; for(int k=0;k<3;k++){x[k]=xy[id[k]*2];y[k]=xy[id[k]*2+1];}
   float d=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2]); if(fabsf(d)<1e-9)continue;
   int minx=fmaxf(0,floorf(fminf(x[0],fminf(x[1],x[2])))),maxx=fminf(W-1,ceilf(fmaxf(x[0],fmaxf(x[1],x[2]))));
   int miny=fmaxf(0,floorf(fminf(y[0],fminf(y[1],y[2])))),maxy=fminf(H-1,ceilf(fmaxf(y[0],fmaxf(y[1],y[2]))));
   if(minx>maxx||miny>maxy)continue;
   for(int py=miny;py<=maxy;py++)for(int px=minx;px<=maxx;px++){
    float w0=((y[1]-y[2])*(px-x[2])+(x[2]-x[1])*(py-y[2]))/d;
    float w1=((y[2]-y[0])*(px-x[2])+(x[0]-x[2])*(py-y[2]))/d; float w2=1-w0-w1;
    if(w0<-0.001||w1<-0.001||w2<-0.001)continue;
    float w[3]={w0,w1,w2};
    float z=0; for(int k=0;k<3;k++)z+=w[k]*dep[id[k]];
    size_t o=(size_t)py*W+px; if(z<=zb[o])continue;
    float u=0,v=0,N[3]={0,0,0},T[3]={0,0,0},tw=0,C[3]={0,0,0},rough=0;
    for(int k=0;k<3;k++){int i=id[k];u+=w[k]*uv[i*2];v+=w[k]*uv[i*2+1];
     for(int j=0;j<3;j++){N[j]+=w[k]*sn[i*3+j];T[j]+=w[k]*st[i*4+j];C[j]+=w[k]*col[i*3+j];}
     tw+=w[k]*st[i*4+3];rough+=w[k]*rgh[i];}
    float alb[3],orm[3],nm[3]; float metal=0;
    if(u<-0.5){alb[0]=C[0];alb[1]=C[1];alb[2]=C[2];}
    else{
     samp(BASE,u,v,alb); samp(ORM,u,v,orm); samp(NRM,u,v,nm);
     rough=orm[1]; metal=orm[2];
     float nl=sqrtf(N[0]*N[0]+N[1]*N[1]+N[2]*N[2])+1e-9; for(int j=0;j<3;j++)N[j]/=nl;
     float dt=T[0]*N[0]+T[1]*N[1]+T[2]*N[2]; for(int j=0;j<3;j++)T[j]-=dt*N[j];
     float tl=sqrtf(T[0]*T[0]+T[1]*T[1]+T[2]*T[2])+1e-9; for(int j=0;j<3;j++)T[j]/=tl;
     float Bt[3]={ (N[1]*T[2]-N[2]*T[1])*tw,(N[2]*T[0]-N[0]*T[2])*tw,(N[0]*T[1]-N[1]*T[0])*tw };
     float tn[3]={(nm[0]*2-1)*0.45f,(nm[1]*2-1)*0.45f,nm[2]*2-1};
     float NN[3]; for(int j=0;j<3;j++)NN[j]=T[j]*tn[0]+Bt[j]*tn[1]+N[j]*tn[2];
     nl=sqrtf(NN[0]*NN[0]+NN[1]*NN[1]+NN[2]*NN[2])+1e-9; for(int j=0;j<3;j++)N[j]=NN[j]/nl;
    }
    float nl=sqrtf(N[0]*N[0]+N[1]*N[1]+N[2]*N[2])+1e-9; for(int j=0;j<3;j++)N[j]/=nl;
    float ndl=fmaxf(0,N[0]*L[0]+N[1]*L[1]+N[2]*L[2]);
    float ndv=fmaxf(0.001,N[0]*V[0]+N[1]*V[1]+N[2]*V[2]);
    float Hv[3]={L[0]+V[0],L[1]+V[1],L[2]+V[2]}; float hl=sqrtf(Hv[0]*Hv[0]+Hv[1]*Hv[1]+Hv[2]*Hv[2]);
    for(int j=0;j<3;j++)Hv[j]/=hl;
    float ndh=fmaxf(0,N[0]*Hv[0]+N[1]*Hv[1]+N[2]*Hv[2]);
    float a=fmaxf(rough,0.03f); a*=a; float a2=a*a;
    float ggx=a2/(3.14159f*powf(ndh*ndh*(a2-1)+1,2));
    float fres=0.04f+0.96f*powf(1-ndv,5);
    float spec=ggx*fres/(4*ndv+0.001f)*ndl;
    float env=0.95f+0.18f*N[1];
    zb[o]=z;
    for(int j=0;j<3;j++){
     float lin=alb[j]*(env+0.85f*ndl)*(1-metal*0.85f)+spec*(metal>0.5?alb[j]:1.0f)*0.55f;
     float tm=aces(lin*0.95f);
     float sr=tm<=0.0031308f?tm*12.92f:1.055f*powf(tm,1/2.4f)-0.055f;
     img[o*3+j]=(unsigned char)(fminf(1,fmaxf(0,sr))*255);
    }
   }
  }
  char fn[512]; snprintf(fn,sizeof fn,"%s%03d.rgb",argv[3],fr);
  FILE*out=fopen(fn,"wb");fwrite(img,1,(size_t)W*H*3,out);fclose(out);
  fprintf(stderr,"frame %d done\n",fr);
 }
 return 0;
}'''

def compile_c():
    src = f"{SCR}/rast_anim.c"; exe = f"{SCR}/rast_anim"
    open(src, 'w').write(C_SRC)
    subprocess.run(['gcc', '-O3', '-fopenmp', '-o', exe, src, '-lm'], check=True)
    return exe

BG = (18, 18, 24)
def render_frames(times, W, H, scale, cz, cy, yaw, tag, pitch=0, static='static.bin'):
    jm = np.stack([joint_matrices(t) for t in times]).astype(np.float32)
    jm.tofile(f"{SCR}/joints_{tag}.bin")
    exe = compile_c()
    cmd = [exe, f"{SCR}/{static}", f"{SCR}/joints_{tag}.bin", f"{SCR}/{tag}_",
           str(W), str(H), str(len(times)), str(scale), str(cz), str(cy), str(yaw),
           str(BG[0]), str(BG[1]), str(BG[2]),
           f"{B}/gen/pbr_base.bin", f"{B}/gen/pbr_orm.bin", f"{B}/gen/pbr_nrm.bin", str(pitch)]
    print(' '.join(cmd)); subprocess.run(cmd, check=True)
    return [Image.fromarray(np.frombuffer(open(f"{SCR}/{tag}_{i:03d}.rgb", 'rb').read(),
            np.uint8).reshape(H, W, 3).copy()) for i in range(len(times))]

def composite_bg(img, floor_y_frac=0.925):
    """Replace flat BG with dark gradient + floor shadow ellipse."""
    W, H = img.size
    a = np.asarray(img).astype(np.int16)
    mask = (np.abs(a - np.array(BG)).max(2) < 3)
    yy = np.linspace(0, 1, H)[:, None]
    bg = np.zeros((H, W, 3), np.float32)
    bg[:] = np.array([26, 26, 34]) * (1 - yy[..., None]) + np.array([10, 10, 14]) * yy[..., None]
    # floor glow/shadow ellipse centered under character
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    fy = H * floor_y_frac
    ell = ((X - W*0.52)/(W*0.34))**2 + ((Y - fy)/(H*0.028))**2
    bg *= (1 - 0.55*np.exp(-ell*2.2))[..., None]
    bg += (np.exp(-ell*1.2)*14)[..., None] * np.array([0.7, 0.8, 1.0])
    out = np.where(mask[..., None], bg, a.astype(np.float32))
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def label(img, lines, pos='bottom'):
    W, H = img.size; d = ImageDraw.Draw(img, 'RGBA')
    fs = max(13, W//34)
    fonts = [ImageFont.truetype(FONT if i == 0 else FONT_R, fs if i == 0 else int(fs*0.82))
             for i in range(len(lines))]
    th = sum(f.size + 6 for f in fonts) + 14
    y0 = H - th if pos == 'bottom' else 0
    d.rectangle([0, y0, W, y0+th], fill=(8, 8, 12, 205))
    y = y0 + 8
    for f, s in zip(fonts, lines):
        d.text((14, y), s, font=f, fill=(240, 240, 245)); y += f.size + 6
    return img

if __name__ == '__main__':
    build_static()
    mode = sys.argv[1] if len(sys.argv) > 1 else 'test'
    if mode=='proof': pass
    if mode == 'test':
        times = [0.0, STANCE_T*1.6/3.0, STANCE_T*0.75]
        frames = render_frames(times, 480, 640, 610, 0.03, -0.04, -28, 'test')
        sheet = Image.new('RGB', (480*3, 640), (0, 0, 0))
        for i, fr in enumerate(frames):
            sheet.paste(composite_bg(fr), (480*i, 0))
        sheet.save(f"{SCR}/test_sheet.png"); print("saved test_sheet")
    elif mode == 'full':
        NF = 32
        times = [STANCE_T * i / NF for i in range(NF)]
        # render 2x, downscale for AA
        frames = render_frames(times, 1080, 1440, 1240, -0.06, -0.07, 15, 'full')
        gif_frames = []
        for fr in frames:
            im = composite_bg(fr, 0.87).resize((540, 720), Image.LANCZOS)
            im = label(im, ["RIN — KUNIMITSU STANCE + CREEPY SMILE",
                            "kunimitsu_stance + creepy_smile · 73 joints",
                            "software render, not in-engine — Muse Cape"])
            gif_frames.append(im)
        gif_frames[0].save(f"{PROOF}/rin-kunimitsu-{TAG}-animated.gif", save_all=True,
                           append_images=gif_frames[1:], duration=73, loop=0, optimize=True)
        print("saved gif", os.path.getsize(f"{PROOF}/rin-kunimitsu-{TAG}-animated.gif")//1024, "KB")
        # mp4 too
        for i, im in enumerate(gif_frames):
            im.save(f"{SCR}/mp4_{i:03d}.png")
        subprocess.run(['ffmpeg', '-y', '-framerate', '15', '-i', f"{SCR}/mp4_%03d.png",
                        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18',
                        f"{PROOF}/rin-kunimitsu-{TAG}-animated.mp4"], check=True,
                       capture_output=True)
        print("saved mp4", os.path.getsize(f"{PROOF}/rin-kunimitsu-{TAG}-animated.mp4")//1024, "KB")
        # poster: jaw-peak frame, full res + face inset
        peak = int(round(NF * 1.6/3.0)) % NF
        poster = composite_bg(frames[peak], 0.87).resize((810, 1080), Image.LANCZOS)
        # face inset: crop head region from full-res frame (upper center-right)
        fr = composite_bg(frames[peak], 0.87)
        W, H = fr.size
        crop = fr.crop((int(W*0.36), int(H*0.05), int(W*0.68), int(H*0.30)))
        crop = crop.resize((crop.width*1, crop.height*1), Image.LANCZOS)
        inset_w = 260; inset = crop.resize((inset_w, int(crop.height*inset_w/crop.width)), Image.LANCZOS)
        d = ImageDraw.Draw(poster)
        x0, y0 = 16, 16
        d.rectangle([x0-3, y0-3, x0+inset.width+3, y0+inset.height+22], fill=(8, 8, 12))
        poster.paste(inset, (x0, y0))
        d.text((x0+4, y0+inset.height+4), "face inset: jaw/tongue/corners",
               font=ImageFont.truetype(FONT_R, 15), fill=(220, 220, 228))
        poster = label(poster, ["RIN — KUNIMITSU STANCE + CREEPY SMILE (jaw peak)",
                                "kunimitsu_stance + creepy_smile · 73 joints · v16 combined GLB",
                                "software render, not in-engine — Muse Cape"])
        poster.save(f"{PROOF}/rin-kunimitsu-{TAG}-poster.png")
        print("saved poster peak frame", peak)

def proof_and_audit():
    global POSE
    POSE='extreme'
    panels=[]
    for jawdeg,env,yaw,lab,tag in [
        (0,0.0,0,"CLOSED","p_closed"),(20,0.35,0,"NORMAL OPEN 20deg","p_normal"),
        (52,1.0,0,"EXTREME 52deg FRONT: stretch, no tears/holes","p_extreme"),
        (52,1.0,-38,"EXTREME 52deg 3/4 cheek/corner stretch","p_cheek"),
        (52,1.0,90,"EXTREME SIDE jaw/neck stretch, head attached","p_side"),
        (52,1.0,180,"EXTREME BACK: no black clip, head attached","p_back")]:
        JAWDEG[0]=float(jawdeg)
        JAWTRANS[0]=[-0.01+0.014*env,0.0375-0.0115*env,0]
        build_static(env=env)
        img=render_frames([0.0],900,900,3600,0.0,0.30,yaw,tag,static=f'static_env{env:.3f}.bin')[0]
        panels.append((img,lab))
    sheet=Image.new('RGB',(1620,1860),(14,14,18)); d=ImageDraw.Draw(sheet)
    f=ImageFont.truetype(FONT,26); fr=ImageFont.truetype(FONT_R,20)
    d.text((14,6),"RIN v21 — EXTREME-WIDE CREEPY JAW: harmonic weights + PSD corrective (software render, not in-engine)",font=f,fill=(245,245,248))
    pos=[(0,40),(810,40),(0,650),(810,650),(0,1260),(810,1260)]
    for (img,lab),(px,py) in zip(panels,pos):
        sheet.paste(img.resize((810,570),Image.LANCZOS),(px,py))
        d.rectangle([px,py,px+810,py+30],fill=(8,8,12))
        d.text((px+8,py+4),lab,font=fr,fill=(240,240,245))
    sheet.save(f"{PROOF}/rin-jaw-extreme-v21-proof.png"); print("saved proof",sheet.size)
    if os.environ.get('SKIP_GIF'): return
    # gif: jaw 0->52->0
    frames=[]
    NF=10
    for i in range(NF):
        e=math.sin(math.pi*i/(NF-1)); jawdeg=52*e
        JAWDEG[0]=jawdeg; JAWTRANS[0]=[-0.01+0.014*e,0.0375-0.0115*e,0]
        build_static(env=round(e,3))
        img=render_frames([0.0],640,640,2600,0.0,0.30,-25,f'g{i}',static=f'static_env{round(e,3):.3f}.bin')[0]
        img=label(composite_bg(img),[f"RIN EXTREME JAW {jawdeg:.0f}deg","harmonic weights + corrective morph","software render, not in-engine — Muse Cape"])
        frames.append(img)
    frames[0].save(f"{PROOF}/rin-jaw-extreme-v21.gif",save_all=True,append_images=frames[1:],duration=140,loop=0,optimize=True)
    print("saved gif",os.path.getsize(f"{PROOF}/rin-jaw-extreme-v21.gif")//1024,"KB")

if len(sys.argv)>1 and sys.argv[1]=='proof': proof_and_audit()
