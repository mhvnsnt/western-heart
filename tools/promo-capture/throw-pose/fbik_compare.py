# Full-body pose check (2026-12-09): per-joint error of BOTH fighters vs the per-rig T7 reference, before/after the
# t7-fbik.js full-body solve, + overlays + synced side-by-side MP4.
# Reference ("T7 pose at the rig's proportions", game/js/t7-fbik.js t7RigTargets, UE5 IK Retargeter global chains):
#   King T7 FK of the clip frame the pair is on, in the shared pair scene at the thrower's scale s; pelvis and chest
#   groups carried by the T7 group rotation, every other bone = T7 world direction x the WH rig's own bone length.
# After runs: the runtime records the exact targets (probe row 'fb'); before runs (FBIK=0): the same targets are
# rebuilt here from the probe's bone positions (same formulas; s/kR taken from the after run).
# usage:
#   fbik_compare.py metrics <label> <after.json> [<before.json>] -> <after>.fbik.json
#   fbik_compare.py overlay <label> <probe.json> <out.png> [n]
#   fbik_compare.py video <label> <probe.json> <shotsdir> <out.mp4>
import json, sys, os, subprocess, tempfile, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import compare as C
J = C.JOINTS
def nrm(v):
    l = np.linalg.norm(v); return v / l if l > 1e-9 else None
def basis(axis, line):
    x = nrm(axis)
    if x is None: return None
    y = nrm(line - x * np.dot(line, x))
    if y is None: return None
    return np.array([x, y, np.cross(x, y)])
def carry(F7, Fw, v): return F7.T @ (Fw @ v)
def lift_w(h7, hs, ramp=0.15):
    if not h7 > hs: return 0.0
    x = min(1.0, (h7 - hs) / ramp); return x * x * (3 - 2 * x)
def P(b, j):
    v = C.wh_j(b, j); return None if v is None else np.array(v, float)
def rig_targets(b, t7, hipsT):
    T = {'Hips': np.array(hipsT, float)}; hw, sw = P(b, 'Hips'), P(b, 'Spine')
    L = lambda a, c: (np.linalg.norm(P(b, c) - P(b, a)) if P(b, a) is not None and P(b, c) is not None else None)
    d = lambda a, c: nrm(t7[c] - t7[a]) if a in t7 and c in t7 else None
    def chain(j, par, a, c):
        dd, l = d(a, c), L(par, j)
        if par in T and dd is not None and l is not None and P(b, j) is not None: T[j] = T[par] + dd * l
    lu, ru = P(b, 'LeftUpLeg'), P(b, 'RightUpLeg')
    F7p = basis(t7['Chest'] - t7['Hips'], t7['RightUpLeg'] - t7['LeftUpLeg']); Fwp = basis(sw - hw, ru - lu)
    T['Spine'] = T['Hips'] + carry(F7p, Fwp, sw - hw); T['LeftUpLeg'] = T['Hips'] + carry(F7p, Fwp, lu - hw); T['RightUpLeg'] = T['Hips'] + carry(F7p, Fwp, ru - hw)
    chain('Chest', 'Spine', 'Hips', 'Chest')
    cw, nw = P(b, 'Chest'), P(b, 'Neck')
    ls = np.array(b['LeftShoulder']) if 'LeftShoulder' in b else P(b, 'LeftArm'); rs = np.array(b['RightShoulder']) if 'RightShoulder' in b else P(b, 'RightArm')
    F7c = basis(t7['Neck'] - t7['Chest'], t7['RightShoulder'] - t7['LeftShoulder']); Fwc = basis(nw - cw, rs - ls)
    T['Neck'] = T['Chest'] + carry(F7c, Fwc, nw - cw)
    for S in ('Left', 'Right'):
        if S + 'Shoulder' in b:
            sh = np.array(b[S + 'Shoulder']); T[S + 'Shoulder'] = T['Chest'] + carry(F7c, Fwc, sh - cw)
            T[S + 'Arm'] = T[S + 'Shoulder'] + d(S + 'Shoulder', S + 'Arm') * np.linalg.norm(P(b, S + 'Arm') - sh)
        else: T[S + 'Arm'] = T['Chest'] + carry(F7c, Fwc, P(b, S + 'Arm') - cw)
    chain('Head', 'Neck', 'Neck', 'Head')
    for S in ('Left', 'Right'):
        chain(S + 'ForeArm', S + 'Arm', S + 'Arm', S + 'ForeArm'); chain(S + 'Hand', S + 'ForeArm', S + 'ForeArm', S + 'Hand')
        chain(S + 'Leg', S + 'UpLeg', S + 'UpLeg', S + 'Leg'); chain(S + 'Foot', S + 'Leg', S + 'Leg', S + 'Foot')
    return T
CACHE = {}
def clip(k):
    if k not in CACHE: CACHE[k] = json.load(open(C.KD + 'throws/%s.json' % k))
    return CACHE[k]
def cur(clips):
    best = None
    for nm, t, w in clips:
        if 'rotsm' in nm and 't7throw_pantera_' in nm and (best is None or w > best[2]): best = (nm.split('t7throw_pantera_')[1].split('@')[0], t, w)
    return best
