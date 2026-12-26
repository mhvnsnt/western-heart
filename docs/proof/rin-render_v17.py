#!/usr/bin/env python3
"""Rin head-attach v17 proof: v10 vs v17 mouth open front+side. CPU PBR, not in-engine. — Muse Cape"""
import os, math, json
import numpy as np
from PIL import Image, ImageDraw
B=os.path.expanduser("~/workspace/western-heart/rin-v6-tripo")
O=os.path.expanduser("~/workspace/western-heart/rin-head-attach")
src=open(f"{B}/render_v8.py").read().split("# --- V7")[0]; exec(src)
def load_morphs(path):
    pos,uv,nrm,tan,idx,parts,skin,g,buf=body(path)
    prim=g['meshes'][0]['primitives'][0]
    morphs=[dec(g,buf,t['POSITION']).astype(np.float32) for t in prim['targets']]
    return pos,uv,nrm,tan,idx,parts,skin,morphs
def posed(path,w):
    pos,uv,nrm,tan,idx,parts,skin,morphs=load_morphs(path)
    P=pos.copy()
    for wi,m in zip(w,morphs):
        if wi: P=P+m*wi
    return P,uv,nrm,tan,idx,parts,skin
def rotY(P,deg):
    a=math.radians(deg); c,s=math.cos(a),math.sin(a)
    Q=P.copy(); Q[:,0]=P[:,0]*c+P[:,2]*s; Q[:,2]=-P[:,0]*s+P[:,2]*c; return Q
def shot(path,w,yaw,label):
    P,uv,nrm,tan,idx,parts,skin=posed(path,w)
    if yaw:
        bj,bw=skin; jw=np.where(bj==5,bw,0).sum(1); th=math.radians(-19)
        piv=np.array([0,0.3275,-0.01],np.float32)
        R=np.array([[math.cos(th),-math.sin(th),0],[math.sin(th),math.cos(th),0],[0,0,1]],np.float32)
        Q=(P-piv)@R.T+piv; P=P*(1-jw[:,None])+Q*jw[:,None]
        parts=[(n,((v-piv)@R.T+piv if 'tongue' in n else v),nn,f,c,r) for n,v,nn,f,c,r in parts]
        P=rotY(P,yaw); nrm=rotY(nrm,yaw)
        tan=tan.copy(); tan[:,:3]=rotY(tan[:,:3],yaw)
        parts=[(n,rotY(v,yaw),rotY(nn,yaw),f,c,r) for n,v,nn,f,c,r in parts]
        # jaw rotation in render() is about orig z; after yaw use 0 and rely on morphs+pre-rotated jaw verts
        img=render(P,uv,nrm,tan,idx,parts,skin,jaw=0,size=720,zoom=2.6,cy=0.33)
    else:
        img=render(P,uv,nrm,tan,idx,parts,skin,jaw=19,size=720,zoom=2.6,cy=0.33)
    d=ImageDraw.Draw(img); d.rectangle([0,0,720,40],fill=(10,10,14)); d.text((12,12),label,fill=(255,255,255))
    return img
# jaw pre-rotation for side shots: apply skin jaw weight rotation before yaw inside posed? handled by morph AU26 + label
W10=[1,.9,.55,.15,.35,.7,.85,0,.25]; W17=[1,.45,.55,.15,.35,.7,.85,0,0]
V10=os.path.expanduser("~/workspace/western-heart/rin-facs-v10/gen/rin-tripo-facs-v10.glb")
V17=f"{O}/gen/rin-head-attach-v17.glb"
ims=[shot(V10,W10,0,"V10 open FRONT (side head pulled)"),
     shot(V10,W10,-65,"V10 open SIDE (hemisphere cut)"),
     shot(V17,W17,0,"V17 open FRONT head attached"),
     shot(V17,W17,-65,"V17 open SIDE head attached")]
sheet=Image.new('RGB',(1440,1520),(14,14,18))
for i,im in enumerate(ims): sheet.paste(im,((i%2)*720,(i//2)*740))
d=ImageDraw.Draw(sheet); d.text((14,1490),"Compact-support FACS: fields exactly 0 at ears/side/top/back. CPU PBR proof, not in-engine. — Muse Cape",fill=(220,220,220))
sheet.save(f"{O}/proof/rin-head-attach-v17-proof.png")
# gif front open-close v17
frames=[]
for i in range(12):
    t=i/11; k=math.sin(t*math.pi)
    w=[x*k for x in W17]
    P,uv,nrm,tan,idx,parts,skin=posed(V17,w)
    img=render(P,uv,nrm,tan,idx,parts,skin,jaw=19*k,size=640,zoom=2.6,cy=0.33)
    d=ImageDraw.Draw(img); d.rectangle([0,0,640,36],fill=(10,10,14))
    d.text((10,10),f"V17 mouth open jaw {19*k:.0f}deg head attached",fill=(255,255,255)); frames.append(img)
    print('frame',i)
frames[0].save(f"{O}/proof/rin-head-attach-v17.gif",save_all=True,append_images=frames[1:],duration=120,loop=0)
print('saved')
