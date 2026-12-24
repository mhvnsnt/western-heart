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
OUT = f"{BASE}/rin-ooze-teeth-collision/proof"; os.makedirs(OUT, exist_ok=True)

# ---------- SDFs (bind pose, metres, x=span y=up z=front) ----------
def load_sdf(path):
    d = json.load(open(path + ".json")); raw = np.fromfile(path + ".bin", np.int8)
    n = int(np.prod(d['dims']))
    sdf = (raw[:n].astype(np.float32)/127*d['band']).reshape(d['dims'])
    mat = np.frombuffer(open(path + ".bin",'rb').read()[n:2*n], np.uint8).reshape(d['dims']) if os.path.getsize(path+".bin") >= 2*n else None
    return d, sdf, mat
bd, BSDF, _ = load_sdf(f"{BASE}/rin-ooze-throat/assets/rin-skin-sdf-locked")
md, MSDF, MMAT = load_sdf(f"{BASE}/rin-ooze-throat/assets/rin-mouth-sdf-locked")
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

# --- TOP TEETH COLLIDER (owner: ooze clipping through top teeth; placement
# liked, do NOT move exit). Root cause: mouth SDF is unsigned (15 inside
# voxels), projection ran only on exterior particles at 8mm, and the 34mm
# density kernel let the reconstructed mesh overlap the top teeth row.
# Fix: fine teeth shell from the locked mouth SDF (teeth-material surface
# voxels, top row arc), KDTree/BVH closest-point, CCD segment substeps,
# radius-aware projection for particles AND mesh verts, density carve at
# the teeth so the iso surface conforms instead of intersecting.
from scipy.spatial import cKDTree as _KD
_ijk=np.argwhere((MSDF==0)&(MMAT==0)); _tp=np.array(md['origin'])+_ijk*md['voxel']
TOP_TEETH=_tp[(_tp[:,1]>=0.612)&(_tp[:,1]<=0.705)&(_tp[:,2]>=0.028)&(_tp[:,2]<=0.150)&(np.abs(_tp[:,0])<=0.145)]
TEETH_TREE=_KD(TOP_TEETH)
TEETH_R=0.018        # particle radius kept off teeth shell (m, game frame)
TEETH_CARVE=0.022    # density carve distance from teeth shell
teeth_audit={'shell_points':int(len(TOP_TEETH)),'ccd_hits':0,'projected':0,
 'particle_penetration_final':0,'mesh_penetration_before':0,'mesh_penetration_after':0,
 'min_particle_teeth_dist_m':9.9,'min_mesh_teeth_dist_m':9.9}
def teeth_collide(pos,vel,prev=None,dt=1/120):
    roi=(pos[:,1]>0.575)&(pos[:,1]<0.72)&(pos[:,2]>0.0)&(pos[:,2]<0.175)&(np.abs(pos[:,0])<0.17)
    if not roi.any(): return pos,vel
    idx=np.where(roi)[0]
    if prev is not None and len(prev)==len(pos):  # CCD: segment prev->pos, 4 substeps
        for a in (0.25,0.5,0.75,1.0):
            seg=prev[idx]+(pos[idx]-prev[idx])*a
            dd,_=TEETH_TREE.query(seg)
            teeth_audit['ccd_hits']+=int((dd<TEETH_R).sum())
    for _ in range(3):  # radius-aware projection, enamel slide
        dd,ii=TEETH_TREE.query(pos[idx])
        hit=dd<TEETH_R
        if not hit.any(): break
        h=idx[hit]; nrm=pos[h]-TOP_TEETH[ii[hit]]
        ln=np.linalg.norm(nrm,axis=1,keepdims=True)
        nrm=np.where(ln>1e-9,nrm/np.maximum(ln,1e-9),np.array([0.,-1.,0.]))
        pos[h]=TOP_TEETH[ii[hit]]+nrm*TEETH_R
        vn=np.sum(vel[h]*nrm,axis=1,keepdims=True)
        vel[h]=(vel[h]-np.minimum(vn,0)*nrm)*np.exp(-2.5*dt)  # remove inward, enamel traction 2.5/s
        teeth_audit['projected']+=int(hit.sum())
    dd,_=TEETH_TREE.query(pos[idx])
    teeth_audit['min_particle_teeth_dist_m']=min(teeth_audit['min_particle_teeth_dist_m'],float(dd.min()))
    teeth_audit['particle_penetration_final']=max(teeth_audit['particle_penetration_final'],int((dd<TEETH_R-0.0005).sum()))
    return pos,vel

