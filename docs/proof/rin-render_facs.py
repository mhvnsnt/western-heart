#!/usr/bin/env python3
"""Rin FACS v10 animated proof: FK Kunimitsu guard/slash body motion +
FACS morph jaw/lips stretch face. CPU PBR rasterizer (render_v8 pipeline),
labelled not in-engine. — Muse Cape"""
import json,struct,os,math
import numpy as np, meshoptimizer as mo
from PIL import Image,ImageDraw
B=os.path.expanduser("~/workspace/western-heart/rin-v6-tripo")
O=os.path.expanduser("~/workspace/western-heart/rin-facs-v10")
# reuse loader/renderer core from render_v8 without its proof section
src=open(f"{B}/render_v8.py").read().split("# --- V7")[0]
exec(src)
pos,uv,nrm,tan,idx,parts,skin,g,buf=body(f"{O}/gen/rin-kunimitsu-facs-v10.glb")
bj,bw=skin
# morph deltas (orig frame) from GLB targets
prim=g['meshes'][0]['primitives'][0]
morphs=[]
for t in prim['targets']:
    morphs.append(dec(g,buf,t['POSITION']).astype(np.float32))
names=g['meshes'][0]['extras']['targetNames']; print(names)
# joints game frame: orig (x=front,y=up,z=span)/? jp orig -> game (z,y,x)*2
# recover from nodes: first 32 joints hierarchy translations orig frame
parent={}
for i,n in enumerate(g['nodes']):
    for c in n.get('children',[]): parent[c]=i
def world_orig(i):
    p=np.zeros(3); j=i
    while True:
        p+=np.array(g['nodes'][j].get('translation',[0,0,0]),float)
        if j not in parent: return p
        j=parent[j]
Jnames=[g['nodes'][i]['name'] for i in g['skins'][0]['joints'][:32]]
Jpar=[-1]*32
name2i={n:i for i,n in enumerate(Jnames)}
for i in range(32):
    p=parent.get(g['skins'][0]['joints'][i])
    if p is not None and g['nodes'][p]['name'] in name2i: Jpar[i]=name2i[g['nodes'][p]['name']]
Jpos=np.array([world_orig(g['skins'][0]['joints'][i]) for i in range(32)])
Jgame=np.stack([Jpos[:,2],Jpos[:,1],Jpos[:,0]],1)*2.0
print(Jnames); print('parents',Jpar)
def Rx(a):
    a=math.radians(a); return np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]])
def Ry(a):
    a=math.radians(a); return np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])
def Rz(a):
    a=math.radians(a); return np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]])
def pose(t):
    """t 0..1 loop: Kunimitsu guard bounce -> kunai slash -> creepy grin -> recover.
    Returns joint local rotations (game axes x=span,y=up,z=front; pitch=Rx),
    root offset, morph weights, jaw deg."""
    ph=t*2*math.pi
    bounce=math.sin(ph*2)*0.02
    slash=max(0,math.sin(ph))**3          # right arm slash mid-loop
    grin=max(0,math.sin(ph-0.6))**2       # face opens with slash
    R={i:np.eye(3) for i in range(32)}
    R[0]=Ry(18*math.sin(ph))              # hips yaw
    R[1]=Rx(8+4*math.sin(ph*2))@Ry(10*math.sin(ph))
    R[2]=Rx(6)@Ry(-14*math.sin(ph))       # chest counter-twist
    R[4]=Rx(-4+6*grin)@Rz(7*math.sin(ph)) # head tilt creepy
    R[5]=Rx(20*grin)                      # jaw pitch down (game Rx + = chin down/front?)
    # arms: guard (elbows bent, hands up front) + slash
    R[7]=Ry(-55)@Rz(-58)                  # upperArm_L down+forward guard
    R[8]=Ry(-72+16*math.sin(ph*2))        # forearm_L guard forward/up
    R[11]=Ry(55+35*slash)@Rz(58-85*slash) # upperArm_R guard->slash across
    R[12]=Ry(72-80*slash)                # forearm_R extends slash
    R[9]=Rx(-15); R[13]=Rx(-15)
    # legs: staggered stance, knees bent, bounce
    R[14]=Rx(-24+8*math.sin(ph*2)); R[15]=Rx(38); R[16]=Rx(-16)
    R[18]=Rx(16-8*math.sin(ph*2)); R[19]=Rx(30); R[20]=Rx(-20)
    R[23]=Rx(24*grin)                     # tongue
    R[24]=Rz(5*grin); R[25]=Rz(-5*grin) # corners
    root=np.array([0.05*math.sin(ph),bounce-0.06,0.03*math.sin(ph*2)])
    # FACS weights order AU25,26,27,12,20,10,16,17,creepy
    w=np.array([grin,0.85*grin,0.5*grin,0.55*grin,0.4*grin,0.7*grin,0.85*grin,0.2*grin,0.5*grin])
    return R,root,w,20*grin
