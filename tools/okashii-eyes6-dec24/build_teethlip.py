# Okashii eyes6: bake eyelids/colors/blink rates (untouched, gate-identical);
# single top lip: GNM_LIP_UPPER slab conformed behind skin lip surface as inner
# roll (was median +1.0mm / max +6.4mm in front of skin = second lip), morphs
# sampled from skin morphs so it moves with his lip, baked teeth collision in
# rest + every talk morph (lip pushed by teeth, teeth never clip through).
# Signed: Muse Fringe
import sys,json,struct,hashlib,copy
sys.path.insert(0,'/home/hatch/workspace/wh-okashii-eyes6-teethlip-dec24/src')
from acc2 import *
import numpy as np
from scipy.spatial import cKDTree
SRC='/home/hatch/workspace/wh-okashii-eyes5-origlid-dec24/okashii-eyes5.glb'
OUT='/home/hatch/workspace/wh-okashii-eyes6-teethlip-dec24/okashii-eyes6.glb'
j,b=load(SRC); j=copy.deepcopy(j); buf=bytearray(b)
nodes={n['name']:n for n in j['nodes'] if 'mesh' in n}
def prim_of(name): return j['meshes'][nodes[name]['mesh']]['primitives'][0]
def pos_of(name): return acc2(j,b,prim_of(name)['attributes']['POSITION'])
def patch_acc(ai,arr):
    a=j['accessors'][ai]; bv=j['bufferViews'][a['bufferView']]
    assert 'byteStride' not in bv or bv['byteStride']==12
    off=bv.get('byteOffset',0)+a.get('byteOffset',0)
    data=np.ascontiguousarray(arr,dtype=np.float32).tobytes()
    assert len(data)==a['count']*12
    buf[off:off+len(data)]=data
    if 'min' in a: a['min']=arr.min(0).tolist(); a['max']=arr.max(0).tolist()
def normals(p,tri):
    fn=np.cross(p[tri[:,1]]-p[tri[:,0]],p[tri[:,2]]-p[tri[:,0]])
    vn=np.zeros_like(p)
    for k in range(3): np.add.at(vn,tri[:,k],fn)
    return vn/np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-12)
def adjacency(tri,n):
    adj=[[] for _ in range(n)]
    for t in tri:
        for a,bb in [(t[0],t[1]),(t[1],t[2]),(t[2],t[0])]:
            adj[a].append(bb); adj[bb].append(a)
    return [np.unique(a) for a in adj]
def smooth_field(v,adj,iters,lam,anchor=None):
    out=v.copy()
    for _ in range(iters):
        new=out.copy()
        for i in range(len(out)):
            if len(adj[i]): new[i]=out[i]+lam*(out[adj[i]].mean(0)-out[i])
        if anchor is not None: new=np.where(anchor,out,new)
        out=new
    return out
