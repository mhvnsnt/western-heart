# Proof via APPROVED headfix C rasterizer (textured), reading shipped GLB directly.
# Skin+lids: real base-color texture. Other donors: vertex colors via palette
# strip inside the 4096 canvas (raster hardcodes 4096x4096x3).
# Signed: Muse Fringe
import sys,io,json,subprocess,math
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes3-texlid-dec24/src')
from glb import *
import numpy as np
from PIL import Image,ImageDraw
D='/home/hatch/workspace/wh-okashii-eyes3-texlid-dec24/'
j,b=load(D+'okashii-eyes3.glb')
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
      morphs=[acc_sparse(tg['POSITION']) for tg in prim.get('targets',[])])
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
        jaw_w=np.zeros(len(P))
        for c in range(4): jaw_w+=np.where(p['ji'][:,c]==JAW_J,p['jw'][:,c],0)
        if jaw_w.max()>0 and abs(ang)>1e-6:
            rot=(P-PIVOT)@Rx.T+PIVOT; P=P*(1-jaw_w[:,None])+rot*jaw_w[:,None]
            N=p['nrm']*(1-jaw_w[:,None])+(p['nrm']@Rx.T)*jaw_w[:,None]
        else: N=p['nrm']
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
    cols255=np.clip(p['col']*255,0,255)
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
    canvas[ty0:ty0+TH,tx0:tx0+TW]=tile
    tile_uv[p['name']]=np.c_[(tx0+uvn[:,0]*(TW-1))/4096.0,(ty0+uvn[:,1]*(TH-1))/4096.0]
print('atlas tiles baked',len(donor_parts))
canvas.astype(np.uint8).tofile(D+'proof/atlas.raw')
_,_,tri,uv=pose(0.0)
uv2=uv.copy(); uv2[:,1]*=TOP/4096.0
off=0
for p in parts:
    n=len(p['pos'])
    if p['name'] in tile_uv: uv2[off:off+n]=tile_uv[p['name']]
    off+=n