def t7world(rec, f, anchor, o, s, gy=0.0):
    p = C.fk(rec, f); rt = np.array(rec['root_t'][min(f, len(rec['root_t']) - 1)]); h = p['Hips']; out = {}
    for k, v in p.items():
        fwd = rt[0] - o[0] + (v[2] - h[2]); lat = rt[2] - o[2] + (v[0] - h[0])
        out[k] = np.array([anchor[0] + s * fwd, gy + s * v[1], anchor[1] - s * lat])  # pf: Zw=(+1,0), Xw=(0,-1)
    return out
def frames(d, s=None, kR=None):
    """Per pair frame: (row, targets thr, targets vic, t7 thr, t7 vic). Uses the runtime 'fb' when present."""
    rows = d['rows']; out = []; anchor = None; pair = None
    for r in rows:
        a, b = cur(r['p1']['clips']), cur(r['p2']['clips'])
        # release frame (2026-12-09): the receiver has left the pair (knockdown) while the thrower row still carries
        # the last solve record; it is not a pair frame, so it is not scored (the release separation is reported apart)
        if r.get('fb') and not r['p2'].get('pair', True): continue
        if r.get('fb'):
            fb = r['fb']; g = lambda D: {k: np.array(v) for k, v in D.items()}
            out.append((r, g(fb['thr']['tgt']), g(fb['vic']['tgt']), g(fb['thr']['t7']), g(fb['vic']['t7']))); continue
        if not a or not b or s is None or r['p2']['state'] not in ('thrown', 'thrownExec'): continue
        if (a[0], b[0]) != pair: pair = (a[0], b[0]); anchor = (r['p2']['x'], r['p2']['z']); o = clip(b[0])['root_t'][0]
        f = int(np.floor(r['p1']['pairT'] * 60 + 1e-6)); A, B = clip(a[0]), clip(b[0])
        wT, wV = t7world(A, f, anchor, o, s), t7world(B, f, anchor, o, s)
        rt = B['root_t']; h7 = rt[min(f, len(rt) - 1)][1]; w = lift_w(h7, rt[0][1])
        yOwn, yThr = kR * h7, s * h7
        hipsV = [wV['Hips'][0], yOwn + w * (yThr - yOwn), wV['Hips'][2]]
        out.append((r, rig_targets(r['p1']['bones'], wT, wT['Hips']), rig_targets(r['p2']['bones'], wV, hipsV), wT, wV))
    return out
def errs(fr):
    E = {'thr': {j: [] for j in J}, 'rcv': {j: [] for j in J}}; R = {'thr': {j: [] for j in J}, 'rcv': {j: [] for j in J}}
    for r, tT, tV, wT, wV in fr:
        for who, b, T, W in (('thr', r['p1']['bones'], tT, wT), ('rcv', r['p2']['bones'], tV, wV)):
            for j in J:
                v = P(b, j)
                if v is None: continue
                if j in T: E[who][j].append(float(np.linalg.norm(v - T[j])))
                if j in W: R[who][j].append(float(np.linalg.norm(v - W[j])))
    st = lambda D: {who: {j: {'median': round(float(np.median(v)), 4), 'p95': round(float(np.percentile(v, 95)), 4), 'max': round(float(max(v)), 4), 'n': len(v)} for j, v in D[who].items() if v} for who in D}
    return st(E), st(R)
def metrics(label, after, before=None):
    da = json.load(open(after)); fa = frames(da); fb0 = next(r['fb'] for r in da['rows'] if r.get('fb'))
    res = {'label': label, 'after_probe': after, 's': fb0['s'], 'kR': fb0['kR'], 'frames_after': len(fa)}
    res['after_vs_rig_reference'], res['after_vs_t7_scene'] = errs(fa)
    hand = [r['fb']['hand'] for r in da['rows'] if r.get('fb') and r['fb'].get('hand')]
    res['after_hand_contact_gap_m'] = {h: round(float(np.median([x[h]['gap'] for x in hand if h in x])), 4) for h in ('LeftHand', 'RightHand') if any(h in x for x in hand)}
    if before:
        db = json.load(open(before)); fbf = frames(db, fb0['s'], fb0['kR']); res['before_probe'] = before; res['frames_before'] = len(fbf)
        res['before_vs_rig_reference'], res['before_vs_t7_scene'] = errs(fbf)
    mx = lambda S: max(v['max'] for who in S.values() for v in who.values())
    md = lambda S: max(v['median'] for who in S.values() for v in who.values())
    res['summary'] = {'after_worst_joint_max_m': mx(res['after_vs_rig_reference']), 'after_worst_joint_median_m': md(res['after_vs_rig_reference'])}
    if before: res['summary'].update({'before_worst_joint_max_m': mx(res['before_vs_rig_reference']), 'before_worst_joint_median_m': md(res['before_vs_rig_reference'])})
    out = after.replace('.json', '.fbik.json'); json.dump(res, open(out, 'w'), indent=1); print(label, json.dumps(res['summary']), '->', out)
    return res
