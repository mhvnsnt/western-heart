"""Jun TTT2 bank hinge-true re-bake (Megami rig lane 2026-12-23).
Usage: jun_bank_hinge_rebake.py [src_dir]  # src defaults to the bank dir; pass a pristine copy to re-run
Canonicalizes each clip/row yaw by knee-forward score, constructs hinge-true
leg/arm/torso frames from the bank FK joint positions, reflects backward knee
bends forward (same angle), projects foot into leg plane (ankle 65-125deg).
Source frames/segment lengths unchanged."""
import json,math,os,base64,sys
import numpy as np
ROOT='/home/hatch/workspace/western-heart-megami-dec23/repo'
BASE=os.path.join(ROOT,'game/assets/anim/t3/jun/')
sk=json.load(open(BASE+'skeleton.json')); P={j['name']:np.array(j['rest'],float) for j in sk['joints']}; par={j['name']:j['parent'] for j in sk['joints']}
ORDER=[j['name'] for j in sk['joints']]
def qmat(q):
 x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def matq(m):
 t=np.trace(m)
 if t>0:
  s=math.sqrt(t+1)*2; w,x,y,z=.25*s,(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s
 elif m[0,0]>m[1,1] and m[0,0]>m[2,2]:
  s=math.sqrt(1+m[0,0]-m[1,1]-m[2,2])*2; w,x,y,z=(m[2,1]-m[1,2])/s,.25*s,(m[0,1]+m[1,0])/s,(m[0,2]+m[2,0])/s
 elif m[1,1]>m[2,2]:
  s=math.sqrt(1+m[1,1]-m[0,0]-m[2,2])*2; w,x,y,z=(m[0,2]-m[2,0])/s,(m[0,1]+m[1,0])/s,.25*s,(m[1,2]+m[2,1])/s
 else:
  s=math.sqrt(1+m[2,2]-m[0,0]-m[1,1])*2; w,x,y,z=(m[1,0]-m[0,1])/s,(m[0,2]+m[2,0])/s,(m[1,2]+m[2,1])/s,.25*s
 q=np.array([x,y,z,w]); return q/np.linalg.norm(q)
def Ry(deg):
 a=math.radians(deg); return np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])
def rotm(axis,ang):
 axis=axis/np.linalg.norm(axis); K=np.array([[0,-axis[2],axis[1]],[axis[2],0,-axis[0]],[-axis[1],axis[0],0]])
 return np.eye(3)+math.sin(ang)*K+(1-math.cos(ang))*(K@K)
def norm(v):
 n=np.linalg.norm(v); return v/n if n>1e-9 else v
