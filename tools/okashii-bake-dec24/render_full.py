# Okashii baked-perfected full proof: Feng Wei fighting clips + blink/talk morphs
# on the exact owner-approved eyes12 model bytes. No words on screen. Muse Fringe.
import sys, os, json, math, subprocess
sys.argv=[sys.argv[0],'/home/hatch/workspace/wh-okashii-eyes12-thirdlip-dec24/okashii-eyes12.glb','after']
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes12-thirdlip-dec24/src')
import proof_raster as pr
import numpy as np
from PIL import Image
D='/home/hatch/workspace/wh-okashii-bake-dec24/'
ANIM='/home/hatch/workspace/western-heart-roster-dec23/repo/game/assets/anim/t3/t7_fen/'
j=pr.j
# joint bind world positions + parents (skin order)
par={}
for i,n in enumerate(j['nodes']):
    for c in n.get('children',[]): par[c]=i
jnodes=j['skins'][0]['joints']; idx={node:k for k,node in enumerate(jnodes)}
names=[j['nodes'][n]['name'] for n in jnodes]
parents=[idx.get(par.get(n),-1) for n in jnodes]
bind=np.zeros((len(jnodes),3))
for k,n in enumerate(jnodes):
    t=np.array(j['nodes'][n].get('translation',[0,0,0]),float)
    bind[k]=t+(bind[parents[k]] if parents[k]>=0 else 0)
# combined joints/weights in pr.parts order
JI=np.vstack([p['ji'] for p in pr.parts]); JW=np.vstack([p['jw'] for p in pr.parts])
print('joints',len(names),'verts',len(JI),'bind hips/head',bind[0],bind[names.index('Head')])
def qmat(q):
    x,y,z,w=[float(v) for v in q]; n=math.sqrt(x*x+y*y+z*z+w*w); x,y,z,w=x/n,y/n,z/n,w/n
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def skin(P,N,rots,root):
    G=np.zeros((len(names),3,3)); T=np.zeros((len(names),3))
    for i in range(len(names)):
        p=parents[i]; R=qmat(rots.get(names[i],[0,0,0,1]))
        if p<0: G[i]=R; T[i]=root
        else: G[i]=G[p]@R; T[i]=T[p]+G[p]@(bind[i]-bind[p])
    out=np.zeros_like(P); on=np.zeros_like(N)
    for k in range(4):
        jj=JI[:,k]; w=JW[:,k:k+1]
        out+=w*(np.einsum('nij,nj->ni',G[jj],P-bind[jj])+T[jj])
        on+=w*np.einsum('nij,nj->ni',G[jj],N)
    on/=np.maximum(np.linalg.norm(on,axis=1,keepdims=True),1e-9)
    return out,on
def frame(clip,f,morph_t,offset):
    d=json.load(open(ANIM+f't3_{clip}.json')); nf=len(d['root_t']); f=min(f,nf-1)
    rots={b:d['rot_xyzw'][b][f] for b in d['bones']}
    root=np.array(d['root_t'][f],float); root[1]+=bind[0][1]-0.94; root=root+offset
    P,N,_,_=pr.pose(morph_t % 8.0)
    return skin(P,N,rots,root),root
segments=[('neutral',2,1),('walk_fwd',1,2),('dash_fwd',2,1),('sidestep_a',2,1),
          ('light',2,1),('medium',2,1),('heavy',2,1),('neutral',2,1)]
frames=[]; offset=np.zeros(3); seg_info=[]
for clip,step,rep in segments:
    d=json.load(open(ANIM+f't3_{clip}.json')); nf=len(d['root_t'])
    for r in range(rep):
        start=len(frames)
        for f in range(0,nf,step):
            (pp,nn),root=frame(clip,f,len(frames)/30.0,offset)
            follow=np.array([root[0]*0.88,0,root[2]*0.55])
            cam=tuple(np.array([-2.02,1.34,2.82])+follow); look=tuple(np.array([0.05,0.92,0.0])+follow)
            frames.append((pp,nn,cam,look))
        offset=offset+(np.array(d['root_t'][-1])-np.array(d['root_t'][0]))*np.array([1,0,1])
        seg_info.append([clip,start,len(frames)])
    print(clip,'frames',len(frames),'offset',offset.round(2),flush=True)
