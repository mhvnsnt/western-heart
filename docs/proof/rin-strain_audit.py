#!/usr/bin/env python3
"""Edge-strain audit jaw open 22deg, v4 vs v5. Mouth-region faces only.
Strain = |edgeLen_open/edgeLen_closed - 1|. Rigid teeth => ~0.
— Muse Cape"""
import json,struct,os,math
import numpy as np, meshoptimizer as mo
B=os.path.expanduser("~/workspace/western-heart/rin-v6-tripo")
exec(open(f"{B}/render_v5.py").read().split("# textures at")[0].split('"""',2)[2])
def audit(path,piv):
    pos,uv,nrm,tan,idx,parts,skin,g,buf=body(path)
    bj,bw=skin; w=np.where(bj==5,bw,0).sum(1)
    th=math.radians(-22); R=np.array([[math.cos(th),-math.sin(th),0],[math.sin(th),math.cos(th),0],[0,0,1]],np.float32)
    Q=(pos-piv)@R.T+piv; P=pos*(1-w[:,None])+Q*w[:,None]
    gp=np.stack([pos[:,2],pos[:,1],pos[:,0]],1)*2
    cent=gp[idx].mean(1)
    m=(np.abs(cent[:,0])<0.16)&(cent[:,1]>0.50)&(cent[:,1]<0.72)&(cent[:,2]>0.0)
    f=idx[m]
    def edges(X):
        return np.stack([np.linalg.norm(X[f[:,1]]-X[f[:,0]],axis=1),
                         np.linalg.norm(X[f[:,2]]-X[f[:,1]],axis=1),
                         np.linalg.norm(X[f[:,0]]-X[f[:,2]],axis=1)],1)
    st=np.abs(edges(P)/np.maximum(edges(pos),1e-9)-1).ravel()
    teeth=(np.abs(cent[:,0])<0.145)&(cent[:,1]>0.55)&(cent[:,1]<0.69)&(cent[:,2]>0.04)
    ft=idx[teeth]
    def edges_t(X):
        return np.stack([np.linalg.norm(X[ft[:,1]]-X[ft[:,0]],axis=1),
                         np.linalg.norm(X[ft[:,2]]-X[ft[:,1]],axis=1),
                         np.linalg.norm(X[ft[:,0]]-X[ft[:,2]],axis=1)],1)
    stt=np.abs(edges_t(P)/np.maximum(edges_t(pos),1e-9)-1).ravel()
    # mixed-weight verts in teeth band
    tv=(np.abs(gp[:,0])<0.145)&(gp[:,1]>0.55)&(gp[:,1]<0.69)&(gp[:,2]>0.04)
    mixed=int(((w[tv]>0.02)&(w[tv]<0.98)).sum())
    lc=np.polyval([3.1038,-0.0119,0.5722],np.clip(cent[:,0],-0.13,0.13))
    uc=np.polyval([1.5154,0.0031,0.6611],np.clip(cent[:,0],-0.13,0.13))
    gum=(np.abs(cent[:,0])<0.14)&(cent[:,1]>lc-0.01)&(cent[:,1]<uc+0.01)&(cent[:,2]>0.04)
    fg=idx[gum]
    eg=lambda X:np.stack([np.linalg.norm(X[fg[:,1]]-X[fg[:,0]],axis=1),np.linalg.norm(X[fg[:,2]]-X[fg[:,1]],axis=1),np.linalg.norm(X[fg[:,0]]-X[fg[:,2]],axis=1)],1)
    stg=np.abs(eg(P)/np.maximum(eg(pos),1e-9)-1).ravel()
    r={"faces_gumband":int(gum.sum()),"strain_gumband_p99":round(float(np.percentile(stg,99)),5),
       "edges_gumband_over_5pct":int((stg>0.05).sum()),"edges_gumband_total":int(len(stg)),
       "faces_mouth":int(m.sum()),"faces_teeth":int(teeth.sum()),
       "strain_mouth_p50":round(float(np.median(st)),5),"strain_mouth_p99":round(float(np.percentile(st,99)),4),
       "strain_mouth_max":round(float(st.max()),4),
       "strain_teeth_p99":round(float(np.percentile(stt,99)),5),"strain_teeth_max":round(float(stt.max()),4),
       "edges_teeth_over_5pct":int((stt>0.05).sum()),"edges_teeth_total":int(len(stt)),
       "mixed_weight_verts_teeth":mixed,"teeth_verts":int(tv.sum())}
    print(path.split('/')[-1],json.dumps(r)); return r
out={"v4":audit(f"{B}/gen/rin-tripo-fullres-rigged-v4.glb",np.array([0,0.32,0],np.float32)),
     "v5":audit(f"{B}/gen/rin-tripo-fullres-rigged-v5.glb",np.array([-0.0125,0.3175,0],np.float32)),
     "jaw_deg":22,"method":"edge strain mouth/teeth faces, jaw rotation about each build hinge"}
json.dump(out,open(f"{B}/gen/rin-strain-audit.json","w"),indent=1)