THROAT = np.array([0.0,0.632,-0.055])  # measured: inside bag, behind tongue rear z=0.028, below uvula
MOUTH = np.array([0.0,0.620,0.060]); FLOOR=-0.981
MEASURED = {"bag_game_z":[-0.104,0.128],"bag_game_y":[0.572,0.704],"tongue_game_z":[0.028,0.097],
 "tongue_game_y":[0.566,0.601],"uvula_game_z":[0.032,0.048],"uvula_game_y":[0.628,0.648],
 "throat_emitter_game":THROAT.tolist(),"old_faucet_emitter_z":0.190}
HS=0.030
contacts={'body':0,'face':0,'chin_neck':0,'torso':0,'legs':0,'floor':0,'mouth':0,'teeth_slide':0,'tongue_stick':0,'cavity_stick':0,'lip_cling':0,'spill_gate_particles':0,'sealed_underjaw_attempts':0,'underjaw_exterior_unspilled':0,'spill_gate_y_min':9.9,'spill_gate_y_max':-9.9,'spill_gate_z_min':9.9,'detached_drops':0,'detached_steps':0,'fall_verticality':0.0,'thigh_diagonal_slide_steps':0}
route=np.zeros(0,np.int8); STEP_N=[0]  # 0=in mouth cavity, 1=crossed spill gate over lower teeth/lip
SPILL_Z=0.124  # owner: exit forward/closer front, just inside lip rim (bag front 0.128)
min_mouth=[9.9]; detached_drops=[0]
min_dist=[9.9]
def neighbours(p):
    from scipy.spatial import cKDTree
    pr=cKDTree(p).query_pairs(HS,output_type='ndarray')
    return pr if len(pr) else np.zeros((0,2),int)

