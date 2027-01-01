# before/after side-view overlay at chosen T7 frames (solid T7, dashed WH). usage: liftplot.py before.json after.json out.png f1,f2,..
import json, os, sys, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import compare as C
def load(p):
    d = json.load(open(p)); c = d['connect']; rows = d['rows']; mk = rk = None
    for r in rows:
        for nm, t, w in r['p1']['clips']:
            if 'rotsm' in nm and w > 0.9: mk = nm.split('t7throw_pantera_')[1].split('@')[0]
        for nm, t, w in r['p2']['clips']:
            if 'rotsm' in nm and w > 0.9: rk = nm.split('t7throw_pantera_')[1].split('@')[0]
        if mk and rk: break
    anc = [r for r in rows if r['f'] == c][0]['p2']; byf = {}
    for r in rows:
        tm = [t for nm, t, w in r['p1']['clips'] if mk in nm and w > 0.9]
        if tm: byf[int(round(tm[0] * 60))] = r
    return mk, rk, anc, byf
pb, pa, out, fs = sys.argv[1], sys.argv[2], sys.argv[3], [int(x) for x in sys.argv[4].split(',')]
mk, rk, ancb, Bf = load(pb); _, _, anca, Af = load(pa)
A = json.load(open(C.KD + 'throws/%s.json' % mk)); B = json.load(open(C.KD + 'throws/%s.json' % rk)); o = B['root_t'][0]
def t7(clip, f):
    p = C.fk(clip, f); rt = np.array(clip['root_t'][min(f, len(clip['root_t']) - 1)]); h = p['Hips']
    return {k: np.array([rt[0] - o[0] + (v[2] - h[2]), v[1], rt[2] - o[2] + (v[0] - h[0])]) for k, v in p.items()}
def wh(b, anc): return {n: (lambda v: None if v is None else np.array([v[0] - anc['x'], v[1], -(v[2] - anc['z'])]))(C.wh_j(b, n)) for n in C.JOINTS}
near = lambda D, f: D[min(D, key=lambda k: abs(k - f))]
fig, axs = plt.subplots(2, len(fs), figsize=(3.6 * len(fs), 7.6))
for j, f in enumerate(fs):
    Ta, Tb = t7(A, f), t7(B, f)
    for row, (D, anc, lab) in enumerate(((Bf, ancb, 'BEFORE'), (Af, anca, 'AFTER'))):
        r = near(D, f); Wa, Wb = wh(r['p1']['bones'], anc), wh(r['p2']['bones'], anc); a = axs[row][j]
        for P, col, ls, lw in ((Ta, '#ff8c1a', '-', 3), (Tb, '#2b7bff', '-', 3), (Wa, '#d00000', '--', 1.8), (Wb, '#00a0a0', '--', 1.8)):
            for u, v in C.BONES:
                if P.get(u) is not None and P.get(v) is not None: a.plot([P[u][0], P[v][0]], [P[u][1], P[v][1]], color=col, ls=ls, lw=lw)
        mid = (Ta['Hips'][0] + Tb['Hips'][0]) / 2; a.set_xlim(mid - 1.1, mid + 1.1); a.set_ylim(0, 2.3); a.set_aspect('equal'); a.axhline(0, color='#999')
        a.set_title('%s T7 f%d  rcv hips T7 %.2f / WH %.2f' % (lab, f, Tb['Hips'][1], Wb['Hips'][1]), fontsize=8); a.tick_params(labelsize=6)
fig.suptitle('side view. solid = King T7 FK (orange thrower, blue receiver); dashed = WH live (red Pantera, teal receiver)', fontsize=9)
plt.tight_layout(); plt.savefig(out, dpi=80); print(out)
