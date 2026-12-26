# Proof via APPROVED headfix C rasterizer (textured), reading shipped GLB directly.
# Skin+lids: real base-color texture. Other donors: vertex colors via palette
# strip inside the 4096 canvas (raster hardcodes 4096x4096x3).
# Signed: Muse Fringe
import sys,io,json,subprocess,math,os
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes11-innermouth-dec24/src')
from glb import *
import numpy as np
from PIL import Image,ImageDraw
D='/home/hatch/workspace/wh-okashii-eyes11-innermouth-dec24/'
MODEL=sys.argv[1] if len(sys.argv)>1 else D+'okashii-eyes11.glb'
TAG=sys.argv[2] if len(sys.argv)>2 else 'after'
j,b=load(MODEL)
def acc_sparse(ai):
    a=j['accessors'][ai]; n=a['count']
    if 'bufferView' in a: out=acc(j,b,ai).astype(np.float64).reshape(n,3)
    else: out=np.zeros((n,3))
    if 'sparse' in a:
        sp=a['sparse']; idx=np.frombuffer(b[j['bufferViews'][sp['indices']['bufferView']].get('byteOffset',0):
            j['bufferViews'][sp['indices']['bufferView']].get('byteOffset',0)+sp['count']*4],dtype=np.uint32)
        vals=np.frombuffer(b[j['bufferViews'][sp['values']['bufferView']].get('byteOffset',0):
            j['bufferViews'][sp['values']['bufferView']].get('byteOffset',0)+sp['count']*12],dtype=np.float32).reshape(-1,3)
        out[idx]=vals
    return out
# animation
anim=j['animations'][0]
node_weights={}; jaw_q=None; times=None
for ch in anim['channels']:
    smp=anim['samplers'][ch['sampler']]
    t=acc(j,b,smp['input']).ravel().astype(np.float64); times=t
    out=acc(j,b,smp['output']).astype(np.float64)
    if ch['target']['path']=='weights':
        node_weights[ch['target']['node']]=out.reshape(len(t),-1)
    elif ch['target']['path']=='rotation':
        jaw_q=out.reshape(len(t),4)
def interp(arr,t):
    i=np.searchsorted(times,t)-1; i=max(0,min(i,len(times)-2))
    f=(t-times[i])/(times[i+1]-times[i]); return arr[i]*(1-f)+arr[i+1]*f
# meshes
parts=[]
for ni,node in enumerate(j['nodes']):
    if 'mesh' not in node: continue
    mesh=j['meshes'][node['mesh']]; prim=mesh['primitives'][0]; at=prim['attributes']
    p=dict(name=node['name'],node=ni,
      pos=acc(j,b,at['POSITION']).astype(np.float64),
      nrm=acc(j,b,at['NORMAL']).astype(np.float64),
      tri=acc(j,b,prim['indices']).ravel().astype(np.int64).reshape(-1,3),
      ji=acc(j,b,at['JOINTS_0']).astype(np.int64),
      jw=acc(j,b,at['WEIGHTS_0']).astype(np.float64),
      uv=acc(j,b,at['TEXCOORD_0']).astype(np.float64) if 'TEXCOORD_0' in at else None,
      col=acc(j,b,at['COLOR_0']).astype(np.float64) if 'COLOR_0' in at else None,
      morphs=[acc_sparse(tg['POSITION']) for tg in prim.get('targets',[])],
      nmorphs=[acc_sparse(tg['NORMAL']) if 'NORMAL' in tg else None for tg in prim.get('targets',[])])
    if p['name'] in os.environ.get('HIDE','').split(','): print('HIDE',p['name']); continue
    parts.append(p); print(p['name'],len(p['pos']),len(p['tri']),'morphs',len(p['morphs']))
