#!/usr/bin/env python3
"""Ooze 3D standard ON actual Rin Tripo model (v18 GLB, full-res render),
mouth+body SDF collision, anisotropic surface-net mesh, depth composite.
No voxel proxy body in frame. Software render, not in-engine. — Muse Cape"""
import os, sys, json, math, struct, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
rng = np.random.default_rng(11)
BASE = os.path.expanduser("~/workspace/western-heart")
OUT = f"{BASE}/rin-ooze-locked/proof"; os.makedirs(OUT, exist_ok=True)

# ---------- SDFs (bind pose, metres, x=span y=up z=front) ----------
def load_sdf(path):
    d = json.load(open(path + ".json")); raw = np.fromfile(path + ".bin", np.int8)
    n = int(np.prod(d['dims']))
    sdf = (raw[:n].astype(np.float32)/127*d['band']).reshape(d['dims'])
    mat = np.frombuffer(open(path + ".bin",'rb').read()[n:2*n], np.uint8).reshape(d['dims']) if os.path.getsize(path+".bin") >= 2*n else None
    return d, sdf, mat
bd, BSDF, _ = load_sdf(f"{BASE}/ooze-collision/push/game/assets/liquid/rin-skin-sdf")
md, MSDF, MMAT = load_sdf(f"{BASE}/ooze-mouth-collision/push/game/assets/liquid/rin-mouth-sdf")
def sample(sdf, d, p):
    g = (p - np.array(d['origin']))/d['voxel']
    return ndimage.map_coordinates(sdf, [g[:,0],g[:,1],g[:,2]], order=1, mode='nearest')
def grad(sdf, d, p):
    e = d['voxel']*1.5; gr = np.zeros_like(p)
    for i in range(3):
        pp=p.copy(); pp[:,i]+=e; pm=p.copy(); pm[:,i]-=e
        gr[:,i] = (sample(sdf,d,pp)-sample(sdf,d,pm))/(2*e)
    return gr/(np.linalg.norm(gr,axis=1,keepdims=True)+1e-9)
def mat_at(p):
    g = np.round((p-np.array(md['origin']))/md['voxel']).astype(int)
    ok = np.all((g>=0)&(g<np.array(md['dims'])),axis=1); out=np.full(len(p),-1)
    out[ok]=MMAT[g[ok,0],g[ok,1],g[ok,2]]; return out

MOUTH = np.array([0.0,0.645,0.190]); FLOOR=-0.966
HS=0.030
contacts={'body':0,'mouth':0,'teeth_slide':0,'tongue_stick':0,'cavity_stick':0,'lip_cling':0}
min_dist=[9.9]
def neighbours(p):
    from scipy.spatial import cKDTree
    pr=cKDTree(p).query_pairs(HS,output_type='ndarray')
    return pr if len(pr) else np.zeros((0,2),int)