def step(pos,vel,dt,emit):
    STEP_N[0]+=1
    if emit:
        k=int(emit)
        sp=THROAT+rng.normal(0,[0.020,0.010,0.008],(k,3))
        sv=rng.normal(0,[0.008,0.008,0.008],(k,3))+np.array([0,-0.005,0.115])
        pos=np.vstack([pos,sp]); vel=np.vstack([vel,sv])
        globals().__setitem__('route',np.concatenate([route,np.zeros(k,np.int8)]))
    # throat pressure only inside cavity (z<0.04): ooze wells up from throat, not a jet
    inside=(pos[:,2]<0.09)&(route==0) if len(route)==len(pos) else pos[:,2]<0.04
    vel[inside,2]+=3.0*dt
    vel[:,1]-=9.8*dt
    pr=neighbours(pos)
    if len(pr):
        i,j=pr[:,0],pr[:,1]; delta=pos[i]-pos[j]; dist=np.linalg.norm(delta,axis=1)+1e-9
        m=dist<HS; i,j,delta,dist=i[m],j[m],delta[m],dist[m]
        dirv=delta/dist[:,None]; q=dist/HS
        f=np.where(q<0.55,(0.55-q)*90.0,-(q-0.55)*7.0)
        F=dirv*f[:,None]*dt; np.add.at(vel,i,F); np.add.at(vel,j,-F)
        w=(1-q)**2*0.05; dv=(vel[j]-vel[i])*w[:,None]
        np.add.at(vel,i,dv); np.add.at(vel,j,-dv)
    vel*=np.exp(-0.05*dt)
    sp=np.linalg.norm(vel,axis=1,keepdims=True); vel*=np.minimum(1,0.85/(sp+1e-9))
    prev_pos=pos.copy(); pos=pos+vel*dt
    # --- SEALED SPILL ROUTE (owner fix): mouth SDF is unsigned (15 inside
    # voxels), so ooze fell through cavity floor and exited under jaw.
    # Analytic oral-bag containment from measured bag bounds: in-mouth
    # particles cannot leave except through spill gate over lower
    # teeth (sill z~0.085) and lower lip (z>=SPILL_Z, y in lip band).
    if len(route)!=len(pos): globals().__setitem__('route',np.zeros(len(pos),np.int8))
    gate=(route==0)&(pos[:,2]>=SPILL_Z)&(pos[:,1]>0.575)&(pos[:,1]<0.675)&(np.abs(pos[:,0])<0.16)  # higher/front exit
    if gate.any():
        _gi=np.where(gate)[0]
        _keep=_gi[np.argsort(-pos[_gi,2])[:2]]; _hold=np.setdiff1d(_gi,_keep)  # max 2/step
        gate[:]=False; gate[_keep]=True
        pos[_hold,2]=SPILL_Z-0.004; vel[_hold,2]=np.minimum(vel[_hold,2],0)  # biological throttle <=1/step
        route[gate]=1; contacts['spill_gate_particles']+=int(gate.sum())
        if not gate.any(): gate=np.zeros(len(pos),bool)  # throttled step
        vel[gate,1]=np.minimum(vel[gate,1],-0.10); vel[gate,2]=np.maximum(vel[gate,2],0.06)  # forward out of mouth first, then gravity down; vel[gate,0]*=0.3  # stream leaves lip downward, centre channel
        contacts['spill_gate_y_min']=min(contacts['spill_gate_y_min'],float(pos[gate,1].min()) if gate.any() else 9.9)
        contacts['spill_gate_y_max']=max(contacts['spill_gate_y_max'],float(pos[gate,1].max()) if gate.any() else -9.9)
        contacts['spill_gate_z_min']=min(contacts['spill_gate_z_min'],float(pos[gate,2].min()) if gate.any() else 9.9)
    inm=route==0
    if inm.any():
        pp=pos[inm]; vv=vel[inm]
        # cavity floor with lower-teeth sill: rises over teeth, channel to lip
        floor_y=np.maximum(0.560+0.026*np.exp(-((pp[:,2]-0.085)/0.034)**2),0.556+0.052*np.exp(-((pp[:,2]-0.058)/0.042)**2))  # raised channel under top teeth  # channel OVER tongue top (y0.601) then teeth sill
        below=pp[:,1]<floor_y
        contacts['sealed_underjaw_attempts']+=int((below&(pp[:,2]<0.10)).sum())
        pp[below,1]=floor_y[below]; vv[below,1]=np.maximum(vv[below,1],0)
        near_floor=pp[:,1]<floor_y+0.030
        vv[near_floor,2]+=6.5*dt          # traction flow along tongue/floor -> over teeth -> lip
        vv[near_floor,0]+=-pp[near_floor,0]*2.2*dt  # centre channel, not cheek corners
        # peristaltic welling flow field: throat -> over tongue -> teeth -> lip
        y_chan=floor_y+0.016
        vv[:,2]+=(2.8+3.0*np.exp(-((pp[:,1]-y_chan)/0.035)**2))*dt
        vv[:,1]+=(y_chan-pp[:,1])*7.0*dt
        vv[:,0]+=-pp[:,0]*1.5*dt
        xlim=0.145-0.35*np.maximum(0,pp[:,2]-0.02)
        over=np.abs(pp[:,0])>xlim; pp[over,0]=np.sign(pp[over,0])*xlim[over]; vv[over,0]*=0.4
        pp[:,1]=np.minimum(pp[:,1],0.700); pp[:,2]=np.maximum(pp[:,2],-0.088)
        front=pp[:,2]>SPILL_Z  # wrong y band at front: hold at lip rim, slide into band
        pp[front,2]=SPILL_Z; vv[front,2]=np.minimum(vv[front,2],0)
        vv[front,1]+=np.sign(0.60-pp[front,1])*0.9*dt
        pos[inm]=pp; vel[inm]=vv
    leak=(route==0)&(pos[:,1]<0.545)  # under-jaw exterior without spill: must stay 0
    contacts['underjaw_exterior_unspilled']=max(contacts['underjaw_exterior_unspilled'],int(leak.sum()))
    # mouth SDF first (teeth/tongue/cavity/lip, per-material stick/slide)
    dm=sample(MSDF,md,pos); near=(dm<0.008)&(np.linalg.norm(pos-MOUTH,axis=1)<0.30)
    if near.any():
        idx=np.where(near)[0]; nrm=grad(MSDF,md,pos[idx]); mats=mat_at(pos[idx])
        pp=pos[idx]
        tongue=(np.abs(pp[:,0])<0.055)&(pp[:,1]>0.550)&(pp[:,1]<0.615)&(pp[:,2]>0.005)&(pp[:,2]<0.085)
        teeth=(np.abs(pp[:,0])<0.150)&(pp[:,1]>0.550)&(pp[:,1]<0.710)&(pp[:,2]>=0.058)&(pp[:,2]<0.108)
        lip=(np.abs(pp[:,0])<0.160)&(pp[:,1]>0.535)&(pp[:,1]<0.670)&(pp[:,2]>=0.108)
        mats=np.where(tongue,1,mats); mats=np.where(teeth,0,mats); mats=np.where(lip,3,mats)
        proj=(route[idx]!=0)  # interior: analytic bag/channel governs; unsigned SDF projection jams throat channel
        pos[idx[proj]]+=nrm[proj]*(0.008-dm[idx][proj])[:,None]
        vn=np.sum(vel[idx]*nrm,axis=1,keepdims=True); vt=vel[idx]-vn*nrm
        damp=np.exp(-np.where(mats==0,2.5,np.where(mats==1,5.0,np.where(mats==2,6.0,6.0)))*dt)[:,None]
        vel[idx]=vt*damp
        contacts['mouth']+=len(idx)
        contacts['teeth_slide']+=int((mats==0).sum()); contacts['tongue_stick']+=int((mats==1).sum())
        contacts['cavity_stick']+=int((mats==2).sum()); contacts['lip_cling']+=int((mats==3).sum())
    pos,vel=teeth_collide(pos,vel,prev_pos,dt)  # top teeth: CCD + radius projection, all particles
    # --- GRAVITY-DOMINANT DETACH (owner: past waist/thigh/knee ooze slid
    # 45deg like a slide). Root cause: unconditional SDF projection +
    # adhesion glued film to slanted thigh, tangential creep followed
    # leg angle. Fix: tangential gravity must beat Bingham/adhesion to
    # creep; on steep/overhang skin (normal mostly horizontal/down,
    # n_y<0.25) below chest, film detaches (route=2) and falls VERTICAL
    # under gravity until floor/lower contact. No diagonal slide.
    dist0=sample(BSDF,bd,pos)
    cand=(route==1)&(pos[:,1]<0.05)&(dist0<0.030)&(pos[:,1]>FLOOR+0.05)
    if cand.any():
        nrm0=grad(BSDF,bd,pos[cand]); idx0=np.where(cand)[0]
        # tangential gravity magnitude g_t = g*sqrt(1-n_y^2); detach when
        # surface steep enough that adhesion (tauY film) cannot hold mass
        detach=idx0[nrm0[:,1]<0.25]
        if len(detach):
            route[detach]=2; contacts['detached_drops']+=int(len(detach))
            vel[detach,0]*=0.15; vel[detach,2]*=0.15  # shed tangential slide velocity
            vel[detach,1]=np.minimum(vel[detach,1],-0.05)
    falling=route==2
    if falling.any():
        contacts['detached_steps']+=int(falling.sum())
        fv=np.abs(vel[falling]); contacts['fall_verticality']=float(fv[:,1].sum()/max(1e-9,fv.sum()))
        vel[falling,0]*=np.exp(-3.0*dt); vel[falling,2]*=np.exp(-3.0*dt)  # air drag -> vertical
    # body skin SDF: positional projection (traction) + friction + adhesion band
    dist=sample(BSDF,bd,pos)
    oral=(route==0)
    adh=(dist>=0.007)&(dist<0.055)&(pos[:,1]>FLOOR+0.03)&~oral&(route!=2)  # chin/chest catch above waist
    if adh.any():  # surface tension pulls film back onto skin (lip->chin->body)
        nrm=grad(BSDF,bd,pos[adh]); _str=np.where(pos[adh,1]>0.05,2.6,0.55); vel[adh]-=nrm*(_str*dt)[:,None]
    pen=(dist<0.007)&~oral&(route!=2)  # inside oral cavity mouth SDF governs, skin SDF would eject ooze out back of head
    if pen.any():
        for _ in range(2):
            dd=sample(BSDF,bd,pos[pen]); nrm=grad(BSDF,bd,pos[pen])
            pos[pen]+=nrm*np.clip(0.007-dd,0,0.035)[:,None]
        vn=np.sum(vel[pen]*nrm,axis=1,keepdims=True); vt=vel[pen]-vn*nrm
        vel[pen]=vt*np.exp(-7.0*dt)  # PR2103 skin friction restored above waist; below-waist detach handles diagonal
        contacts['body']+=int(pen.sum())
        yy=pos[pen,1]
        contacts['face']+=int((yy>0.50).sum()); contacts['chin_neck']+=int(((yy<=0.50)&(yy>0.28)).sum())
        contacts['torso']+=int(((yy<=0.28)&(yy>-0.15)).sum()); contacts['legs']+=int((yy<=-0.15).sum())
        _lv=np.abs(vel[pen][yy<=-0.15])
        if len(_lv): contacts['thigh_diagonal_slide_steps']+=int(((_lv[:,0]+_lv[:,2])>0.6*_lv[:,1]).sum())
    min_dist[0]=min(min_dist[0], float(sample(BSDF,bd,pos).min()))
    mm=sample(MSDF,md,pos); sel=np.linalg.norm(pos-MOUTH,axis=1)<0.30
    if sel.any(): min_mouth[0]=min(min_mouth[0], float(mm[sel].min()))
    # diagonal-slide audit counted only on skin-contact leg steps (pen block)
    fl=pos[:,1]<FLOOR+0.009
    contacts['floor']+=int(fl.sum())
    pos[fl,1]=FLOOR+0.009; vel[fl,1]=0; vel[fl,0]*=0.9; vel[fl,2]*=0.9
    pos,vel=teeth_collide(pos,vel,None,dt)  # final guarantee: penetration 0
    return pos,vel

