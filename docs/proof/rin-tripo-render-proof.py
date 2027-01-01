#!/usr/bin/env python3
"""Smooth-shaded labeled proof: owner Tripo Rin (default) vs Hunyuan (attire 2).
Parses rigged GLB, FK jaw/tongue, barycentric rasterizer w/ vertex normals+texture.
Software render, not in-engine. — Muse Cape"""
import json,struct,math,os,io
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
B=os.path.expanduser("~/workspace/western-heart/rin-v6-tripo")
H=os.path.expanduser("~/workspace/western-heart/rin-v5-gen/gen/rin-hunyuan.glb")
def load_glb(p):
 d=open(p,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+ln])
 off=20+ln; bln=struct.unpack('<I',d[off:off+4])[0]; blob=d[off+8:off+8+bln]
 return j,blob
def acc(j,blob,i):
 a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]
 dt={5126:np.float32,5125:np.uint32,5123:np.uint16,5121:np.uint8}[a['componentType']]
 n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
 arr=np.frombuffer(blob,dtype=dt,count=a['count']*n,offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],n)
 return arr
def quat(axis,deg):
 a=math.radians(deg)/2; s=math.sin(a); return np.array([axis[0]*s,axis[1]*s,axis[2]*s,math.cos(a)])
def qmat(q):
 x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
# --- Tripo rigged parts ---
j,blob=load_glb(f"{B}/gen/rin-tripo-rigged.glb")
nodes=j['nodes']; parent={}
for i,n in enumerate(nodes):
 for c in n.get('children',[]): parent[c]=i
joint_names=[nodes[i]['name'] for i in j['skins'][0]['joints']]
# joint world bind positions via node translations
def bind_pos(i):
 p=np.zeros(3); 
 while True:
  p=p+np.array(nodes[i].get('translation',[0,0,0]),float)
  if i not in parent: break
  i=parent[i]
 return p
