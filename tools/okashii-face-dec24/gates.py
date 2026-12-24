import sys,json; sys.path.insert(0,'/home/hatch/workspace/wh-okashii-face-dec24/src')
from glb import *
import numpy as np
D='/home/hatch/workspace/wh-okashii-face-dec24/'
j,b=load(D+'okashii-face.glb')
face=np.load(D+'face_pack.npz'); order=list(face['order'])
g={}
prim=j['meshes'][0]['primitives'][0]
pos=acc(j,b,prim['attributes']['POSITION']).astype(float)
tri=acc(j,b,prim['indices']).ravel().reshape(-1,3)
g['verts']=len(pos); g['tris']=len(tri); g['meshes']=len(j['meshes'])
g['mesh_names']=[m.get('name') for m in j['meshes']]
g['joints']=len(j['skins'][0]['joints']); g['jaw_node']=j['nodes'][-16:]
g['animations']=[a['name'] for a in j.get('animations',[])]
g['targetNames']=j['meshes'][0]['extras']['targetNames']
# sparse morph decode check vs pack
def decode_sparse(ai):
 a=j['accessors'][ai]; out=np.zeros((a['count'],3),np.float32)
 sp=a['sparse']; ibv=j['bufferViews'][sp['indices']['bufferView']]
 idx=np.frombuffer(b,dtype=np.uint32,count=sp['count'],offset=ibv.get('byteOffset',0))
 vbv=j['bufferViews'][sp['values']['bufferView']]
 vals=np.frombuffer(b,dtype=np.float32,count=sp['count']*3,offset=vbv.get('byteOffset',0)).reshape(-1,3)
 out[idx]=vals; return out
errs={}
for nm,t in zip(order,prim['targets']):
 dec=decode_sparse(t['POSITION']); errs[nm]=float(np.abs(dec-face[f'morph_{nm}']).max())
g['sparse_decode_max_err']=max(errs.values())
# boundary / nonmanifold (welded)
key=np.round(pos/1e-5).astype(np.int64)
_,inv=np.unique(key,axis=0,return_inverse=True)
wtri=inv[tri]
e=np.sort(np.vstack([wtri[:,[0,1]],wtri[:,[1,2]],wtri[:,[2,0]]]),axis=1)
eu,ec=np.unique(e,axis=0,return_counts=True)
g['boundary_edges']=int((ec==1).sum()); g['nonmanifold_edges']=int((ec>2).sum())
be=eu[ec==1]
# boundary verts positions summary (aperture loops expected: mouth + 2 eyes)
bverts=np.unique(be.ravel()); bp=np.zeros((len(bverts),3))
# map welded id to a position
first={}
for i,w in enumerate(inv):
 if w not in first: first[w]=i
bp=pos[[first[w] for w in bverts]]
g['boundary_verts']=len(bverts)
g['boundary_y_range']=[round(float(bp[:,1].min()),3),round(float(bp[:,1].max()),3)]
# weights sum
jw=acc(j,b,prim['attributes']['WEIGHTS_0']).astype(float)
g['weight_sum_err']=float(np.abs(jw.sum(1)-1).max())
ji=acc(j,b,prim['attributes']['JOINTS_0'])
g['jaw_weighted_verts']=int((np.where(ji==53,jw,0).max(1)>0.5).sum())
# donor penetration: donor verts in front of lip plane / outside head ellipsoid
don=np.load(D+'donor_pack.npz',allow_pickle=False); meta=json.loads(str(don['meta'][0]))
pen={}
for i,m in enumerate(meta):
 v=don[f'p{i}_verts'].astype(float)
 pen[m['name']]={'zmax':round(float(v[:,2].max()),4),'xmax':round(float(np.abs(v[:,0]).max()),4),
  'ymin':round(float(v[:,1].min()),3),'ymax':round(float(v[:,1].max()),3)}
g['donor_bounds']=pen
g['teeth_front_z']=pen['GNM_TEETH_UPPER']['zmax']; g['lip_front_z']=0.065
# blink coverage: lid verts at blink=1 projected over eye ellipse grid
cov={}
for side,sgn in [('L',1),('R',-1)]:
 i=[k for k,m in enumerate(meta) if m['name']==f'GNM_LID_{side}'][0]
 v=don[f'p{i}_verts'].astype(float)+don[f'p{i}_morph_blink_{side}'].astype(float)
 f=don[f'p{i}_faces']
 # sample eye ellipse points, check inside any lid tri (2D barycentric, coarse grid)
 pts=[]
 for yy in np.linspace(1.590,1.602,13):
  for xx in np.linspace(sgn*0.038-0.012,sgn*0.038+0.012,13):
   if ((xx-sgn*0.038)/0.014)**2+((yy-1.596)/0.006)**2<0.85: pts.append((xx,yy))
 pts=np.array(pts); inside=np.zeros(len(pts),bool)
 tri2=v[f][:,:,:2]
 for t in tri2:
  (x1,y1),(x2,y2),(x3,y3)=t; den=(y2-y3)*(x1-x3)+(x3-x2)*(y1-y3)
  if abs(den)<1e-12: continue
  a=((y2-y3)*(pts[:,0]-x3)+(x3-x2)*(pts[:,1]-y3))/den
  bb=((y3-y1)*(pts[:,0]-x3)+(x1-x3)*(pts[:,1]-y3))/den
  inside|=(a>=0)&(bb>=0)&(a+bb<=1)
 cov[side]=round(float(inside.mean()),3)
g['blink_eye_coverage']=cov
# talk travel: chin drop jaw 12deg, brow/nostril/jawline morph travel in regions
PIVOT=np.array([0,1.588,-0.005]); th=np.deg2rad(12)
Rx=np.array([[1,0,0],[0,np.cos(th),-np.sin(th)],[0,np.sin(th),np.cos(th)]])
chin=(np.abs(pos[:,0])<0.02)&(pos[:,1]>1.48)&(pos[:,1]<1.51)&(pos[:,2]>0.03)
rot=(pos-PIVOT)@Rx.T+PIVOT
g['chin_drop_mm_jaw12']=round(float(((pos-rot)[:,1][chin]).mean()*1000),1)
def region_travel(nm,sel):
 m=face[f'morph_{nm}'].astype(float); return round(float(np.linalg.norm(m[sel],axis=1).mean()*1000),2)
brow=(np.abs(pos[:,0])<0.06)&(pos[:,1]>1.605)&(pos[:,1]<1.635)&(pos[:,2]>0.03)
nost=(np.abs(pos[:,0])<0.03)&(pos[:,1]>1.54)&(pos[:,1]<1.565)&(pos[:,2]>0.05)
jawl=(np.abs(pos[:,0])>0.04)&(np.abs(pos[:,0])<0.085)&(pos[:,1]>1.49)&(pos[:,1]<1.56)
g['brow_raise_mean_mm']=region_travel('brow_raise',brow)
g['nostril_flare_mean_mm']=region_travel('nostril_flare',nost)
g['jawline_tense_mean_mm']=region_travel('jawline_tense',jawl)
g['morph_max_mm']={nm:round(float(np.linalg.norm(face[f'morph_{nm}'],axis=1).max()*1000),2) for nm in order}
print(json.dumps(g,indent=1))
json.dump(g,open(D+'gates.json','w'),indent=1)