YAW=Ry(-90)
def transform(rot,root_t,yaw_deg=-90):
 Y=Ry(yaw_deg); nf=len(root_t); out={b:[] for b in ORDER}; roots=[]
 prev={}
 for f in range(nf):
  G={};pos={}
  for n in ORDER:
   R=qmat(rot[n][f]); p=par[n]; G[n]=R if not p else G[p]@R
   pos[n]=np.array(root_t[f],float) if not p else pos[p]+G[p]@(P[n]-P[p])
  # canonical yaw
  G={n:Y@G[n]@Y.T for n in ORDER}
  hips=np.array(root_t[f],float); pos={n:Y@(pos[n]-hips)+np.array([0,hips[1],0]) for n in ORDER}
  # hinge twist correction, legs + arms (positions/segment dirs unchanged)
  for s in ['Left','Right']:
   thigh=norm(pos[s+'Leg']-pos[s+'UpLeg']); shin=norm(pos[s+'Foot']-pos[s+'Leg']); foot=norm(pos[s+'ToeBase']-pos[s+'Foot'])
   hinge=np.cross(thigh,shin)
   if np.linalg.norm(hinge)<1e-6: hinge=np.array([1.,0,0])
   hinge=norm(hinge)
   if hinge[0]<0: hinge=-hinge
   # Anatomical knee/ankle correction of the broken TTT2 bake: knee must
   # flex forward of the hinge (reflect a backward shin bend across the
   # thigh, same bend angle), foot must lie in the leg plane with a
   # human ankle angle (project toe dir into the hinge plane, clamp
   # shin-foot angle 65-125 deg). Segment lengths/hip/knee positions kept.
   fwd=np.cross(thigh,hinge)
   perp=shin-thigh*np.dot(shin,thigh)
   if np.dot(perp,fwd)>0: shin=norm(thigh*np.dot(shin,thigh)-perp)
   hinge=norm(np.cross(thigh,shin)) if np.linalg.norm(np.cross(thigh,shin))>1e-6 else hinge
   if hinge[0]<0: hinge=-hinge
   foot=foot-hinge*np.dot(foot,hinge)
   if np.linalg.norm(foot)<1e-6: foot=np.cross(shin,hinge)
   foot=norm(foot)
   ang=math.degrees(math.acos(max(-1,min(1,np.dot(shin,foot)))))
   if ang<65 or ang>125:
    target=max(65,min(125,ang)); axis=hinge
    # rotate foot about hinge by (target-ang) in the direction away/toward shin
    sign=1 if np.cross(shin,foot)@hinge>=0 else -1
    foot=norm(rotm(axis,math.radians(sign*(target-ang)))@foot)
   for joint,seg,child in [(s+'UpLeg',thigh,s+'Leg'),(s+'Leg',shin,s+'Foot'),(s+'Foot',foot,s+'ToeBase')]:
    e1=norm(P[child]-P[joint]); e2=np.array([1.,0,0]); e2=norm(e2-e1*np.dot(e2,e1)); e3=np.cross(e1,e2)
    f1=seg; f2=norm(hinge-f1*np.dot(hinge,f1)); f3=np.cross(f1,f2)
    G[joint]=np.column_stack([f1,f2,f3])@np.column_stack([e1,e2,e3]).T
   G[s+'ToeBase']=G[s+'Foot'].copy()
   upper=norm(pos[s+'ForeArm']-pos[s+'Arm']); fore=norm(pos[s+'Hand']-pos[s+'ForeArm'])
   eh=np.cross(upper,fore)
   if np.linalg.norm(eh)>1e-6:
    eh=norm(eh)
    for joint,seg,child in [(s+'Arm',upper,s+'ForeArm'),(s+'ForeArm',fore,s+'Hand')]:
     e1=norm(P[child]-P[joint]); e2=np.array([0.,-1,0]); e2=norm(e2-e1*np.dot(e2,e1)); e3=np.cross(e1,e2)
     f1=seg; f2=norm(eh-f1*np.dot(eh,f1)); f3=np.cross(f1,f2)
     G[joint]=np.column_stack([f1,f2,f3])@np.column_stack([e1,e2,e3]).T
  # Torso frames constructed from posed joint positions (pelvis left/up,
  # spine/chest/neck segment + forward) so hips forward is the canonical
  # facing the bank declares; original hips frame was twisted ~180 deg
  # from its knees, which made bankFacing turn the whole bank around.
  def basis(joint,seg,secondary,sec_rest):
   e1=norm(P[par_child[joint]]-P[joint]) if joint in par_child else norm(seg)
   e2=norm(sec_rest-e1*np.dot(sec_rest,e1)); e3=np.cross(e1,e2)
   f1=norm(seg); f2=norm(secondary-f1*np.dot(secondary,f1)); f3=np.cross(f1,f2)
   return np.column_stack([f1,f2,f3])@np.column_stack([e1,e2,e3]).T
  par_child={}
  for n in ORDER:
   if par[n]: par_child.setdefault(par[n],n)
  # explicit segment children (first child is not always the segment)
  par_child.update({'Spine':'Chest','Chest':'Neck','Neck':'Head','LeftShoulder':'LeftArm','RightShoulder':'RightArm'})
  Gorig=dict(G)
  left=norm(pos['LeftUpLeg']-pos['RightUpLeg'])
  up=pos['Chest']-pos['Hips']; up=norm(up-left*np.dot(up,left))
  fwd=np.cross(left,up)
  G['Hips']=np.column_stack([left,up,fwd])
  for joint,child in [('Spine','Chest'),('Chest','Neck'),('Neck','Head')]:
   G[joint]=basis(joint,pos[child]-pos[joint],fwd,np.array([0.,0,1]))
  G['Head']=G['Chest']@(Gorig['Chest'].T@Gorig['Head'])
  for s in ['Left','Right']:
   G[s+'Shoulder']=basis(s+'Shoulder',pos[s+'Arm']-pos[s+'Shoulder'],fwd,np.array([0.,0,1]))
   G[s+'Hand']=G[s+'ForeArm']@(Gorig[s+'ForeArm'].T@Gorig[s+'Hand'])
  for n in ORDER:
   p=par[n]; loc=G[n] if not p else G[p].T@G[n]; q=matq(loc)
   if n in prev and np.dot(q,prev[n])<0: q=-q
   prev[n]=q; out[n].append([round(float(v),6) for v in q])
  r=Y@np.array(root_t[f],float); roots.append([round(float(r[0]),6),round(float(root_t[f][1]),6),round(float(r[2]),6)])
 return out,roots
