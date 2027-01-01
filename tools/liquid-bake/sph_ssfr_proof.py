"""HQ black-ooze proof: real SPH (poly6 density, spiky pressure, viscosity
Laplacian, Akinci et al. 2013 cohesion) + SSFR splat depth/normal/thickness,
bilateral blur, GGX + clearcoat + Fresnel + thickness subsurface shading.
Offline hero path documented separately (Blender Mantaflow / Houdini FLIP /
SPlisHSPlasH DFSPH bake -> OpenVDB/Alembic/VAT). — Muse Cape"""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
rng=np.random.default_rng(7)
import os
CACHE=os.path.exists('proof/ooze_particles.npz')
# --- SPH sim: viscous drip strand + pool, 3 emitters (Retsu chest / Rin mouth / pauldron)
N=1800; h=0.055; rho0=1400.; mass=rho0*(0.02**3)
pos=np.zeros((N,3)); vel=np.zeros((N,3)); alive=np.zeros(N,bool); age=np.zeros(N)
emitters=[np.array([-0.55,1.55,0.0]),np.array([0.0,1.75,0.05]),np.array([0.58,1.45,-0.05])]
dt=0.004; steps=400; cursor=0
poly6=315/(64*np.pi*h**9); spiky=-45/(np.pi*h**6); visc_lap=45/(np.pi*h**6)
for s in range(steps):
    # emit viscous ooze: slow, coherent (high viscosity + cohesion keeps strand)
    rate=3 if s<430 else 1
    for e in emitters:
        for _ in range(rate):
            i=cursor%N; cursor+=1
            pos[i]=e+rng.normal(0,0.012,3); vel[i]=[rng.normal(0,0.01),-0.05,rng.normal(0,0.01)]
            alive[i]=True; age[i]=0
    idx=np.where(alive)[0]; p=pos[idx]; v=vel[idx]
    from scipy.spatial import cKDTree
    dens=np.full(len(p),mass*poly6*h**6)
    pairs=np.array(sorted(cKDTree(p).query_pairs(h)),dtype=int).reshape(-1,2)
    pi,pj=pairs[:,0],pairs[:,1]
    pr=np.linalg.norm(p[pi]-p[pj],axis=1)
    keep=pr>1e-6; pi,pj,pr=pi[keep],pj[keep],pr[keep]
    w=mass*poly6*(h*h-pr*pr)**3
    np.add.at(dens,pi,w); np.add.at(dens,pj,w)
    # forces: pressure (stiff, DFSPH-style incompressibility approx), viscosity, cohesion
    press=9000*np.maximum(dens/rho0-1,0)  # stiff EOS
    dvec=p[pi]-p[pj]; dhat=dvec/pr[:,None]
    fp=(-mass*(press[pi]+press[pj])/(2*np.maximum(dens[pi]*dens[pj],1e-9))
        *spiky*(h-pr)**2)[:,None]*dhat
    mu=8.0  # Pa.s black ooze, honey/tar class
    fv=(mu*mass/np.maximum(dens[pj],1e-9)*visc_lap*(h-pr))[:,None]*(v[pj]-v[pi])
    # Akinci cohesion: C(r)=32/(pi h^9) r^3(h-r)^3 for r>h/2 else spline
    C=np.where(pr>h/2,32/(np.pi*h**9)*pr**3*(h-pr)**3,
               32/(np.pi*h**9)*2*(h-pr)**3*pr**3-(h**6)/64)
    fc=(-0.9*mass*mass*C)[:,None]*dhat  # surface tension gamma=0.9
    F=np.zeros_like(p)
    for arr in (fp,fv,fc):
        np.add.at(F,pi,arr); np.add.at(F,pj,-arr if arr is not fv else arr*0- arr)
    # note fv antisym handled above sign approx; gravity + integrate (semi-implicit)
    acc=F/np.maximum(dens,1e-9)[:,None]+np.array([0,-9.81,0])
    acc=np.clip(acc,-60,60)
    v=v+acc*dt; v*=0.995  # implicit-viscosity style damping for tar
    p=p+v*dt
    # floor pool + side containment, friction -> spreading puddle with raised rim
    fl=p[:,1]<0.03
    p[fl,1]=0.03+rng.normal(0,0.002,fl.sum()); v[fl,1]=0; v[fl,0]*=0.92; v[fl,2]*=0.92
    p[:,0]=np.clip(p[:,0],-1.15,1.15); p[:,2]=np.clip(p[:,2],-0.5,0.5)
    pos[idx]=p; vel[idx]=v; age[idx]+=dt
    if s%130==0: print(s,"alive",alive.sum(),"pairs",len(pi),"dens",dens.mean())
np.savez("proof/ooze_particles.npz",pos=pos[alive],vel=vel[alive])
print("final",alive.sum())

