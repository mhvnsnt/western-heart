import numpy as np, gc
sk=np.load('bind_skinned.npy'); x,y,z=sk[:,0],sk[:,1],sk[:,2]
shell_alpha=np.load('shell_alpha.npy'); tail_alpha=np.load('tail_alpha.npy'); bot_alpha=np.load('bot_alpha2.npy')
def ss(v,a,b):
 t=np.clip((v-a)/(b-a),0,1).astype(np.float32); return t*t*(3-2*t)
def norm(W):
 np.clip(W,0,None,out=W); s=W.sum(1,keepdims=True); s[s<1e-9]=1; W/=s; return W
def torso_profile(yy,sigma=0.18):
 knots=np.array([0.56,0.70,0.83,0.94],dtype=np.float32)
 P=np.exp(-0.5*((yy[:,None]-knots[None,:])/sigma)**2).astype(np.float32)
 return P/P.sum(1,keepdims=True)
prof=torso_profile(y)
def kill(W,cols,factor):
 W[:,cols]*=factor[:,None]
 rest=W.sum(1); ok=rest>0.05
 W[ok]/=rest[ok,None]
 if (~ok).any():
  W[~ok]=0; W[np.ix_(~ok,[0,1,2,3])]=prof[~ok]
 return norm(W)
def build(bot_strength=1.0,tip=(0.07,0.15)):
 shell_a=shell_alpha*ss(y,tip[0],tip[1]); tail_a=tail_alpha*ss(y,tip[0],tip[1])
 W=np.load('W0.npy')
 W=kill(W,[4,5,56,57,58]+list(range(6,56))+list(range(59,73)),1-shell_a)
 W=kill(W,list(range(2,73)),1-tail_a)
 W=kill(W,[1],1-0.55*tail_a)
 ba=bot_alpha*bot_strength
 W=kill(W,[2,3,56,57,58]+list(range(6,56)),1-ba)
 W=kill(W,[1],1-0.65*ba)
 W=kill(W,[67,68,69,70,71,72],1-ba*ss(x,-0.14,0.14))
 W=kill(W,[61,62,63,64,65,66],1-ba*(1-ss(x,-0.14,0.14)))
 W=kill(W,[57,58,56],ss(y,0.88,1.00))
 W=kill(W,list(range(6,56)),ss(y,0.60,0.72))
 W=kill(W,list(range(59,73)),1-ss(y,0.66,0.76))
 W=kill(W,[6,31],ss(y,0.70,0.82))
 W=kill(W,list(range(31,56))+[60,67,68,69,70,71,72],1-ss(x,0.02,0.06))
 W=kill(W,list(range(6,31))+[59,61,62,63,64,65,66],ss(x,-0.06,-0.02))
 return norm(W)
def save_variant(name,Wv):
 idx=np.argpartition(-Wv,4,axis=1)[:,:4]
 vals=np.take_along_axis(Wv,idx,axis=1)
 order=np.argsort(-vals,axis=1); idx=np.take_along_axis(idx,order,axis=1); vals=np.take_along_axis(vals,order,axis=1)
 vals=(vals/vals.sum(1,keepdims=True)).astype(np.float32)
 np.savez_compressed(f'variant_{name}.npz',joints=idx.astype(np.int64),weights=vals)
 print(name,"influences>1%",np.bincount((vals>0.01).sum(1),minlength=5),flush=True)
for name,bot_s,gamma,tip in [('R_v5_g125_tip',1.0,1.25,(0.07,0.15)),('S_v5_g135_tip',1.0,1.35,(0.07,0.15)),
                             ('T_v5_g135_bot70_tip',0.7,1.35,(0.07,0.15)),('U_v5_g125_notip',1.0,1.25,(0.0,0.01))]:
 W=build(bot_s,tip)
 V=np.where(W<0.01,0,W).astype(np.float32); V=np.power(V,gamma,dtype=np.float32); norm(V)
 save_variant(name,V)
 if name.startswith('R_'): np.save('W5.npy',V)
 del W,V; gc.collect()
print("done")
