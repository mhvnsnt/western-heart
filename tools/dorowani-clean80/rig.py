import numpy as np
from glblib import GLB,q2m,m2q,slerp,seg_seg
class Rig:
    def __init__(self,path):
        self.glb=GLB(path); g=self.glb.g
        self.pos=self.glb.attr('POSITION').astype(np.float64)
        self.nor=self.glb.attr('NORMAL').astype(np.float64)
        self.uv=self.glb.attr('TEXCOORD_0').astype(np.float64)
        self.joints=self.glb.attr('JOINTS_0').astype(np.int64)
        w=self.glb.attr('WEIGHTS_0').astype(np.float64); self.weights=w
        self.idx=self.glb.indices(); self.tris=self.idx.reshape(-1,3)
        self.skin_joints=g['skins'][0]['joints']
        self.ibm=self.glb.acc(g['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)  # col-major -> row
        # bind local TRS
        self.bind_t=[]; self.bind_q=[]; self.bind_s=[]
        for n in g['nodes']:
            self.bind_t.append(np.array(n.get('translation',[0,0,0]),float))
            self.bind_q.append(np.array(n.get('rotation',[0,0,0,1]),float))
            self.bind_s.append(np.array(n.get('scale',[1,1,1]),float))
        self.bind_t=np.array(self.bind_t); self.bind_q=np.array(self.bind_q); self.bind_s=np.array(self.bind_s)
        self.order=self._topo()
        self.bind_world=self.fk(self.bind_t,self.bind_q)  # list of 4x4
        self.bind_pos=np.array([m[:3,3] for m in self.bind_world])
        self.bind_rot=np.array([m[:3,:3] for m in self.bind_world])
    def _topo(self):
        order=[]; seen=set()
        def visit(i):
            if i in seen: return
            p=self.glb.parent.get(i)
            if p is not None: visit(p)
            seen.add(i); order.append(i)
        for i in range(len(self.glb.g['nodes'])): visit(i)
        return order
    def fk(self,ts,qs):
        world=[None]*len(ts)
        for i in self.order:
            m=np.eye(4); m[:3,:3]=q2m(qs[i])@np.diag(self.bind_s[i]); m[:3,3]=ts[i]
            p=self.glb.parent.get(i)
            world[i]=m if p is None else world[p]@m
        return world
    def anim_pose(self,anim,t):
        ts=self.bind_t.copy(); qs=self.bind_q.copy()
        for ch in anim['channels']:
            s=anim['samplers'][ch['sampler']]
            times=self.glb.acc(s['input']).reshape(-1).astype(float)
            vals=self.glb.acc(s['output']).astype(float)
            node=ch['target']['node']; path=ch['target']['path']
            if t<=times[0]: v=vals[0]
            elif t>=times[-1]: v=vals[-1]
            else:
                k=np.searchsorted(times,t)-1; f=(t-times[k])/(times[k+1]-times[k])
                v=slerp(vals[k],vals[k+1],f) if path=='rotation' else vals[k]*(1-f)+vals[k+1]*f
            if path=='translation': ts[node]=v
            elif path=='rotation': qs[node]=v
            elif path=='scale': pass
        return ts,qs
    def anim_times(self,anim):
        # frame times from first sampler with most keys
        best=None
        for s in anim['samplers']:
            times=self.glb.acc(s['input']).reshape(-1)
            if best is None or len(times)>len(best): best=times
        return best.astype(float)
    def joint_matrices(self,world):
        jm=np.empty((len(self.skin_joints),4,4))
        for k,node in enumerate(self.skin_joints): jm[k]=world[node]@self.ibm[k]
        return jm
    def skin(self,jm,weights=None,pos=None,chunk=100000):
        pos=self.pos if pos is None else pos; w=self.weights if weights is None else weights
        out=np.empty_like(pos)
        # transform per joint-slot: sum_k w_k*(R_j p + t_j)
        for a in range(0,len(pos),chunk):
            p=pos[a:a+chunk]; acc=np.zeros_like(p)
            for k in range(4):
                j=self.joints[a:a+chunk,k]; wk=w[a:a+chunk,k][:,None]
                acc+=wk*(np.einsum('nij,nj->ni',jm[j,:3,:3],p)+jm[j,:3,3])
            out[a:a+chunk]=acc
        return out
    def node_pos(self,world,name): return world[self.glb.byname[name]][:3,3]
CAPSULES=[('LeftArm','LeftForeArm','torso'),('LeftForeArm','LeftHand','torso'),
 ('RightArm','RightForeArm','torso'),('RightForeArm','RightHand','torso')]
RADII={'torso':0.20,'arm':0.05,'head':0.14,'thigh':0.11}
def clearances(rig,world):
    P=lambda n: rig.node_pos(world,n)
    torso=(P('Spine'),P('Spine2')); head=(P('Neck'),P('HeadTop'))
    out={}
    for a,b,_ in CAPSULES:
        d,_,_=seg_seg(P(a),P(b),*torso); out[f'{a}-{b} vs torso']=d-RADII['torso']-RADII['arm']
    for s in ('Left','Right'):
        d,_,_=seg_seg(P(s+'Hand'),P(s+'Hand'),*head); out[f'{s}Hand vs head']=d-RADII['head']-RADII['arm']
    d,_,_=seg_seg(P('LeftUpLeg'),P('LeftLeg'),P('RightUpLeg'),P('RightLeg'))
    out['thigh-thigh']=d-2*RADII['thigh']
    return out
def strain(rig,skinned,sample_tris):
    t=rig.tris[sample_tris]
    def edges(p):
        return np.stack([np.linalg.norm(p[t[:,0]]-p[t[:,1]],axis=1),
                         np.linalg.norm(p[t[:,1]]-p[t[:,2]],axis=1),
                         np.linalg.norm(p[t[:,2]]-p[t[:,0]],axis=1)],axis=1)
    e0=edges(rig.pos); e1=edges(skinned)
    m=e0>1e-9; r=(e1[m]/e0[m])
    return {'p50':float(np.percentile(r,50)),'p95':float(np.percentile(r,95)),
            'p99':float(np.percentile(r,99)),'max':float(r.max()),
            'frac_gt_1p5':float((r>1.5).mean()),'frac_lt_0p67':float((r<0.67).mean()),'edges':int(m.sum())}
