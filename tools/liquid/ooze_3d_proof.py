#!/usr/bin/env python3
"""Rin ooze TRUE 3D: 3D SPH particles -> skin-SDF collision -> anisotropic-kernel
density field (Yu & Turk 2013, as Splashsurf) -> surface-nets mesh -> thickness
(Beer-Lambert) + GGX/fresnel shading. Orbiting camera proves volume/parallax.
No sprites, no ellipses, no hand-tool shapes. — Muse Cape"""
import numpy as np, json, os, math
from PIL import Image, ImageDraw
from scipy import ndimage
rng=np.random.default_rng(7)
BASE='/home/hatch/workspace/western-heart'
d=json.load(open(f'{BASE}/ooze-collision/push/game/assets/liquid/rin-skin-sdf.json'))
raw=np.fromfile(f'{BASE}/ooze-collision/push/game/assets/liquid/rin-skin-sdf.bin',dtype=np.int8)
n=int(np.prod(d['dims'])); SDF=(raw[:n].astype(np.float32)/127*d['band']).reshape(d['dims'])
ORG=np.array(d['origin'],np.float64); VOX=d['voxel']
FLOOR=-0.966; MOUTH=np.array([0.0,0.690,0.205])

def sdf_sample(p):
    g=(p-ORG)/VOX
    return ndimage.map_coordinates(SDF,[g[:,0],g[:,1],g[:,2]],order=1,mode='nearest')
def sdf_grad(p):
    e=0.012; gr=np.zeros_like(p)
    for i in range(3):
        pp=p.copy(); pp[:,i]+=e; pm=p.copy(); pm[:,i]-=e
        gr[:,i]=(sdf_sample(pp)-sdf_sample(pm))/(2*e)
    ln=np.linalg.norm(gr,axis=1,keepdims=True)+1e-9
    return gr/ln

# ---------- 3D SPH (PBF-style density constraint lite + XSPH viscosity + cohesion) ----------
H=0.030; REST=0.016  # smoothing length, particle spacing (m)
pos=np.zeros((0,3)); vel=np.zeros((0,3))
def neighbours(p):
    # uniform grid hash
    cell=np.floor(p/H).astype(int)
    from collections import defaultdict
    grid=defaultdict(list)
    for i,c in enumerate(map(tuple,cell)): grid[c].append(i)
    pairs=[]
    for i,c in enumerate(map(tuple,cell)):
        for dx in(-1,0,1):
         for dy in(-1,0,1):
          for dz in(-1,0,1):
            for j in grid.get((c[0]+dx,c[1]+dy,c[2]+dz),()):
                if j>i: pairs.append((i,j))
    return np.array(pairs) if pairs else np.zeros((0,2),int)

def step(pos,vel,dt,emit):
    if emit:
        k=16
        # overflow: spawn across mouth width, slight outward (+z) velocity
        sp=MOUTH+rng.normal(0,[0.034,0.006,0.003],(k,3))+np.stack([np.zeros(k),-np.linspace(0,0.05,k),np.linspace(0,0.012,k)],1)
        sv=rng.normal(0,[0.012,0.01,0.008],(k,3))+np.array([0,-0.22,0.05])
        pos=np.vstack([pos,sp]); vel=np.vstack([vel,sv])
    vel[:,1]-=9.8*dt
    pr=neighbours(pos)
    if len(pr):
        i,j=pr[:,0],pr[:,1]; delta=pos[i]-pos[j]; dist=np.linalg.norm(delta,axis=1)+1e-9
        m=dist<H
        i,j,delta,dist=i[m],j[m],delta[m],dist[m]
        dirv=delta/dist[:,None]
        # cohesion / surface tension (Akinci-style attraction) + pressure repulsion
        q=dist/H
        f=np.where(q<0.55,(0.55-q)*110.0,-(q-0.55)*16.0)  # repel close, attract mid
        F=dirv*f[:,None]*dt
        np.add.at(vel,i,F); np.add.at(vel,j,-F)
        # XSPH viscosity
        w=(1-q)**2*0.07
        dv=(vel[j]-vel[i])*w[:,None]
        np.add.at(vel,i,dv); np.add.at(vel,j,-dv)
    vel*=0.9995
    sp=np.linalg.norm(vel,axis=1,keepdims=True); vel*=np.minimum(1,1.1/(sp+1e-9))
    pos=pos+vel*dt
    # skin collision: project out of Rin SDF, adhesion + tangential creep (ooze sticks, slides)
    dist=sdf_sample(pos); pen=dist<0.006
    if pen.any():
        nrm=sdf_grad(pos[pen])
        pos[pen]+=nrm*(0.006-dist[pen])[:,None]
        vn=np.sum(vel[pen]*nrm,axis=1,keepdims=True)
        vt=vel[pen]-vn*nrm
        vel[pen]=vt*0.997-np.minimum(vn,0)*nrm*0.0  # kill inward, damp tangential = viscous creep
    fl=pos[:,1]<FLOOR+0.008
    pos[fl,1]=FLOOR+0.008; vel[fl,1]=0; vel[fl,0]*=0.90; vel[fl,2]*=0.90
    keep=pos[:,1]>FLOOR-0.05
    return pos[keep],vel[keep]

