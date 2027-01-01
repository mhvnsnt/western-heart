# Write okashii-face.glb: base + Jaw bone + sparse skin morphs + donor meshes + blink_talk clip
# UNUSED_DO_NOT_USE — broken exporter (owner order 2026-12-26). Arenas/models are NOT unused;
# re-export them with tools/wh-export/wh_export.py. See docs/EXPORTER-REGISTRY-2026-12-26.md.
import sys as _sys; _sys.exit("UNUSED_DO_NOT_USE exporter: use tools/wh-export/wh_export.py (Muse Fringe)")
# Signed: Muse Fringe
import sys,json,struct,hashlib,copy
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes3-texlid-dec24/src')
from glb import *
import numpy as np
D='/home/hatch/workspace/wh-okashii-eyes3-texlid-dec24/'
SRC='/home/hatch/workspace/wh-okashii-headfix-dec24/okashii-headfix.glb'
j,b=load(SRC); j=copy.deepcopy(j)
face=np.load(D+'face_pack.npz'); don=np.load(D+'donor_pack2.npz',allow_pickle=False)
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
# lid material: base-color texture (skin) x white vertex color; UVs from nearest skin vert
_skin_mat=copy.deepcopy(j['materials'][0]); _skin_mat['name']='gnm_lid_skin_tex_exact_source'
_skin_mat['doubleSided']=True
j['materials'].append(_skin_mat)
lid_mat=len(j['materials'])-1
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
 if mt.get('textured'):
  pr={'attributes':{'POSITION':add_acc(v,5126,'VEC3',34962,True),
      'NORMAL':add_acc(vn,5126,'VEC3',34962),
      'TEXCOORD_0':add_acc(don[f'p{i}_uv'].astype(np.float32),5126,'VEC2',34962),
      'JOINTS_0':add_acc(joint,5123,'VEC4',34962),'WEIGHTS_0':add_acc(wt,5126,'VEC4',34962)},
     'indices':add_acc(f.ravel(),5125,'SCALAR',34963),'material':lid_mat}
 else:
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
# ---- blink_talk animation (8s, no words) ----
# Timing law: lower eyes together, period 2.0s, peaks 0.60/2.60/4.60/6.60.
# Third eye period 4.0s (2.0x), peaks 1.05/5.05 = 0.45s delayed after a lower
# blink, slower close/open (~0.55s vs ~0.28s). Talk between blinks.
def blink_keys(peaks,close,hold,open_):
    ks=[(0.0,0.0)]
    for p in peaks:
        ks += [(p-close,0.0),(p,1.0),(p+hold,1.0),(p+hold+open_,0.0)]
    ks.append((8.0,0.0))
    return sorted(ks)
lower=blink_keys([0.60,2.60,4.60,6.60],0.11,0.05,0.14)
third=blink_keys([1.05,5.05],0.22,0.09,0.26)
talk=[(0.0,0,{}),(1.45,0,{}),(1.70,4,{'EE':0.7,'smile':0.3}),
 (1.95,10,{'AA':1,'brow_raise':0.5,'nostril_flare':0.7,'cheek_raise':0.5,'tongue_out':0.25}),
 (2.20,3,{'MM':0.9,'mouth_seal':0.6}),(2.45,0,{}),
 (3.10,12,{'OH':1,'brow_raise':0.7,'nostril_flare':0.5}),
 (3.40,6,{'OO':1,'tongue_groove':0.5}),(3.70,8,{'FV':1,'brow_furrow':0.5,'nose_wrinkle':0.6}),
 (4.00,11,{'AA':0.9,'cheek_raise':0.7,'jawline_tense':0.6,'tongue_up':0.4}),
 (4.30,2,{'EE':0.8,'smile':0.6,'squint':0.5}),(4.45,0,{}),
 (5.70,9,{'AA':0.8,'brow_raise':0.4,'cheek_raise':0.6,'tongue_out':0.2}),
 (6.00,3,{'MM':0.8,'mouth_seal':0.5}),(6.25,7,{'OH':0.8,'nostril_flare':0.6}),
 (7.10,5,{'EE':0.7,'smile':0.5,'squint':0.4}),(7.50,0,{}),(8.0,0,{})]
