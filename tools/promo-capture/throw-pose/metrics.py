# Lift + contact metrics for the pose fix: per T7 frame, receiver hips/head error vs T7 (lift frames = T7 receiver hips
# above standing), and thrower hand -> nearest receiver grab joint gap, WH vs T7. usage: metrics.py probe.json label
import json, os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import compare as C
GRAB = ['Hips', 'Spine', 'Chest', 'Neck', 'Head', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg']
def run(probe, label):
    d = json.load(open(probe)); c = d['connect']; rows = d['rows']; mk = rk = None
    for r in rows:
        for nm, t, w in r['p1']['clips']:
            if 'rotsm' in nm and w > 0.9: mk = nm.split('t7throw_pantera_')[1].split('@')[0]
        for nm, t, w in r['p2']['clips']:
            if 'rotsm' in nm and w > 0.9: rk = nm.split('t7throw_pantera_')[1].split('@')[0]
        if mk and rk: break
    A = json.load(open(C.KD + 'throws/%s.json' % mk)); B = json.load(open(C.KD + 'throws/%s.json' % rk)); o = B['root_t'][0]
    anc = [r for r in rows if r['f'] == c][0]['p2']; ax0, az0 = anc['x'], anc['z']; hs = B['root_t'][0][1]
    def t7(clip, f):
        p = C.fk(clip, f); rt = np.array(clip['root_t'][min(f, len(clip['root_t']) - 1)]); h = p['Hips']
        return {k: np.array([rt[0] - o[0] + (v[2] - h[2]), v[1], rt[2] - o[2] + (v[0] - h[0])]) for k, v in p.items()}
    def wh(b): return {n: (lambda v: None if v is None else np.array([v[0] - ax0, v[1], -(v[2] - az0)]))(C.wh_j(b, n)) for n in C.JOINTS}
    out = []
    for r in rows:
        tm = [t for nm, t, w in r['p1']['clips'] if mk in nm and w > 0.9]
        if not tm: continue
        f = int(round(tm[0] * 60))
        if f >= len(B['root_t']): continue
        Ta, Tb, Wa, Wb = t7(A, f), t7(B, f), wh(r['p1']['bones']), wh(r['p2']['bones'])
        g7 = {h: min(np.linalg.norm(Ta[h] - Tb[g]) for g in GRAB) for h in ('LeftHand', 'RightHand')}
        gw = {h: min(np.linalg.norm(Wa[h] - Wb[g]) for g in GRAB if Wb[g] is not None) for h in ('LeftHand', 'RightHand')}
        out.append(dict(f=f, lift=B['root_t'][f][1] > hs + 0.05, h7=Tb['Hips'][1], hw=Wb['Hips'][1], e_hips=float(np.linalg.norm(Tb['Hips'] - Wb['Hips'])),
                        e_head=float(np.linalg.norm(Tb['Head'] - Wb['Head'])), g7=min(g7.values()), gw=min(gw.values()), warp=r.get('warp')))
    L = [x for x in out if x['lift']]; K = [x for x in out if x['g7'] < 0.25]
    s = {'label': label, 'motion': mk, 'receiver': rk, 'frames': len(out), 'lift_frames': len(L)}
    if L: s.update(lift_rcv_hips_median=round(float(np.median([x['e_hips'] for x in L])), 3), lift_rcv_hips_max=round(max(x['e_hips'] for x in L), 3),
                   lift_rcv_head_median=round(float(np.median([x['e_head'] for x in L])), 3), lift_rcv_head_max=round(max(x['e_head'] for x in L), 3))
    if K: s.update(contact_frames=len(K), contact_gap_t7_median=round(float(np.median([x['g7'] for x in K])), 3), contact_gap_wh_median=round(float(np.median([x['gw'] for x in K])), 3),
                   contact_gap_diff_median=round(float(np.median([abs(x['gw'] - x['g7']) for x in K])), 3))
    return s, out
if __name__ == '__main__':
    s, out = run(sys.argv[1], sys.argv[2]); print(json.dumps(s))
    if len(sys.argv) > 3:
        for x in out[::int(sys.argv[3])]: print(' f%3d lift=%d T7hips %.2f WHhips %.2f e_hips %.2f e_head %.2f gapT7 %.2f gapWH %.2f' % (x['f'], x['lift'], x['h7'], x['hw'], x['e_hips'], x['e_head'], x['g7'], x['gw']))