JAW_J=len(j['skins'][0]['joints'])-1; PIVOT=np.array([0.0,1.588,-0.005])
def pose(t):
    q=interp(jaw_q,t); ang=2*math.asin(max(-1,min(1,q[0])))
    Rx=np.array([[1,0,0],[0,math.cos(ang),-math.sin(ang)],[0,math.sin(ang),math.cos(ang)]])
    verts=[];nrms=[];tris=[];uvs=[];off=0
    for p in parts:
        P=p['pos'].copy()
        if p['node'] in node_weights and p['morphs']:
            w=interp(node_weights[p['node']],t)
            for k,m in enumerate(p['morphs']):
                if abs(w[k])>1e-4: P+=w[k]*m
        N=p['nrm'].copy()
        if p['node'] in node_weights and p['morphs']:
            w=interp(node_weights[p['node']],t)
            for k,m in enumerate(p['nmorphs']):
                if m is not None and abs(w[k])>1e-4: N=N+w[k]*m
            ln=np.linalg.norm(N,axis=1,keepdims=True); N=N/np.maximum(ln,1e-12)
        jaw_w=np.zeros(len(P))
        for c in range(4): jaw_w+=np.where(p['ji'][:,c]==JAW_J,p['jw'][:,c],0)
        if jaw_w.max()>0 and abs(ang)>1e-6:
            rot=(P-PIVOT)@Rx.T+PIVOT; P=P*(1-jaw_w[:,None])+rot*jaw_w[:,None]
            N=N*(1-jaw_w[:,None])+(N@Rx.T)*jaw_w[:,None]
        verts.append(P); nrms.append(N); tris.append(p['tri']+off)
        uvs.append(p['uv'] if p['uv'] is not None else np.zeros((len(P),2)))
        off+=len(P)
    return np.vstack(verts),np.vstack(nrms),np.vstack(tris),np.vstack(uvs)
