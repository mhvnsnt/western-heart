# Software proof renderer (matplotlib Agg PolyCollection, painter depth sort)
import sys,json; sys.path.insert(0,'/home/hatch/workspace/wh-okashii-face-dec24/src')
import numpy as np
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.collections import PolyCollection
D='/home/hatch/workspace/wh-okashii-face-dec24/'
face=np.load(D+'face_pack.npz'); don=np.load(D+'donor_pack.npz',allow_pickle=False)
meta=json.loads(str(don['meta'][0])); order=list(face['order'])
PIVOT=np.array([0.0,1.588,-0.005])
def pose(weights,jaw_deg):
 # skin
 P=face['pos'].astype(np.float64).copy()
 for nm,w in weights.items():
  if nm in order: P+=w*face[f'morph_{nm}']
 # jaw bone rotation on jaw-weighted skin (jaw_open morph excluded from weights here)
 th=np.deg2rad(jaw_deg); Rx=np.array([[1,0,0],[0,np.cos(th),-np.sin(th)],[0,np.sin(th),np.cos(th)]])
 rot=(P-PIVOT)@Rx.T+PIVOT; jw=face['jaw_w'][:,None]
 P=P*(1-jw)+rot*jw
 tris=[face['tri']]; cols=[face['col']/255.0]; verts=[P]; off=len(P)
 for i,m in enumerate(meta):
  v=don[f'p{i}_verts'].astype(np.float64).copy()
  for mn in m['morphs']:
   w=weights.get(mn,0)
   if w: v+=w*don[f'p{i}_morph_{mn}']
  if m['bone']=='Jaw' and jaw_deg:
   v=(v-PIVOT)@Rx.T+PIVOT
  verts.append(v); tris.append(don[f'p{i}_faces'].astype(np.int64)+off); cols.append(don[f'p{i}_cols'].astype(np.float64))
  off+=len(v)
 return np.vstack(verts),np.vstack(tris),np.vstack(cols)
def render(P,tri,col,view='front',W=560,H=560,center=(0,1.585),scale=3000):
 if view=='front': u,v,dep=P[:,0],P[:,1],P[:,2]
 elif view=='side': u,v,dep=P[:,2],P[:,1],P[:,0]
 else:
  a=np.deg2rad(32); u=P[:,0]*np.cos(a)+P[:,2]*np.sin(a); v=P[:,1]; dep=-P[:,0]*np.sin(a)+P[:,2]*np.cos(a)
 # crop tris near head
 cen=P[tri].mean(1); keep=(cen[:,1]>1.40)&(np.abs(cen[:,0])<0.16)
 tri=tri[keep]
 px=(u-center[0])*scale+W/2; py=H/2-(v-center[1])*scale
 t=tri; depth=dep[t].mean(1); o=np.argsort(depth); t=t[o]
 c=col[t].mean(1)
 pp=P[tri]; fn=np.cross(pp[:,1]-pp[:,0],pp[:,2]-pp[:,0])
 vn=np.zeros_like(P)
 for k in range(3): np.add.at(vn,tri[:,k],fn)
 ln=np.linalg.norm(vn,axis=1,keepdims=True); vn=vn/np.maximum(ln,1e-9)
 light=np.array([0.35,0.55,0.75]); light/=np.linalg.norm(light)
 vsh=0.55+0.45*np.abs(vn@light); sh=vsh[t].mean(1)
 c=np.clip(c*sh[:,None],0,1)
 polys=np.stack([px[t],py[t]],axis=2)
 fig=plt.figure(figsize=(W/100,H/100),dpi=100); ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,W); ax.set_ylim(H,0); ax.axis('off')
 fig.patch.set_facecolor('#23252c'); ax.set_facecolor('#23252c')
 ax.add_collection(PolyCollection(polys,facecolors=c,edgecolors='none'))
 fig.canvas.draw(); img=np.asarray(fig.canvas.buffer_rgba())[:,:,:3].copy(); plt.close(fig)
 return img
if __name__=='__main__':
 from PIL import Image,ImageDraw
 poses=[('rest',{},0,'front'),('blink',{'blink_L':1,'blink_R':1},0,'front'),
  ('AA talk',{'AA':1,'brow_raise':0.4,'nostril_flare':0.6,'cheek_raise':0.4},9,'front'),
  ('OH talk',{'OH':1,'brow_raise':0.6},11,'front'),
  ('OO talk',{'OO':1},6,'front'),('EE smile',{'EE':1,'smile':0.7,'cheek_raise':0.6},3,'front'),
  ('AA 3/4',{'AA':1,'tongue_out':0.3},9,'threeq'),('AA side',{'AA':1},9,'side')]
 cells=[]
 for label,w,jd,view in poses:
  P,tri,col=pose(w,jd); im=render(P,tri,col,view); cells.append((label,im)); print(label,'done',flush=True)
 cw,ch=560,560; cols_n=4; rows=(len(cells)+cols_n-1)//cols_n
 panel=Image.new('RGB',(cols_n*cw,rows*(ch+28)),(18,18,22)); dr=ImageDraw.Draw(panel)
 for i,(label,im) in enumerate(cells):
  x=(i%cols_n)*cw; y=(i//cols_n)*(ch+28); dr.text((x+10,y+7),label,fill=(255,210,90))
  panel.paste(Image.fromarray(im),(x,y+28))
 panel.save(D+'proof/contact_face.png'); print('panel',panel.size)
