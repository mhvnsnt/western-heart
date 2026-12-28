import json,struct,math
import numpy as np
COMP={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(p):
 d=open(p,'rb').read(); assert d[:4]==b'glTF'
 ln=struct.unpack('<I',d[12:16])[0]; g=json.loads(d[20:20+ln]); off=20+ln
 bln=struct.unpack('<I',d[off:off+4])[0]; buf=bytearray(d[off+8:off+8+bln])
 return g,buf
def acc(g,buf,i):
 a=g['accessors'][i]
 if 'bufferView' not in a: return np.zeros((a['count'],NC[a['type']]))
 bv=g['bufferViews'][a['bufferView']]; dt=np.dtype(COMP[a['componentType']]); n=NC[a['type']]
 stride=bv.get('byteStride',dt.itemsize*n); start=bv.get('byteOffset',0)+a.get('byteOffset',0)
 raw=np.frombuffer(buf,dtype=np.uint8,count=stride*a['count'],offset=start)
 arr=raw.reshape(a['count'],stride)[:,:dt.itemsize*n].copy().view(dt).reshape(a['count'],n)
 if a.get('normalized'):
  arr=arr.astype(np.float64)/(np.iinfo(dt).max if dt.kind!='i' else np.iinfo(dt).max)
  if dt.kind=='i': arr=np.maximum(arr,-1)
 return arr
def qmat(q):
 q=np.asarray(q,float); n=np.linalg.norm(q)
 if n==0: return np.eye(3)
 q=q/n; x,y,z,w=q
 return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def matq(R):
 t=np.trace(R)
 if t>0:
  s=math.sqrt(t+1)*2; q=np.array([(R[2,1]-R[1,2])/s,(R[0,2]-R[2,0])/s,(R[1,0]-R[0,1])/s,s/4])
 elif R[0,0]>R[1,1] and R[0,0]>R[2,2]:
  s=math.sqrt(1+R[0,0]-R[1,1]-R[2,2])*2; q=np.array([s/4,(R[0,1]+R[1,0])/s,(R[0,2]+R[2,0])/s,(R[2,1]-R[1,2])/s])
 elif R[1,1]>R[2,2]:
  s=math.sqrt(1+R[1,1]-R[0,0]-R[2,2])*2; q=np.array([(R[0,1]+R[1,0])/s,s/4,(R[1,2]+R[2,1])/s,(R[0,2]-R[2,0])/s])
 else:
  s=math.sqrt(1+R[2,2]-R[0,0]-R[1,1])*2; q=np.array([(R[0,2]+R[2,0])/s,(R[1,2]+R[2,1])/s,s/4,(R[1,0]-R[0,1])/s])
 return q/np.linalg.norm(q)
def Ry(a):
 a=math.radians(a); return np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])
def axis_rot(axis,deg):
 axis=np.asarray(axis,float); axis=axis/np.linalg.norm(axis); a=math.radians(deg)
 K=np.array([[0,-axis[2],axis[1]],[axis[2],0,-axis[0]],[-axis[1],axis[0],0]])
 return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*(K@K)
class Rig:
 def __init__(self,g,buf):
  self.g=g; self.buf=buf; self.nodes=g['nodes']; self.parent={}
  for i,n in enumerate(self.nodes):
   for c in n.get('children',[]): self.parent[c]=i
  self.name={n.get('name'):i for i,n in enumerate(self.nodes)}
  self.depth={}
  for i in range(len(self.nodes)): self._dep(i)
  self.topo=sorted(range(len(self.nodes)),key=lambda i:self.depth[i])
  self.Wb=self.worlds()
 def _dep(self,i):
  if i not in self.depth: self.depth[i]=0 if i not in self.parent else self._dep(self.parent[i])+1
  return self.depth[i]
 def worlds(self,rot=None,trans=None,scale=None):
  W={}
  for i in self.topo:
   n=self.nodes[i]
   q=(rot or {}).get(i,n.get('rotation',[0,0,0,1])); t=(trans or {}).get(i,n.get('translation',[0,0,0]))
   s=(scale or {}).get(i,n.get('scale',[1,1,1]))
   M=np.eye(4); M[:3,:3]=qmat(q)@np.diag(s); M[:3,3]=t
   if i in self.parent: M=W[self.parent[i]]@M
   W[i]=M
  return W
 def clip(self,anim):
  ch={}; times={}
  for c in anim['channels']:
   s=anim['samplers'][c['sampler']]
   ch[(c['target']['node'],c['target']['path'])]=acc(self.g,self.buf,s['output']).astype(float)
   times[(c['target']['node'],c['target']['path'])]=acc(self.g,self.buf,s['input']).astype(float).ravel()
  return ch,times
 def frames(self,anim):
  ch,times=self.clip(anim); nf=max(len(v) for v in ch.values()); out=[]
  for f in range(nf):
   ro={i:v[min(f,len(v)-1)] for (i,p),v in ch.items() if p=='rotation'}
   tr={i:v[min(f,len(v)-1)] for (i,p),v in ch.items() if p=='translation'}
   sc={i:v[min(f,len(v)-1)] for (i,p),v in ch.items() if p=='scale'}
   out.append(self.worlds(ro,tr,sc))
  return out,ch,times
def seg_seg(p1,q1,p2,q2):
 # closest distance between segments, returns dist, points
 d1=q1-p1; d2=q2-p2; r=p1-p2
 a=d1@d1; e=d2@d2; f=d2@r
 if a<=1e-12 and e<=1e-12: return np.linalg.norm(r),p1,p2
 if a<=1e-12: s=0.0; t=np.clip(f/e,0,1)
 else:
  c=d1@r
  if e<=1e-12: t=0.0; s=np.clip(-c/a,0,1)
  else:
   b=d1@d2; den=a*e-b*b
   s=np.clip((b*f-c*e)/den,0,1) if den>1e-12 else 0.0
   t=(b*s+f)/e
   if t<0: t=0.0; s=np.clip(-c/a,0,1)
   elif t>1: t=1.0; s=np.clip((b-c)/a,0,1)
 c1=p1+d1*s; c2=p2+d2*t
 return float(np.linalg.norm(c1-c2)),c1,c2
# — Muse Cape