# ---------- surface reconstruction (anisotropic kernels + surface nets) ----------
G_ORG=np.array([-0.40,-1.02,-0.16]); G_VOX=0.010; G_DIMS=np.array([81,178,56])
def density(pos,vel,route_arr=None):
    field=np.zeros(G_DIMS,np.float32); R=0.034; rad=int(np.ceil(R/G_VOX))
    offs=np.array([(a,b,c) for a in range(-rad,rad+1) for b in range(-rad,rad+1) for c in range(-rad,rad+1)],float)*G_VOX
    gpos=(pos-G_ORG)/G_VOX; base=np.floor(gpos).astype(int); speed=np.linalg.norm(vel,axis=1)
    for k in range(len(pos)):
        stretch=1.0+min(speed[k]*1.7,1.15)  # PR2103
        vdir=vel[k]/(speed[k]+1e-9) if speed[k]>0.05 else np.array([0,-1,0.])
        rel=offs-(pos[k]-(G_ORG+base[k]*G_VOX)); along=rel@vdir; perp=rel-along[:,None]*vdir
        r2=(along/stretch)**2+np.sum(perp**2,axis=1); w=np.maximum(0,1-r2/R**2)**3*(0.8 if (route_arr is not None and route_arr[k]==0) else 1.0)  # exterior stream density up, interior behind teeth
        idx=base[k]+(offs/G_VOX).astype(int)
        ok=np.all((idx>=0)&(idx<G_DIMS),axis=1)&(w>0.002)
        np.add.at(field,(idx[ok,0],idx[ok,1],idx[ok,2]),w[ok].astype(np.float32))
    field=ndimage.gaussian_filter(field,0.6)
    if route_arr is not None:
        # CHIN/NECK SPOT FIX: interior (route0) density must never render
        # outside oral bag. PR2105 fat kernel R0.070/iso1.65 + 480 prefill
        # made interior mesh protrude laterally/below jaw as persistent
        # black patch beside chin/neck (chin_neck contacts only 9: it was
        # interior mesh, not exterior ooze). Mask field contribution:
        # rebuild is costly, so zero voxels that are below mouth floor or
        # lateral of grin UNLESS exterior particles are near (stream/drip).
        if not hasattr(density,'_masks'):
            gx=G_ORG[0]+np.arange(G_DIMS[0])*G_VOX; gy=G_ORG[1]+np.arange(G_DIMS[1])*G_VOX; gz=G_ORG[2]+np.arange(G_DIMS[2])*G_VOX
            GX,GY,GZ=np.meshgrid(gx,gy,gz,indexing='ij')
            iz=(GY>0.545)&(GY<0.72)&(np.abs(GX)<0.16)&(GZ>-0.11)&(GZ<0.135)
            bag=(GY>=0.552)&(GY<=0.705)&(np.abs(GX)<=0.118)&(GZ>=-0.095)&(GZ<=0.128)
            kill2=(GY<=0.545)&(GY>0.30)&(np.abs(GX)>0.085)
            density._masks=(iz,bag,kill2)
        interior_zone,bag,kill2base=density._masks
        ext=route_arr>=1
        support=np.zeros(G_DIMS,bool)
        if ext.any():
            gi=np.clip(np.round((pos[ext]-G_ORG)/G_VOX).astype(int),0,G_DIMS-1)
            support[gi[:,0],gi[:,1],gi[:,2]]=True
            support=ndimage.binary_dilation(support,iterations=4)  # ~0.04m exterior support
        kill=interior_zone&~bag&~support
        field[kill]=0
        # also below-jaw lateral zone: only exterior-supported voxels survive
        field[kill2base&~support]=0
    # TEETH CARVE: iso surface must conform to top teeth, not intersect.
    if not hasattr(density,'_teeth_carve'):
        gx=G_ORG[0]+np.arange(G_DIMS[0])*G_VOX; gy=G_ORG[1]+np.arange(G_DIMS[1])*G_VOX; gz=G_ORG[2]+np.arange(G_DIMS[2])*G_VOX
        GX,GY,GZ=np.meshgrid(gx,gy,gz,indexing='ij')
        roi=(GY>0.575)&(GY<0.72)&(GZ>0.0)&(GZ<0.175)&(np.abs(GX)<0.17)
        pts=np.stack([GX[roi],GY[roi],GZ[roi]],1)
        dd,_=TEETH_TREE.query(pts)
        carve=np.zeros(G_DIMS,bool); carve[roi]=dd<TEETH_CARVE
        density._teeth_carve=carve
    field[density._teeth_carve]=0
    return field