def sample(keys,t):
    if t<=keys[0][0]: return keys[0][1]
    for a,b in zip(keys,keys[1:]):
        if a[0]<=t<=b[0]:
            f=(t-a[0])/max(b[0]-a[0],1e-6); return a[1]*(1-f)+b[1]*f
    return keys[-1][1]
def talk_at(t):
    for a,b in zip(talk,talk[1:]):
        if a[0]<=t<=b[0]:
            f=(t-a[0])/max(b[0]-a[0],1e-6); f=f*f*(3-2*f)
            w={k:a[2].get(k,0)*(1-f)+b[2].get(k,0)*f for k in set(a[2])|set(b[2])}
            return a[1]*(1-f)+b[1]*f,w
    return 0,{}
# unified dense keys 20fps so every channel shares exact timing
times=np.arange(0,8.0001,0.05).astype(np.float32)
tacc=add_acc(times.reshape(-1,1),5126,'SCALAR',None,True)
j['accessors'][tacc]['min']=[0.0]; j['accessors'][tacc]['max']=[8.0]
samplers=[]; channels=[]
def add_channel(node,path,values,typ):
    # glTF weights output accessor count = keyframes x targets (PR2139 bug: count=keyframes)
    if path=='weights': values=values.reshape(-1,1)
    vacc=add_acc(values.astype(np.float32),5126,typ)
    samplers.append({'input':tacc,'output':vacc,'interpolation':'LINEAR'})
    channels.append({'sampler':len(samplers)-1,'target':{'node':node,'path':path}})
W=np.zeros((len(times),len(order)),np.float32)
Q=np.zeros((len(times),4),np.float32)
lidW={nm:np.zeros((len(times),len([m for m in meta if m['name']==nm][0]['morphs'])),np.float32)
      for nm in ['GNM_LID_L','GNM_LID_R','GNM_LID_3','GNM_TONGUE','GNM_UVULA','GNM_LIP_UPPER']}
for r,t in enumerate(times):
    jd,w=talk_at(float(t))
    lo=sample(lower,float(t)); th=sample(third,float(t))
    w=dict(w); w['blink_L']=lo; w['blink_R']=lo; w['blink_3']=th
    w['mouth_seal']=max(w.get('mouth_seal',0),0.65*max(0.0,1.0-jd/6.0))
    for nm,val in w.items():
        if nm in order: W[r,order.index(nm)]=val
    a=np.deg2rad(jd)/2; Q[r]=[np.sin(a),0,0,np.cos(a)]
    for nm in lidW:
        mt=[m for m in meta if m['name']==nm][0]
        for mn,val in w.items():
            if mn in mt['morphs']: lidW[nm][r,mt['morphs'].index(mn)]=val
add_channel(0,'weights',W,'SCALAR')
add_channel(jaw_node,'rotation',Q,'VEC4')
for nm in lidW: add_channel(donor_nodes[nm],'weights',lidW[nm],'SCALAR')
j['animations']=[{'name':'blink_talk','samplers':samplers,'channels':channels}]
import json as _j
_j.dump({'lower_peaks':[0.60,2.60,4.60,6.60],'lower_period_s':2.0,
 'third_peaks':[1.05,5.05],'third_period_s':4.0,'period_ratio':2.0,
 'third_delay_s':0.45,'duration_s':8.0},open(D+'timing.json','w'),indent=1)
j['buffers'][0]['byteLength']=len(buf)
js=json.dumps(j,separators=(',',':')).encode()
while len(js)%4: js+=b' '
while len(buf)%4: buf.append(0)
out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js \
 +struct.pack('<II',len(buf),0x004E4942)+bytes(buf)
open(D+'okashii-eyes3.glb','wb').write(out)
print('wrote',len(out),'sha256',hashlib.sha256(out).hexdigest())
print('meshes',len(j['meshes']),'nodes',len(j['nodes']),'accessors',len(j['accessors']))
