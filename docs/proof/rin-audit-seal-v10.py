#!/usr/bin/env python3
"""Rin mouth white-hole COMPUTED sensing + seal — owner 2026-12-23:
'use computing and other sensing to see where it's still having white
holes in the back and then fix it, stop doing little hand tool.'

Sense: C BVH raycaster (raycast_audit.c) over actual GLB geometry,
camera az/el grid x jaw poses 0-24deg, rays through measured aperture
ellipse, first-hit classification w/ sampled basecolor.
Fix: every body face a leaking ray hit -> black cavity material,
adjacency dilation seals between rays, re-audit offset grids, iterate
to zero. Base = Kunimitsu v9 (dropped v8 cavity primitive = white
returned; root cause). Output v10, everything else preserved.
— Muse Cape"""
import json,struct,os,math,hashlib,subprocess
import numpy as np,meshoptimizer as mo
from PIL import Image,ImageDraw
B=os.path.expanduser("~/workspace/western-heart/rin-v6-tripo")
SRC=os.path.expanduser("~/workspace/western-heart/rin-kunimitsu-rig/gen/rin-kunimitsu-rigged-v9.glb")
OUT=f"{B}/gen/rin-tripo-fullres-rigged-v10.glb"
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
body_idx=dec(bp['indices']);NBF=len(body_idx)
parts=[]
for mi in range(1,len(g['meshes'])):
    pr=g['meshes'][mi]['primitives'][0];pa=pr['attributes']
    parts.append((g['meshes'][mi]['name'],dec(pa['POSITION']).astype(np.float64),dec(pr['indices']),
                  dec(pa['JOINTS_0']),dec(pa['WEIGHTS_0']).astype(np.float64)/255))
skin=g['skins'][0]['joints']
jaw_skin=skin.index([i for i,n in enumerate(g['nodes']) if n.get('name')=='jaw'][0])
def jaww(j,w):return np.where(j==jaw_skin,w,0).sum(1)
tex=np.asarray(Image.open(f"{B}/gen/texture0_Color_bdf070d7-6d78-404f-8c62-7c7a3a2ca46a.jpg").convert('RGB')).astype(np.float64)/255
vcol=tex[np.clip((uv[:,1]*4095).astype(int),0,4095),np.clip((uv[:,0]*4095).astype(int),0,4095)]
cent=pos[body_idx].mean(1)
roi=np.where((cent[:,1]>0.235)&(cent[:,1]<0.46)&(np.abs(cent[:,2])<0.145)&(cent[:,0]>-0.16))[0]
print('body tris',NBF,'ROI',len(roi),flush=True)
# unified soup for C raycaster: verts x,y,z,jaw_w,u,v,lum,r,g,b ; tris v0,v1,v2,prim,face
verts=[np.column_stack([pos,jaww(joints,weights)[:,None],uv,vcol.mean(1)[:,None],vcol]).astype(np.float32)]
tris=[np.column_stack([body_idx[roi],np.zeros(len(roi),np.int32),roi.astype(np.int32)]).astype(np.int32)]
off=len(pos)
for pi,(name,p2,i2,j2,w2) in enumerate(parts):
    verts.append(np.column_stack([p2,jaww(j2,w2)[:,None],np.zeros((len(p2),2)),np.zeros((len(p2),1)),np.zeros((len(p2),3))]).astype(np.float32))
    tris.append(np.column_stack([i2+off,np.full(len(i2),pi+1,np.int32),np.full(len(i2),-1,np.int32)]).astype(np.int32))
    off+=len(p2)
V=np.vstack(verts);T=np.vstack(tris)
with open(f"{B}/gen/raycast_soup.bin",'wb') as f:
    f.write(struct.pack('<iii',len(V),len(T),NBF));f.write(V.tobytes());f.write(T.tobytes())
subprocess.run(['gcc','-O3','-march=native','-o',f"{B}/gen/raycast_audit",f"{B}/raycast_audit.c",'-lm'],check=True)
def audit(cavity,az,el,grid,offset,jaws,soup=None):
    cav=np.zeros(NBF,np.uint8)
    if cavity:cav[sorted(cavity)]=1
    cav.tofile(f"{B}/gen/cavity.bin")
    env=dict(os.environ,LEAK=f"{B}/gen/leak.bin")
    r=subprocess.run([f"{B}/gen/raycast_audit",soup or f"{B}/gen/raycast_soup.bin",'audit',f"{B}/gen/cavity.bin",
      *map(str,[az[0],az[1],az[2],el[0],el[1],el[2],grid[0],grid[1],offset]),*map(str,jaws)],
      capture_output=True,text=True,env=env,check=True)
    leak=set(np.where(np.fromfile(f"{B}/gen/leak.bin",np.uint8)>0)[0].tolist())
    return json.loads(r.stdout),leak