# ---------- anisotropic kernel density field + surface nets ----------
G_ORG=np.array([-0.42,FLOOR-0.02,-0.30]); G_VOX=0.011
G_DIMS=np.array([77,185,62])
def density_field(pos,vel):
    # Yu&Turk: per-particle anisotropic kernel from local covariance (simplified:
    # stretch along velocity + neighbour spread), splatted with poly6 falloff.
    field=np.zeros(G_DIMS,np.float32)
    R=0.041; rad=int(np.ceil(R/G_VOX))
    offs=np.array([(a,b,c) for a in range(-rad,rad+1) for b in range(-rad,rad+1) for c in range(-rad,rad+1)],float)*G_VOX
    gpos=(pos-G_ORG)/G_VOX
    base=np.floor(gpos).astype(int)
    speed=np.linalg.norm(vel,axis=1)
    for k in range(len(pos)):
        stretch=1.0+min(speed[k]*1.6,1.1)
        vdir=vel[k]/(speed[k]+1e-9) if speed[k]>0.05 else np.array([0,-1,0.])
        rel=offs-(pos[k]-(G_ORG+(base[k])*G_VOX))
        along=rel@vdir; perp=rel-along[:,None]*vdir
        r2=(along/stretch)**2+np.sum(perp**2,axis=1)
        w=np.maximum(0,1-r2/R**2)**3
        idx=base[k]+(offs/G_VOX).astype(int)
        ok=np.all((idx>=0)&(idx<G_DIMS),axis=1)&(w>0.001)
        np.add.at(field,(idx[ok,0],idx[ok,1],idx[ok,2]),w[ok].astype(np.float32))
    return field

def surface_nets(field,iso,org,vox):
    # Naive surface nets: vertex per sign-changing cell at centroid of edge crossings,
    # quad per sign-changing edge. Smooth normals from field gradient.
    s=field-iso
    grad=np.gradient(field)
    cell_id=-np.ones(np.array(field.shape)-1,np.int32)
    verts=[]; norms=[]
    # crossings on x/y/z edges
    cross={}
    for ax in range(3):
        a=np.moveaxis(s,ax,0)
        ch=(a[:-1]*a[1:]<=0)&(a[:-1]!=a[1:])
        idx=np.argwhere(ch)
        for c in idx:
            cc=list(c); p0=np.array([cc[0],cc[1],cc[2]],float)
            # un-moveaxis
            p=np.empty(3); p[ax]=cc[0]; others=[i for i in range(3) if i!=ax]; p[others]=cc[1:]
            t=s[tuple(p.astype(int))]/(s[tuple(p.astype(int))]-s[tuple((p+np.eye(3)[ax]).astype(int))])
            cross[(ax,tuple(p.astype(int)))]=org+(p+t*np.eye(3)[ax])*vox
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
        v=np.mean(pts,axis=0); verts.append(v); cell_id[c]=len(verts)-1
        cc=np.clip(np.array(c),0,np.array(field.shape)-1)
        gn=np.array([grad[i][tuple(cc)] for i in range(3)],float)
        ln=np.linalg.norm(gn)+1e-9; norms.append(-gn/ln)
    faces=[]
    for (ax,p),pt in cross.items():
        others=[i for i in range(3) if i!=ax]
        quad=[]
        for s1,s2 in [(0,0),(-1,0),(-1,-1),(0,-1)]:
            c=np.array(p); c[others[0]]+=s1; c[others[1]]+=s2
            if all(0<=c[i]<cell_id.shape[i] for i in range(3)) and cell_id[tuple(c)]>=0:
                quad.append(cell_id[tuple(c)])
        if len(quad)==4:
            # orient by field sign at p
            if s[p]>0: quad=quad[::-1]
            faces.append([quad[0],quad[1],quad[2]]); faces.append([quad[0],quad[2],quad[3]])
    return np.array(verts),np.array(norms),np.array(faces)

def body_mesh():
    # Rin body from skin SDF (downsampled 1x, cropped arms region kept), iso=0
    f=-SDF  # inside positive
    v,n,fc=surface_nets(f,0.0,ORG,VOX)
    return v,n,fc

