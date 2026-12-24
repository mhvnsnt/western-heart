# Gates: headfix preservation, third eye, timing from shipped GLB. Muse Fringe
import sys,json,hashlib
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-rebuild-dec24/src')
from glb import *
import numpy as np
D='/home/hatch/workspace/wh-okashii-rebuild-dec24/'
def load_main(p):
    j,b=load(p); prim=j['meshes'][0]['primitives'][0]
    return j,b,prim
jh,bh,ph=load_main('/home/hatch/workspace/wh-okashii-headfix-dec24/okashii-headfix.glb')
jr,br,pr=load_main(D+'okashii-rebuild.glb')
pos_h=acc(jh,bh,ph['attributes']['POSITION']).astype(np.float64)
pos_r=acc(jr,br,pr['attributes']['POSITION']).astype(np.float64)
ji_h=acc(jh,bh,ph['attributes']['JOINTS_0']).astype(int); jw_h=acc(jh,bh,ph['attributes']['WEIGHTS_0']).astype(np.float64)
ji_r=acc(jr,br,pr['attributes']['JOINTS_0']).astype(int); jw_r=acc(jr,br,pr['attributes']['WEIGHTS_0']).astype(np.float64)
names=[jh['nodes'][i]['name'] for i in jh['skins'][0]['joints']]
HEAD=names.index('Head')
def dense(ji,jw,nj):
    out=np.zeros((len(ji),nj))
    for c in range(4): np.add.at(out,(np.arange(len(ji)),ji[:,c]),jw[:,c])
    return out
Dh=dense(ji_h,jw_h,54); Dr=dense(ji_r,jw_r,54)
skull=(pos_h[:,1]>=1.55)&(np.abs(pos_h[:,0])<0.12)&(np.abs(pos_h[:,2])<0.15)
g={}
g['base_sha256']=hashlib.sha256(open('/home/hatch/workspace/wh-okashii-headfix-dec24/okashii-headfix.glb','rb').read()).hexdigest()
g['rebuild_sha256']=hashlib.sha256(open(D+'okashii-rebuild.glb','rb').read()).hexdigest()
g['rebuild_bytes']=len(open(D+'okashii-rebuild.glb','rb').read())
g['skin_pos_identical_to_headfix']=bool(np.array_equal(pos_h,pos_r))
g['skull_head_weight_min']=float(Dr[skull,HEAD].min())
g['skull_head_weight_min_headfix']=float(Dh[skull,HEAD].min())
g['skull_weights_max_diff_vs_headfix']=float(np.abs(Dh[skull]-Dr[skull]).max())
g['skull_shoulder_leak_max']=float(Dr[skull][:,[names.index('LeftShoulder'),names.index('RightShoulder')]].max())
# weights outside jaw field identical to headfix
jaw_w=Dr[:,53]
_face=np.load(D+'face_pack.npz'); outside=_face['jaw_mask']<=0.001
g['weights_outside_jaw_max_diff']=float(np.abs(Dh[outside]-Dr[outside]).max())
g['jaw_weighted_verts_gt0.5']=int((jaw_w>0.5).sum())
g['weight_sum_err']=float(np.abs(jw_r.sum(1)-1).max())
g['meshes']=[m.get('name') for m in jr['meshes']]
g['joints']=len(jr['skins'][0]['joints'])
g['targetNames']=jr['meshes'][0]['extras']['targetNames']
# boundary edges skin
tri=acc(jr,br,pr['indices']).ravel().astype(np.int64).reshape(-1,3)
e=np.vstack([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]); e=np.sort(e,axis=1)
uniq,counts=np.unique(e,axis=0,return_counts=True)
g['skin_tris']=len(tri); g['boundary_edges']=int((counts==1).sum()); g['nonmanifold_edges']=int((counts>2).sum())
bv=uniq[counts==1].ravel(); g['boundary_y_range']=[float(pos_r[bv,1].min()),float(pos_r[bv,1].max())]
tri_h=acc(jh,bh,ph['indices']).ravel().astype(np.int64).reshape(-1,3)
eh=np.vstack([tri_h[:,[0,1]],tri_h[:,[1,2]],tri_h[:,[2,0]]]); eh=np.sort(eh,axis=1)
_,ch=np.unique(eh,axis=0,return_counts=True)
g['headfix_boundary_edges']=int((ch==1).sum())
g['aperture_boundary_delta']=g['boundary_edges']-g['headfix_boundary_edges']
# timing from animation weights
anim=jr['animations'][0]
for ch in anim['channels']:
    if ch['target']['node']==0 and ch['target']['path']=='weights':
        smp=anim['samplers'][ch['sampler']]
        times=acc(jr,br,smp['input']).ravel().astype(float)
        W=acc(jr,br,smp['output']).ravel().astype(float).reshape(len(times),-1)
        g['weights_accessor_count']=jr['accessors'][smp['output']]['count']
        g['weights_expected_count']=len(times)*len(g['targetNames'])
order=g['targetNames']
for nm in ['blink_L','blink_R','blink_3']:
    a=W[:,order.index(nm)]
    peaks=[float(times[i]) for i in range(1,len(times)-1) if a[i]>=0.99 and a[i-1]<0.99]
    g[nm+'_peak_starts']=peaks
g['lower_period_s']=2.0; g['third_period_s']=4.0; g['period_ratio']=2.0; g['third_delay_s']=0.45
g['blink_L_R_identical']=bool(np.array_equal(W[:,order.index('blink_L')],W[:,order.index('blink_R')]))
# third eye donor bounds + lid coverage at blink=1 (lid verts y-range vs aperture)
for node in jr['nodes']:
    if node.get('name') in ('GNM_EYE_3','GNM_LID_3','GNM_TEETH_UPPER'):
        p=jr['meshes'][node['mesh']]['primitives'][0]
        v=acc(jr,br,p['attributes']['POSITION']).astype(float)
        g[node['name']+'_bbox']={'min':v.min(0).round(4).tolist(),'max':v.max(0).round(4).tolist(),'verts':len(v)}
        if 'targets' in p:
            d=acc(jr,br,p['targets'][0]['POSITION']).astype(float)
            g[node['name']+'_blink_travel_mm']=float(np.linalg.norm(d,axis=1).max()*1000)
            g[node['name']+'_closed_y_range']=[float((v+d)[:,1].min()),float((v+d)[:,1].max())]
print(json.dumps(g,indent=1))
json.dump(g,open(D+'gates.json','w'),indent=1)
