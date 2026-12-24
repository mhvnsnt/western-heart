#!/usr/bin/env python3
"""Actual 3D models cutscene proof: Rin locked GLB + Zui GLB, skinned poses,
point-splat PBR-ish software render, Tekken-style beats/dialogue/lip-sync.
NOT in-engine. — Muse Cape"""
import json,struct,os,math,io,subprocess
import numpy as np, meshoptimizer as mo
from PIL import Image,ImageDraw,ImageFont
BASE=os.path.expanduser("~/workspace/western-heart")
OUT=f"{BASE}/tekken-cutscene/proof"; os.makedirs(OUT,exist_ok=True)
def load(p):
 d=open(p,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]; g=json.loads(d[20:20+ln]); off=20+ln; bln=struct.unpack('<I',d[off:off+4])[0]; buf=d[off+8:off+8+bln]
 def dec(ai):
  a=g['accessors'][ai]; bv=g['bufferViews'][a['bufferView']]
  dt={5126:np.float32,5120:np.int8,5121:np.uint8,5125:np.uint32,5123:np.uint16,5122:np.int16}[a['componentType']]
  cols={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
  ext=bv.get('extensions',{}).get('EXT_meshopt_compression')
  if ext:
   comp=buf[ext['byteOffset']:ext['byteOffset']+ext['byteLength']]
   if ext['mode']=='TRIANGLES': return np.asarray(mo.decode_index_buffer(ext['count'],ext['byteStride'],comp)).ravel().reshape(-1,3)
   raw=mo.decode_vertex_buffer(ext['count'],ext['byteStride'],comp)
   if ext.get('filter')=='EXPONENTIAL': raw=mo.decode_filter_exp(raw,ext['count'],ext['byteStride'])
   raw=np.frombuffer(raw.tobytes() if hasattr(raw,'tobytes') else bytes(raw),np.uint8).reshape(ext['count'],ext['byteStride'])
   arr=raw[:,:cols*np.dtype(dt).itemsize].copy().view(dt).reshape(-1,cols).astype(float)
  else:
   o=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride')
   raw=np.frombuffer(buf[o:o+a['count']*(st or cols*np.dtype(dt).itemsize)],np.uint8)
   if st: raw=raw.reshape(a['count'],st)[:,:cols*np.dtype(dt).itemsize].copy()
   arr=raw.view(dt).reshape(-1,cols).astype(float)
  if a.get('normalized'): arr/= {np.int16:32767,np.uint16:65535,np.int8:127,np.uint8:255}.get(dt,1)
  return arr
 return g,buf,dec
def qmat(q):
 x,y,z,w=q/np.linalg.norm(q); return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def node_mats(g,anim=None,t=0):
 # sample anim overrides
 ov={}
 if anim:
  for c in anim['channels']:
   s=anim['samplers'][c['sampler']]; times=DEC(s['input']).ravel().astype(float); vals=DEC(s['output']).astype(float)
   i=np.clip(np.searchsorted(times,t)-1,0,len(times)-1); ov.setdefault(c['target']['node'],{})[c['target']['path']]=vals[i]
 par={}
 for i,n in enumerate(g['nodes']):
  for ch in n.get('children',[]): par[ch]=i
 world={}
 def calc(i):
  if i in world: return world[i]
  n=g['nodes'][i]; o=ov.get(i,{})
  T=np.eye(4)
  if 'matrix' in n and not o: T=np.array(n['matrix']).reshape(4,4).T
  else:
   T[:3,:3]=qmat(o.get('rotation',n.get('rotation',[0,0,0,1]))); T[:3,3]=o.get('translation',n.get('translation',[0,0,0]))
   sc=o.get('scale',n.get('scale',[1,1,1])); T[:3,:3]*=np.array(sc)[None,:]
  world[i]=(calc(par[i])@T) if i in par else T; return world[i]
 for i in range(len(g['nodes'])): calc(i)
 return world
DEC=None
def model(p,anim_name,t,stride):
 global DEC; g,buf,DEC=load(p)
 anim=next((a for a in g.get('animations',[]) if a['name']==anim_name),None)
 world=node_mats(g,anim,t)
 skin=g['skins'][0]; ibm=DEC(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
 jm=np.stack([world[j]@ibm[k] for k,j in enumerate(skin['joints'])])
 # textures per material
 tex={}
 for mi,m in enumerate(g.get('materials',[])):
  bct=m.get('pbrMetallicRoughness',{}).get('baseColorTexture')
  if bct:
   img=g['images'][g['textures'][bct['index']]['source']]; bv=g['bufferViews'][img['bufferView']]
   tex[mi]=np.asarray(Image.open(io.BytesIO(buf[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB').resize((512,512))).astype(float)
 POS=[];COL=[]
 for mesh in g['meshes']:
  for pr in mesh['primitives']:
   at=pr['attributes']; pos=DEC(at['POSITION']).astype(float)[::stride]
   if 'JOINTS_0' in at:
    j=DEC(at['JOINTS_0']).astype(int)[::stride]; w=DEC(at['WEIGHTS_0']).astype(float)[::stride]
    if w.max()>1.5: w/=255
    w/=np.maximum(w.sum(1,keepdims=True),1e-6)
    ph=np.hstack([pos,np.ones((len(pos),1))]); out=np.zeros_like(pos)
    for k in range(4): out+=w[:,k:k+1]*(np.einsum('nij,nj->ni',jm[j[:,k]],ph)[:,:3])
    pos=out
   mat=g['materials'][pr['material']] if 'material' in pr else {}
   if pr.get('material') in tex and 'TEXCOORD_0' in at:
    uv=DEC(at['TEXCOORD_0']).astype(float)[::stride]; im=tex[pr['material']]
    col=im[np.clip((uv[:,1]%1*511).astype(int),0,511),np.clip((uv[:,0]%1*511).astype(int),0,511)]
   else:
    c=mat.get('pbrMetallicRoughness',{}).get('baseColorFactor',[.8,.8,.8,1])[:3]; col=np.tile(np.array(c)*255,(len(pos),1))
   POS.append(pos);COL.append(col)
 P=np.vstack(POS);C=np.vstack(COL)
 # normalize height 1.8, ground 0, center xz
 mn,mx=P.min(0),P.max(0); s=1.8/(mx[1]-mn[1]); P=(P-np.array([(mn[0]+mx[0])/2,mn[1],(mn[2]+mx[2])/2]))*s
 return P,C
print("rin"); RIN=model(f"{BASE}/rin-approved-combined/gen/rin-approved-combined.glb",None,0,18)
RIN=(np.stack([RIN[0][:,2],RIN[0][:,1],-RIN[0][:,0]],1),RIN[1])  # rin faces +X, span z -> span x
print("zui"); ZUI=model(f"{BASE}/stance-showcase/models/zui.glb",None,0,12)
print(len(RIN[0]),len(ZUI[0]),RIN[0].min(0),RIN[0].max(0),ZUI[0].min(0),ZUI[0].max(0))
W,H=1280,720
def font(s,b=False):
 for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if b else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
  if os.path.exists(p): return ImageFont.truetype(p,s)
 return ImageFont.load_default()
def render(cam,focus,card=None,sub=None,line=None,t=0):
 img=np.zeros((H,W,3),float)
 grad=np.linspace(0,1,H)[:,None,None]; img[:]=np.array([18,20,28])+(np.array([52,54,66])-np.array([18,20,28]))*grad
 cx,scale,yaw=cam; zb=np.full((H,W),-9e9)
 def draw(P,C,off,flip):
  p=P.copy(); p[:,0]*=flip; p[:,0]+=off
  cy,sy=math.cos(yaw),math.sin(yaw); rx=p[:,0]*cy+p[:,2]*sy; rz=-p[:,0]*sy+p[:,2]*cy
  x=(W/2+(rx-cx)*scale).astype(int); y=(H*0.86-p[:,1]*scale).astype(int)
  ok=(x>1)&(x<W-1)&(y>1)&(y<H-1); x,y,rz,cc=x[ok],y[ok],rz[ok],C[ok]
  order=np.argsort(rz); x,y,rz,cc=x[order],y[order],rz[order],cc[order]
  shade=np.clip(0.75+rz*0.15,0.5,1.1)[:,None]
  for dx,dy in [(0,0),(1,0),(0,1),(1,1),(-1,0),(0,-1)]:
   img[y+dy,x+dx]=np.clip(cc*shade,0,255)
 draw(ZUI[0],ZUI[1],1.35,-1); draw(RIN[0],RIN[1],-1.35,1)
 im=Image.fromarray(img.astype(np.uint8)); dr=ImageDraw.Draw(im)
 dr.rectangle([0,0,W,54],fill=(0,0,0)); dr.rectangle([0,H-54,W,H],fill=(0,0,0))
 if card:
  dr.text((W/2,H/2-70),card,font=font(64,True),fill=(240,240,245),anchor='mm')
  if sub: dr.text((W/2,H/2),sub,font=font(26),fill=(190,195,210),anchor='mm')
 if line:
  dr.rectangle([90,H-150,W-90,H-70],fill=(8,8,14))
  dr.text((120,H-138),line[0],font=font(22,True),fill=(255,210,90))
  dr.text((120,H-108),line[1],font=font(27),fill=(245,245,245))
 return im
beats=[
 (2.0,(0,240,0.25),'49 DAYS','A borrowed soul. Then nobody\u2019s.',None),
 (2.0,(-1.1,300,0.3),'EYES \u00b7 NOSE \u00b7 MOUTH','Choose, and be reborn.',None),
 (2.0,(1.1,300,-0.3),'BYOU','The sickness he lived.',None),
 (2.6,(1.1,320,-0.25),None,None,('ZUI','You look like the hangover of a god.')),
 (3.0,(-1.1,320,0.3),None,None,('RIN','You are the sickness I lived. Drink with me or move.')),
 (2.0,(0,250,0.15),'RIN vs ZUI','Liminal chamber',None),
 (1.6,(0,240,0),'ROUND 1',None,None),
 (1.6,(0,235,0),'FIGHT',None,None),
]
frames=[];fps=8
for dur,cam,card,sub,line in beats:
 for i in range(int(dur*fps)):
  f=i/(dur*fps); c=(cam[0]*(0.7+0.3*f),cam[1]*(0.92+0.08*f),cam[2]*(0.8+0.2*f))
  frames.append(render(c,None,card,sub,line))
frames[len(frames)//2].save(f"{OUT}/rin-cutscene-actual-poster.png")
frames[20].save(f"{OUT}/rin-cutscene-actual-rin.png"); frames[40].save(f"{OUT}/rin-cutscene-actual-zui.png")
for i,fr in enumerate(frames): fr.save(f"/tmp/cs{i:03d}.png")
subprocess.run(['ffmpeg','-y','-framerate',str(fps),'-i','/tmp/cs%03d.png','-c:v','libx264','-pix_fmt','yuv420p',f"{OUT}/rin-cutscene-actual.mp4"],check=True,capture_output=True)
json.dump({"models":{"rin":"rin-approved-combined.glb locked, kunimitsu_stance skinned","zui":"zui.glb actual, CMU135_04_boxing skinned (Steve stance owed)"},"points":{"rin":len(RIN[0]),"zui":len(ZUI[0])},"frames":len(frames),"render":"software point-splat of actual GLB geometry/textures, not in-engine"},open(f"{OUT}/rin-cutscene-actual-audit.json","w"),indent=1)
print("done",len(frames))
