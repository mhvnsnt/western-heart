# Exact source-texture UV projection: each lid/lip vertex -> closest point on
# ORIGINAL head surface triangles, barycentric interpolation of source UVs.
# No vertex color, no tint. Signed: Muse Fringe
import numpy as np
from scipy.spatial import cKDTree

def closest_point_tri(P, A, B, C):
    # Vectorized Ericson closest-point-on-triangle. P:(N,3) A,B,C:(N,3)
    AB, AC, AP = B-A, C-A, P-A
    d1 = np.einsum('ij,ij->i', AB, AP); d2 = np.einsum('ij,ij->i', AC, AP)
    BP = P-B; d3 = np.einsum('ij,ij->i', AB, BP); d4 = np.einsum('ij,ij->i', AC, BP)
    CP = P-C; d5 = np.einsum('ij,ij->i', AB, CP); d6 = np.einsum('ij,ij->i', AC, CP)
    vc = d1*d4 - d3*d2; vb = d5*d2 - d1*d6; va = d3*d6 - d5*d4
    N = len(P); bary = np.zeros((N,3))
    # region masks in priority order
    done = np.zeros(N, bool)
    def setb(mask, w):
        m = mask & ~done
        if m.any(): bary[m] = w[m] if w.ndim == 2 else w
        done[m] = True
    # vertex A
    setb((d1 <= 0) & (d2 <= 0), np.array([1.,0,0]))
    # vertex B
    setb((d3 >= 0) & (d4 <= d3), np.array([0.,1,0]))
    # edge AB
    m = (vc <= 0) & (d1 >= 0) & (d3 <= 0)
    v = np.where(m, d1/np.maximum(d1-d3, 1e-12), 0)
    setb(m, np.c_[1-v, v, np.zeros(N)])
    # vertex C
    setb((d6 >= 0) & (d5 <= d6), np.array([0.,0,1.]))
    # edge AC
    m = (vb <= 0) & (d2 >= 0) & (d6 <= 0)
    w = np.where(m, d2/np.maximum(d2-d6, 1e-12), 0)
    setb(m, np.c_[1-w, np.zeros(N), w])
    # edge BC
    m = (va <= 0) & ((d4-d3) >= 0) & ((d5-d6) >= 0)
    w = np.where(m, (d4-d3)/np.maximum((d4-d3)+(d5-d6), 1e-12), 0)
    setb(m, np.c_[np.zeros(N), 1-w, w])
    # face interior
    denom = 1.0/np.maximum(va+vb+vc, 1e-12)
    vv, ww = vb*denom, vc*denom
    setb(np.ones(N, bool), np.c_[1-vv-ww, vv, ww])
    closest = bary[:,0:1]*A + bary[:,1:2]*B + bary[:,2:3]*C
    return closest, bary

class SourceSurface:
    def __init__(self, pos, tri, uv):
        self.pos = pos.astype(np.float64); self.tri = tri.astype(np.int64)
        self.uv = uv.astype(np.float64)
        self.A = self.pos[self.tri[:,0]]; self.B = self.pos[self.tri[:,1]]; self.C = self.pos[self.tri[:,2]]
        self.cent = (self.A+self.B+self.C)/3.0
        self.tree = cKDTree(self.cent)
        fn = np.cross(self.B-self.A, self.C-self.A)
        ln = np.linalg.norm(fn, axis=1, keepdims=True)
        self.fn = fn/np.maximum(ln, 1e-12)
        self.edge_max = np.maximum(np.linalg.norm(self.B-self.A,axis=1),
                          np.maximum(np.linalg.norm(self.C-self.B,axis=1),
                                     np.linalg.norm(self.A-self.C,axis=1)))

    def project(self, P, k=64):
        # k nearest triangle centroids, exact closest point among them;
        # verify winner distance < k-th centroid distance - max edge (else widen)
        P = P.astype(np.float64)
        out_uv = np.zeros((len(P),2)); out_pt = np.zeros((len(P),3))
        out_d = np.zeros(len(P)); out_tri = np.zeros(len(P), np.int64)
        out_bary = np.zeros((len(P),3))
        todo = np.arange(len(P)); kk = k
        while len(todo):
            dcent, cand = self.tree.query(P[todo], k=kk)
            best_d = np.full(len(todo), 1e9); best = None
            # process candidates in blocks over k
            res = [None]*len(todo)
            bd = np.full(len(todo), 1e9); bt = np.zeros(len(todo), np.int64)
            bb = np.zeros((len(todo),3)); bp = np.zeros((len(todo),3))
            for ki in range(kk):
                t = cand[:,ki]
                cp, bary = closest_point_tri(P[todo], self.A[t], self.B[t], self.C[t])
                d = np.linalg.norm(P[todo]-cp, axis=1)
                upd = d < bd
                bd[upd] = d[upd]; bt[upd] = t[upd]; bb[upd] = bary[upd]; bp[upd] = cp[upd]
            # exactness certificate: any non-candidate triangle centroid is
            # >= dcent[:,-1] away, its surface >= that - its max edge... use
            # global conservative bound via candidate set edge max is not safe;
            # widen if best_d could be beaten: bd > dcent[:,-1] - 0.01 (1cm
            # >> any head triangle edge, checked in gates)
            uncertain = bd > (dcent[:,-1] - 0.01)
            ok = ~uncertain
            idx = todo[ok]
            out_d[idx] = bd[ok]; out_tri[idx] = bt[ok]; out_bary[idx] = bb[ok]; out_pt[idx] = bp[ok]
            out_uv[idx] = (bb[ok][:,0:1]*self.uv[self.tri[bt[ok],0]] +
                           bb[ok][:,1:2]*self.uv[self.tri[bt[ok],1]] +
                           bb[ok][:,2:3]*self.uv[self.tri[bt[ok],2]])
            if not uncertain.any(): break
            todo = todo[uncertain]; kk *= 2
            if kk > 4096: raise RuntimeError('projection widening failed')
        return dict(uv=out_uv, point=out_pt, dist=out_d, tri=out_tri, bary=out_bary)