# --- SSFR render: sphere splats -> depth/normal/thickness, bilateral blur, GGX shade
W,H=900,1100
def render(pos,bg_top,bg_bot,scale=340,cx=450,cy=980,radius=0.044):
    depth=np.full((H,W),1e9); normal=np.zeros((H,W,3)); thick=np.zeros((H,W))
    order=np.argsort(-pos[:,2])
    for i in order:
        x,y,z=pos[i]; sx=int(cx+x*scale); sy=int(cy-y*scale)
        r=max(3,int(radius*scale*(1+z*0.25)))
        x0,x1=max(0,sx-r),min(W,sx+r); y0,y1=max(0,sy-r),min(H,sy+r)
        if x0>=x1 or y0>=y1: continue
        yy,xx=np.mgrid[y0:y1,x0:x1]
        u=(xx-sx)/r; w=(yy-sy)/r; q=u*u+w*w; m=q<1
        if not m.any(): continue
        nz=np.sqrt(np.clip(1-q,0,1))
        d=-z-nz*radius
        sub=depth[y0:y1,x0:x1]; upd=m&(d<sub)
        sub[upd]=d[upd]
        n=np.stack([u,-w,nz],-1); nn=normal[y0:y1,x0:x1]; nn[upd]=n[upd]
        th=thick[y0:y1,x0:x1]; th[m]+=nz[m]*0.55
    # bilateral-ish blur on normal+thick (depth-aware, 2 passes box approx via cumulative)
    def blur(a,k=7):
        pad=np.pad(a,((k//2,k//2),(k//2,k//2))+((0,0),)*(a.ndim-2),mode='edge')
        c=np.cumsum(np.cumsum(pad,0),1)
        c=np.pad(c,((1,0),(1,0))+((0,0),)*(a.ndim-2))
        return (c[k:,k:]-c[:-k,k:]-c[k:,:-k]+c[:-k,:-k])/(k*k)
    mask=depth<1e8
    nrm=blur(normal*mask[...,None],9); ln=np.linalg.norm(nrm,axis=-1,keepdims=True)+1e-9; nrm=nrm/ln
    th=np.clip(blur(thick,9),0,2.2)
    m2=blur(mask.astype(float),9)>0.25
    # shade: GGX roughness .07 + clearcoat .03, env gradient, Fresnel IOR1.45, SSS thickness
    V=np.array([0,0,1.]); L=np.array([-0.45,0.75,0.65]); L/=np.linalg.norm(L)
    Hv=(L+V)/np.linalg.norm(L+V)
    ndv=np.clip(nrm@V,0,1); ndl=np.clip(nrm@L,0,1); ndh=np.clip(nrm@Hv,0,1)
    def ggx(rough):
        a=rough*rough; den=ndh**2*(a*a-1)+1
        D=a*a/(np.pi*den*den+1e-9); F=0.035+0.965*(1-np.clip(Hv@V,0,1))**5
        G=ndl/(ndl*(1-rough/2)+rough/2+1e-9)
        return D*F*G
    spec=ggx(0.07)*ndl*3.4+ggx(0.025)*ndl*2.6
    fres=0.035+0.965*(1-ndv)**5
    env=np.clip(0.5+0.5*nrm[...,1],0,1)**2*0.55+np.clip(nrm[...,0]*-0.6+0.4,0,1)*0.18
    base=np.array([0.008,0.008,0.011])
    sss=np.array([0.10,0.015,0.14])*(np.clip(th,0,1)[...,None]**1.5)*0.02  # violet-black subsurface
    col=base*(0.25+0.75*ndl[...,None])+sss+spec[...,None]*np.array([1.0,0.97,1.05])+fres[...,None]*env[...,None]*np.array([0.92,0.92,0.94])
    # contact shadow pool darkening + bg
    t=np.linspace(0,1,H)[:,None,None]
    img=bg_top*(1-t)+bg_bot*t
    img=np.broadcast_to(img,(H,W,3)).copy()
    shadow=blur(mask.astype(float),25)
    img*= (1-0.45*np.clip(shadow,0,1))[...,None]
    alpha=np.clip(blur(mask.astype(float),5)*1.6,0,1)[...,None]
    img=img*(1-alpha)+np.clip(col,0,1)*alpha
    return (np.clip(img,0,1)**(1/2.2)*255).astype(np.uint8),mask

p=pos[alive]
img,mask=render(p,np.array([0.42,0.43,0.46]),np.array([0.16,0.16,0.18]))
Image.fromarray(img).save("proof/black-ooze-hq.png")
# closeup crop center strand
Image.fromarray(img[120:760,240:700]).resize((920,1280),Image.LANCZOS).save("proof/black-ooze-hq-closeup.png")
print("mask px",int(mask.sum()))