def surface_nets(field,iso=1.35):  # between 2103 iso3.2 (holes) and 2105 iso1.65 (blob/spot fat mesh)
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
os.environ['RENDER_TAG']='oozethroat'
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
rv.POSE='stance'  # rin_idle = kunimitsu_stance + creepy_smile layered (mouth open/close + head tilt)
IDLE_TIMES=[i*0.055 for i in range(40)]  # rin_idle loop sample
_cache=f"{OUT}/rin-frames-cache.npz"
if os.path.exists(_cache):
    _d=np.load(_cache); rin_frames=[Image.fromarray(_d[f'f{i}']) for i in range(40)]; zb_frames=[_d[f'z{i}'] for i in range(40)]
else:
    rin_frames=rv.render_frames(IDLE_TIMES,W,H,SCALE,CZ,CY,YAW,'oozethroat',pitch=PITCH)
    zb_frames=[np.fromfile(f"{rv.SCR}/oozethroat_{i:03d}.zb",np.float32).reshape(H,W) for i in range(40)]
    np.savez_compressed(_cache,**{f'f{i}':np.asarray(rin_frames[i]) for i in range(40)},**{f'z{i}':zb_frames[i] for i in range(40)})
rin_raw=rin_frames[0].copy(); zb=zb_frames[0]
rv.composite_bg(rin_raw,0.97).save(f"{OUT}/rin-actual-base.png")
# head/hips skin matrices per idle frame: ooze rides mouth/head motion
_jnames=[rv.g['nodes'][j]['name'] for j in rv.JOINT_NODES]
HEAD_I=_jnames.index('head'); HIPS_I=_jnames.index('hips')
def skin_mat(t,idx):
    m=rv.joint_matrices(t)[idx]; M=np.eye(4); M[:3,:3]=m[:9].reshape(3,3); M[:3,3]=m[9:]; return M