def draw(ax, r, tT, tV, wT, wV, ix, lw=(3, 1.8)):
    import matplotlib.pyplot as plt
    W = lambda b: {j: P(b, j) for j in J}
    for Pp, col, ls, l in ((wT, '#bbbbbb', '-', 1), (wV, '#bbbbbb', '-', 1), (tT, '#ff8c1a', '-', lw[0]), (tV, '#2b7bff', '-', lw[0]), (W(r['p1']['bones']), '#ff2020', '--', lw[1]), (W(r['p2']['bones']), '#00d0d0', '--', lw[1])):
        for u, v in C.BONES:
            if Pp.get(u) is not None and Pp.get(v) is not None: ax.plot([Pp[u][ix], Pp[v][ix]], [Pp[u][1], Pp[v][1]], color=col, ls=ls, lw=l)
LEG = 'solid orange/blue = King T7 pose at each WH rig\'s proportions (thrower/receiver); dashed red/cyan = WH live joints; thin grey = raw T7 scene'
def overlay(label, probe, out_png, n=8):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    d = json.load(open(probe)); fr = frames(d); sel = fr[::max(1, len(fr) // n)][:n]
    fig, axs = plt.subplots(2, len(sel), figsize=(4.2 * len(sel), 8.6))
    for k, (r, tT, tV, wT, wV) in enumerate(sel):
        for row, ix in ((0, 0), (1, 2)):
            a = axs[row][k]; draw(a, r, tT, tV, wT, wV, ix)
            xs = [tT['Hips'][ix], tV['Hips'][ix]]; m = sum(xs) / 2
            a.set_xlim(m - 1.5, m + 1.5); a.set_ylim(-0.05, 2.2); a.set_aspect('equal'); a.tick_params(labelsize=5); a.axhline(0, color='#888', lw=0.8)
            e = max(max(np.linalg.norm(P(b, j) - T[j]) for j in J if j in T and P(b, j) is not None) for b, T in ((r['p1']['bones'], tT), (r['p2']['bones'], tV)))
            a.set_title('%s T7 f%d %s\nworst joint %.3f m' % (label, r['fb']['fT'] if r.get('fb') else int(r['p1']['pairT'] * 60), 'side' if ix == 0 else 'front', e), fontsize=8)
    fig.suptitle(LEG, fontsize=9); plt.tight_layout(); plt.savefig(out_png, dpi=80); print(out_png, len(sel))
def video(label, probe, shots, out):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    from PIL import Image
    d = json.load(open(probe)); c = d['connect']; fr = {r['f']: (r, tT, tV, wT, wV) for r, tT, tV, wT, wV in frames(d)}
    tmp = tempfile.mkdtemp(prefix='fbsbs_'); n = 0
    for r in d['rows']:
        if r['f'] < c or r['f'] not in fr: continue
        sn = r['shot'] if 'shot' in r else r['f'] - c  # chain probe numbers its shots; throw probe by frame since connect
        shot = os.path.join(shots, os.path.basename(probe).replace('.json', '-%d.png' % sn))
        if not os.path.exists(shot): continue
        r, tT, tV, wT, wV = fr[r['f']]
        fig = plt.figure(figsize=(6.4, 5.4), dpi=100); a = fig.add_axes([0.06, 0.06, 0.92, 0.80]); draw(a, r, tT, tV, wT, wV, 0)
        xs = [tT['Hips'][0], tV['Hips'][0]]; m = sum(xs) / 2; a.set_xlim(m - 1.6, m + 1.6); a.set_ylim(-0.05, 2.3); a.set_aspect('equal'); a.axhline(0, color='#888', lw=1); a.tick_params(labelsize=6)
        e = max(max(np.linalg.norm(P(b, j) - T[j]) for j in J if j in T and P(b, j) is not None) for b, T in ((r['p1']['bones'], tT), (r['p2']['bones'], tV)))
        a.set_title('%s  T7 frame %d  worst joint %.3f m\nsolid: T7 at WH proportions (orange thr, blue rcv)  dashed: WH  grey: raw T7' % (label, r['fb']['fT'] if r.get('fb') else int(r['p1']['pairT'] * 60), e), fontsize=7.5)
        fig.savefig(os.path.join(tmp, 'l.png')); plt.close(fig)
        L = Image.open(os.path.join(tmp, 'l.png')).convert('RGB'); R = Image.open(shot).convert('RGB').resize((960, 540))
        cv = Image.new('RGB', (1600, 540), 'white'); cv.paste(L, (0, 0)); cv.paste(R, (640, 0)); cv.save(os.path.join(tmp, 'f%05d.png' % n)); n += 1
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(tmp, 'f%05d.png'), '-vf', 'scale=1280:-2',
                    '-c:v', 'libx264', '-crf', '28', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], check=True)
    print(out, n, 'frames', os.path.getsize(out))
if __name__ == '__main__':
    m = sys.argv[1]
    if m == 'metrics': metrics(sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None)
    elif m == 'overlay': overlay(sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]) if len(sys.argv) > 5 else 8)
    elif m == 'video': video(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5])