def step(pos,vel,dt,emit):
    if emit:
        k=6
        sp=MOUTH+rng.normal(0,[0.048,0.007,0.003],(k,3))+np.stack([np.zeros(k),-np.linspace(0,0.055,k),np.linspace(0,0.014,k)],1)
        sv=rng.normal(0,[0.02,0.015,0.015],(k,3))+np.array([0,-0.16,0.02])
        pos=np.vstack([pos,sp]); vel=np.vstack([vel,sv])
    vel[:,1]-=9.8*dt
    pr=neighbours(pos)
    if len(pr):
        i,j=pr[:,0],pr[:,1]; delta=pos[i]-pos[j]; dist=np.linalg.norm(delta,axis=1)+1e-9
        m=dist<HS; i,j,delta,dist=i[m],j[m],delta[m],dist[m]
        dirv=delta/dist[:,None]; q=dist/HS
        f=np.where(q<0.55,(0.55-q)*90.0,-(q-0.55)*7.0)
        F=dirv*f[:,None]*dt; np.add.at(vel,i,F); np.add.at(vel,j,-F)
        w=(1-q)**2*0.035; dv=(vel[j]-vel[i])*w[:,None]
        np.add.at(vel,i,dv); np.add.at(vel,j,-dv)
    vel*=np.exp(-0.05*dt)
    sp=np.linalg.norm(vel,axis=1,keepdims=True); vel*=np.minimum(1,1.15/(sp+1e-9))
    pos=pos+vel*dt
    # mouth SDF first (teeth/tongue/cavity/lip, per-material stick/slide)
    dm=sample(MSDF,md,pos); near=(dm<0.009)&(np.linalg.norm(pos-MOUTH,axis=1)<0.22)
    if near.any():
        idx=np.where(near)[0]; nrm=grad(MSDF,md,pos[idx]); mats=mat_at(pos[idx])
        pos[idx]+=nrm*(0.009-dm[idx])[:,None]
        vn=np.sum(vel[idx]*nrm,axis=1,keepdims=True); vt=vel[idx]-vn*nrm
        damp=np.exp(-np.where(mats==0,1.5,np.where(mats==1,7.0,np.where(mats==2,10.0,4.0)))*dt)[:,None]
        vel[idx]=vt*damp
        contacts['mouth']+=len(idx)
        contacts['teeth_slide']+=int((mats==0).sum()); contacts['tongue_stick']+=int((mats==1).sum())
        contacts['cavity_stick']+=int((mats==2).sum()); contacts['lip_cling']+=int((mats==3).sum())
    # body skin SDF
    dist=sample(BSDF,bd,pos); pen=dist<0.007
    if pen.any():
        nrm=grad(BSDF,bd,pos[pen]); pos[pen]+=nrm*(0.007-dist[pen])[:,None]
        vn=np.sum(vel[pen]*nrm,axis=1,keepdims=True); vt=vel[pen]-vn*nrm
        vel[pen]=vt*np.exp(-1.2*dt)
        contacts['body']+=int(pen.sum())
    min_dist[0]=min(min_dist[0], float(sample(BSDF,bd,pos).min()))
    fl=pos[:,1]<FLOOR+0.009
    pos[fl,1]=FLOOR+0.009; vel[fl,1]=0; vel[fl,0]*=0.9; vel[fl,2]*=0.9
    return pos,vel

# ---------- surface reconstruction (anisotropic kernels + surface nets) ----------
G_ORG=np.array([-0.40,-0.55,-0.12]); G_VOX=0.010; G_DIMS=np.array([81,140,52])
def density(pos,vel):
    field=np.zeros(G_DIMS,np.float32); R=0.042; rad=int(np.ceil(R/G_VOX))
    offs=np.array([(a,b,c) for a in range(-rad,rad+1) for b in range(-rad,rad+1) for c in range(-rad,rad+1)],float)*G_VOX
    gpos=(pos-G_ORG)/G_VOX; base=np.floor(gpos).astype(int); speed=np.linalg.norm(vel,axis=1)
    for k in range(len(pos)):
        stretch=1.0+min(speed[k]*1.7,1.15)
        vdir=vel[k]/(speed[k]+1e-9) if speed[k]>0.05 else np.array([0,-1,0.])
        rel=offs-(pos[k]-(G_ORG+base[k]*G_VOX)); along=rel@vdir; perp=rel-along[:,None]*vdir
        r2=(along/stretch)**2+np.sum(perp**2,axis=1); w=np.maximum(0,1-r2/R**2)**3
        idx=base[k]+(offs/G_VOX).astype(int)
        ok=np.all((idx>=0)&(idx<G_DIMS),axis=1)&(w>0.002)
        np.add.at(field,(idx[ok,0],idx[ok,1],idx[ok,2]),w[ok].astype(np.float32))
    return field