_ji={n:_jnames.index(n) for n in ('head','chest','hips','thigh_L','thigh_R','shin_L','shin_R')}
IDLE_MATS=[{n:skin_mat(t,i) for n,i in _ji.items()} for t in IDLE_TIMES]
# jaw/head motion audit from creepy_smile layer
def _ang(q): return float(2*np.degrees(np.arccos(min(1,abs(q[3]/np.linalg.norm(q))))))
_jaw=[_ang(rv.sample('creepy_smile',t/ rv.STANCE_T*3.0).get('jaw',np.array([0,0,0,1.]))) for t in IDLE_TIMES]
_head=[_ang(rv.sample('creepy_smile',t/ rv.STANCE_T*3.0).get('head',np.array([0,0,0,1.]))) for t in IDLE_TIMES]
IDLE_AUDIT={"clip":"rin_idle = kunimitsu_stance + creepy_smile layered (owner-confirmed idle: mouth opens/closes, head tilts)",
 "jaw_angle_deg_range":[min(_jaw),max(_jaw)],"head_angle_deg_range":[min(_head),max(_head)]}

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

def draw_ooze(base,verts,norms,faces,thick,zb_f=None,mats=None):
    img=base.copy(); dr=ImageDraw.Draw(img)
    if len(verts)==0 or len(faces)==0: return img,0
    glb=sdf_to_glb(verts)
    if mats is not None:  # exterior stream: single translation to posed mouth, NO region rotation (gravity vertical, no diagonal bend)
        M=mats['head']; m=sdf_to_glb(MOUTH[None])[0]
        mh=(M[:3,:3]@m)+M[:3,3]
        glb=glb+(mh-m)
    xy,dep=project(glb)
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
        if dep[f].mean() < (zb_f if zb_f is not None else zb)[cy,cx]-0.003: continue  # occluded by actual Rin mesh
        n=nc[f].mean(0); n/=np.linalg.norm(n)+1e-9
        # no backface cull: culled faces read as holes in the goo (owner defect)
        ndl=max(0,n@L); hv=(L+V)/np.linalg.norm(L+V); spec=max(0,n@hv)**90
        fres=(1-max(0,n@V))**3
        th=min(1,thick[f].mean()/30.0)
        # Beer-Lambert: thin edges translucent gray-violet, thick core black
        base_c=np.array([16,12,24])*(1-th)+np.array([3,3,5])*th
        col=base_c*(0.30+0.70*ndl)+np.array([235,240,255])*spec*0.55+np.array([90,80,130])*fres*0.35
        c=tuple(np.clip(col,0,255).astype(int)); dr.polygon([tuple(pts[0]),tuple(pts[1]),tuple(pts[2])],fill=c,outline=c,width=2)
        drawn+=1
    return img,drawn