def skin_frame(t):
    R,root,w,jaw=pose(t)
    # morphs in orig frame, then to game
    P=pos.copy()
    for wi,m in zip(w,morphs):
        if wi>0.001: P=P+m*wi
    Pg=np.stack([P[:,2],P[:,1],P[:,0]],1)*2.0
    # FK world matrices game frame
    W=[None]*32; T=[None]*32
    for i in range(32):
        local_t=Jgame[i]-(Jgame[Jpar[i]] if Jpar[i]>=0 else 0)
        if Jpar[i]<0:
            W[i]=R[i]; T[i]=Jgame[i]+root
        else:
            W[i]=W[Jpar[i]]@R[i]; T[i]=T[Jpar[i]]+W[Jpar[i]]@local_t
    # skinning: p' = sum w * (W_j (p-J_j)+T_j)
    out=np.zeros_like(Pg)
    for k in range(4):
        j=bj[:,k].astype(int); wt=bw[:,k][:,None]
        # group by joint for speed on subset? full 2.5M x 32 ok chunked by joint
        contrib=np.zeros_like(Pg)
        for jj in range(32):
            m=j==jj
            if m.any(): contrib[m]=(Pg[m]-Jgame[jj])@W[jj].T+T[jj]
        out+=contrib*wt
    # back to orig frame for renderer: orig=(gz,gy,gx)/2
    Po=np.stack([out[:,2],out[:,1],out[:,0]],1)/2.0
    # parts: tongue/goo follow jaw approx via same FK on their verts (jaw joint5 / head4)
    newparts=[]
    for name,v,n,f,c,r in parts:
        vg=np.stack([v[:,2],v[:,1],v[:,0]],1)*2.0
        jj=5 if ('tongue' in name or 'goo' in name) else 4
        vg=(vg-Jgame[jj])@W[jj].T+T[jj]
        vo=np.stack([vg[:,2],vg[:,1],vg[:,0]],1)/2.0
        newparts.append((name,vo.astype(np.float32),n,f,c,r))
    # rotate normals by dominant joint (else pink/wrong shading on limbs)
    dom=bj[np.arange(len(bj)),np.argmax(bw,axis=1)].astype(int)
    Ng=np.stack([nrm[:,2],nrm[:,1],nrm[:,0]],1)
    No=np.zeros_like(Ng)
    for jj in range(32):
        m=dom==jj
        if m.any(): No[m]=Ng[m]@W[jj].T
    No=np.stack([No[:,2],No[:,1],No[:,0]],1)
    No/=np.linalg.norm(No,axis=1,keepdims=True)+1e-9
    return Po.astype(np.float32),newparts,w,jaw,No.astype(np.float32)
os.makedirs(f"{O}/proof",exist_ok=True)
frames=[]; face=[]
NF=16
for i in range(NF):
    t=i/NF
    Po,pp,w,jaw,Nr=skin_frame(t)
    full=render(Po,uv,Nr,tan,idx,pp,None,size=720,zoom=0.62,cy=-0.02)
    d=ImageDraw.Draw(full); d.rectangle([0,0,720,44],fill=(10,10,14))
    d.text((12,8),f"RIN Kunimitsu guard/slash + FACS grin  jaw {jaw:.0f}deg  frame {i+1}/{NF}",fill=(255,255,255))
    d.text((12,26),"AU25 part AU26 drop AU27 stretch AU12/20 corners AU10/16 lips - CPU proof, not in-engine",fill=(190,190,200))
    frames.append(full)
    fc=render(Po,uv,Nr,tan,idx,pp,None,size=720,zoom=2.4,cy=0.30)
    d=ImageDraw.Draw(fc); d.rectangle([0,0,720,44],fill=(10,10,14))
    d.text((12,8),f"FACE lips stretch/thin corners travel cheeks stretch  jaw {jaw:.0f}deg",fill=(255,255,255))
    face.append(fc)
    print('frame',i)
frames[0].save(f"{O}/proof/rin-facs-kunimitsu-anim.gif",save_all=True,append_images=frames[1:],duration=110,loop=0)
face[0].save(f"{O}/proof/rin-facs-face-anim.gif",save_all=True,append_images=face[1:],duration=110,loop=0)
# mp4 side by side
tmp=f"{O}/proof/frames"; os.makedirs(tmp,exist_ok=True)
for i,(a,b) in enumerate(zip(frames,face)):
    sheet=Image.new('RGB',(1440,720),(12,12,16)); sheet.paste(a,(0,0)); sheet.paste(b,(720,0))
    sheet.save(f"{tmp}/f{i:03d}.png")
os.system(f"ffmpeg -y -framerate 9 -i {tmp}/f%03d.png -c:v libx264 -pix_fmt yuv420p -crf 20 {O}/proof/rin-facs-kunimitsu-anim.mp4 >/dev/null 2>&1")
# proof sheet: closed / mid / full grin face + full body slash
sheet=Image.new('RGB',(2880,820),(14,14,18)); d=ImageDraw.Draw(sheet)
labs=["1 closed guard","2 lips part AU25/10/16","3 stretch AU27+creepy grin","4 Kunimitsu slash body"]
ims=[face[0],face[4],face[8],frames[8]]
for i,im in enumerate(ims):
    sheet.paste(im.resize((720,720)),(720*i,70)); d.text((720*i+14,24),labs[i],fill=(255,255,255))
d.text((14,798),"FACS morphs + TMJ glide + face joints, teeth rigid, sealed black cavity. Animated, not T-pose. CPU PBR proof not in-engine. — Muse Cape",fill=(220,220,220))
sheet.save(f"{O}/proof/rin-facs-v10-proof.png")
print('saved proof')