def surface_nets(field,iso=7.0):
    s=field-iso; gradf=np.gradient(field)
    cell_id=-np.ones(np.array(field.shape)-1,np.int32); verts=[]; norms=[]; thick=[]
    cross={}
    for ax in range(3):
        a=np.moveaxis(s,ax,0); ch=(a[:-1]*a[1:]<=0)&(a[:-1]!=a[1:])
        for c in np.argwhere(ch):
            p=np.empty(3); p[ax]=c[0]; o=[i for i in range(3) if i!=ax]; p[o]=c[1:]
            pi=tuple(p.astype(int)); pj=tuple((p+np.eye(3)[ax]).astype(int))
            t=s[pi]/(s[pi]-s[pj]); cross[(ax,pi)]=G_ORG+(p+t*np.eye(3)[ax])*G_VOX
    cells=set()
    for (ax,p) in cross:
        for dlt in [(0,0,0),(-1,0,0),(0,-1,0),(0,0,-1),(-1,-1,0),(-1,0,-1),(0,-1,-1),(-1,-1,-1)]:
            c=tuple(np.array(p)+np.array(dlt))
            if all(0<=c[i]<field.shape[i]-1 for i in range(3)): cells.add(c)
    for c in cells:
        pts=[]
        for ax in range(3):
            for dlt in [(0,0,0),(-1,0,0),(0,-1,0),(0,0,-1)]:
                p=tuple(np.array(c)-np.array(dlt))
                if (ax,p) in cross: pts.append(cross[(ax,p)])
        if not pts: continue
        verts.append(np.mean(pts,axis=0)); cell_id[c]=len(verts)-1
        cc=np.clip(np.array(c),0,np.array(field.shape)-1)
        gn=np.array([gradf[i][tuple(cc)] for i in range(3)],float)
        norms.append(-gn/(np.linalg.norm(gn)+1e-9)); thick.append(float(field[tuple(cc)]))
    faces=[]
    for (ax,p) in cross:
        o=[i for i in range(3) if i!=ax]; quad=[]
        for s1,s2 in [(0,0),(-1,0),(-1,-1),(0,-1)]:
            c=np.array(p); c[o[0]]+=s1; c[o[1]]+=s2
            if all(0<=c[i]<cell_id.shape[i] for i in range(3)) and cell_id[tuple(c)]>=0: quad.append(cell_id[tuple(c)])
        if len(quad)==4:
            if s[p]>0: quad=quad[::-1]
            faces.append([quad[0],quad[1],quad[2]]); faces.append([quad[0],quad[2],quad[3]])
    return np.array(verts),np.array(norms),np.array(faces),np.array(thick)

# ---------- render actual Rin GLB (reuse v18 renderer, depth dump patched) ----------
sys.path.insert(0,f"{BASE}/rin-approved-combined")
os.environ['RENDER_TAG']='oozelocked'
import importlib.util
spec=importlib.util.spec_from_file_location("rvapp",f"{BASE}/rin-approved-combined/render_approved.py")
rv=importlib.util.module_from_spec(spec); spec.loader.exec_module(rv)
rv.C_SRC=rv.C_SRC.replace('fwrite(img,1,(size_t)W*H*3,out);fclose(out);',
 'fwrite(img,1,(size_t)W*H*3,out);fclose(out); char zfn[512]; snprintf(zfn,sizeof zfn,"%s%03d.zb",argv[3],fr); FILE*zout=fopen(zfn,"wb"); fwrite(zb,4,(size_t)W*H,zout); fclose(zout);')
rv.build_static()
# body bounds from static
p=f"{rv.SCR}/static.bin"; fh=open(p,'rb'); nv,nt=struct.unpack('<ii',fh.read(8))
pos_glb=np.frombuffer(fh.read(nv*12),np.float32).reshape(-1,3); fh.close()
gmin,gmax=pos_glb.min(0),pos_glb.max(0)
occ=np.argwhere(BSDF<0); smin=np.array(bd['origin'])+occ.min(0)*bd['voxel']; smax=np.array(bd['origin'])+occ.max(0)*bd['voxel']
s=(gmax[1]-gmin[1])/(smax[1]-smin[1])
print("GLB bounds",gmin,gmax,"SDF occ",smin,smax,"scale",s)
def sdf_to_glb(p):
    # sdf x=span y=up z=front -> glb x=front y=up z=span(sign -)
    out=np.empty_like(p,dtype=float)
    out[:,0]=(p[:,2]-(smin[2]+smax[2])/2)*s+(gmin[0]+gmax[0])/2
    out[:,1]=(p[:,1]-smin[1])*s+gmin[1]
    out[:,2]=-(p[:,0]-(smin[0]+smax[0])/2)*s+(gmin[2]+gmax[2])/2
    return out
del pos_glb
print("mouth glb",sdf_to_glb(MOUTH[None])[0])

W,H,SCALE,CZ,CY,YAW,PITCH=900,1200,1180,0.0,-0.02,-18,-4
rv.POSE='stance'
rin=rv.render_frames([0.6],W,H,SCALE,CZ,CY,YAW,'oozelocked',pitch=PITCH)[0]
zb=np.fromfile(f"{rv.SCR}/oozelocked_000.zb",np.float32).reshape(H,W)
rin_raw=rin.copy()
rin=rv.composite_bg(rin,0.97)
rin.save(f"{OUT}/rin-actual-base.png")

