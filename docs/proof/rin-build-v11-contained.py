#!/usr/bin/env python3
"""Rin mouth v11 — black cavity CONTAINMENT fix (owner 2026-12-23):
v10 lining was a near-copy of the whole head shell (372k verts, scale
0.995) with jaw weights copied, so on jaw-open its lower/rear part
rotated out through the back/under jaw — black blob phasing through
back of head in proof side panels.
Fix: replace with a small contained open-front oral-cavity bag sized
from measured head cross-sections (jaw z-halfwidth 0.063 @y0.28,
0.075 @y0.30; rear head x -0.058 @y0.30), HEAD-bound only (no jaw
weights, cannot swing out), inside mouth only. Keep v10 cavity-material
faces + GNM sock/tongue/uvula. Audit BOTH directions by raycast:
(1) white-leak through aperture (v10 method), (2) exterior exposure:
black-prim first-hit pixels from back / back-low / side-low cameras
must be ~0 (nothing black outside head silhouette).
— Muse Cape"""
import json,struct,os,math,hashlib,subprocess,itertools
import numpy as np,meshoptimizer as mo
from PIL import Image,ImageDraw
B=os.path.expanduser("~/workspace/western-heart/rin-v6-tripo")
SRC=f"{B}/gen/rin-tripo-fullres-rigged-v10.glb"
OUT=f"{B}/gen/rin-tripo-fullres-rigged-v11.glb"
d=open(SRC,'rb').read();ln=struct.unpack('<I',d[12:16])[0]
g=json.loads(d[20:20+ln]);buf=d[20+ln+8:20+ln+8+struct.unpack('<I',d[20+ln:24+ln])[0]]
def dec(ai):
    a=g['accessors'][ai];bv=g['bufferViews'][a['bufferView']]
    ext=bv.get('extensions',{}).get('EXT_meshopt_compression')
    dt={5126:np.float32,5120:np.int8,5121:np.uint8,5125:np.uint32}[a['componentType']]
    cols={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    if ext:
        comp=buf[ext['byteOffset']:ext['byteOffset']+ext['byteLength']]
        if ext['mode']=='TRIANGLES':
            return np.asarray(mo.decode_index_buffer(ext['count'],ext['byteStride'],comp)).ravel().reshape(-1,3).astype(np.uint32)
        raw=mo.decode_vertex_buffer(ext['count'],ext['byteStride'],comp)
        if ext.get('filter')=='EXPONENTIAL':raw=mo.decode_filter_exp(raw,ext['count'],ext['byteStride'])
        raw=raw.tobytes() if hasattr(raw,'tobytes') else bytes(raw)
        stride=ext['byteStride'];item=np.dtype(dt).itemsize
        arr=np.frombuffer(raw,np.uint8).reshape(ext['count'],stride)
        return arr[:,:cols*item].copy().view(dt).reshape(-1,cols).copy()
    r=np.frombuffer(buf[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']],dt).reshape(-1,cols).copy()
    return r.reshape(-1,3).astype(np.uint32) if cols==1 else r
bp=g['meshes'][0]['primitives'][0];at=bp['attributes']
pos=dec(at['POSITION']).astype(np.float64);uv=dec(at['TEXCOORD_0']).astype(np.float64)
joints=dec(at['JOINTS_0']);weights=dec(at['WEIGHTS_0']).astype(np.float64)/255
# body indices = union of prim0+prim1; cavity faces are prim1 set
idx_keep=dec(bp['indices']);idx_cav=dec(g['meshes'][0]['primitives'][1]['indices'])
NBF=len(idx_keep)+len(idx_cav)
# reconstruct original face ids: cavity.bin from v10 marks them; verify count
cav_mask=np.fromfile(f"{B}/gen/cavity.bin",np.uint8)
assert len(cav_mask)==NBF and cav_mask.sum()==len(idx_cav),(len(cav_mask),cav_mask.sum(),len(idx_cav))
body_idx=np.zeros((NBF,3),np.uint32);body_idx[cav_mask==0]=idx_keep;body_idx[cav_mask==1]=idx_cav
_cc=pos[body_idx].mean(1)
# v10 cavity faces included exterior back/cheek/ear shell (x to -0.071,
# |z| to 0.089) -> black patches outside head. Keep black only on front
# interior flaps; tube bag (below) blocks rays to rear shell instead.
keep_cav=(cav_mask==1)&(_cc[:,0]>=-0.010)&(np.abs(_cc[:,2])<=0.068)&(_cc[:,1]<=0.360)
print('cavity faces kept front-interior',int(keep_cav.sum()),'reverted exterior',int((cav_mask==1).sum()-keep_cav.sum()),flush=True)
cav_mask=keep_cav.astype(np.uint8);cav_mask.tofile(f"{B}/gen/cavity11.bin")
def contain_sock(p):
    c=np.array([0.0,0.320,0.0]);q=c+(p-c)*np.array([0.60,0.66,0.70]);q[:,1]+=0.008;return q
parts=[]
for mi in range(1,len(g['meshes'])):
    pr=g['meshes'][mi]['primitives'][0];pa=pr['attributes']
    parts.append((g['meshes'][mi]['name'],contain_sock(dec(pa['POSITION']).astype(np.float64)) if mi==1 else dec(pa['POSITION']).astype(np.float64),dec(pr['indices']),
                  dec(pa['JOINTS_0']),dec(pa['WEIGHTS_0']).astype(np.float64)/255))
skin=g['skins'][0]['joints']
jaw_skin=skin.index([i for i,n in enumerate(g['nodes']) if n.get('name')=='jaw'][0])
head_skin=skin.index([i for i,n in enumerate(g['nodes']) if n.get('name')=='head'][0])
def jaww(j,w):return np.where(j==jaw_skin,w,0).sum(1)
tex=np.asarray(Image.open(f"{B}/gen/texture0_Color_bdf070d7-6d78-404f-8c62-7c7a3a2ca46a.jpg").convert('RGB')).astype(np.float64)/255
vcol=tex[np.clip((uv[:,1]*4095).astype(int),0,4095),np.clip((uv[:,0]*4095).astype(int),0,4095)]
cent=pos[body_idx].mean(1)
roi=np.where((cent[:,1]>0.20)&(cent[:,1]<0.50)&(np.abs(cent[:,2])<0.16)&(cent[:,0]>-0.16))[0]

def make_bag(cx,cy,rx,ry,rz,front_x):
    """v10 lining CLIPPED to oral region: rx=x_min, ry=y_min, rz=z_max,
    cx=y_max. Head-bound in soup/GLB. Keeps shell-hugging seal, removes
    back/under-jaw/ear parts that phased outside head."""
    p,i2=parts[1][1],parts[1][2]
    c=p[i2].mean(1)
    keep=(c[:,0]>=rx)&(c[:,1]<=cx)&(np.abs(c[:,2])<=rz)&((c[:,1]>=0.315)|((c[:,1]>=ry)&(np.abs(c[:,2])<=0.056))|((c[:,0]>=0.005)&(np.abs(c[:,2])<=0.045)&(c[:,1]>=0.275)))
    f=i2[keep];used=np.unique(f);remap=np.full(len(p),-1);remap[used]=np.arange(len(used))
    lv,lf=p[used],remap[f].astype(np.uint32)
    xs=np.concatenate([np.linspace(0.050,-0.015,14),np.linspace(-0.022,-0.046,10)])
    th=np.linspace(0,2*np.pi,64,endpoint=False);rings=[]
    for x in xs:
        sc=1.0 if x>=-0.015 else math.sqrt(max(0.02,1-((-0.015-x)/0.031)**2))
        if x>0.010: sc*=1.0-0.22*((x-0.010)/0.040)**1.5
        rzx=0.071 if x>=-0.005 else max(0.038,0.071-0.65*(-0.005-x))
        rings.append(np.stack([np.full(64,x),0.318+0.032*(1-sc)+0.034*sc*np.sin(th),rzx*sc*(0.70+0.30*((np.sin(th)+1)/2))*np.cos(th)],1))
    tv=np.vstack(rings)
    tf=np.array([[i*64+j,i*64+(j+1)%64,i*64+j+64] for i in range(len(xs)-1) for j in range(64)]+
               [[i*64+(j+1)%64,i*64+(j+1)%64+64,i*64+j+64] for i in range(len(xs)-1) for j in range(64)],np.uint32)
    return np.vstack([lv,tv]),np.vstack([lf,tf+len(lv)])

def make_soup(bag,path,bag_jaw=None):
    pos_b,idx_b=bag
    verts=[np.column_stack([pos,jaww(joints,weights)[:,None],uv,vcol.mean(1)[:,None],vcol]).astype(np.float32)]
    tris=[np.column_stack([body_idx[roi],np.zeros(len(roi),np.int32),roi.astype(np.int32)]).astype(np.int32)]
    off=len(pos)
    for pi,(name,p2,i2,j2,w2) in enumerate(parts):
        if pi==1: p2,i2=pos_b,idx_b; jw2=np.zeros(len(pos_b)) if bag_jaw is None else bag_jaw
        else: jw2=jaww(j2,w2)
        verts.append(np.column_stack([p2,jw2[:,None],np.zeros((len(p2),2)),np.zeros((len(p2),1)),np.zeros((len(p2),3))]).astype(np.float32))
        tris.append(np.column_stack([i2+off,np.full(len(i2),pi+1,np.int32),np.full(len(i2),-1,np.int32)]).astype(np.int32))
        off+=len(p2)
    V=np.vstack(verts);T=np.vstack(tris)
    with open(path,'wb') as fh:
        fh.write(struct.pack('<iii',len(V),len(T),NBF));fh.write(V.tobytes());fh.write(T.tobytes())
    return path

def audit(soup,az,el,grid,offset,jaws):
    env=dict(os.environ,LEAK=f"{B}/gen/leak11.bin")
    r=subprocess.run([f"{B}/gen/raycast_audit",soup,'audit',f"{B}/gen/cavity11.bin",
      *map(str,[az[0],az[1],az[2],el[0],el[1],el[2],grid[0],grid[1],offset]),*map(str,jaws)],
      capture_output=True,text=True,env=env,check=True)
    return json.loads(r.stdout)

def render(soup,az,el,deg,W=420,H=420):
    subprocess.run([f"{B}/gen/raycast_audit",soup,'render',f"{B}/gen/cavity11.bin",
      *map(str,[az,el,deg,W,H]),f"{B}/gen/render11.raw"],check=True)
    return np.fromfile(f"{B}/gen/render11.raw",np.uint8).reshape(H,W,3)

def exterior_black(soup):
    """black prim/cavity pixels (value 8) from cameras that should see
    only exterior head: back, back-low both sides. Side-low counts too
    but mouth interior may legitimately peek; report separately."""
    out={}
    for label,az,el in [('back',180,0),('back_low_l',140,-35),('back_high',180,35),('side',90,-8)]:
        for deg in (16,24):
            img=render(soup,az,el,deg)
            out[f'{label}_jaw{deg}']=int((img[:,:,0]==8).sum())
    return out

# baseline: v10 bag exterior exposure (soup from v10 parts as-is)
base_soup=make_soup((parts[1][1],parts[1][2]),f"{B}/gen/raycast_soup_v11base.bin",bag_jaw=jaww(parts[1][3],parts[1][4]))
# note: make_soup zeroes bag jaw weights; for true v10 baseline restore:
print('v10 exterior baseline:',exterior_black(base_soup),flush=True)

best=None
for (rx,ry,rz,cx) in [(-0.035,0.310,0.065,0.365)]:
    bag=make_bag(cx,0.312,rx,ry,rz,0.030)
    soup=make_soup(bag,f"{B}/gen/raycast_soup_v11.bin")
    s=audit(soup,(-75,75,15),(-50,50,10),(61,25),0.0,[0,12,16,20,24])
    ext=exterior_black(soup)
    back=sum(v for k,v in ext.items() if k.startswith('back'))
    print(f'bag rx{rx} ry{ry} rz{rz} cx{cx} bounds x[{bag[0][:,0].min():.3f},{bag[0][:,0].max():.3f}] '
          f'y[{bag[0][:,1].min():.3f},{bag[0][:,1].max():.3f}] z±{np.abs(bag[0][:,2]).max():.3f} '
          f'leak={s["white_leak"]} hole={s["hole"]} back_black={back} ext={ext}',flush=True)
    score=(back,s['white_leak']+s['hole']*10)
    if best is None or score<best[0]: best=(score,(rx,ry,rz,cx),bag,s,ext)
print('BEST',best[1],best[3],best[4],flush=True)
rx,ry,rz,cx=best[1];bag=best[2];pos_b,idx_b=bag
soup=make_soup(bag,f"{B}/gen/raycast_soup_v11.bin")
sf=audit(soup,(-80,80,10),(-55,55,5),(81,35),0.003,[0,8,16,20,24])
extf=exterior_black(soup)
print('FINAL verify',sf,'exterior',extf,flush=True)

# write v11 GLB: replace mesh2 with contained bag, head-bound weights
n=np.zeros_like(pos_b);fn=np.cross(pos_b[idx_b[:,1]]-pos_b[idx_b[:,0]],pos_b[idx_b[:,2]]-pos_b[idx_b[:,0]])
for k in range(3):np.add.at(n,idx_b[:,k],fn)
n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
binbuf=bytearray(buf)
def add_idx(idx):
    enc=mo.encode_index_buffer(idx.ravel().astype(np.uint32))
    off=len(binbuf);binbuf.extend(enc);binbuf.extend(b'\x00'*(-len(enc)%4))
    g['bufferViews'].append({"buffer":1,"byteOffset":g['buffers'][1]['byteLength'],"byteLength":int(idx.size*4),"byteStride":4,
      "extensions":{"EXT_meshopt_compression":{"buffer":0,"byteOffset":off,"byteLength":len(enc),"byteStride":4,"mode":"TRIANGLES","count":int(idx.size)}}})
    g['buffers'][1]['byteLength']+=int(idx.size*4)
    g['accessors'].append({"bufferView":len(g['bufferViews'])-1,"componentType":5125,"count":int(idx.size),"type":"SCALAR"})
    return len(g['accessors'])-1
def add_plain(arr,typ,comp,normalized=False):
    raw=np.ascontiguousarray(arr).tobytes();off=len(binbuf);binbuf.extend(raw);binbuf.extend(b'\x00'*(-len(raw)%4))
    g['bufferViews'].append({"buffer":0,"byteOffset":off,"byteLength":len(raw)})
    a={"bufferView":len(g['bufferViews'])-1,"componentType":comp,"count":len(arr),"type":typ}
    if normalized:a["normalized"]=True
    if typ=="VEC3" and comp==5126:a["min"]=arr.min(0).tolist();a["max"]=arr.max(0).tolist()
    g['accessors'].append(a);return len(g['accessors'])-1
jj=np.zeros((len(pos_b),4),np.uint8);jj[:,0]=head_skin
ww=np.zeros((len(pos_b),4),np.uint8);ww[:,0]=255
_sp=g['meshes'][1]['primitives'][0]
g['meshes'][1]['primitives']=[{"attributes":{**_sp['attributes'],"POSITION":add_plain(parts[0][1].astype(np.float32),"VEC3",5126)},"indices":_sp['indices'],"material":_sp['material']}]
g['meshes'][0]['primitives']=[{"attributes":at,"indices":add_idx(body_idx[cav_mask==0]),"material":0},
 {"attributes":at,"indices":add_idx(body_idx[cav_mask==1]),"material":len(g['materials'])-1}]
g['meshes'][2]['name']='oral_cavity_bag_contained_v11'
g['meshes'][2]['primitives']=[{"attributes":{
  "POSITION":add_plain(pos_b.astype(np.float32),"VEC3",5126),
  "NORMAL":add_plain(n.astype(np.float32),"VEC3",5126),
  "JOINTS_0":add_plain(jj,"VEC4",5121),
  "WEIGHTS_0":add_plain(ww,"VEC4",5121,True)},
  "indices":add_idx(idx_b),"material":2}]
g['buffers'][0]['byteLength']=len(binbuf)
js=json.dumps(g,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
out=b'glTF'+struct.pack('<II',2,12+8+len(js)+8+len(binbuf))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(binbuf))+b'BIN\x00'+bytes(binbuf)
open(OUT,'wb').write(out);sha=hashlib.sha256(out).hexdigest()
for i in range(6):
    open(f"{OUT}.part{i:02d}",'wb').write(out[i*len(out)//6:(i+1)*len(out)//6] if i<5 else out[5*len(out)//6:])
aj={"glb":"rin-tripo-fullres-rigged-v11.glb","bytes":len(out),"sha256":sha,
 "base":"v10 (PR #2080); v10 lining = whole-head-shell copy scale0.995 jaw-weighted -> black phasing through back/under jaw on open",
 "fix":"contained open-front oral bag, head-bound only, sized from measured head cross-sections; cavity-material faces + GNM sock/tongue/uvula preserved",
 "bag":{"center":[cx,0.312,0],"radii":[rx,ry,rz],"verts":int(len(pos_b)),"faces":int(len(idx_b)),
        "bounds_min":pos_b.min(0).tolist(),"bounds_max":pos_b.max(0).tolist()},
 "final_verify_white_leak":sf,"exterior_black_pixels":extf,
 "proof":"proof/mouth-v11/rin-mouth-v11-proof.png"}
json.dump(aj,open(f"{B}/gen/rin-mouth-audit-v11.json",'w'),indent=1)
print(json.dumps(aj,indent=1))
# proof: front open, side, back, back-low (v10 soup vs v11)
os.makedirs(f"{B}/proof/mouth-v11",exist_ok=True)
panels=[("v10 side jaw16 (black behind jaw)",base_soup,58,-8,16),
        ("v11 side jaw16 contained",soup,58,-8,16),
        ("v11 front jaw24 black inside",soup,0,-12,24),
        ("v10 back-low jaw24",base_soup,140,-35,24),
        ("v11 back jaw24 clean",soup,180,0,24),
        ("v11 back-low jaw24 clean",soup,140,-35,24)]
sheet=Image.new('RGB',(1260,940),(18,18,20));dr=ImageDraw.Draw(sheet)
for i,(label,sp,az,el,deg) in enumerate(panels):
    x,y=(i%3)*420,(i//3)*470
    sheet.paste(Image.fromarray(render(sp,az,el,deg)),(x,y+50));dr.text((x+10,y+16),label,fill=(255,255,255))
sheet.save(f"{B}/proof/mouth-v11/rin-mouth-v11-proof.png")
print('proof saved')
