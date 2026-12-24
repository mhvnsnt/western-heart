# Measure painted source mouth line vs current aperture. Muse Fringe
import sys, io, json
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes10-mouthline-dec24/src')
from glb import *
import numpy as np
from PIL import Image

def skin_and_tex(path):
    j,b=load(path)
    nodes={n['name']:n for n in j['nodes'] if 'name' in n}
    pr=j['meshes'][nodes['OkashiiGyoza']['mesh']]['primitives'][0] if 'OkashiiGyoza' in nodes else j['meshes'][0]['primitives'][0]
    pos=acc(j,b,pr['attributes']['POSITION']).astype(float)
    uv=acc(j,b,pr['attributes']['TEXCOORD_0']).astype(float)
    nrm=acc(j,b,pr['attributes']['NORMAL']).astype(float)
    tri=acc(j,b,pr['indices']).ravel().astype(int).reshape(-1,3)
    bv=j['bufferViews'][j['images'][0]['bufferView']]
    tex=np.asarray(Image.open(io.BytesIO(b[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB')).astype(float)
    return j,b,nodes,pr,pos,uv,nrm,tri,tex

def sample(tex,uv):
    x=np.clip((uv[:,0]%1)*(tex.shape[1]-1),0,tex.shape[1]-1)
    y=np.clip((uv[:,1]%1)*(tex.shape[0]-1),0,tex.shape[0]-1)
    x0=x.astype(int); y0=y.astype(int); x1=np.minimum(x0+1,tex.shape[1]-1); y1=np.minimum(y0+1,tex.shape[0]-1)
    fx=(x-x0)[:,None]; fy=(y-y0)[:,None]
    return (tex[y0,x0]*(1-fx)*(1-fy)+tex[y0,x1]*fx*(1-fy)+tex[y1,x0]*(1-fx)*fy+tex[y1,x1]*fx*fy)

# --- rasterize front skin mouth region at 0.1mm, sample texture per pixel ---
def raster(pos,uv,nrm,tri,tex,xr=(-0.030,0.030),yr=(1.505,1.555),res=0.0001):
    cent=pos[tri].mean(1)
    m=(np.abs(cent[:,0])<0.035)&(cent[:,1]>1.495)&(cent[:,1]<1.565)&(cent[:,2]>0.03)
    t=tri[m]
    W=int((xr[1]-xr[0])/res); H=int((yr[1]-yr[0])/res)
    img=np.full((H,W,3),np.nan); zbuf=np.full((H,W),-1e9)
    # barycentric raster per tri (mouth tris only, small)
    for a,b_,c in t:
        P=pos[[a,b_,c]]; U=uv[[a,b_,c]]
        if nrm[[a,b_,c],2].mean()<0.2: continue
        px=(P[:,0]-xr[0])/res; py=(P[:,1]-yr[0])/res
        x0,x1=int(max(0,np.floor(px.min()))),int(min(W-1,np.ceil(px.max())))
        y0,y1=int(max(0,np.floor(py.min()))),int(min(H-1,np.ceil(py.max())))
        if x1<x0 or y1<y0: continue
        xs,ys=np.meshgrid(np.arange(x0,x1+1)+0.5,np.arange(y0,y1+1)+0.5)
        d=(py[1]-py[2])*(px[0]-px[2])+(px[2]-px[1])*(py[0]-py[2])
        if abs(d)<1e-9: continue
        wa=((py[1]-py[2])*(xs-px[2])+(px[2]-px[1])*(ys-py[2]))/d
        wb=((py[2]-py[0])*(xs-px[2])+(px[0]-px[2])*(ys-py[2]))/d
        wc=1-wa-wb
        inside=(wa>=-0.01)&(wb>=-0.01)&(wc>=-0.01)
        if not inside.any(): continue
        zz=wa*P[0,2]+wb*P[1,2]+wc*P[2,2]
        uu=wa*U[0,0]+wb*U[1,0]+wc*U[2,0]; vv=wa*U[0,1]+wb*U[1,1]+wc*U[2,1]
        sub_z=zbuf[y0:y1+1,x0:x1+1]; upd=inside&(zz>sub_z)
        if not upd.any(): continue
        col=sample(tex,np.c_[uu[upd],vv[upd]])
        img[y0:y1+1,x0:x1+1][upd]=col; sub_z[upd]=zz[upd]
    return img,xr,yr,res

for label,path in [('SOURCE uncut','/home/hatch/workspace/western-heart-okashii-fix-dec23/okashii-fixed.glb'),
                   ('EYES9 current','/home/hatch/workspace/wh-okashii-eyes9-lidtex-dec24/okashii-eyes9.glb')]:
    j,b,nodes,pr,pos,uv,nrm,tri,tex=skin_and_tex(path)
    print(label,'tex',tex.shape,'skin verts',len(pos))
    img,xr,yr,res=raster(pos,uv,nrm,tri,tex)
    np.save(f"/tmp/raster_{label.split()[0].lower()}.npy",img)
    # darkness/redness profile: lip paint = darker + redder than skin
    lum=np.nanmean(img,axis=2); red=img[:,:,0]-0.5*(img[:,:,1]+img[:,:,2])
    score=(200-lum)+1.5*np.maximum(red-20,0)  # mouth-line score
    ys=yr[0]+(np.arange(img.shape[0])+0.5)*res
    print(" y_mm  lum(|x|<8mm) red  score  lum(x 10-16) score2")
    for i in range(img.shape[0]-1,-1,-5):  # every 0.5mm top->down
        c=slice(int(( -0.008-xr[0])/res),int((0.008-xr[0])/res))
        s1=slice(int((0.010-xr[0])/res),int((0.016-xr[0])/res)); s2=slice(int((-0.016-xr[0])/res),int((-0.010-xr[0])/res))
        print(f" {ys[i]*1000:7.1f} {np.nanmean(lum[i,c]):7.1f} {np.nanmean(red[i,c]):6.1f} {np.nanmean(score[i,c]):7.1f}   {np.nanmean(lum[i,s1]):7.1f}/{np.nanmean(lum[i,s2]):6.1f} {np.nanmean(score[i,s1]):6.1f}/{np.nanmean(score[i,s2]):6.1f}")
    # per-x darkest line y in 1518-1542 search, center band
    print(" per-x darkest-y (score max, y 1518-1542):")
    rows=np.where((ys>1.518)&(ys<1.542))[0]
    for xmm in range(-18,19,2):
        cx=int((xmm/1000-xr[0])/res); cols=slice(cx-5,cx+6)
        prof=np.nanmean(score[rows][:,cols],axis=1)
        k=np.nanargmax(prof)
        print(f"  x={xmm:+3d}mm darkest y={ys[rows[k]]*1000:.1f} score={prof[k]:.0f} lum={np.nanmean(lum[rows[k],cols]):.0f}")