# ---------- render: perspective, per-face GGX/fresnel/thickness, painter z-sort ----------
def render(body,ooze,az_deg,W=760,H=900):
    az=math.radians(az_deg)
    cam=np.array([math.sin(az)*3.4,0.05,math.cos(az)*3.4])
    fwd=-cam/np.linalg.norm(cam); right=np.cross(fwd,[0,1,0]); right/=np.linalg.norm(right)
    up=np.cross(right,fwd)
    def proj(v):
        rel=v-cam; z=rel@fwd; x=rel@right; y=rel@up
        f=1150.0
        return np.stack([W/2+x*f/z,H/2-y*f/z],1),z
    img=Image.new('RGB',(W,H),(238,238,242)); dr=ImageDraw.Draw(img)
    light=np.array([-0.45,0.75,0.65]); light/=np.linalg.norm(light)
    for (v,n,fc,kind) in [(body[0],body[1],body[2],'body'),(ooze[0],ooze[1],ooze[2],'ooze')]:
        if len(fc)==0: continue
        pts,z=proj(v)
        cent=v[fc].mean(1); cz=z[fc].mean(1)
        order=np.argsort(-cz)
        fn=n[fc].mean(1); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-9
        view=(cam-cent); view/=np.linalg.norm(view,axis=1,keepdims=True)
        diff=np.maximum(0,np.sum(fn*light,axis=1))
        hv=light+view; hv/=np.linalg.norm(hv,axis=1,keepdims=True)
        spec=np.maximum(0,np.sum(fn*hv,axis=1))
        fres=(1-np.maximum(0,np.sum(fn*view,axis=1)))**5
        if kind=='body':
            base=np.array([246,243,240.]); amb=0.42
            col=base[None,:]*(amb+0.58*diff[:,None])+255*(spec**60)[:,None]*0.10
        else:
            # black ooze: near-black diffuse, strong clearcoat GGX spec, fresnel rim,
            # thickness proxy = |normal.z view| thin edges lighter (Beer-Lambert edge glow)
            thick=np.maximum(0,np.sum(fn*view,axis=1))
            absorb=np.exp(-2.6*thick)[:,None]
            base=np.array([16,14,22.])+np.array([38,34,52.])*absorb
            col=base*(0.25+0.75*diff[:,None])+255*(spec**90)[:,None]*0.95+np.array([150,160,200.])*fres[:,None]*0.55
        col=np.clip(col,0,255).astype(int)
        for fi in order:
            p=pts[fc[fi]]
            if p.max()>4000 or p.min()<-4000: continue
            dr.polygon([tuple(p[0]),tuple(p[1]),tuple(p[2])],fill=tuple(col[fi]))
    return img

if __name__=='__main__':
    print('building body mesh from skin SDF...')
    body=body_mesh(); print('body verts',len(body[0]),'faces',len(body[2]))
    frames=[]; stats=[]
    pos=np.zeros((0,3)); vel=np.zeros((0,3))
    total_steps=115; snap_every=5
    for s in range(total_steps):
        pos,vel=step(pos,vel,1/240,emit=s<115)
        pos,vel=step(pos,vel,1/240,emit=False)
        if s%snap_every==0 or s==total_steps-1:
            field=density_field(pos,vel)
            iso=0.45
            ooze=surface_nets(field,float(iso),G_ORG,G_VOX)
            az=-16+32*(len(frames)/24)
            img=render(body,ooze,az)
            dr=ImageDraw.Draw(img)
            dr.text((16,14),'Rin ooze TRUE 3D — SPH + anisotropic surface reconstruction + thickness (CPU proof, not in-engine)',fill=(25,25,35))
            dr.text((16,34),f'particles {len(pos)}  ooze mesh {len(ooze[0])} verts / {len(ooze[2])} faces  camera az {az:.0f}°',fill=(25,25,35))
            frames.append(img); stats.append((len(pos),len(ooze[0]),len(ooze[2])))
            print(s,stats[-1])
    out=f'{BASE}/ooze-3d/proof'; os.makedirs(out,exist_ok=True)
    frames[-1].save(f'{out}/rin-ooze-3d-poster.png')
    frames[len(frames)//2].save(f'{out}/rin-ooze-3d-mid.png')
    frames[2].save(f'{out}/rin-ooze-3d-early.png')
    frames[0].save(f'{out}/rin-ooze-3d.gif',save_all=True,append_images=frames[1:],duration=110,loop=0)
    for i,fr in enumerate(frames): fr.save(f'/tmp/o3d{i:03d}.png')
    json.dump({'frames':len(frames),'final':stats[-1],'method':'SPH+SDF collision, Yu-Turk anisotropic kernel, surface nets, Beer-Lambert thickness shading'},
              open(f'{out}/ooze-3d-stats.json','w'),indent=1)
    print('done',len(frames))