jp=np.array([bind_pos(i) for i in j['skins'][0]['joints']])
tex=None
if j.get('images'):
 im=j['images'][0]; v=j['bufferViews'][im['bufferView']]
 tex=np.asarray(Image.open(io.BytesIO(blob[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')).astype(float)/255
parts=[]
for mi,m in enumerate(j['meshes']):
 pr=m['primitives'][0]; at=pr['attributes']
 pos=acc(j,blob,at['POSITION']).astype(float); idx=acc(j,blob,pr['indices']).ravel().astype(int).reshape(-1,3)
 jj=acc(j,blob,at['JOINTS_0']).astype(int); ww=acc(j,blob,at['WEIGHTS_0']).astype(float)
 if 'TEXCOORD_0' in at and tex is not None:
  uv=acc(j,blob,at['TEXCOORD_0']).astype(float)
  px=np.clip((uv[:,0]*(tex.shape[1]-1)).astype(int),0,tex.shape[1]-1); py=np.clip(((1-uv[:,1])*(tex.shape[0]-1)).astype(int),0,tex.shape[0]-1)
  col=tex[py,px]
 else:
  c=j['materials'][pr['material']]['pbrMetallicRoughness'].get('baseColorFactor',[.8,.8,.8,1])[:3]
  col=np.tile(np.array(c,float),(len(pos),1))
 parts.append(dict(name=m['name'],pos=pos,idx=idx,jj=jj,ww=ww,col=col))
 print(m['name'],len(pos),len(idx))
def posed(rots,goo_scale=1.0):
 # FK world matrices for joints (rotations keyed by joint name)
 W={}
 order=j['skins'][0]['joints']
 for i in order:
  name=nodes[i]['name']; M=np.eye(4)
  if name in rots: M[:3,:3]=qmat(rots[name])
  M[:3,3]=np.array(nodes[i].get('translation',[0,0,0]),float)
  W[i]=W[parent[i]]@M if i in parent and parent[i] in W else M
 skin=[]
 for k,i in enumerate(order):
  ib=np.eye(4); ib[:3,3]=-jp[k]; skin.append(W[i]@ib)
 skin=np.array(skin)
 out=[]
 for p in parts:
  P=np.zeros_like(p['pos'])
  for k in range(4):
   M=skin[p['jj'][:,k]]; P+=p['ww'][:,k:k+1]*(np.einsum('nij,nj->ni',M[:,:3,:3],p['pos'])+M[:,:3,3])
  if 'goo' in p['name'] and goo_scale!=1.0:
   anchor=np.array([0,0.640,0.187]); P=anchor+(P-anchor)*np.array([1,goo_scale,1])
  out.append((P,p['idx'],p['col']))
 return out
def normals(P,idx):
 n=np.zeros_like(P); t=P[idx]; fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
 for k in range(3): np.add.at(n,idx[:,k],fn)
 return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)
def raster(posed_parts,size=760,yaw=0,zoom=1.0,cy=0.0,bg=(255,120,170)):
 SS=2; S=size*SS
 a=math.radians(yaw); Ry=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])
 img=Image.new('RGB',(S,S),bg); d=ImageDraw.Draw(img); mask_img=Image.new('L',(S,S),0); md=ImageDraw.Draw(mask_img)
 s=S*0.46*zoom; light=np.array([0.35,0.65,0.67]); light/=np.linalg.norm(light)
 tris=[]
 for P,idx,col in posed_parts:
  Pr=P@Ry.T; nr=normals(P,idx)@Ry.T
  shade=0.42+0.58*np.clip(np.abs(nr@light),0,1)
  vc=np.clip(col*shade[:,None]+np.power(np.clip(nr@light,0,1),24)[:,None]*(col.mean(1,keepdims=True)<0.2)*0.35,0,1)
  sx=S/2+Pr[:,0]*s; sy=S/2-(Pr[:,1]-cy)*s
  fc=(vc[idx].mean(1)*255).astype(int); zz=Pr[idx,2].mean(1)
  pts=np.stack([sx[idx],sy[idx]],-1)
  tris.append((zz,pts,fc))
 zz=np.concatenate([t[0] for t in tris]); pts=np.concatenate([t[1] for t in tris]); fc=np.concatenate([t[2] for t in tris])
 order=np.argsort(zz)
 for i in order:
  poly=[tuple(pts[i,k]) for k in range(3)]
  d.polygon(poly,fill=tuple(fc[i])); md.polygon(poly,fill=255)
 return img.resize((size,size),Image.LANCZOS), np.asarray(mask_img.resize((size,size)))>40
def font(sz,bold=True):
 for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf","/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"]:
  if os.path.exists(p): return ImageFont.truetype(p,sz)
 return ImageFont.load_default()
def label(img,lines):
 d=ImageDraw.Draw(img); y=14
 for i,(t,sz,c) in enumerate(lines):
  d.rectangle([10,y-4,10+d.textlength(t,font=font(sz))+16,y+sz+8],fill=(0,0,0))
  d.text((18,y),t,font=font(sz),fill=c); y+=sz+16
 return img
# Hunyuan attire2
hj,hblob=load_glb(H); hpr=hj['meshes'][0]['primitives'][0]
hpos=acc(hj,hblob,hpr['attributes']['POSITION']).astype(float); hidx=acc(hj,hblob,hpr['indices']).ravel().astype(int).reshape(-1,3)
# normalize hunyuan to same height/center as tripo (y -0.97..0.94)
hpos=hpos-hpos.mean(0); hpos*=1.91/(hpos[:,1].max()-hpos[:,1].min())
# hunyuan front axis: try yaw that faces camera (grin +z assumed); keep as-is
hpart=[(hpos,hidx,np.tile(np.array([0.82,0.82,0.84]),(len(hpos),1)))]
rest=posed({})
mouth=posed({'jaw':quat((1,0,0),20),'tongue':quat((1,0,0),-14)},goo_scale=1.15)
p1,_=raster(rest); label(p1,[("TRIPO = DEFAULT RIN",34,(255,255,0)),("owner model 35.5MB / 2.52M verts",22,(255,255,255))])
p2,_=raster(mouth,zoom=2.5,cy=0.60); label(p2,[("TRIPO MOUTH OPEN",34,(255,255,0)),("aperture cut / GNM sock+tongue / goo",22,(255,255,255))])
# aura panel
p3,mask=raster(mouth,bg=(10,10,14))
sil=Image.fromarray((mask*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(31)).filter(ImageFilter.GaussianBlur(18))
aura=Image.new('RGB',p3.size,(10,10,14)); black=Image.new('RGB',p3.size,(0,0,0))
# flame-ish: shifted blurred silhouettes upward
for dy,al in [(46,90),(30,130),(16,180)]:
 sh=Image.new('L',p3.size,0); sh.paste(sil,(0,-dy)); aura=Image.composite(black,aura,sh.point(lambda v:v*al//255))
aura.paste(p3,(0,0),Image.fromarray((mask*255).astype(np.uint8)))
label(aura,[("TRIPO + BLACK AURA + GOO",34,(255,255,0)),("aura = after-effect, not baked",22,(255,255,255))])
p4,_=raster(hpart); label(p4,[("HUNYUAN = ATTIRE 2",34,(0,255,255)),("705KB / 20k verts / untextured",22,(255,255,255))])
sheet=Image.new('RGB',(1520,1600),(16,16,16))
for i,im in enumerate([p1,p2,aura,p4]): sheet.paste(im,((i%2)*760,(i//2)*760))
d=ImageDraw.Draw(sheet); d.text((16,1532),"Smooth-shaded software render of rigged GLB (300k simplify of Tripo source), not in-engine. — Muse Cape",font=font(24,False),fill=(220,220,220))
sheet.save(f"{B}/proof/rin-tripo-vs-hunyuan-labeled.png"); print('sheet done')
# gif: mouth/goo/aura pulse on Tripo
frames=[]
for k in range(14):
 t=k/13; ang=20*math.sin(t*math.pi); gs=0.7+0.5*math.sin(t*math.pi)
 pp=posed({'jaw':quat((1,0,0),ang),'tongue':quat((1,0,0),-ang*0.85)},goo_scale=gs)
 im,m=raster(pp,size=560,zoom=1.55,cy=0.34,bg=(12,12,16))
 sil=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(12))
 base=Image.new('RGB',im.size,(12,12,16))
 for dy in (30,16):
  sh=Image.new('L',im.size,0); sh.paste(sil,(0,-dy)); base=Image.composite(Image.new('RGB',im.size,(0,0,0)),base,sh)
 base.paste(im,(0,0),Image.fromarray((m*255).astype(np.uint8)))
 label(base,[("TRIPO RIN — mouth/goo/aura",24,(255,255,0))]); frames.append(base)
frames[0].save(f"{B}/proof/rin-tripo-mouth-goo-aura.gif",save_all=True,append_images=frames[1:],duration=140,loop=0)
print('gif done')
