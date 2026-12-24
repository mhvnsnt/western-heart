#!/usr/bin/env python3
"""Source-exact skeleton rebuild (JSON-only): reparent/rename nodes preserving
bind-pose globals exactly; geometry/weights/textures/IBM binary untouched."""
import json,struct,sys,copy
import numpy as np
def load(p):
 d=open(p,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]
 return json.loads(d[20:20+ln]), d[20+ln:]
def save(js,rest,out):
 jb=json.dumps(js,separators=(',',':')).encode()
 while len(jb)%4: jb+=b' '
 with open(out,'wb') as f:
  f.write(struct.pack('<III',0x46546c67,2,12+8+len(jb)+len(rest)))
  f.write(struct.pack('<II',len(jb),0x4e4f534a));f.write(jb);f.write(rest)
def globals_(js):
 nodes=js['nodes'];par={}
 for i,n in enumerate(nodes):
  for c in n.get('children',[]):par[c]=i
 glob={}
 def mat(node):
  if 'matrix' in node:return np.array(node['matrix'],dtype=np.float64).reshape(4,4).T
  T=np.eye(4);T[:3,3]=node.get('translation',[0,0,0])
  x,y,z,w=node.get('rotation',[0,0,0,1])
  R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
  S=np.diag(list(node.get('scale',[1,1,1]))+[1]);M=T.copy();M[:3,:3]=R@S[:3,:3];return M
 def G(i):
  if i not in glob:glob[i]=(G(par[i])@mat(nodes[i])) if i in par else mat(nodes[i])
  return glob[i]
 return [G(i) for i in range(len(nodes))],par
def quat(R):
 t=np.trace(R)
 if t>0:
  s=np.sqrt(t+1)*2;w=.25*s;x=(R[2,1]-R[1,2])/s;y=(R[0,2]-R[2,0])/s;z=(R[1,0]-R[0,1])/s
 elif R[0,0]>R[1,1] and R[0,0]>R[2,2]:
  s=np.sqrt(1+R[0,0]-R[1,1]-R[2,2])*2;w=(R[2,1]-R[1,2])/s;x=.25*s;y=(R[0,1]+R[1,0])/s;z=(R[0,2]+R[2,0])/s
 elif R[1,1]>R[2,2]:
  s=np.sqrt(1+R[1,1]-R[0,0]-R[2,2])*2;w=(R[0,2]-R[2,0])/s;x=(R[0,1]+R[1,0])/s;y=.25*s;z=(R[1,2]+R[2,1])/s
 else:
  s=np.sqrt(1+R[2,2]-R[0,0]-R[1,1])*2;w=(R[1,0]-R[0,1])/s;x=(R[0,2]+R[2,0])/s;y=(R[1,2]+R[2,1])/s;z=.25*s
 q=np.array([x,y,z,w]);return q/np.linalg.norm(q)
def rebuild(inp,out,moves,renames):
 js,rest=load(inp);glob,par=globals_(js)
 names=[n.get('name','') for n in js['nodes']]
 def find(n):
  assert names.count(n)==1,(n,names.count(n));return names.index(n)
 moved=[]
 for child,pref in moves:
  ci,pi=find(child),find(pref);old=par.get(ci)
  if old is not None:
   js['nodes'][old]['children']=[c for c in js['nodes'][old].get('children',[]) if c!=ci]
   if not js['nodes'][old]['children']:del js['nodes'][old]['children']
  js['nodes'][pi].setdefault('children',[]).append(ci)
  local=np.linalg.inv(glob[pi])@glob[ci]
  scale=np.linalg.norm(local[:3,:3],axis=0);R=local[:3,:3]/scale
  U,_,Vt=np.linalg.svd(R);R=U@Vt
  if np.linalg.det(R)<0:U[:,-1]*=-1;R=U@Vt
  node=js['nodes'][ci];node.pop('matrix',None)
  node['translation']=[float(v) for v in local[:3,3]]
  node['rotation']=[float(v) for v in quat(R)]
  if np.abs(scale-1).max()>1e-6:node['scale']=[float(v) for v in scale]
  else:node.pop('scale',None)
  par[ci]=pi;moved.append((child,names[old] if old is not None else None,pref))
 for old,new in renames.items():
  js['nodes'][find(old)]['name']=new
 save(js,rest,out);print(out,'moved',moved,'renamed',renames)
if __name__=='__main__':
 mode=sys.argv[1]
 if mode=='chatur':
  rebuild(sys.argv[2],sys.argv[3],[
   ('DEF-upper_arm.L.002','Spine1'),('DEF-upper_arm.R.002','Spine1'),
   ('head','Head'),('DEF-belly','Spine'),
  ],{})
 elif mode=='ryusan':
  rebuild(sys.argv[2],sys.argv[3],[
   ('LeftUpLeg','Hips'),('RightUpLeg','Hips'),
   ('LeftShoulder','Chest'),('RightShoulder','Chest'),
   ('LeftArm','LeftShoulder'),('RightArm','RightShoulder'),
   ('Neck','Chest'),
  ],{'ORG-foot.L':'ctrl-foot.L','ORG-foot.R':'ctrl-foot.R','Eyeball_L':'eyeball.L','Eyeball_R':'eyeball.R'})
