#!/usr/bin/env python3
"""Slice twist candidate: pose-correction layer on a copy of the locked base.

Measured diagnosis + correction angles: docs/SLICE-TWIST-DIAGNOSIS-20261226.md
and game/data/slice-twist-diagnosis-20261226.json. The locked GLB
(roster/slice/attires/attire1/model-rigged.glb, sha256 8d944cdd...) is never
modified; this deforms a decoded plain copy in memory (CPU skinning with the
locked weights) for proof renders. Candidate awaiting owner verdict.
— Muse Cape
"""
import numpy as np, json, struct, sys
# joint hierarchy + world from plain GLB
d=open('slice-locked-plain.glb','rb').read(); clen,=struct.unpack('<I',d[12:16]); g=json.loads(d[20:20+clen])
def mat(n):
    M=np.eye(4); x,y,z,w=n.get('rotation',[0,0,0,1])
    M[:3,:3]=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])*np.array(n.get('scale',[1,1,1]))
    M[:3,3]=n.get('translation',[0,0,0]); return M
parent={}
for i,n in enumerate(g['nodes']):
    for c in n.get('children',[]): parent[c]=i
world={}
def W(i):
    if i not in world: world[i]=(W(parent[i]) if i in parent else np.eye(4))@mat(g['nodes'][i])
    return world[i]
skin=g['skins'][0]['joints']; jnames=[g['nodes'][j]['name'] for j in skin]
piv={g['nodes'][j]['name']:W(j)[:3,3] for j in skin}
# ancestor chain names per joint
def chain(node):
    out=[]
    while node is not None:
        out.append(g['nodes'][node]['name']); node=parent.get(node)
    return out[::-1]
chains={g['nodes'][j]['name']:chain(j) for j in skin}
def Ry(deg):
    t=np.radians(deg); c,s=np.cos(t),np.sin(t)
    return np.array([[c,0,s],[0,1,0],[-s,0,c]])
PIVOT_OVERRIDE={'LeftShoulder':[0,1.44,-0.02],'RightShoulder':[0,1.44,-0.02]}
def deform(pos,J,Wt,corr):
    # corr: dict jointname->deg about world Y at that joint pivot (pose layer)
    # per-joint delta matrix D_j = prod over ancestors a (root..j) of T(piv_a) Ry(corr_a) T(-piv_a)
    D={}
    for name in jnames:
        M=np.eye(4)
        for a in chains[name]:
            if a in corr and corr[a]!=0:
                T=np.eye(4); T[:3,:3]=Ry(corr[a]); pv=np.array(PIVOT_OVERRIDE.get(a,piv[a]),dtype=float); T[:3,3]=pv-Ry(corr[a])@pv
                M=T@M
        D[name]=M
    out=np.zeros_like(pos)
    # group verts by influence slot
    Dm=np.stack([D[n] for n in jnames])  # Jx4x4
    for k in range(4):
        Mk=Dm[J[:,k]]  # Nx4x4
        out+=Wt[:,k:k+1]*(np.einsum('nij,nj->ni',Mk[:,:3,:3],pos)+Mk[:,:3,3])
    wsum=Wt.sum(1,keepdims=True); return out/np.maximum(wsum,1e-9)
if __name__=='__main__':
    z=np.load('mesh_arrays.npz',allow_pickle=True); pos=z['pos'].astype(float); J=z['joints'].astype(int); Wt=z['weights'].astype(float)
    corr=json.loads(sys.argv[1]) if len(sys.argv)>1 else {}
    out=deform(pos,J,Wt,corr)
    np.save('candidate_pos.npy',out.astype(np.float32))
    print('corr',corr); print('bbox min',np.round(out.min(0),3),'max',np.round(out.max(0),3))