def knee_score(rot):
 fs=0; nf=len(rot['Hips'])
 for f in range(nf):
  G={};pos={}
  for n in ORDER:
   R=qmat(rot[n][f]); pp=par[n]; G[n]=R if not pp else G[pp]@R
   pos[n]=P[n].copy() if not pp else pos[pp]+G[pp]@(P[n]-P[pp])
  hx=G['Hips']@np.array([1.,0,0]); fx,fz=-hx[2],hx[0]; fl=np.hypot(fx,fz)
  if fl<1e-6: continue
  fx/=fl; fz/=fl
  for s_ in ['Left','Right']:
   o=pos[s_+'Leg']-(pos[s_+'UpLeg']+pos[s_+'Foot'])/2; fs+=o[0]*fx+o[2]*fz
 return fs/max(1,nf)
def transform_best(rot,root_t):
 best=None
 for yaw in [0,90,-90,180]:
  r,roots=transform(rot,root_t,yaw); sc=knee_score(r)
  if best is None or sc>best[0]: best=(sc,yaw,r,roots)
 return best
if __name__=='__main__':
 SRC=sys.argv[1] if len(sys.argv)>1 else BASE
 for clip in sorted(os.listdir(SRC)):
  if not clip.startswith('t3_') or not clip.endswith('.json'): continue
  d=json.load(open(os.path.join(SRC,clip)))
  if 'rot_xyzw' not in d: continue
  sc,yaw,rot,roots=transform_best(d['rot_xyzw'],d['root_t'])
  d['rot_xyzw']=rot; d['root_t']=roots
  d['rebake_note']='2026-12-23 Megami rig lane: Jun TTT2 bank canonicalized (fight-frame +X -> canonical +Z yaw -90) + hinge-true leg/arm twist correction from the bank own FK joint positions (segment dirs/positions preserved; foot/shin hinge axes aligned). Source clip/frames unchanged.'
  json.dump(d,open(BASE+clip,'w'),separators=(',',':'))
  print(clip,'done')
 # rows pack
 pack=json.load(open(os.path.join(SRC,'rows.pack.json'))); bones=pack['bones']
 def b64i16(s):
  a=np.frombuffer(base64.b64decode(s),dtype='<i2'); return a
 def enc(a):
  return base64.b64encode(np.clip(np.round(a),-32767,32767).astype('<i2').tobytes()).decode()
 for key,rec in pack['rows'].items():
  q=b64i16(rec['q']).reshape(rec['n'],len(bones),4)/32767.0
  rot={b:q[:,i].tolist() for i,b in enumerate(bones)}
  root=np.stack([b64i16(rec[k])/1000.0 for k in ('rx','ry','rz')],axis=1).tolist()
  sc,yaw,rot2,roots=transform_best(rot,root)
  qa=np.zeros((rec['n'],len(bones),4))
  for i,b in enumerate(bones): qa[:,i]=rot2[b]
  rec['q']=enc(qa.reshape(-1)*32767)
  ra=np.array(roots)
  rec['rx'],rec['ry'],rec['rz']=[enc(ra[:,i]*1000) for i in range(3)]
 pack['rebake_note']='2026-12-23 Megami rig lane: same canonical yaw + hinge-true twist correction as bank clips.'
 json.dump(pack,open(BASE+'rows.pack.json','w'),separators=(',',':'))
 print('rows',len(pack['rows']))