bounds=sorted(set(s for _,s,_ in seg_info if s>0))
for b in bounds:
    for k in range(5):
        i=b-2+k
        if 0<i<len(frames):
            a=frames[b-3]; c=frames[b+2]; t=(k+1)/6
            pp=((1-t)*a[0]+t*c[0]); nn=((1-t)*a[1]+t*c[1])
            nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
            cam=tuple((1-t)*np.array(a[2])+t*np.array(c[2])); look=tuple((1-t)*np.array(a[3])+t*np.array(c[3]))
            frames[i]=(pp,nn,cam,look)
print('total frames',len(frames),seg_info)
W,H=1280,720; bg=pr.make_bg(W,H,D+'proof/bg1280.png')
# pr.render uses eyes12 proof atlas/tri/uv (same model) - regenerate paths exist after import
rast_cmd=[pr.RASTER,str(W),str(H),str(pr.NV),str(len(pr.tri)),pr.D+'proof/atlas_after.raw',pr.D+'proof/tri_after.bin',pr.D+'proof/uv_after.bin',bg,'0','1.6','0.5','0','1.58','0','1']
rast=subprocess.Popen(rast_cmd,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
out_mp4='/home/hatch/workspace/your_files/okashii-baked-perfected-full-dec24.mp4'
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','medium',out_mp4],stdin=subprocess.PIPE)
contact_idx=[10,70,110,150,180,210,240,len(frames)-10]
contact=[]
for i,(pp,nn,cam,look) in enumerate(frames):
    rast.stdin.write(np.array([*cam,*look],dtype=np.float32).tobytes())
    rast.stdin.write(pp.astype(np.float32).tobytes()); rast.stdin.write(nn.astype(np.float32).tobytes()); rast.stdin.flush()
    buf=rast.stdout.read(W*H*3); ff.stdin.write(buf)
    if i in contact_idx: contact.append(Image.fromarray(np.frombuffer(buf,np.uint8).reshape(H,W,3).copy()))
    if i%40==0: print('frame',i,flush=True)
rast.stdin.close(); rast.wait(); ff.stdin.close(); ff.wait(); print('video done',out_mp4)
panel=Image.new('RGB',(640*4,360*2))
for i,im in enumerate(contact[:8]): panel.paste(im.resize((640,360)),((i%4)*640,(i//4)*360))
panel.save('/home/hatch/workspace/your_files/okashii-baked-perfected-full-dec24-contact.png')
# closeup panel: face blink/talk + full stance/light/heavy/walk, no text
PW=PH=640; pbg=pr.make_bg(PW,PH,D+'proof/bg640.png')
def cf(clip,f,mt):
    (pp,nn),root=frame(clip,f,mt,np.zeros(3)); return pp,nn
cells=[
 (cf('neutral',30,0.30),(-2.55,1.38,3.55),(0.05,0.92,0)),
 (cf('light',20,1.95),(-2.55,1.38,3.55),(0.3,0.95,0)),
 (cf('heavy',28,3.10),(-2.55,1.38,3.55),(0.3,0.95,0)),
 (cf('walk_fwd',10,0.60),(-2.55,1.38,3.55),(0.3,0.92,0)),
 (cf('neutral',30,1.10),(-0.55,1.66,0.95),(0,1.55,0)),   # face third closed
 (cf('neutral',30,1.95),(-0.55,1.66,0.95),(0,1.55,0)),   # face AA talk
 (cf('neutral',30,0.60),(-0.55,1.66,0.95),(0,1.55,0)),   # lower blink
 (cf('neutral',30,3.10),(0.85,1.62,0.75),(0,1.55,0)),    # side OH cavity
 (cf('neutral',30,0.30),(2.55,1.38,-3.55),(0,0.92,0)),   # back
]
imgs=pr.render([(pp,nn,cam,look) for (pp,nn),cam,look in cells],PW,PH,pbg)
panel2=Image.new('RGB',(PW*3,PH*3))
for i,im in enumerate(imgs): panel2.paste(im,((i%3)*PW,(i//3)*PH))
panel2.save('/home/hatch/workspace/your_files/okashii-baked-perfected-full-dec24-panel.png')
meta=dict(frames=len(frames),fps=30,segments=seg_info,video=out_mp4,
  note='Feng Wei t7_fen clips neutral/walk/dash/sidestep/light/medium/heavy + blink_talk morph timeline continuous; exact eyes12 model bytes; no text')
json.dump(meta,open(D+'proof/render-meta.json','w'),indent=1); print(json.dumps(meta,indent=1))
