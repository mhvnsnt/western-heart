# Per-frame per-joint pose comparison: WH runtime world joints (both fighters) vs King T7 FK of the same clip frames.
# T7 pair world (skeleton faces +Z, left +X; baked root_t travel on x): fwd = root_t.x + (joint.z - hips.z),
# left = root_t.z + (joint.x - hips.x), up = joint.y; origin = receiver root_t[0]. WH: fwd = +world x (thrower
# facing +x), left = -world z, origin = receiver root at connect. T7 frame = running action time * 60.
import json, sys, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
import os
KD = os.environ.get('WH_KING_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../game/assets/anim/t7/king/'))
from scipy.spatial.transform import Rotation as R
sk = json.load(open(KD + 'skeleton.json')); J = sk['joints']; prest = {j['name']: j['rest'] for j in J}
def fk(clip, f):
    out, G = {}, {}
    for j in J:
        n, p = j['name'], j['parent']; arr = clip['rot_xyzw'].get(n); q = arr[min(f, len(arr) - 1)] if arr else [0, 0, 0, 1]
        L = R.from_quat(q)
        if p is None: G[n] = L; out[n] = np.array(clip['root_t'][min(f, len(clip['root_t']) - 1)])
        else: G[n] = G[p] * L; out[n] = out[p] + G[p].apply(np.array(j['rest']) - np.array(prest[p]))
    return out
ALIAS = {'Chest': ['Chest', 'Spine2'], 'Spine': ['Spine', 'Spine1']}
JOINTS = ['Hips', 'Spine', 'Chest', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand',
          'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot']
BONES = [('Hips', 'Spine'), ('Spine', 'Chest'), ('Chest', 'Neck'), ('Neck', 'Head'), ('Chest', 'LeftArm'), ('LeftArm', 'LeftForeArm'), ('LeftForeArm', 'LeftHand'),
         ('Chest', 'RightArm'), ('RightArm', 'RightForeArm'), ('RightForeArm', 'RightHand'), ('Hips', 'LeftUpLeg'), ('LeftUpLeg', 'LeftLeg'), ('LeftLeg', 'LeftFoot'),
         ('Hips', 'RightUpLeg'), ('RightUpLeg', 'RightLeg'), ('RightLeg', 'RightFoot')]
def wh_j(b, n):
    for k in ALIAS.get(n, [n]):
        if k in b: return np.array(b[k])
    return None
def main(probe, out_png, title, nshow=8):
    d = json.load(open(probe)); c = d['connect']; rows = d['rows']
    mk, rk = None, None
    for r in rows:
        for nm, t, w in r['p1']['clips']:
            if 'rotsm' in nm and w > 0.9: mk = nm.split('t7throw_pantera_')[1].split('@')[0]
        for nm, t, w in r['p2']['clips']:
            if 'rotsm' in nm and w > 0.9: rk = nm.split('t7throw_pantera_')[1].split('@')[0]
        if mk and rk: break
    A = json.load(open(KD + 'throws/%s.json' % mk)); B = json.load(open(KD + 'throws/%s.json' % rk)); o = B['root_t'][0]
    anc = [r for r in rows if r['f'] == c][0]['p2']; ax0, az0 = anc['x'], anc['z']
    def t7(clip, f):
        p = fk(clip, f); rt = np.array(clip['root_t'][min(f, len(clip['root_t']) - 1)]); h = p['Hips']
        return {k: np.array([rt[0] - o[0] + (v[2] - h[2]), v[1], rt[2] - o[2] + (v[0] - h[0])]) for k, v in p.items()}
    def wh(b): return {n: (lambda v: None if v is None else np.array([v[0] - ax0, v[1], -(v[2] - az0)]))(wh_j(b, n)) for n in JOINTS}
    samp = []
    for r in rows:
        tm = [t for nm, t, w in r['p1']['clips'] if mk in nm and w > 0.9]
        if not tm: continue
        samp.append((int(round(tm[0] * 60)), r))
    stats = {n: [] for n in JOINTS}; per = []
    for f, r in samp:
        Ta, Tb = t7(A, f), t7(B, f); Wa, Wb = wh(r['p1']['bones']), wh(r['p2']['bones'])
        e = {}
        for who, T, W in (('thr', Ta, Wa), ('rcv', Tb, Wb)):
            for n in JOINTS:
                if W[n] is not None: x = float(np.linalg.norm(T[n] - W[n])); stats[n].append(x); e[who + ':' + n] = round(x, 3)
        per.append({'t7f': f, 'vf': r['f'], 'err': e})
    sel = samp[::max(1, len(samp) // nshow)][:nshow]
    fig, axs = plt.subplots(2, len(sel), figsize=(4.5 * len(sel), 9))
    for j, (f, r) in enumerate(sel):
        Ta, Tb = t7(A, f), t7(B, f); Wa, Wb = wh(r['p1']['bones']), wh(r['p2']['bones'])
        for row, (ix, lab) in enumerate(((0, 'side: fwd'), (2, 'front: left'))):
            a = axs[row][j]
            for P, col, ls in ((Ta, 'tab:orange', '-'), (Tb, 'tab:blue', '-'), (Wa, 'tab:red', '--'), (Wb, 'tab:cyan', '--')):
                for u, v in BONES:
                    if P.get(u) is not None and P.get(v) is not None: a.plot([P[u][ix], P[v][ix]], [P[u][1], P[v][1]], color=col, ls=ls, lw=2.2)
            a.set_aspect('equal'); a.set_xlim(-2, 3) if ix == 0 else a.set_xlim(-1.5, 1.5); a.set_ylim(0, 2.2); a.tick_params(labelsize=5)
            a.set_title('%s T7 f%d %s' % (title, f, lab), fontsize=10)
    fig.suptitle('solid = King T7 FK (orange thrower, blue receiver); dashed = WH live (red Pantera, cyan receiver)', fontsize=8)
    plt.tight_layout(); plt.savefig(out_png, dpi=90)
    summ = {n: round(float(np.median(v)), 3) for n, v in stats.items() if v}
    json.dump({'probe': probe, 'motion': mk, 'receiver': rk, 'median_err_m': summ, 'per_frame': per}, open(out_png.replace('.png', '.json'), 'w'), indent=1)
    print(title, mk, rk, 'samples', len(samp)); print(' median per-joint err (both fighters):', summ)
    for who in ('thr', 'rcv'):
        for n in ('Hips', 'Head', 'LeftHand', 'RightHand', 'LeftFoot', 'RightFoot'):
            v = [p['err'].get(who + ':' + n) for p in per if p['err'].get(who + ':' + n) is not None]
            if v: print('  %s %-9s median %.2f max %.2f' % (who, n, np.median(v), max(v)))
if __name__ == '__main__': main(sys.argv[1], sys.argv[2], sys.argv[3])
