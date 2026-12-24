"""Megami Parvati hierarchy repair (2026-12-23): shin/forearm bend+twist deform
bones were siblings of the shin/forearm core bones (Blender constraint rig), so
in game FK calf/forearm weights did not follow knee/elbow bend. Reparent them
under LeftLeg/RightLeg/LeftForeArm/RightForeArm and neutral_bone under Head,
preserving every bind global exactly (JSON-only edit, binary chunk untouched).
Usage: megami_hierarchy_repair.py [model.glb]"""
import json,struct
import numpy as np
import sys
p=sys.argv[1] if len(sys.argv)>1 else 'roster/parvati/attires/attire1/model-final-combine-v2-cdn.glb'
d=open(p,'rb').read(); ln=struct.unpack('<I',d[12:16])[0]; g=json.loads(d[20:20+ln]); rest=d[20+ln:]
names=[n.get('name','') for n in g['nodes']]; par={}
for i,n in enumerate(g['nodes']):
 for c in n.get('children',[]): par[c]=i
def mat(n):
 if 'matrix' in n: return np.array(n['matrix'],float).reshape(4,4).T
 t=np.array(n.get('translation',[0,0,0]),float); q=np.array(n.get('rotation',[0,0,0,1]),float); s=np.array(n.get('scale',[1,1,1]),float)
 x,y,z,w=q; R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
 M=np.eye(4); M[:3,:3]=R@np.diag(s); M[:3,3]=t; return M
glob={}
def G(i):
 if i not in glob: glob[i]=(G(par[i])@mat(g['nodes'][i])) if i in par else mat(g['nodes'][i])
 return glob[i]
for i in range(len(names)): G(i)
moves=[('shin.bend.L','LeftLeg'),('shin.twist.L','LeftLeg'),('shin.bend.R','RightLeg'),('shin.twist.R','RightLeg'),
('forearm.bend.L','LeftForeArm'),('forearm.twist.L','LeftForeArm'),('forearm.bend.R','RightForeArm'),('forearm.twist.R','RightForeArm'),
('neutral_bone','Head')]
for nm,newpar in moves:
 i=names.index(nm); np_i=names.index(newpar); old=par[i]
 local=np.linalg.inv(glob[np_i])@glob[i]
 # decompose check
 g['nodes'][old]['children'].remove(i)
 g['nodes'][np_i].setdefault('children',[]).append(i)
 node=g['nodes'][i]
 for k in ('translation','rotation','scale','matrix'): node.pop(k,None)
 node['matrix']=[float(v) for v in local.T.reshape(-1)]
 print(nm,names[old],'->',newpar,'bind global preserved')
js=json.dumps(g,separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4)
out=b'glTF'+struct.pack('<II',2,12+8+len(js)+len(rest))+struct.pack('<I',len(js))+b'JSON'+js+rest
open(p,'wb').write(out); print(len(out))