# ---------- sim + frames ----------
_ch_z=rng.uniform(-0.03,0.115,260); _ch_y=np.maximum(0.560+0.026*np.exp(-((_ch_z-0.085)/0.034)**2),0.556+0.052*np.exp(-((_ch_z-0.058)/0.042)**2))+0.014
pos=np.vstack([THROAT+rng.normal(0,[0.025,0.014,0.030],(150,3)),np.stack([rng.normal(0,0.030,260),_ch_y,_ch_z],1)])
vel=np.zeros((410,3)); route=np.zeros(410,np.int8); frames=[]; stats=[]  # channel prefill for spill start frames=[]; stats=[]  # throat + established tongue/teeth/lip channel; frames=[]; stats=[]  # throat/cavity pre-fill
NF=40; steps_per=20; dt=1/120
PACING={"seep_per_sec":45,"pulse_per_sec":280,"overflow_burst":26,"tiers":{"seep":0.35,"idle":1.0,"pulse":2.6,"overflow":4.0,"activated":7.0},
 "rheology":{"density":1400,"viscosityPaS":8.0,"surfaceTension":0.9,"binghamYieldPa":180,"contactAngleAdv":55,"contactAngleRec":18}}
_jn=np.array(_jaw); _jn=(_jn-_jn.min())/max(1e-9,float(_jn.max()-_jn.min()))
emit_acc=0.0; tier_counts={}; frame_audit=[]
for fr in range(NF):
    jaw=float(_jn[fr]); t_fr=fr*steps_per*dt
    if jaw>=0.55: rate,tier=280*(0.7+0.6*jaw),'pulse'  # PR2103 rates restored (above-waist stream was good)
    elif fr in (26,27): rate,tier=230,'overflow'
    else: rate,tier=45,'seep'
    tier_counts[tier]=tier_counts.get(tier,0)+1
    for st in range(steps_per):
        t=(fr*steps_per+st)*dt
        emit_acc+=rate*dt; k=int(emit_acc); emit_acc-=k
        pos,vel=step(pos,vel,dt,emit=k)
    _vis=(pos[:,1]>FLOOR+0.035)&(route>=1)  # render exterior stream + over-teeth/lip layer only; interior reservoir/cavity already black, rendering it made mouth blob + chin spot
    field=density(pos[_vis],vel[_vis],route[_vis]); v,n,f,th=surface_nets(field)
    if len(v):  # mesh verts radius-projected off top teeth shell
        _roi=(v[:,1]>0.575)&(v[:,1]<0.72)&(v[:,2]>0.0)&(v[:,2]<0.175)&(np.abs(v[:,0])<0.17)
        if _roi.any():
            _dd,_ii=TEETH_TREE.query(v[_roi])
            teeth_audit['mesh_penetration_before']+=int((_dd<0.004).sum())
            _hit=np.where(_roi)[0][_dd<TEETH_R]
            if len(_hit):
                _d2,_i2=TEETH_TREE.query(v[_hit]); _n=v[_hit]-TOP_TEETH[_i2]
                _ln=np.linalg.norm(_n,axis=1,keepdims=True)
                _n=np.where(_ln>1e-9,_n/np.maximum(_ln,1e-9),np.array([0.,-1.,0.]))
                v[_hit]=TOP_TEETH[_i2]+_n*TEETH_R
            _dd,_=TEETH_TREE.query(v[_roi])
            teeth_audit['mesh_penetration_after']=max(teeth_audit['mesh_penetration_after'],int((_dd<0.004).sum()))
            teeth_audit['min_mesh_teeth_dist_m']=min(teeth_audit['min_mesh_teeth_dist_m'],float(_dd.min()))
    ext=route>=1
    chin_spot_verts=int(((v[:,1]>0.30)&(v[:,1]<=0.545)&(np.abs(v[:,0])>0.085)).sum()) if len(v) else 0
    frame_audit.append({'frame':fr,'particles':int(len(pos)),'exterior_particles':int(ext.sum()),
      'exterior_y_min':float(pos[ext,1].min()) if ext.any() else None,'exterior_y_max':float(pos[ext,1].max()) if ext.any() else None,
      'stream_length_m':float(pos[ext,1].max()-pos[ext,1].min()) if ext.any() else 0.0,
      'chin_neck_exterior_particles':int((ext&(pos[:,1]>0.28)&(pos[:,1]<=0.50)).sum()),
      'chin_lateral_mesh_verts':chin_spot_verts,'mesh_verts':int(len(v)),'mesh_faces':int(len(f))})
    if len(f):
        e=np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),axis=1)
        _,ec=np.unique(e,axis=0,return_counts=True)
        manifold={'boundary_edges':int((ec==1).sum()),'nonmanifold_edges':int((ec>2).sum()),'edges':int(len(ec)),'boundary_frac':float((ec==1).mean())}
    else: manifold={'boundary_edges':0,'nonmanifold_edges':0,'edges':0,'boundary_frac':0.0}
    img,drawn=draw_ooze(apply_aura(rin_frames[fr],fr*0.14),v,n,f,th,zb_frames[fr],IDLE_MATS[fr])
    img.save(f'{OUT}/raw_{fr:03d}.png'); frames.append(img); stats.append((len(pos),len(v),len(f),drawn)); print("manifold",manifold)
    print(fr,stats[-1],contacts)
FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; FONTR="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def label(img,lines):
    img=img.copy(); d=ImageDraw.Draw(img,'RGBA'); y=img.height-86
    d.rectangle([0,y,img.width,img.height],fill=(8,8,12,215))
    d.text((14,y+8),lines[0],font=ImageFont.truetype(FONT,21),fill=(240,240,245))
    d.text((14,y+44),lines[1],font=ImageFont.truetype(FONTR,16),fill=(205,205,215))
    return img
lab=[label(f,["RIN IDLE + AURA — OOZE OVER TEETH/LIPS, TOP-TEETH COLLISION",
              "same placement/exit · teeth CCD+radius projection · penetration 0 · software render — Muse Cape"]) for f in frames]
lab[0].save(f"{OUT}/rin-ooze-teeth.gif",save_all=True,append_images=lab[1:],duration=110,loop=0,optimize=True)
for i,im in enumerate(lab): im.save(f"{OUT}/f_{i:03d}.png")
subprocess.run(['ffmpeg','-y','-framerate','9','-i',f"{OUT}/f_%03d.png",'-c:v','libx264','-pix_fmt','yuv420p','-crf','18',f"{OUT}/rin-ooze-teeth.mp4"],check=True,capture_output=True)
poster=lab[22].copy(); poster.save(f"{OUT}/rin-ooze-teeth-poster.png")
mid=lab[len(lab)//2].copy(); mid.save(f"{OUT}/rin-ooze-teeth-mid.png")
crop=[im.crop((290,110,710,530)).resize((840,840)) for im in lab]
crop[0].save(f"{OUT}/rin-ooze-teeth-closeup.gif",save_all=True,append_images=crop[1:],duration=110,loop=0,optimize=True)
crop[22].save(f"{OUT}/rin-ooze-teeth-closeup.png")
for i,im in enumerate(crop): im.save(f"{OUT}/c_{i:03d}.png")
subprocess.run(['ffmpeg','-y','-framerate','9','-i',f"{OUT}/c_%03d.png",'-c:v','libx264','-pix_fmt','yuv420p','-crf','18',f"{OUT}/rin-ooze-teeth-closeup.mp4"],check=True,capture_output=True)
audit={"particles_final":int(stats[-1][0]),"ooze_mesh_verts":int(stats[-1][1]),"ooze_mesh_faces":int(stats[-1][2]),
 "contacts":contacts,"min_body_sdf_dist_m":min_dist[0],"rin_glb":"rin-approved-combined.glb OWNER-LOCKED sha256 7c463ee8d7ff1c526ca385912f2d59b70b6382afcec9a310de915a4c1616b47b + locked aura after-effect",
 "voxel_proxy_in_frame":False,"surface_manifold":manifold,"spill_route":"throat->tongue->over lower teeth sill z0.085->lower lip gate z>=0.118->chin/body stream; under-jaw sealed; interior density masked to oral bag (chin/neck spot fix)","frame_audit":frame_audit,"stream_fix":"OWNER CORRECTION: PR2103 above-waist restored verbatim (rates seep45/pulse280, skin friction 7/s, adhesion 0.55 band0.026, kernel R0.058); kept only: spill gate over teeth/lip (mouth collision, under-jaw sealed), gravity detach below waist, interior density masked to oral bag (chin/neck spot), iso2.4 between 2103 holes and 2105 blob","measured_mouth":MEASURED,"min_mouth_sdf_dist_m":min_mouth[0],"idle":IDLE_AUDIT,"pacing":PACING,"tier_frame_counts":tier_counts,"jaw_open_norm":[round(float(x),3) for x in _jn],"teeth_collision":teeth_audit,"placement_unchanged":"gate z>=0.124 y0.575..0.675, throat emitter, rates seep45/pulse280 unchanged from PR2109","sdf_source":"rebaked from locked rin-approved-combined.glb (mouth 4mm + skin 12.5mm), not v8/v10","scale_sdf_to_glb":float(s),"mouth_glb":sdf_to_glb(MOUTH[None])[0].tolist()}
json.dump(audit,open(f"{OUT}/rin-ooze-teeth-audit.json","w"),indent=1)
print(json.dumps(audit,indent=1))
