# Synced side-by-side MP4 for one back-turned strike (2026-12-09, Pantera turnaround): LEFT = King T7 FK of the clip
# frames the WH attacker is playing (moves.pack.json clips, frame = action time x 60; side view, solid orange) with the
# WH attacker's joints dashed on top; RIGHT = WH live side camera (HUD off) at the same virtual frame.
# Alignment, per frame: uniform scale = T7 / WH body height (rig proportions differ), then the best yaw about the
# vertical + translation (2D Procrustes in the ground plane, centroids matched; no pitch/roll, no mirroring), so the
# reported per-joint error is the pose difference only (strikes have no full-body IK; WH plays the T7 rotations on
# its own bone lengths).
# usage: make_strike_video.py probe.json kingdir out.mp4 "title" [metrics.json]
import json, sys, os, subprocess, tempfile, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import compare as C
probe, KD, out, title = sys.argv[1:5]; mout = sys.argv[5] if len(sys.argv) > 5 else None
d = json.load(open(probe)); rows = d['rows']; shots = os.path.dirname(probe)
pack = json.load(open(os.path.join(KD, 'moves.pack.json')))['clips']
def cur(clips):
    best = None
    for nm, t, w in clips:
        if nm.startswith('t7_pantera_') and (best is None or w > best[2]): best = (nm.split('t7_pantera_')[1].split('@')[0], t, w)
    return best
def yaw(a, b): v = np.array(b) - np.array(a); return np.arctan2(v[0], v[2])
def roty(t): c, s = np.cos(t), np.sin(t); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
X = None; tmp = tempfile.mkdtemp(prefix='ssbs_'); n = 0; per = []; key0 = None
for r in rows:
    k = cur(r['p1']['clips'])
    if not k or k[0] not in pack: continue
    if key0 is None: key0 = k[0]
    if k[0] != key0: continue
    clip = pack[k[0]]; f = int(round(k[1] * 60)); t7 = C.fk(clip, f); b = r['p1']['bones']
    wh = {j: C.wh_j(b, j) for j in C.JOINTS}
    J = [j for j in C.JOINTS if wh.get(j) is not None and j in t7]
    Wa = np.array([wh[j] for j in J], float); Ta = np.array([t7[j] for j in J], float)
    sc = (Ta[:, 1].max() - Ta[:, 1].min()) / max(1e-6, Wa[:, 1].max() - Wa[:, 1].min()); Wa = Wa * sc
    cw, ct = Wa.mean(0), Ta.mean(0); a, b = Wa - cw, Ta - ct
    th = np.arctan2((a[:, 2] * b[:, 0] - a[:, 0] * b[:, 2]).sum(), (a[:, 0] * b[:, 0] + a[:, 2] * b[:, 2]).sum())
    Rm = roty(th); A = (Rm @ a.T).T + ct
    W = {j: A[i] for i, j in enumerate(J)}
    errs = {j: float(np.linalg.norm(W[j] - t7[j])) for j in J}
    worst = max(errs.items(), key=lambda x: x[1]); per.append({'f': r['f'], 't7_frame': f, 'clip': k[0], 'worst_joint': worst[0], 'worst_m': round(worst[1], 4), 'mean_m': round(float(np.mean(list(errs.values()))), 4)})
    shot = os.path.join(shots, os.path.basename(probe).replace('.json', '-%d.png' % r.get('shot', -1)))
    if not os.path.exists(shot): continue
    fig = plt.figure(figsize=(6.4, 5.4), dpi=100); a = fig.add_axes([0.06, 0.06, 0.92, 0.80])
    for p, q in C.BONES:
        if p in t7 and q in t7: a.plot([t7[p][2], t7[q][2]], [t7[p][1], t7[q][1]], '-', color='#e67e22', lw=3)
        if W.get(p) is not None and W.get(q) is not None: a.plot([W[p][2], W[q][2]], [W[p][1], W[q][1]], '--', color='#222', lw=1.4)
    m = t7['Hips'][2]; a.set_xlim(m - 1.4, m + 1.4); a.set_ylim(-0.05, 2.3); a.set_aspect('equal'); a.axhline(0, color='#888', lw=1); a.tick_params(labelsize=6)
    a.set_title('%s  T7 %s frame %d  worst joint %.3f m (%s)\nsolid orange: King T7 FK   dashed: WH (per-frame yaw+translation fit, height-scaled)' % (title, k[0], f, worst[1], worst[0]), fontsize=7)
    fig.savefig(os.path.join(tmp, 'l.png')); plt.close(fig)
    L = Image.open(os.path.join(tmp, 'l.png')).convert('RGB'); Rr = Image.open(shot).convert('RGB').resize((960, 540))
    cv = Image.new('RGB', (1600, 540), 'white'); cv.paste(L, (0, 0)); cv.paste(Rr, (640, 0)); cv.save(os.path.join(tmp, 'f%05d.png' % n)); n += 1
if n == 0: sys.exit('no frames with a pack clip + shot')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(tmp, 'f%05d.png'), '-vf', 'scale=1280:-2',
                '-c:v', 'libx264', '-crf', '28', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], check=True)
summ = {'input': d['input'], 'clip': key0, 'frames': len(per), 'damage': d['total'], 'defender_states': d['defender_states'],
        'worst_m': max(p['worst_m'] for p in per), 'mean_m': round(float(np.mean([p['mean_m'] for p in per])), 4), 'per_frame': per}
if mout: json.dump(summ, open(mout, 'w'), indent=1)
print(out, n, 'frames', os.path.getsize(out), 'worst', summ['worst_m'], 'mean', summ['mean_m'])
