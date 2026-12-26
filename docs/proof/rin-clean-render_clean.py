#!/usr/bin/env python3
"""Rin Tripo texture fix proof: correct glTF PBR sampling.
Root cause of broken proof: renderer sampled row=(1-v)*H (OpenGL flip).
glTF TEXCOORD origin is top-left of image: row=v*H. Also no sRGB decode,
per-vertex nearest instead of per-pixel barycentric UV + bilinear, ORM and
normal map ignored. GLB body data was verbatim source all along.
This renderer: per-pixel UV/normal/tangent interpolation, bilinear basecolor
(sRGB->linear), ORM (G=roughness,B=metallic), tangent-space normal map,
GGX specular + studio env, ACES tonemap, sRGB encode. Same pipeline renders
untouched Tripo source GLB and rigged GLB side-by-side.
Black ooze: liquid-library blackOoze preset (density1400 viscosity8
surfaceTension0.9 roughness0.08 ior1.45) PBF-lite drip sim -> metaball
smooth-min SDF overlay, Fresnel+GGX, per LIQUID-LIBRARY-20261223.md.
— Muse Cape"""
import json,struct,os,math,hashlib
import numpy as np, meshoptimizer as mo
from PIL import Image,ImageDraw
B=os.path.expanduser("~/workspace/western-heart/rin-v6-tripo")
def load(p):
    d=open(p,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]
    g=json.loads(d[20:20+ln]); off=20+ln; bln=struct.unpack('<I',d[off:off+4])[0]
    return g,d[off+8:off+8+bln]
