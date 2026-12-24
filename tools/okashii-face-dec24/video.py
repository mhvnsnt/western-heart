import sys,json,os; sys.path.insert(0,'/home/hatch/workspace/wh-okashii-face-dec24/src')
import numpy as np
from render import render,face,don,meta,order,PIVOT
from PIL import Image
keys=[(0.0,0,{}),(0.45,0,{}),(0.60,0,{'blink_L':1,'blink_R':1}),(0.78,0,{}),
 (1.00,4,{'EE':0.7,'smile':0.3}),(1.25,10,{'AA':1,'brow_raise':0.5,'nostril_flare':0.7,'cheek_raise':0.5,'tongue_out':0.25}),
 (1.50,3,{'MM':0.9,'mouth_seal':0.6}),(1.75,12,{'OH':1,'brow_raise':0.7,'nostril_flare':0.5}),
 (2.00,6,{'OO':1,'tongue_groove':0.5}),(2.25,8,{'FV':1,'brow_furrow':0.5,'nose_wrinkle':0.6}),
 (2.50,11,{'AA':0.9,'cheek_raise':0.7,'jawline_tense':0.6,'tongue_up':0.4}),
 (2.75,2,{'EE':0.8,'smile':0.6,'squint':0.5}),(3.00,0,{}),
 (3.35,0,{'blink_L':1,'blink_R':1}),(3.55,0,{}),(4.0,0,{})]
def interp(t):
 for a,b in zip(keys,keys[1:]):
  if a[0]<=t<=b[0]:
   f=(t-a[0])/max(b[0]-a[0],1e-6); f=f*f*(3-2*f)
   w={}
   for k in set(a[2])|set(b[2]): w[k]=a[2].get(k,0)*(1-f)+b[2].get(k,0)*f
   return w,a[1]*(1-f)+b[1]*f
 return {},0
# head subset for speed
pos=face['pos'].astype(np.float64); tri=face['tri']
keep_v=np.where(pos[:,1]>1.40)[0]; remap=-np.ones(len(pos),int); remap[keep_v]=np.arange(len(keep_v))
tri_h=tri[(pos[tri,1]>1.40).all(1)]; tri_h=remap[tri_h]
base=pos[keep_v]; col_h=face['col'][keep_v]/255.0; jw_h=face['jaw_w'][keep_v][:,None]
morph_h={nm:face[f'morph_{nm}'].astype(np.float64)[keep_v] for nm in order}
def pose_fast(weights,jaw_deg):
 P=base.copy()
 for nm,w in weights.items():
  if nm in morph_h and w: P+=w*morph_h[nm]
 th=np.deg2rad(jaw_deg); Rx=np.array([[1,0,0],[0,np.cos(th),-np.sin(th)],[0,np.sin(th),np.cos(th)]])
 rot=(P-PIVOT)@Rx.T+PIVOT; P=P*(1-jw_h)+rot*jw_h
 tris=[tri_h]; cols=[col_h]; verts=[P]; off=len(P)
 for i,m in enumerate(meta):
  v=don[f'p{i}_verts'].astype(np.float64).copy()
  for mn in m['morphs']:
   w=weights.get(mn,0)
   if w: v+=w*don[f'p{i}_morph_{mn}']
  if m['bone']=='Jaw' and jaw_deg: v=(v-PIVOT)@Rx.T+PIVOT
  verts.append(v); tris.append(don[f'p{i}_faces'].astype(np.int64)+off); cols.append(don[f'p{i}_cols'].astype(np.float64)); off+=len(v)
 return np.vstack(verts),np.vstack(tris),np.vstack(cols)
os.makedirs('/home/hatch/workspace/wh-okashii-face-dec24/proof/frames',exist_ok=True)
FPS=20; N=80
for fr in range(N):
 t=fr/FPS; w,jd=interp(t); P,tri2,col=pose_fast(w,jd)
 im=render(P,tri2,col,'front',W=640,H=640,center=(0,1.585),scale=3000)
 Image.fromarray(im).save(f'/home/hatch/workspace/wh-okashii-face-dec24/proof/frames/f{fr:03d}.png')
 if fr%20==0: print(fr,flush=True)
print('frames done')