# texture atlas
bv=j['bufferViews'][j['images'][0]['bufferView']]
tex=Image.open(io.BytesIO(b[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB')
STRIP=256; TOP=4096-STRIP
canvas=np.zeros((4096,4096,3),np.uint8)
canvas[:TOP]=np.asarray(tex.resize((4096,TOP),Image.LANCZOS))
# palette from donor vertex colors (non-UV parts)
# bake each donor part's vertex colors into an atlas tile (planar xy UV):
# palette-point UVs interpolate across cells and band; tile UVs interpolate color correctly.
donor_parts=[p for p in parts if p['uv'] is None and p['col'] is not None]
TW,TH=256,128
tile_uv={}
for ti,p in enumerate(donor_parts):
    tx0=(ti%16)*TW; ty0=TOP+(ti//16)*TH
    xy=p['pos'][:,:2]; mn=xy.min(0); sp=np.maximum(xy.max(0)-mn,1e-6)
    uvn=(xy-mn)/sp
    tile=np.zeros((TH,TW,3),np.uint8)
    px=np.c_[uvn[:,0]*(TW-1),uvn[:,1]*(TH-1)]
    _ao=0.30 if p['name'] in ('GNM_MOUTH_SOCK','GNM_TONGUE','GNM_GUMS_UPPER','GNM_GUMS_LOWER','GNM_SOFT_PALATE','GNM_UVULA','GNM_PHARYNX') else 1.0
    cols255=np.clip(p['col']*255*_ao,0,255)
    for tri_ in p['tri'][np.argsort(p['pos'][p['tri'],2].mean(1))]:  # back-to-front tile paint
        a,b,c_=px[tri_]; lo=np.floor(np.minimum(np.minimum(a,b),c_)).astype(int); hi=np.ceil(np.maximum(np.maximum(a,b),c_)).astype(int)
        lo=np.maximum(lo,0); hi=np.minimum(hi,[TW-1,TH-1])
        if hi[0]<lo[0] or hi[1]<lo[1]: continue
        yy,xx=np.mgrid[lo[1]:hi[1]+1,lo[0]:hi[0]+1]
        den=(b[1]-c_[1])*(a[0]-c_[0])+(c_[0]-b[0])*(a[1]-c_[1])
        if abs(den)<1e-9: continue
        w0=((b[1]-c_[1])*(xx-c_[0])+(c_[0]-b[0])*(yy-c_[1]))/den
        w1=((c_[1]-a[1])*(xx-c_[0])+(a[0]-c_[0])*(yy-c_[1]))/den
        w2=1-w0-w1; m=(w0>=-0.02)&(w1>=-0.02)&(w2>=-0.02)
        if not m.any(): continue
        colr=w0[...,None]*cols255[tri_[0]]+w1[...,None]*cols255[tri_[1]]+w2[...,None]*cols255[tri_[2]]
        tile[lo[1]:hi[1]+1,lo[0]:hi[0]+1][m]=np.clip(colr[m],0,255).astype(np.uint8)
    if os.environ.get('TILETEST'):
        tile[:]=[(255,0,0),(0,255,0),(0,0,255),(255,255,0),(255,0,255),(0,255,255),(255,128,0),(128,0,255),(0,128,255),(128,255,0),(255,0,128),(0,255,128),(128,128,128),(64,64,255)][ti%14]
    canvas[ty0:ty0+TH,tx0:tx0+TW]=tile
    tile_uv[p['name']]=np.c_[(tx0+uvn[:,0]*(TW-1))/4096.0,(ty0+uvn[:,1]*(TH-1))/4096.0]
print('atlas tiles baked',len(donor_parts))
canvas.astype(np.uint8).tofile(D+'proof/atlas_'+TAG+'.raw') if not os.environ.get('CACHE') else None
_,_,tri,uv=pose(0.0)
uv2=uv.copy(); uv2[:,1]*=TOP/4096.0
off=0
for p in parts:
    n=len(p['pos'])
    if p['name'] in tile_uv: uv2[off:off+n]=tile_uv[p['name']]
    off+=n
tri.astype(np.int32).tofile(D+'proof/tri_'+TAG+'.bin'); uv2.astype(np.float32).tofile(D+'proof/uv_'+TAG+'.bin') if not os.environ.get('CACHE') else None
NV=sum(len(p['pos']) for p in parts)
print('combined verts',NV,'tris',len(tri))
def make_bg(W,H,path):
    SS=2; sw,sh=W*SS,H*SS
    yy,xx=np.mgrid[0:sh,0:sw].astype(np.float64); horizon=sh*0.72
    img=np.zeros((sh,sw,3)); t=np.clip(yy/horizon,0,1)
    img[...,0]=26+34*(1-t); img[...,1]=24+26*(1-t); img[...,2]=38+34*(1-t)
    glow=np.exp(-(((xx-sw*0.5)/(sw*0.42))**2+((yy-sh*0.34)/(sh*0.42))**2))
    img+=glow[...,None]*np.array([58,44,26])
    floor=yy>=horizon; ft=np.clip((yy-horizon)/max(sh-horizon,1),0,1)
    img[floor,0]=52-18*ft[floor]; img[floor,1]=44-14*ft[floor]; img[floor,2]=40-10*ft[floor]
    vig=1-0.42*(((xx/sw-0.5)*2)**2+((yy/sh-0.5)*2)**2)/2
    img*=np.clip(vig,0.45,1)[...,None]
    Image.fromarray(np.clip(img,0,255).astype(np.uint8)).save(path)
    open(path.replace('.png','.raw'),'wb').write(np.clip(img,0,255).astype(np.uint8).tobytes())
    return path.replace('.png','.raw')
RASTER='/home/hatch/workspace/wh-okashii-headfix-dec24/raster'
def render(frames,W,H,bgraw):
    cmd=[RASTER,str(W),str(H),str(NV),str(len(tri)),D+'proof/atlas_'+TAG+'.raw',D+'proof/tri_'+TAG+'.bin',D+'proof/uv_'+TAG+'.bin',bgraw,
         '0','1.6','0.5','0','1.58','0','1']
    p=subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    out=[]
    for (pp,nn,cam,look) in frames:
        p.stdin.write(np.array([*cam,*look],dtype=np.float32).tobytes())
        p.stdin.write(pp.astype(np.float32).tobytes()); p.stdin.write(nn.astype(np.float32).tobytes()); p.stdin.flush()
        buf=p.stdout.read(W*H*3); out.append(Image.fromarray(np.frombuffer(buf,np.uint8).reshape(H,W,3).copy()))
    p.stdin.close(); p.wait(); return out
if __name__=='__main__':
    W=H=640; bg=make_bg(W,H,D+'proof/bg640.png')
    shots=[('third rest',0.30,(0,1.645,0.38),(0,1.638,0.03)),
           ('third half 0.95s',0.95,(0,1.645,0.38),(0,1.638,0.03)),
           ('third closed 1.10s',1.10,(0,1.645,0.38),(0,1.638,0.03)),
           ('third side closed',1.10,(0.34,1.645,0.18),(0,1.638,0.03)),
           ('lower eyes rest',0.30,(0,1.605,0.38),(0,1.598,0.02)),
           ('lower blink 0.60s',0.60,(0,1.605,0.38),(0,1.598,0.02)),
           ('mouth rest',0.30,(0,1.545,0.38),(0,1.533,0.03)),
           ('mouth AA 1.95s',1.95,(0,1.545,0.38),(0,1.533,0.03)),
           ('mouth MM 2.20s',2.20,(0,1.545,0.38),(0,1.533,0.03)),
           ('mouth OH 3.10s',3.10,(0,1.545,0.38),(0,1.533,0.03)),
           ('mouth OO 3.40s',3.40,(0,1.545,0.38),(0,1.533,0.03)),
           ('mouth side rest',0.30,(0.34,1.545,0.18),(0,1.533,0.03)),
           ('mouth side AA',1.95,(0.34,1.545,0.18),(0,1.533,0.03)),
           ('mouth side OH',3.10,(0.34,1.545,0.18),(0,1.533,0.03)),
           ('mouth side OO',3.40,(0.34,1.545,0.18),(0,1.533,0.03)),
           ('face rest',0.30,(0,1.62,0.42),(0,1.605,0.02)),
           ('face third closed',1.10,(0,1.62,0.42),(0,1.605,0.02)),
           ('face AA',1.95,(0,1.62,0.42),(0,1.605,0.02))]
    if os.environ.get('QUICK2'):
        shots=[s_ for s_ in shots if s_[0] in ('mouth AA 1.95s','mouth side AA')]
    if os.environ.get('QUICK'):
        shots=[s_ for s_ in shots if s_[0] in ('third rest','third half 0.95s','third closed 1.10s','face third closed')]
    frames=[]
    for label,t,cam,look in shots:
        P,N,_,_=pose(t); frames.append((P,N,cam,look)); print(label,flush=True)
    imgs=render(frames,W,H,bg)
    panel=Image.new('RGB',(W*4,H*((len(shots)+3)//4)),(16,16,20)); dr=ImageDraw.Draw(panel)
    for i,(label,_,_,_) in enumerate(shots):
        x,y=(i%4)*W,(i//4)*H
        panel.paste(imgs[i].crop((140,140,500,500)).resize((W,H)),(x,y))
        dr.text((x+12,y+10),TAG+' '+label,fill=(255,215,110))
    panel.save(D+'proof/strip_'+TAG+'.png'); print('saved',TAG,panel.size)

def video():
    W=H=640; bg=make_bg(W,H,D+'proof/bg640.png')
    cmd=[RASTER,str(W),str(H),str(NV),str(len(tri)),D+'proof/atlas_'+TAG+'.raw',D+'proof/tri_'+TAG+'.bin',D+'proof/uv_'+TAG+'.bin',bg,
         '0','1.6','0.5','0','1.58','0','1']
    rast=subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-',
        '-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','medium',D+'proof/okashii_'+TAG+'.mp4'],stdin=subprocess.PIPE)
    cam=(0,1.62,0.38); look=(0,1.605,0.02)
    for fr in range(192):
        t=fr/24.0; P,N,_,_=pose(t)
        rast.stdin.write(np.array([*cam,*look],dtype=np.float32).tobytes())
        rast.stdin.write(P.astype(np.float32).tobytes()); rast.stdin.write(N.astype(np.float32).tobytes()); rast.stdin.flush()
        ff.stdin.write(rast.stdout.read(W*H*3))
    rast.stdin.close(); rast.wait(); ff.stdin.close(); ff.wait(); print('video done')