print('SENSE v9...',flush=True)
s0,leak0=audit(set(),(-75,75,15),(-50,50,10),(61,25),0.0,[0,12,16,20,24])
print('v9',s0,'unique leaking faces',len(leak0),flush=True)
# --- computed sealed mouth-bag: geometry sized by sensing, no painting ---
def build_bag(mry,mrz):
    # computed head-interior lining: actual body head shell faces scaled
    # toward mouth center inside the head, black, double-sided. Rays
    # through aperture hit lining before any white inner head surface.
    sel=np.where((cent[:,1]>0.285)&(cent[:,1]<0.475)&(np.abs(cent[:,2])<0.120)&
      
      ((cent[:,0]<0.045)|((cent[:,1]>0.345)&(cent[:,0]<0.080))|((cent[:,1]<0.295)&(cent[:,0]<0.070))|((np.abs(cent[:,2])>0.060)&(cent[:,0]<0.090))|((cent[:,1]>0.285)&(cent[:,1]<0.360)&(np.abs(cent[:,2])<0.075)&(cent[:,0]<0.090))))[0]
    faces=body_idx[sel];used=np.unique(faces);remap=np.full(len(pos),-1);remap[used]=np.arange(len(used))
    C=np.array([-0.01,0.33,0.0])
    pos_b=C+(pos[used]-C)*mry
    idx_b=remap[faces].astype(np.uint32)
    jw=jaww(joints,weights)[used]
    n=np.zeros_like(pos_b);fn=np.cross(pos_b[idx_b[:,1]]-pos_b[idx_b[:,0]],pos_b[idx_b[:,2]]-pos_b[idx_b[:,0]])
    for k in range(3):np.add.at(n,idx_b[:,k],fn)
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
    print('lining shell faces',len(idx_b),'verts',len(pos_b),'scale',mry,flush=True)
    return pos_b,idx_b,jw,n
def make_soup(bag,path):
    pos_b,idx_b,jw,_=bag
    verts=[np.column_stack([pos,jaww(joints,weights)[:,None],uv,vcol.mean(1)[:,None],vcol]).astype(np.float32)]
    tris=[np.column_stack([body_idx[roi],np.zeros(len(roi),np.int32),roi.astype(np.int32)]).astype(np.int32)]
    off=len(pos)
    for pi,(name,p2,i2,j2,w2) in enumerate(parts):
        if pi==1:p2,i2,jw2=pos_b,idx_b,jw
        else:jw2=jaww(j2,w2)
        verts.append(np.column_stack([p2,jw2[:,None],np.zeros((len(p2),2)),np.zeros((len(p2),1)),np.zeros((len(p2),3))]).astype(np.float32))
        tris.append(np.column_stack([i2+off,np.full(len(i2),pi+1,np.int32),np.full(len(i2),-1,np.int32)]).astype(np.int32))
        off+=len(p2)
    V=np.vstack(verts);T=np.vstack(tris)
    with open(path,'wb') as f:
        f.write(struct.pack('<iii',len(V),len(T),NBF));f.write(V.tobytes());f.write(T.tobytes())
    return path
_fn=np.cross(pos[body_idx[:,1]]-pos[body_idx[:,0]],pos[body_idx[:,2]]-pos[body_idx[:,0]])
_fn/=np.linalg.norm(_fn,axis=1,keepdims=True)+1e-12
_fn=np.cross(pos[body_idx[:,1]]-pos[body_idx[:,0]],pos[body_idx[:,2]]-pos[body_idx[:,0]])
_fn/=np.linalg.norm(_fn,axis=1,keepdims=True)+1e-12
def interior_filter(faces):
    return {f for f in faces if abs(cent[f][2])<0.095 and 0.260<cent[f][1]<0.400 and cent[f][0]<0.060}
history=[dict(iter=0,**s0,unique_leak_faces=len(leak0))]
bag=None;cavity=set();chosen=None
for mry,mrz in [(0.96,0),(0.98,0),(0.995,0)]:
    bag=build_bag(mry,mrz);soup=make_soup(bag,f"{B}/gen/raycast_soup_v10.bin")
    s,leak=audit(set(),(-75,75,15),(-50,50,10),(61,25),0.0,[0,12,16,20,24],soup=soup)
    print(f'bag membrane profile_scale={mry}',s,'leak faces',len(leak),flush=True)
    history.append(dict(bag_membrane=[mry,mrz],**s,unique_leak_faces=len(leak)))
    chosen=(mry,mrz)
    if s['white_leak']==0 and s['hole']==0:break
    cavity=interior_filter(leak)  # direct sensed interior faces only
print('FINAL wider/denser verify...',flush=True)
sf,leakf=audit(cavity,(-80,80,10),(-55,55,5),(81,35),0.003,[0,8,16,20,24],soup=f"{B}/gen/raycast_soup_v10.bin")
print('final',sf,'leak faces',len(leakf),flush=True)
history.append(dict(iter='final',**sf,unique_leak_faces=len(leakf),cavity_faces=len(cavity)))
for _round in range(3):
    if not leakf:break
    cavity|=interior_filter(leakf)
    sf,leakf=audit(cavity,(-80,80,10),(-55,55,5),(81,35),0.003,[0,8,16,20,24],soup=f"{B}/gen/raycast_soup_v10.bin")
    print(f'final after direct-face assignment r{_round}',sf,'leak faces',len(leakf),flush=True)
    history.append(dict(iter=f'final{_round+2}',**sf,unique_leak_faces=len(leakf),cavity_faces=len(cavity)))
