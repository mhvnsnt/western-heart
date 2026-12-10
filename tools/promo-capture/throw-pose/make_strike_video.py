# Synced side-by-side MP4 for one back-turned strike (2026-12-09, Pantera turnaround): LEFT = King T7 FK of the clip
# frames the WH attacker is playing (moves.pack.json clips, frame = action time x 60; side view, solid orange) with the
# WH attacker's joints dashed on top; RIGHT = WH live side camera (HUD off) at the same virtual frame.
# Alignment: ONE rigid transform taken at the first clip frame (yaw from the hips' leg line, hips xz to T7 hips xz,
# uniform scale = T7 / WH hips height) and kept for the whole move; the per-frame worst joint is reported after it.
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
    if X is None:
        th = yaw(t7['LeftUpLeg'], t7['RightUpLeg']) - yaw(wh['LeftUpLeg'], wh['RightUpLeg'])
        Rm = roty(th); s = t7['Hips'][1] / max(1e-6, wh['Hips'][1]); h0 = np.array(wh['Hips'], float)
        X = (Rm, s, h0, np.array([t7['Hips'][0], 0, t7['Hips'][2]]))
    Rm, s, h0, o = X
    W = {j: (None if v is None else o + s * (Rm @ (np.array(v, float) - np.array([h0[0], 0, h0[2]])))) for j, v in wh.items()}
    errs = {j: float(np.linalg.norm(W[j] - t7[j])) for j in C.JOINTS if W.get(j) is not None and j in t7}
    worst = max(errs.items(), key=lambda x: x[1]); per.append({'f': r['f'], 't7_frame': f, 'clip': k[0], 'worst_joint': worst[0], 'worst_m': round(worst[1], 4), 'mean_m': round(float(np.mean(list(errs.values()))), 4)})
    shot = os.path.join(shots, os.path.basename(probe).replace('.json', '-%d.png' % r.get('shot', -1)))
    if not os.path.exists(shot): continue
    fig = plt.figure(figsize=(6.4, 5.4), dpi=100); a = fig.add_axes([0.06, 0.06, 0.92, 0.80])
    for p, q in C.BONES:
        if p in t7 and q in t7: a.plot([t7[p][2], t7[q][2]], [t7[p][1], t7[q][1]], '-', color='#e67e22', lw=3)
        if W.get(p) is not None and W.get(q) is not None: a.plot([W[p][2], W[q][2]], [W[p][1], W[q][1]], '--', color='#222', lw=1.4)
    m = t7['Hips'][2]; a.set_xlim(m - 1.4, m + 1.4); a.set_ylim(-0.05, 2.3); a.set_aspect('equal'); a.axhline(0, color='#888', lw=1); a.tick_params(labelsize=6)
    a.set_title('%s  T7 %s frame %d  worst joint %.3f m (%s)\nsolid orange: King T7 FK   dashed: WH (one rigid align at frame 0)' % (title, k[0], f, worst[1], worst[0]), fontsize=7)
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