def project(glb):
    yaw=math.radians(YAW); pitch=math.radians(PITCH)
    cyaw,syaw,cp,sp=math.cos(yaw),math.sin(yaw),math.cos(pitch),math.sin(pitch)
    ox,oy,oz=glb[:,0],glb[:,1],glb[:,2]
    rx0=ox*cyaw+oz*syaw; rz=-ox*syaw+oz*cyaw
    rx=rx0*cp-(oy-0.30)*sp; sy=(oy-0.30)*cp+rx0*sp+0.30
    return np.stack([W/2+(rz-CZ)*SCALE,H/2-(sy-CY)*SCALE],1),rx


# ---------- locked aura (same math as rin-aura-approved/render_aura.py) ----------
from scipy.ndimage import distance_transform_edt, gaussian_filter
def _noise(scale,seed):
    r=np.random.default_rng(seed); small=r.random((max(2,H//scale),max(2,W//scale))).astype(np.float32)
    return np.asarray(Image.fromarray((small*255).astype(np.uint8)).resize((W,H),Image.BICUBIC)).astype(np.float32)/255.0
_AN1,_AN2,_AN3=_noise(46,11),_noise(17,23),_noise(90,37)
_arng=np.random.default_rng(7); _NP=900
_pseed=_arng.random(_NP); _px=_arng.random(_NP); _pr=_arng.random(_NP)
def apply_aura(raw,t):
    frame=np.asarray(raw).astype(np.int16)
    mask=(np.abs(frame-np.array([18,18,24],np.int16)).max(2)>=3)
    out=np.asarray(rv.composite_bg(raw,0.97)).astype(np.float32)
    d_out=distance_transform_edt(~mask); d_in=distance_transform_edt(mask)
    fl=np.clip((np.roll(_AN1,int(t*130)%H,axis=0)*0.55+np.roll(_AN2,int(t*210)%H,axis=0)*0.30+_AN3*0.35-0.38)/0.55,0,1)
    shell=gaussian_filter(np.where(mask,0,np.exp(-d_out/20.0)*(0.25+0.75*fl)),2.0)
    rim=np.where(mask,np.exp(-d_in/7.0)*(0.35+0.65*fl),0)
    core=np.array([8,0,20],np.float32); violet=np.array([96,20,168],np.float32)
    mixv=np.clip(fl*0.85+np.exp(-d_out/9.0)*0.35,0,1)
    acol=core*(1-mixv[...,None])+violet*mixv[...,None]
    a=np.clip(shell*0.92,0,0.92); out=out*(1-a[...,None])+acol*a[...,None]
    ra=np.clip(rim*0.55,0,0.55); out=out*(1-ra[...,None])+violet*ra[...,None]
    ys,xs=np.where(mask); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    for i in range(_NP):
        cyc=(_pseed[i]+t*0.14*(0.6+_pseed[i]))%1.0
        px=x0+_px[i]*(x1-x0)+np.sin(t*2.0+_pseed[i]*40)*14; py=y1-cyc*(y1-y0+120)
        if not(16<=px<W-16 and 16<=py<H-16): continue
        alpha=(1-cyc)*min(1.0,cyc/0.15)*0.75; rad=2.0+_pr[i]*5.0
        xi,yi=int(px),int(py); r=int(rad*2)
        yy,xx=np.mgrid[yi-r:yi+r+1,xi-r:xi+r+1]
        gg=np.exp(-((xx-px)**2+(yy-py)**2)/(rad*rad))*alpha
        gg=np.where(mask[yi-r:yi+r+1,xi-r:xi+r+1],0,gg)
        patch=out[yi-r:yi+r+1,xi-r:xi+r+1]
        out[yi-r:yi+r+1,xi-r:xi+r+1]=patch*(1-gg[...,None])+np.array([56,12,104],np.float32)*gg[...,None]
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8))

def draw_ooze(base,verts,norms,faces,thick):
    img=base.copy(); dr=ImageDraw.Draw(img)
    glb=sdf_to_glb(verts)+np.array([0.068,-0.130,0.040]); xy,dep=project(glb)  # bind->posed stance mouth offset (head skin matrix)
    # normals sdf->glb
    ng=np.stack([norms[:,2],norms[:,1],-norms[:,0]],1)
    yaw=math.radians(YAW); cyaw,syaw=math.cos(yaw),math.sin(yaw)
    nc=np.stack([ng[:,0]*cyaw+ng[:,2]*syaw,ng[:,1],-ng[:,0]*syaw+ng[:,2]*cyaw],1)
    L=np.array([0.6,0.55,0.45]); L/=np.linalg.norm(L); V=np.array([1,0.1,0.]); V/=np.linalg.norm(V)
    order=np.argsort(dep[faces].mean(1))
    drawn=0
    for fi in order:
        f=faces[fi]; pts=xy[f]; cen=pts.mean(0)
        cx,cy=int(cen[0]),int(cen[1])
        if not(0<=cx<W and 0<=cy<H): continue
        if dep[f].mean() < zb[cy,cx]-0.012: continue  # occluded by actual Rin mesh
        n=nc[f].mean(0); n/=np.linalg.norm(n)+1e-9
        if n[0]<-0.15: continue
        ndl=max(0,n@L); hv=(L+V)/np.linalg.norm(L+V); spec=max(0,n@hv)**90
        fres=(1-max(0,n@V))**3
        th=min(1,thick[f].mean()/30.0)
        # Beer-Lambert: thin edges translucent gray-violet, thick core black
        base_c=np.array([52,44,66])*(1-th)+np.array([4,4,7])*th
        col=base_c*(0.35+0.85*ndl)+np.array([235,240,255])*spec*0.95+np.array([90,80,130])*fres*0.35
        dr.polygon([tuple(pts[0]),tuple(pts[1]),tuple(pts[2])],fill=tuple(np.clip(col,0,255).astype(int)))
        drawn+=1
    return img,drawn

# ---------- sim + frames ----------
pos=np.zeros((0,3)); vel=np.zeros((0,3)); frames=[]; stats=[]
NF=24; steps_per=14; dt=1/240
for fr in range(NF):
    for st in range(steps_per):
        t=(fr*steps_per+st)*dt
        pos,vel=step(pos,vel,dt,emit=(t<1.9))
    field=density(pos,vel); v,n,f,th=surface_nets(field)
    img,drawn=draw_ooze(apply_aura(rin_raw,fr*0.14),v,n,f,th)
    img.save(f'{OUT}/raw_{fr:03d}.png'); frames.append(img); stats.append((len(pos),len(v),len(f),drawn))
    print(fr,stats[-1],contacts)
FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; FONTR="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def label(img,lines):
    img=img.copy(); d=ImageDraw.Draw(img,'RGBA'); y=img.height-86
    d.rectangle([0,y,img.width,img.height],fill=(8,8,12,215))
    d.text((14,y+8),lines[0],font=ImageFont.truetype(FONT,21),fill=(240,240,245))
    d.text((14,y+44),lines[1],font=ImageFont.truetype(FONTR,16),fill=(205,205,215))
    return img
lab=[label(f,["RIN LOCKED + AURA — APPROVED 3D BLACK OOZE FROM MOUTH",
              "true 3D surface-net mesh · teeth/tongue/skin SDF collision · software render — Muse Cape"]) for f in frames]
lab[0].save(f"{OUT}/rin-ooze-locked.gif",save_all=True,append_images=lab[1:],duration=110,loop=0,optimize=True)
for i,im in enumerate(lab): im.save(f"{OUT}/f_{i:03d}.png")
subprocess.run(['ffmpeg','-y','-framerate','9','-i',f"{OUT}/f_%03d.png",'-c:v','libx264','-pix_fmt','yuv420p','-crf','18',f"{OUT}/rin-ooze-locked.mp4"],check=True,capture_output=True)
poster=lab[-4].copy(); poster.save(f"{OUT}/rin-ooze-locked-poster.png")
mid=lab[len(lab)//2].copy(); mid.save(f"{OUT}/rin-ooze-locked-mid.png")
audit={"particles_final":int(stats[-1][0]),"ooze_mesh_verts":int(stats[-1][1]),"ooze_mesh_faces":int(stats[-1][2]),
 "contacts":contacts,"min_body_sdf_dist_m":min_dist[0],"rin_glb":"rin-approved-combined.glb OWNER-LOCKED sha256 7c463ee8d7ff1c526ca385912f2d59b70b6382afcec9a310de915a4c1616b47b + locked aura after-effect",
 "voxel_proxy_in_frame":False,"scale_sdf_to_glb":float(s),"mouth_glb":sdf_to_glb(MOUTH[None])[0].tolist()}
json.dump(audit,open(f"{OUT}/rin-ooze-locked-audit.json","w"),indent=1)
print(json.dumps(audit,indent=1))
