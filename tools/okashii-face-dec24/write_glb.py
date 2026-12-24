# Write okashii-face.glb: base + Jaw bone + sparse skin morphs + donor meshes + blink_talk clip
# Signed: Muse Fringe
import sys,json,struct,hashlib,copy
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-face-dec24/src')
from glb import *
import numpy as np
D='/home/hatch/workspace/wh-okashii-face-dec24/'
SRC='/home/hatch/workspace/western-heart-okashii-fix-dec23/okashii-fixed.glb'
j,b=load(SRC); j=copy.deepcopy(j)
face=np.load(D+'face_pack.npz'); don=np.load(D+'donor_pack.npz',allow_pickle=False)
meta=json.loads(str(don['meta'][0])); order=list(face['order'])
buf=bytearray(b)
def pad4():
 while len(buf)%4: buf.append(0)
def add_bv(data,target=None):
 pad4(); off=len(buf); buf.extend(data)
 bv={'buffer':0,'byteOffset':off,'byteLength':len(data)}
 if target: bv['target']=target
 j['bufferViews'].append(bv); return len(j['bufferViews'])-1
def add_acc(arr,comp,typ,target=None,minmax=False):
 arr=np.ascontiguousarray(arr); bv=add_bv(arr.tobytes(),target)
 a={'bufferView':bv,'componentType':comp,'count':len(arr),'type':typ}
 if minmax:
  a['min']=arr.min(0).tolist() if arr.ndim>1 else [float(arr.min())]
  a['max']=arr.max(0).tolist() if arr.ndim>1 else [float(arr.max())]
 j['accessors'].append(a); return len(j['accessors'])-1
def sparse_morph(delta):
 delta=delta.astype(np.float32); idx=np.where(np.linalg.norm(delta,axis=1)>1e-5)[0].astype(np.uint32)
 ibv=add_bv(idx.tobytes()); vbv=add_bv(delta[idx].tobytes())
 a={'componentType':5126,'count':len(delta),'type':'VEC3',
    'min':delta.min(0).tolist(),'max':delta.max(0).tolist(),
    'sparse':{'count':len(idx),'indices':{'bufferView':ibv,'componentType':5125},
              'values':{'bufferView':vbv}}}
 j['accessors'].append(a); return len(j['accessors'])-1
# main mesh: new indices + joints/weights + morph targets
prim=j['meshes'][0]['primitives'][0]
prim['indices']=add_acc(face['tri'].astype(np.uint32).ravel(),5125,'SCALAR',34963)
prim['attributes']['JOINTS_0']=add_acc(face['ji'].astype(np.uint16),5123,'VEC4',34962)
prim['attributes']['WEIGHTS_0']=add_acc(face['jw'].astype(np.float32),5126,'VEC4',34962)
prim['targets']=[{'POSITION':sparse_morph(face[f'morph_{nm}'])} for nm in order]
j['meshes'][0]['extras']={'targetNames':order}
j['meshes'][0]['weights']=[0.0]*len(order)
# Jaw node under Head (node 7), pivot world (0,1.588,-0.005), Head world (0,1.54,-0.03)
jaw_node=len(j['nodes'])
j['nodes'].append({'name':'Jaw','translation':[0.0,0.048,0.025]})
j['nodes'][7].setdefault('children',[]).append(jaw_node)
# skin: add jaw joint + IBM
ibm_old=acc(j,b,j['skins'][0]['inverseBindMatrices']).astype(np.float32)  # (53,4,4) col-major raw
ibm=np.zeros((54,4,4),np.float32); ibm[:53]=ibm_old.reshape(53,4,4)
m=np.eye(4,dtype=np.float32); m[3,:3]=[0,-1.588,0.005]  # column-major translation row
ibm[53]=m
j['skins'][0]['joints']=j['skins'][0]['joints']+[jaw_node]
j['skins'][0]['inverseBindMatrices']=add_acc(ibm.reshape(54,16),5126,'MAT4')
HEAD_J=6; JAW_J=53
# donor material (vertex colors)
j['materials'].append({'name':'gnm_interior_vcol','pbrMetallicRoughness':
 {'baseColorFactor':[1,1,1,1],'metallicFactor':0.0,'roughnessFactor':0.55},'doubleSided':True})