def sstep(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def idw_field(ref_xy,ref_v,query_xy,k=8,power=2):
    d,idx=cKDTree(ref_xy).query(query_xy,k=k)
    w=1.0/np.maximum(d,1e-5)**power; w/=w.sum(1,keepdims=True)
    if ref_v.ndim==1: return (w*ref_v[idx]).sum(1)
    return (w[:,:,None]*ref_v[idx]).sum(1)
report={}
# ---------- 1. Teeth/gums recess: front clear behind lip roll ----------
for name in ['GNM_TEETH_UPPER','GNM_GUMS_UPPER']:
    pr=prim_of(name); at=pr['attributes']; p=pos_of(name)
    tri=acc2(j,b,pr['indices']).ravel().astype(int).reshape(-1,3)
    p[:,1]-=0.0003; p[:,2]-=0.0012
    patch_acc(at['POSITION'],p); patch_acc(at['NORMAL'],normals(p,tri))
    report[name]={'shift_mm':[-0.3,-1.2],'y_mm':[float(p[:,1].min()*1000),float(p[:,1].max()*1000)],
                  'zmax_mm':float(p[:,2].max()*1000)}
    print(name,report[name])
teeth=pos_of('GNM_TEETH_UPPER'); teeth[:,1]-=0.0003; teeth[:,2]-=0.0012
gums=pos_of('GNM_GUMS_UPPER'); gums[:,1]-=0.0003; gums[:,2]-=0.0012
front=np.vstack([teeth[teeth[:,2]>0.052],gums[gums[:,2]>0.052]])
def teeth_front_z(xy):
    # front surface: nearest front vert in xy, biased to max of k nearest (contact hull)
    d,idx=cKDTree(front[:,:2]).query(xy,k=6)
    return front[idx,2].max(1), d[:,0]
# ---------- 2. Single lip: conform slab behind skin, bottom inner roll ----------
skin=acc2(j,b,j['meshes'][0]['primitives'][0]['attributes']['POSITION'])
sf_mask=(skin[:,2]>0.045)&(skin[:,1]>1.505)&(skin[:,1]<1.555)&(np.abs(skin[:,0])<0.045)
sf=skin[sf_mask]
pr=prim_of('GNM_LIP_UPPER'); at=pr['attributes']
lip=pos_of('GNM_LIP_UPPER'); tri=acc2(j,b,pr['indices']).ravel().astype(int).reshape(-1,3)
adj=adjacency(tri,len(lip))
skin_z=idw_field(sf[:,:2],sf[:,2],lip[:,:2],k=8)
tf_z,tf_d=teeth_front_z(lip[:,:2])
t_roll=1-sstep(1.5272,1.5330,lip[:,1])          # 1 at bottom rim -> 0 upper
outer_z=skin_z-0.00025                          # hidden just behind skin lip
roll_z=tf_z+0.0011                              # contact: roll rests on teeth front
z_new=outer_z*(1-0.9*t_roll)+roll_z*(0.9*t_roll)
z_new=np.minimum(z_new,skin_z+0.0001)           # never in front of skin = no 2nd lip
# collision floor where teeth footprint overlaps
in_teeth=(tf_d<0.004)&(lip[:,1]>teeth[:,1].min()-0.001)&(lip[:,1]<gums[:,1].max())
z_new=np.where(in_teeth,np.maximum(z_new,tf_z+0.0005),z_new)
z_new=smooth_field(z_new,adj,6,0.35)
z_new=np.where(in_teeth,np.maximum(z_new,tf_z+0.0005),z_new)
z_new=np.minimum(z_new,skin_z+0.00035)
rest=lip.copy(); rest[:,2]=z_new
# light xy smoothing of sheet only (keep rim/top anchors), then re-apply z
xy=smooth_field(rest[:,:2],adj,3,0.25)
anchor=(lip[:,1]<1.5280)|(lip[:,1]>1.5420)
rest[:,:2]=np.where(anchor[:,None],rest[:,:2],xy)
patch_acc(at['POSITION'],rest); patch_acc(at['NORMAL'],normals(rest,tri))
report['lip_rest']={'z_mm':[float(rest[:,2].min()*1000),float(rest[:,2].max()*1000)],
 'vs_skin_median_mm':float(np.median((rest[:,2]-skin_z)*1000)),
 'vs_skin_max_mm':float(((rest[:,2]-skin_z)*1000).max()),
 'bottom_rim_z_mm':float(rest[lip[:,1]<1.5285,2].mean()*1000),
 'teeth_front_zmax_mm':float(teeth[:,2].max()*1000)}
print('lip_rest',report['lip_rest'])
# ---------- 3. Morphs: move with skin + baked teeth collision ----------
skin_names=j['meshes'][0].get('extras',{}).get('targetNames',[])
skin_morphs={skin_names[k]:acc2(j,b,t['POSITION']) for k,t in enumerate(j['meshes'][0]['primitives'][0]['targets'])}
lip_names=j['meshes'][nodes['GNM_LIP_UPPER']['mesh']].get('extras',{}).get('targetNames',[])
for k,name in enumerate(lip_names):
    delta=idw_field(sf[:,:2],skin_morphs[name][sf_mask],rest[:,:2],k=6)
    # feather delta at sheet borders so rim/top stay seated
    edge=np.maximum(sstep(0.020,0.0248,np.abs(rest[:,0])),sstep(1.540,1.5432,rest[:,1]))
    delta=delta*(1-0.55*edge[:,None])
    posed=rest+delta
    # cap: never in front of posed skin surface (+0.35mm tolerance)
    posed_skin_z=idw_field(sf[:,:2]+skin_morphs[name][sf_mask][:,:2],
                           sf[:,2]+skin_morphs[name][sf_mask][:,2],posed[:,:2],k=8)
    over=posed[:,2]-(posed_skin_z+0.00035)
    posed[:,2]-=np.maximum(over,0)
    # collision: teeth push lip forward, never clip (bottom/roll band)
    tf2,d2=teeth_front_z(posed[:,:2])
    hit=(d2<0.004)&(posed[:,1]>teeth[:,1].min()-0.0015)&(posed[:,1]<gums[:,1].max())&(posed[:,2]<tf2+0.0005)
    corr=np.zeros(len(rest)); corr[hit]=(tf2[hit]+0.0005)-posed[hit,2]
    corr=smooth_field(corr,adj,4,0.3)
    posed[:,2]+=np.maximum(corr,0)
    # final hard guarantee in footprint
    tf3,d3=teeth_front_z(posed[:,:2])
    hit2=(d3<0.003)&(posed[:,1]>teeth[:,1].min()-0.001)&(posed[:,1]<gums[:,1].max())&(posed[:,2]<tf3+0.0004)
    posed[hit2,2]=tf3[hit2]+0.0004
    new_delta=posed-rest
    patch_acc(pr['targets'][k]['POSITION'],new_delta)
    report['morph_'+name]={'max_delta_mm':float(np.linalg.norm(new_delta,axis=1).max()*1000),
     'collision_pushed_verts':int(hit.sum()),'max_push_mm':float(corr.max()*1000) if len(corr) else 0,
     'posed_ybot_mm':float(posed[:,1].min()*1000)}
    print(name,report['morph_'+name])
j['buffers'][0]['byteLength']=len(buf)
js=json.dumps(j,separators=(',',':')).encode()
while len(js)%4: js+=b' '
out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js \
 +struct.pack('<II',len(buf),0x004E4942)+bytes(buf)
open(OUT,'wb').write(out)
report['model_sha256']=hashlib.sha256(out).hexdigest(); report['bytes']=len(out)
report['base_sha256']=hashlib.sha256(open(SRC,'rb').read()).hexdigest()
json.dump(report,open('/home/hatch/workspace/wh-okashii-eyes6-teethlip-dec24/build_report.json','w'),indent=1)
print('wrote',OUT,len(out),report['model_sha256'])