tri.astype(np.int32).tofile(D+'proof/tri.bin'); uv2.astype(np.float32).tofile(D+'proof/uv.bin')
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
    cmd=[RASTER,str(W),str(H),str(NV),str(len(tri)),D+'proof/atlas.raw',D+'proof/tri.bin',D+'proof/uv.bin',bgraw,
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
    shots=[('rest 0.30s',0.30,(0,1.62,0.38),(0,1.605,0.02)),
           ('lower blink 0.60s',0.60,(0,1.62,0.38),(0,1.605,0.02)),
           ('third blink 1.05s',1.05,(0,1.62,0.38),(0,1.605,0.02)),
           ('AA talk 1.95s',1.95,(0,1.62,0.38),(0,1.605,0.02)),
           ('OH talk 3.10s',3.10,(0,1.62,0.38),(0,1.605,0.02)),
           ('OO talk 3.40s',3.40,(0.28,1.605,0.30),(0,1.585,0.02)),
           ('third blink 5.05s',5.05,(0,1.62,0.38),(0,1.605,0.02)),
           ('AA side 1.95s',1.95,(0.40,1.605,0.05),(0,1.585,0.02))]
    frames=[]
    for label,t,cam,look in shots:
        P,N,_,_=pose(t); frames.append((P,N,cam,look)); print(label,flush=True)
    imgs=render(frames,W,H,bg)
    # timing chart
    CH=300; panel=Image.new('RGB',(W*4,H*2+CH),(16,16,20)); dr=ImageDraw.Draw(panel)
    for i,(label,_,_,_) in enumerate(shots):
        x,y=(i%4)*W,(i//4)*H; panel.paste(imgs[i],(x,y)); dr.text((x+12,y+10),label,fill=(255,215,110))
    # chart: lower (cyan) vs third (magenta) blink weights from GLB animation
    main_w=node_weights[0]; order=j['meshes'][0]['extras']['targetNames']
    lo=main_w[:,order.index('blink_L')]; th=main_w[:,order.index('blink_3')]
    x0,y0,x1,y1=60,H*2+50,W*4-60,H*2+CH-50
    dr.rectangle([x0,y0,x1,y1],outline=(120,120,130))
    for tt in range(9):
        x=x0+(x1-x0)*tt/8; dr.line([x,y0,x,y1],fill=(55,55,65)); dr.text((x-8,y1+8),f'{tt}s',fill=(200,200,200))
    for arr,colr,name,yy in [(lo,(80,220,255),'lower eyes  period 2.0s  peaks 0.60/2.60/4.60/6.60',y0-32),
                             (th,(255,90,200),'third eye  period 4.0s (2.0x)  peaks 1.05/5.05  delay 0.45s  slower',y0-16)]:
        pts=[(x0+(x1-x0)*times[k]/8, y1-(y1-y0)*arr[k]) for k in range(len(times))]
        dr.line(pts,fill=colr,width=3); dr.text((x0,yy),name,fill=colr)
    panel.save(D+'proof/frame_strip_timing.png'); print('saved strip',panel.size)
    panel.resize((1920,int(1920*panel.size[1]/panel.size[0]))).save(D+'proof/frame_strip_timing_view.png')
    # closeups: third eye rest/blink, face eyes rest/blink, mouth rest/AA/OH
    cshots=[('third rest',0.30,(0,1.645,0.38),(0,1.638,0.03)),
            ('third blink 1.05s',1.05,(0,1.645,0.38),(0,1.638,0.03)),
            ('eyes rest',0.30,(0,1.605,0.38),(0,1.598,0.02)),
            ('eyes blink 0.60s',0.60,(0,1.605,0.38),(0,1.598,0.02)),
            ('mouth rest',0.30,(0,1.545,0.38),(0,1.533,0.03)),
            ('mouth AA 1.95s',1.95,(0,1.545,0.38),(0,1.533,0.03)),
            ('mouth OH 3.10s',3.10,(0,1.545,0.38),(0,1.533,0.03)),
            ('mouth OO 3.40s',3.40,(0,1.545,0.38),(0,1.533,0.03)),
            ('mouth AA side 1.95s',1.95,(0.34,1.54,0.16),(0,1.53,0.02)),
            ('mouth OH side 3.10s',3.10,(0.34,1.54,0.16),(0,1.53,0.02)),
            ('teeth AA 1.95s',1.95,(0,1.535,0.30),(0,1.528,0.03)),
            ('face rest 0.30s',0.30,(0,1.60,0.42),(0,1.585,0.02))]
    cframes=[]
    for label,t,cam,look in cshots:
        P,N,_,_=pose(t); cframes.append((P,N,cam,look))
    cimgs=render(cframes,W,H,bg)
    cpanel=Image.new('RGB',(W*4,H*3),(16,16,20)); cdr=ImageDraw.Draw(cpanel)
    for i,(label,_,_,_) in enumerate(cshots):
        x,y=(i%4)*W,(i//4)*H; cpanel.paste(cimgs[i].crop((160,160,480,480)).resize((W,H)),(x,y)); cdr.text((x+12,y+10),label,fill=(255,215,110))
    cpanel.save(D+'proof/closeup_strip.png'); print('saved closeups',cpanel.size)

def video():
    W=H=640; bg=make_bg(W,H,D+'proof/bg640.png')
    cmd=[RASTER,str(W),str(H),str(NV),str(len(tri)),D+'proof/atlas.raw',D+'proof/tri.bin',D+'proof/uv.bin',bg,
         '0','1.6','0.5','0','1.58','0','1']
    rast=subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-',
        '-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','medium',D+'proof/okashii_eyes3.mp4'],stdin=subprocess.PIPE)
    cam=(0,1.62,0.38); look=(0,1.605,0.02)
    for fr in range(192):
        t=fr/24.0; P,N,_,_=pose(t)
        rast.stdin.write(np.array([*cam,*look],dtype=np.float32).tobytes())
        rast.stdin.write(P.astype(np.float32).tobytes()); rast.stdin.write(N.astype(np.float32).tobytes()); rast.stdin.flush()
        ff.stdin.write(rast.stdout.read(W*H*3))
    rast.stdin.close(); rast.wait(); ff.stdin.close(); ff.wait(); print('video done')