mat=len(j['materials'])-1
donor_nodes={}
for i,mt in enumerate(meta):
 v=don[f'p{i}_verts'].astype(np.float32); f=don[f'p{i}_faces'].astype(np.uint32)
 c=don[f'p{i}_cols'].astype(np.float32)
 # smooth normals
 fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
 vn=np.zeros_like(v)
 for k in range(3): np.add.at(vn,f[:,k],fn)
 ln=np.linalg.norm(vn,axis=1,keepdims=True); vn=(vn/np.maximum(ln,1e-9)).astype(np.float32)
 nv=len(v); joint=np.zeros((nv,4),np.uint16); joint[:,0]=JAW_J if mt['bone']=='Jaw' else HEAD_J
 wt=np.zeros((nv,4),np.float32); wt[:,0]=1.0
 pr={'attributes':{'POSITION':add_acc(v,5126,'VEC3',34962,True),
     'NORMAL':add_acc(vn,5126,'VEC3',34962),'COLOR_0':add_acc(c,5126,'VEC3',34962),
     'JOINTS_0':add_acc(joint,5123,'VEC4',34962),'WEIGHTS_0':add_acc(wt,5126,'VEC4',34962)},
    'indices':add_acc(f.ravel(),5125,'SCALAR',34963),'material':mat}
 mesh={'name':mt['name'],'primitives':[pr]}
 if mt['morphs']:
  pr['targets']=[{'POSITION':add_acc(don[f'p{i}_morph_{mn}'].astype(np.float32),5126,'VEC3',None,True)} for mn in mt['morphs']]
  mesh['extras']={'targetNames':mt['morphs']}; mesh['weights']=[0.0]*len(mt['morphs'])
 j['meshes'].append(mesh)
 node={'name':mt['name'],'mesh':len(j['meshes'])-1,'skin':0}
 j['nodes'].append(node); donor_nodes[mt['name']]=len(j['nodes'])-1
 j['nodes'][0].setdefault('children',[]).append(len(j['nodes'])-1)
# ---- blink_talk animation (no words): morph weights + jaw rotation ----
# keyframes: t, jaw_deg, weights dict
keys=[(0.0,0,{}),(0.45,0,{}),(0.60,0,{'blink_L':1,'blink_R':1}),(0.78,0,{}),
 (1.00,4,{'EE':0.7,'smile':0.3}),(1.25,10,{'AA':1,'brow_raise':0.5,'nostril_flare':0.7,'cheek_raise':0.5,'tongue_out':0.25}),
 (1.50,3,{'MM':0.9,'mouth_seal':0.6}),(1.75,12,{'OH':1,'brow_raise':0.7,'nostril_flare':0.5}),
 (2.00,6,{'OO':1,'tongue_groove':0.5}),(2.25,8,{'FV':1,'brow_furrow':0.5,'nose_wrinkle':0.6}),
 (2.50,11,{'AA':0.9,'cheek_raise':0.7,'jawline_tense':0.6,'tongue_up':0.4}),
 (2.75,2,{'EE':0.8,'smile':0.6,'squint':0.5}),(3.00,0,{}),
 (3.35,0,{'blink_L':1,'blink_R':1}),(3.55,0,{}),(4.0,0,{})]
times=np.array([k[0] for k in keys],np.float32)
tacc=add_acc(times.reshape(-1,1),5126,'SCALAR',None,True)
# fix scalar min/max format
j['accessors'][tacc]['min']=[float(times.min())]; j['accessors'][tacc]['max']=[float(times.max())]
samplers=[]; channels=[]
def add_channel(node,path,values,typ):
 vacc=add_acc(values.astype(np.float32),5126,typ)
 samplers.append({'input':tacc,'output':vacc,'interpolation':'LINEAR'})
 channels.append({'sampler':len(samplers)-1,'target':{'node':node,'path':path}})
# main morph weights
W=np.zeros((len(keys),len(order)),np.float32)
for r,(t,jd,w) in enumerate(keys):
 for nm,val in w.items():
  if nm in order: W[r,order.index(nm)]=val
add_channel(0,'weights',W,'SCALAR')
# jaw rotation quaternions about x
Q=np.zeros((len(keys),4),np.float32)
for r,(t,jd,w) in enumerate(keys):
 a=np.deg2rad(jd)/2; Q[r]=[np.sin(a),0,0,np.cos(a)]
add_channel(jaw_node,'rotation',Q,'VEC4')
# lid + tongue weights
for nm in ['GNM_LID_L','GNM_LID_R','GNM_TONGUE','GNM_UVULA']:
 mt=[m for m in meta if m['name']==nm][0]
 W=np.zeros((len(keys),len(mt['morphs'])),np.float32)
 for r,(t,jd,w) in enumerate(keys):
  for mn,val in w.items():
   if mn in mt['morphs']: W[r,mt['morphs'].index(mn)]=val
 add_channel(donor_nodes[nm],'weights',W,'SCALAR')
j['animations']=[{'name':'blink_talk','samplers':samplers,'channels':channels}]
j['buffers'][0]['byteLength']=len(buf)
js=json.dumps(j,separators=(',',':')).encode()
while len(js)%4: js+=b' '
while len(buf)%4: buf.append(0)
out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js \
 +struct.pack('<II',len(buf),0x004E4942)+bytes(buf)
open(D+'okashii-face.glb','wb').write(out)
print('wrote',len(out),'sha256',hashlib.sha256(out).hexdigest())
print('meshes',len(j['meshes']),'nodes',len(j['nodes']),'accessors',len(j['accessors']))