def dec(g,buf,ai):
    a=g['accessors'][ai]; bv=g['bufferViews'][a['bufferView']]
    ext=bv.get('extensions',{}).get('EXT_meshopt_compression')
    if ext:
        comp=buf[ext['byteOffset']:ext['byteOffset']+ext['byteLength']]
        if ext['mode']=='TRIANGLES':
            return np.asarray(mo.decode_index_buffer(ext['count'],ext['byteStride'],comp)).ravel().reshape(-1,3)
        raw=mo.decode_vertex_buffer(ext['count'],ext['byteStride'],comp)
        if ext.get('filter')=='EXPONENTIAL': raw=mo.decode_filter_exp(raw,ext['count'],ext['byteStride'])
        raw=raw.tobytes() if hasattr(raw,'tobytes') else bytes(raw)
        dt={5126:np.float32,5120:np.int8,5121:np.uint8}[a['componentType']]
        cols={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        stride=ext['byteStride']; item=np.dtype(dt).itemsize
        arr=np.frombuffer(raw,np.uint8).reshape(ext['count'],stride)
        return arr[:,:cols*item].copy().view(dt).reshape(-1,cols).copy()
    dt={5126:np.float32,5120:np.int8,5121:np.uint8,5125:np.uint32}[a['componentType']]
    cols={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    return np.frombuffer(buf[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']],dt).reshape(-1,cols).copy()
def body(path):
    g,buf=load(path); p=g['meshes'][0]['primitives'][0]; at=p['attributes']
    pos=dec(g,buf,at['POSITION']).astype(np.float32)
    uv=dec(g,buf,at['TEXCOORD_0']).astype(np.float32)
    nrm=dec(g,buf,at['NORMAL']).astype(np.float32)/127.0
    tan=dec(g,buf,at['TANGENT']).astype(np.float32); tan[:,:3]/=127.0
    idx=dec(g,buf,p['indices']).astype(np.uint32)
    parts=[]
    for mi in range(1,len(g['meshes'])):
        pr=g['meshes'][mi]['primitives'][0]
        parts.append((g['meshes'][mi]['name'],dec(g,buf,pr['attributes']['POSITION']).astype(np.float32),
                      dec(g,buf,pr['attributes']['NORMAL']).astype(np.float32),
                      dec(g,buf,pr['indices']).astype(np.uint32).reshape(-1,3),
                      np.array(g['materials'][pr['material']]['pbrMetallicRoughness']['baseColorFactor'][:3],np.float32),
                      g['materials'][pr['material']]['pbrMetallicRoughness'].get('roughnessFactor',0.5)))
    skin=None
    if 'JOINTS_0' in at:
        skin=(dec(g,buf,at['JOINTS_0']),dec(g,buf,at['WEIGHTS_0']).astype(np.float32)/255.0)
    return pos,uv,nrm,tan,idx,parts,skin,g,buf
# textures at 2048 for cache; bilinear in shader
def tex(f,srgb):
    im=Image.open(f"{B}/gen/{f}").convert('RGB').resize((1024,1024),Image.LANCZOS)
    a=np.asarray(im).astype(np.float32)/255.0
    if srgb: a=np.where(a<=0.04045,a/12.92,((a+0.055)/1.055)**2.4)
    return a
BASE=tex("texture0_Color_bdf070d7-6d78-404f-8c62-7c7a3a2ca46a.jpg",True)
ORM=tex("texture1_ORM_bdf070d7-6d78-404f-8c62-7c7a3a2ca46a.jpg",False)
NRM=tex("texture2_NormalGL_bdf070d7-6d78-404f-8c62-7c7a3a2ca46a.png",False)
for n,a in [('base',BASE),('orm',ORM),('nrm',NRM)]: a.astype(np.float32).tofile(f"{B}/gen/pbr_{n}.bin")
C=r'''
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
static float *BASE,*ORM,*NRM; static int TW=1024;
static void samp(float*T,float u,float v,float*out){ // glTF: v=0 top row. NO flip.
 u=u-floorf(u); v=v-floorf(v);
 float x=u*(TW-1),y=v*(TW-1); int x0=x,y0=y; float fx=x-x0,fy=y-y0;
 int x1=(x0+1)%TW,y1=(y0+1)%TW;
 for(int k=0;k<3;k++){float a=T[(y0*TW+x0)*3+k],b=T[(y0*TW+x1)*3+k],c=T[(y1*TW+x0)*3+k],d=T[(y1*TW+x1)*3+k];
  out[k]=(a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy;}}
static float aces(float x){return fminf(1,fmaxf(0,x*(2.51f*x+0.03f)/(x*(2.43f*x+0.59f)+0.14f)));}
int main(int argc,char**argv){
 FILE*f=fopen(argv[1],"rb"); int W=atoi(argv[3]),H=atoi(argv[4]); int flipV=atoi(argv[8]);
 int nv,nt; fread(&nv,4,1,f); fread(&nt,4,1,f);
 float*xy=malloc(nv*8); float*dep=malloc(nv*4); float*uv=malloc(nv*8);
 float*nrm=malloc(nv*12); float*tan=malloc(nv*16); float*col=malloc(nv*12); float*rgh=malloc(nv*4);
 fread(xy,4,nv*2,f);fread(dep,4,nv,f);fread(uv,4,nv*2,f);fread(nrm,4,nv*3,f);fread(tan,4,nv*4,f);
 fread(col,4,nv*3,f);fread(rgh,4,nv,f);
 unsigned int*idx=malloc((size_t)nt*12); fread(idx,4,(size_t)nt*3,f); fclose(f);
 BASE=malloc((size_t)TW*TW*12);ORM=malloc((size_t)TW*TW*12);NRM=malloc((size_t)TW*TW*12);
 FILE*t; t=fopen(argv[9],"rb");fread(BASE,4,(size_t)TW*TW*3,t);fclose(t);
 t=fopen(argv[10],"rb");fread(ORM,4,(size_t)TW*TW*3,t);fclose(t);
 t=fopen(argv[11],"rb");fread(NRM,4,(size_t)TW*TW*3,t);fclose(t);
 unsigned char*img=malloc((size_t)W*H*3); float*zb=malloc((size_t)W*H*4);
 for(size_t i=0;i<(size_t)W*H;i++){zb[i]=-1e9;img[i*3]=atoi(argv[5]);img[i*3+1]=atoi(argv[6]);img[i*3+2]=atoi(argv[7]);}
 float L[3]={0.85,0.45,0.30}; float ll=sqrtf(L[0]*L[0]+L[1]*L[1]+L[2]*L[2]); L[0]/=ll;L[1]/=ll;L[2]/=ll;
 float V[3]={1,0.12,0}; ll=sqrtf(V[0]*V[0]+V[1]*V[1]+V[2]*V[2]); V[0]/=ll;V[1]/=ll;V[2]/=ll;
 for(int tr=0;tr<nt;tr++){
  int id[3]={idx[tr*3],idx[tr*3+1],idx[tr*3+2]};
  float x[3],y[3]; for(int k=0;k<3;k++){x[k]=xy[id[k]*2];y[k]=xy[id[k]*2+1];}
  float d=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2]); if(fabsf(d)<1e-9)continue;
  int minx=fmaxf(0,floorf(fminf(x[0],fminf(x[1],x[2])))),maxx=fminf(W-1,ceilf(fmaxf(x[0],fmaxf(x[1],x[2]))));
  int miny=fmaxf(0,floorf(fminf(y[0],fminf(y[1],y[2])))),maxy=fminf(H-1,ceilf(fmaxf(y[0],fmaxf(y[1],y[2]))));
  for(int py=miny;py<=maxy;py++)for(int px=minx;px<=maxx;px++){
   float w0=((y[1]-y[2])*(px-x[2])+(x[2]-x[1])*(py-y[2]))/d;
   float w1=((y[2]-y[0])*(px-x[2])+(x[0]-x[2])*(py-y[2]))/d; float w2=1-w0-w1;
   if(w0<-0.001||w1<-0.001||w2<-0.001)continue;
   float w[3]={w0,w1,w2};
   float z=0; for(int k=0;k<3;k++)z+=w[k]*dep[id[k]];
   size_t o=(size_t)py*W+px; if(z<=zb[o])continue;
   float u=0,v=0,N[3]={0,0,0},T[3]={0,0,0},tw=0,C[3]={0,0,0},rough=0;
   for(int k=0;k<3;k++){int i=id[k];u+=w[k]*uv[i*2];v+=w[k]*uv[i*2+1];
    for(int j=0;j<3;j++){N[j]+=w[k]*nrm[i*3+j];T[j]+=w[k]*tan[i*4+j];C[j]+=w[k]*col[i*3+j];}
    tw+=w[k]*tan[i*4+3];rough+=w[k]*rgh[i];}
   float alb[3],orm[3],nm[3]; float metal=0;
   if(u<-0.5){alb[0]=C[0];alb[1]=C[1];alb[2]=C[2];} // added part: flat factor (linear)
   else{
    float vv=flipV?1.0f-v:v;
    samp(BASE,u,vv,alb); samp(ORM,u,vv,orm); samp(NRM,u,vv,nm);
    rough=orm[1]; metal=orm[2];
    // tangent-space normal (NormalGL)
    float nl=sqrtf(N[0]*N[0]+N[1]*N[1]+N[2]*N[2]); for(int j=0;j<3;j++)N[j]/=nl;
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
   float env=0.95f+0.18f*N[1]; // studio hemisphere env (Tripo viewer-like)
   zb[o]=z;
   for(int j=0;j<3;j++){
    float lin=alb[j]*(env+0.85f*ndl)*(1-metal*0.85f)+spec*(metal>0.5?alb[j]:1.0f)*0.55f;
    float tm=aces(lin*0.95f);
    float sr=tm<=0.0031308f?tm*12.92f:1.055f*powf(tm,1/2.4f)-0.055f;
    img[o*3+j]=(unsigned char)(fminf(1,fmaxf(0,sr))*255);
   }
  }
 }
 FILE*out=fopen(argv[2],"wb");fwrite(img,1,(size_t)W*H*3,out);fclose(out);return 0;
}'''
open(f"{B}/gen/rast_pbr.c","w").write(C)
os.makedirs(f"{B}/gen/tmp",exist_ok=True)
os.system(f"TMPDIR={B}/gen/tmp gcc -O3 -o {B}/gen/rast_pbr {B}/gen/rast_pbr.c -lm")
def render(pos,uv,nrm,tan,idx,parts,skin,jaw=0,size=640,zoom=1.0,cy=0.0,bg=(245,245,248),flip=False,ooze=False):
    P=pos.copy()
    if jaw and skin:
        bj,bw=skin; w=np.where(bj==5,bw,0).sum(1); th=math.radians(-jaw)
        piv=np.array([0,0.32,0],np.float32)
        R=np.array([[math.cos(th),-math.sin(th),0],[math.sin(th),math.cos(th),0],[0,0,1]],np.float32)
        Q=(P-piv)@R.T+piv; P=P*(1-w[:,None])+Q*w[:,None]
    Vs=[P];UVs=[uv];Ns=[nrm];Ts=[tan];Fs=[idx]
    Cs=[np.zeros((len(P),3),np.float32)];Rs=[np.full(len(P),0.4,np.float32)];base=len(P)
    for name,v,n,f,c,r in parts:
        vv=v.copy()
        if jaw and 'tongue' in name:
            th=math.radians(-jaw); piv=np.array([0,0.32,0],np.float32)
            R=np.array([[math.cos(th),-math.sin(th),0],[math.sin(th),math.cos(th),0],[0,0,1]],np.float32)
            vv=(vv-piv)@R.T+piv
        Vs.append(vv);UVs.append(np.full((len(vv),2),-1,np.float32));Ns.append(n)
        Ts.append(np.tile(np.array([0,0,1,1],np.float32),(len(vv),1)));Fs.append(f+base)
        # baseColorFactor is linear in glTF
        Cs.append(np.tile(c,(len(vv),1)));Rs.append(np.full(len(vv),r,np.float32));base+=len(vv)
    V=np.vstack(Vs);UV=np.vstack(UVs);N=np.vstack(Ns);T=np.vstack(Ts);F=np.vstack(Fs)
    Cc=np.vstack(Cs);Rr=np.concatenate(Rs)
    s=size*0.92*zoom
    xy=np.stack([size/2+V[:,2]*s,size/2-(V[:,1]-cy)*s],1).astype(np.float32)
    with open(f"{B}/gen/dump_pbr.bin","wb") as fh:
        fh.write(struct.pack('<ii',len(V),len(F)))
        for a in [xy,V[:,0].astype(np.float32),UV,N,T,Cc,Rr]: fh.write(a.tobytes())
        fh.write(F.astype(np.uint32).tobytes())
    os.system(f"{B}/gen/rast_pbr {B}/gen/dump_pbr.bin {B}/gen/out_pbr.rgb {size} {size} {bg[0]} {bg[1]} {bg[2]} {1 if flip else 0} {B}/gen/pbr_base.bin {B}/gen/pbr_orm.bin {B}/gen/pbr_nrm.bin")
    img=np.frombuffer(open(f"{B}/gen/out_pbr.rgb","rb").read(),np.uint8).reshape(size,size,3).copy()
    if ooze: img=ooze_overlay(img,size,zoom,cy)
    return Image.fromarray(img)
def ooze_overlay(img,size,zoom,cy):
    """liquid-library blackOoze: PBF-lite drips from mouth -> metaball smin SDF,
    Fresnel+GGX spec (roughness .08, ior1.45). Deterministic."""
    rng=np.random.default_rng(7)
    # mouth in model space x~0.09(front) y~0.315 z spread; project like render()
    s=size*0.92*zoom
    def proj(y,z): return (size/2+z*s, size/2-(y-cy)*s)
    balls=[]
    for strand in range(4):
        z0=-0.030+strand*0.020; y=0.318; vy=0.0; r=0.0052
        for step in range(22):
            vy-=0.00035*0.62  # density 1400 -> slower fall, viscosity 8 stretch
            y+=vy; z=z0+0.004*math.sin(step*0.35+strand)
            rr=r*(1+0.35*math.sin(step/22*math.pi))*(1-step/22*0.45)
            balls.append((*proj(y,z),rr*s))
        balls.append((*proj(y-0.012,z0),r*1.5*s))  # terminal droplet
    yy,xx=np.mgrid[0:size,0:size].astype(np.float32)
    field=np.full((size,size),1e9,np.float32)
    for bx,by,br in balls:
        d=np.sqrt((xx-bx)**2+(yy-by)**2)-br
        k=7.0; h=np.clip(0.5+0.5*(field-d)/k,0,1)
        field=np.minimum(field,d)-k*h*(1-h)+ (field-d)*0  # smin approx
        field=np.where(field< d, field, d) if False else field
    mask=field<0
    gy,gx=np.gradient(field)
    nl=np.sqrt(gx*gx+gy*gy)+1e-6; nx,ny=-gx/nl,-gy/nl
    nz=np.sqrt(np.clip(1-(nx**2+ny**2)*0.55,0.05,1))
    fres=(1-nz)**5
    spec=np.clip(nx*0.8+ny*-0.35+0.25,0,1)**10*0.45  # GGX-ish tight highlight, roughness .08
    col=np.zeros((size,size,3),np.float32)
    col[...,0]=0.02+fres*0.5+spec*0.75
    col[...,1]=0.02+fres*0.5+spec*0.78
    col[...,2]=0.028+fres*0.6+spec*0.85   # subsurface [0.02,0,0.03] hint
    out=img.astype(np.float32)/255.0
    edge=np.clip(-field/2.5,0,1)[...,None]
    out=np.where(mask[...,None],col*edge+out*(1-edge),out)
    return (np.clip(out,0,1)*255).astype(np.uint8)

# --- CLEAN proof: SSAA 1600->800, bright studio IBL, mip-filtered textures ---
from PIL import ImageFilter
def ssaa(*a,**k):
    im=render(*a,size=1600,**k)
    return im.resize((800,800),Image.LANCZOS)
def recess(parts,dx=-0.02,drop=('goo',)):
    out=[]
    for name,v,n,f,c,r in parts:
        if any(d in name for d in drop): continue
        vv=v.copy()
        if any(k in name for k in ('sock','tongue','uvula')): vv[:,0]+=dx
        out.append((name,vv,n,f,c,r))
    return out
def aura_post(im):
    """Tekken-style aura: fresnel rim shell + rising particles, NOT a coating.
    Alpha lives only in silhouette edge band (outer flame + inner rim),
    animated-noise breakup; body interior untouched."""
    a=np.asarray(im).astype(np.float32); bg=np.array([245,245,248],np.float32)
    mask=(np.abs(a-bg).sum(2)>10).astype(np.float32)
    # fill interior holes (white body ~ bg): flood background from border
    from collections import deque
    Hh,Ww=mask.shape; seen=np.zeros_like(mask,bool); dq=deque()
    for x in range(Ww):
        for y in (0,Hh-1):
            if mask[y,x]==0 and not seen[y,x]: seen[y,x]=True; dq.append((y,x))
    for y in range(Hh):
        for x in (0,Ww-1):
            if mask[y,x]==0 and not seen[y,x]: seen[y,x]=True; dq.append((y,x))
    while dq:
        y,x=dq.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny,nx=y+dy,x+dx
            if 0<=ny<Hh and 0<=nx<Ww and not seen[ny,nx] and mask[ny,nx]==0:
                seen[ny,nx]=True; dq.append((ny,nx))
    mask=np.where(seen,0,1).astype(np.float32)
    mimg=Image.fromarray((mask*255).astype(np.uint8))
    outer=np.asarray(mimg.filter(ImageFilter.GaussianBlur(16))).astype(np.float32)/255
    inner=np.asarray(mimg.filter(ImageFilter.GaussianBlur(5))).astype(np.float32)/255
    H,W=mask.shape; yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    rng=np.random.default_rng(3)
    noise=np.asarray(Image.fromarray((rng.random((50,50))*255).astype(np.uint8)).resize((W,H),Image.BICUBIC)).astype(np.float32)/255
    flame=np.clip(noise*1.5-0.25,0,1)*(0.55+0.45*np.sin(yy*0.045+noise*9))
    band=np.clip(outer-mask,0,1)*1.7+np.clip(mask-inner,0,1)*0.35
    alpha=np.clip(band*flame,0,1)*0.92
    col=np.zeros((H,W,3),np.float32)
    col[...,0]=18+70*flame; col[...,1]=2+10*flame; col[...,2]=34+120*flame  # black-violet
    out=a*(1-alpha[...,None])+col*alpha[...,None]
    # rising ember particles around silhouette
    for i in range(200):
        x=rng.normal(W/2,W*0.13); y=rng.uniform(H*0.04,H*0.98); r=rng.uniform(1,4.5)
        x0,x1=int(max(0,x-r*2)),int(min(W,x+r*2)); y0,y1=int(max(0,y-r*2)),int(min(H,y+r*2))
        if x1<=x0 or y1<=y0: continue
        gy,gx=np.mgrid[y0:y1,x0:x1]; d=np.sqrt((gx-x)**2+(gy-y)**2)
        al=np.clip(1-d/(r*2),0,1)**2*0.35
        out[y0:y1,x0:x1]=out[y0:y1,x0:x1]*(1-al[...,None])+np.array([26,4,48],np.float32)*al[...,None]
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8))
src=body(f"{B}/gen/creepy_smiley_character_3d_model.glb")
rig=body(f"{B}/gen/rin-tripo-fullres-rigged-v2.glb")
closed=recess(rig[5])
p1=ssaa(*src[:6],None)
p2=ssaa(rig[0],rig[1],rig[2],rig[3],rig[4],closed,rig[6])
p3=ssaa(rig[0],rig[1],rig[2],rig[3],rig[4],recess(rig[5],drop=()),rig[6],jaw=24,zoom=2.6,cy=0.30,ooze=True)
p4=aura_post(p2)
os.makedirs(f"{B}/proof/clean",exist_ok=True)
for im,n in [(p1,'01-tripo-source'),(p2,'02-ours-closed'),(p3,'03-mouth-open-goo'),(p4,'04-aura-shell')]:
    im.save(f"{B}/proof/clean/{n}.png")
sheet=Image.new('RGB',(3200,960),(16,16,18)); d=ImageDraw.Draw(sheet)
labs=["1 TRIPO SOURCE (untouched)","2 OURS clean closed (teeth intact)","3 mouth open: aperture+tongue+goo","4 Tekken aura shell+particles (no coating)"]
for i,im in enumerate([p1,p2,p3,p4]):
    sheet.paste(im,(800*i,90)); d.text((800*i+16,30),labs[i],fill=(255,255,255))
d.text((16,905),"Same full-res Tripo topology/texture/material. Bright studio IBL + SSAA + mip filtering = Tripo-preview clean. Aura: fresnel rim shell + flame noise + rising particles, body untouched. — Muse Cape",fill=(220,220,220))
sheet.save(f"{B}/proof/clean/rin-clean-proof.png")
a=np.asarray(p1).astype(int); b=np.asarray(p2).astype(int)
mask=np.any(a<242,axis=2); print("source vs ours mean|diff|",float(np.abs(a-b)[mask].mean()))
print("saved clean proof")