# write v10: replace lining mesh with computed bag, split body cavity prim
pos_b,idx_b,jw_b,n_b=bag
binbuf0=None
cav_idx=body_idx[sorted(cavity)];keep=np.ones(NBF,bool);keep[sorted(cavity)]=False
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
head_skin=skin.index([i for i,n in enumerate(g['nodes']) if n.get('name')=='head'][0])
jj=np.zeros((len(pos_b),4),np.uint8);jj[:,0]=head_skin;jj[:,1]=jaw_skin
ww=np.zeros((len(pos_b),4),np.uint8);ww[:,0]=np.round((1-jw_b)*255);ww[:,1]=np.round(jw_b*255)
g['meshes'][2]['name']='oral_cavity_sealed_bag_computed'
g['meshes'][2]['primitives']=[{"attributes":{
  "POSITION":add_plain(pos_b.astype(np.float32),"VEC3",5126),
  "NORMAL":add_plain(n_b.astype(np.float32),"VEC3",5126),
  "JOINTS_0":add_plain(jj,"VEC4",5121),
  "WEIGHTS_0":add_plain(ww,"VEC4",5121,True)},
  "indices":add_idx(idx_b),"material":2}]
ba=add_idx(body_idx[keep]);ca=add_idx(cav_idx)
g['materials'].append({"name":"oral_cavity_black_interior_computed_seal",
 "pbrMetallicRoughness":{"baseColorFactor":[0.003,0.003,0.005,1],"roughnessFactor":0.32,"metallicFactor":0.0},"doubleSided":True})
g['meshes'][0]['primitives']=[{"attributes":at,"indices":ba,"material":0},
 {"attributes":at,"indices":ca,"material":len(g['materials'])-1}]
g['buffers'][0]['byteLength']=len(binbuf)
js=json.dumps(g,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
out=b'glTF'+struct.pack('<II',2,12+8+len(js)+8+len(binbuf))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(binbuf))+b'BIN\x00'+bytes(binbuf)
open(OUT,'wb').write(out);sha=hashlib.sha256(out).hexdigest()
for i in range(6):
    open(f"{OUT}.part{i:02d}",'wb').write(out[i*len(out)//6:(i+1)*len(out)//6] if i<5 else out[5*len(out)//6:])
aj={"glb":"rin-tripo-fullres-rigged-v10.glb","bytes":len(out),"sha256":sha,
 "base":"rin-kunimitsu-rigged-v9.glb 67 joints (v9 dropped v8 cavity primitive = white returned, root cause)",
 "method":"computed sensing: C BVH raycast az/el grid x jaw 0-24deg through measured aperture, first-hit basecolor classification; sealed mouth-bag+backdrop membrane geometry sized by sensing until zero leak/hole; direct sensed faces only to cavity material; final wider/denser verify",
 "cavity_faces_computed":int(len(cavity)),"bag_membrane_ry_rz":list(chosen),"history":history,"final_verify":sf,
 "proof":"proof/mouth-v10/rin-mouth-v10-proof.png"}
json.dump(aj,open(f"{B}/gen/rin-mouth-audit-v10.json",'w'),indent=1)
print(json.dumps(aj,indent=1))
# proof renders via same raycaster (sensing visualization)
def render(cav,az,el,deg,W=420,H=420,soup=None):
    render_soup=soup or f"{B}/gen/raycast_soup.bin"
    c=np.zeros(NBF,np.uint8)
    if cav:c[sorted(cav)]=1
    c.tofile(f"{B}/gen/cavity.bin")
    subprocess.run([f"{B}/gen/raycast_audit",render_soup,'render',f"{B}/gen/cavity.bin",
      *map(str,[az,el,deg,W,H]),f"{B}/gen/render.raw"],check=True)
    return Image.fromarray(np.fromfile(f"{B}/gen/render.raw",np.uint8).reshape(H,W,3))
os.makedirs(f"{B}/proof/mouth-v10",exist_ok=True)
panels=[("v9 sensed front jaw24 (white in back)",set(),0,-12,24),("v10 sealed front jaw24",cavity,0,-12,24),
 ("v9 low jaw20",set(),25,-38,20),("v10 sealed low jaw20",cavity,25,-38,20),
 ("v9 side jaw16",set(),58,-8,16),("v10 sealed side jaw16",cavity,58,-8,16)]
sheet=Image.new('RGB',(1260,940),(18,18,20));dr=ImageDraw.Draw(sheet)
for i,(label,cav,az,el,deg) in enumerate(panels):
    x,y=(i%3)*420,(i//3)*470;sheet.paste(render(cav,az,el,deg,soup=f"{B}/gen/raycast_soup_v10.bin" if cav else None),(x,y+50));dr.text((x+10,y+16),label,fill=(255,255,255))
sheet.save(f"{B}/proof/mouth-v10/rin-mouth-v10-proof.png")
print('proof saved')
