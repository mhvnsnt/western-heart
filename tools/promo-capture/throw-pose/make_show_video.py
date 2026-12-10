# Synced side-by-side MP4 + per-joint metrics for one T7 show clip (2026-12-09, Pantera STEP6 round intros / win poses):
# LEFT = King T7 FK of the show clip frame the WH fighter is playing (game/assets/anim/t3/t7_king/show_kg_*.json, frame
# = action time x 60; side view, solid orange) with the WH fighter's joints dashed on top; RIGHT = WH live side camera
# (HUD off) at the same virtual frame. Alignment per frame exactly as make_strike_video.py: uniform scale = T7 / WH body
# height, best yaw about the vertical + translation (no pitch / roll / mirroring), so the error is the pose difference.
# Travel check: the WH body's ground-plane travel (lean offset + root) against the clip's own root_t travel x scale.
# usage: make_show_video.py probe.json show_clip.json out.mp4 "title" [metrics.json] [still_every]
import json, sys, os, subprocess, tempfile, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import compare as C
probe, clipf, out, title = sys.argv[1:5]; mout = sys.argv[5] if len(sys.argv) > 5 else None
d = json.load(open(probe)); rows = d['rows']; shots = os.path.dirname(probe)
clip = json.load(open(clipf))
def roty(t): c, s = np.cos(t), np.sin(t); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
tmp = tempfile.mkdtemp(prefix='show_'); n = 0; per = []
for r in rows:
    s = r['p1'].get('show')
    if not s or not r['p1'].get('current_is_show'): continue
    f = min(len(clip['root_t']) - 1, int(round(s['t'] * 60))); t7 = C.fk(clip, f); b = r['p1']['bones']
    wh = {j: C.wh_j(b, j) for j in C.JOINTS}
    J = [j for j in C.JOINTS if wh.get(j) is not None and j in t7]
    Wa = np.array([wh[j] for j in J], float); Ta = np.array([t7[j] for j in J], float)
    sc = (Ta[:, 1].max() - Ta[:, 1].min()) / max(1e-6, Wa[:, 1].max() - Wa[:, 1].min()); Wa = Wa * sc
    cw, ct = Wa.mean(0), Ta.mean(0); a, bb = Wa - cw, Ta - ct
    th = np.arctan2((a[:, 2] * bb[:, 0] - a[:, 0] * bb[:, 2]).sum(), (a[:, 0] * bb[:, 0] + a[:, 2] * bb[:, 2]).sum())
    A = (roty(th) @ a.T).T + ct
    W = {j: A[i] for i, j in enumerate(J)}
    errs = {j: float(np.linalg.norm(W[j] - t7[j])) for j in J}
    worst = max(errs.items(), key=lambda x: x[1])
    per.append({'f': r['f'], 't7_frame': f, 'worst_joint': worst[0], 'worst_m': round(worst[1], 4), 'mean_m': round(float(np.mean(list(errs.values()))), 4),
                'per_joint_m': {j: round(v, 4) for j, v in errs.items()}, 'wh_hips_xz': [round(wh['Hips'][0], 4), round(wh['Hips'][2], 4)],
                't7_root_xz': [round(clip['root_t'][f][0], 4), round(clip['root_t'][f][2], 4)], 'lean': r['p1']['lean']})
    if 'shot' not in r: continue
    shot = os.path.join(shots, os.path.basename(probe).replace('.json', '-%d.png' % r['shot']))
    if not os.path.exists(shot): continue
    fig = plt.figure(figsize=(6.4, 5.4), dpi=100); ax = fig.add_axes([0.06, 0.06, 0.92, 0.80])
    for p, q in C.BONES:
        if p in t7 and q in t7: ax.plot([t7[p][2], t7[q][2]], [t7[p][1], t7[q][1]], '-', color='#e67e22', lw=3)
        if W.get(p) is not None and W.get(q) is not None: ax.plot([W[p][2], W[q][2]], [W[p][1], W[q][1]], '--', color='#222', lw=1.4)
    m = t7['Hips'][2]; ax.set_xlim(m - 1.4, m + 1.4); ax.set_ylim(-0.05, 2.3); ax.set_aspect('equal'); ax.axhline(0, color='#888', lw=1); ax.tick_params(labelsize=6)
    ax.set_title('%s  T7 %s frame %d  worst joint %.3f m (%s)\nsolid orange: King T7 FK   dashed: WH (per-frame yaw+translation fit, height-scaled)' % (title, clip.get('t7_show_anim'), f, worst[1], worst[0]), fontsize=7)
    fig.savefig(os.path.join(tmp, 'l.png')); plt.close(fig)
    L = Image.open(os.path.join(tmp, 'l.png')).convert('RGB'); Rr = Image.open(shot).convert('RGB').resize((960, 540))
    cv = Image.new('RGB', (1600, 540), 'white'); cv.paste(L, (0, 0)); cv.paste(Rr, (640, 0)); cv.save(os.path.join(tmp, 'f%05d.png' % n)); n += 1
if n == 0: sys.exit('no show frames with a shot')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(tmp, 'f%05d.png'), '-vf', 'scale=1280:-2',
                '-c:v', 'libx264', '-crf', '28', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], check=True)
# travel: WH hips ground-plane path vs the clip's root path (both from their first show frame)
h0, t0 = np.array(per[0]['wh_hips_xz']), np.array(per[0]['t7_root_xz'])
wh_tr = float(np.linalg.norm(np.array(per[-1]['wh_hips_xz']) - h0)); t7_tr = float(np.linalg.norm(np.array(per[-1]['t7_root_xz']) - t0))
summ = {'show': d['show'], 'anim': clip.get('t7_show_anim'), 'clip_frames': len(clip['root_t']), 'frames': len(per), 'last_t7_frame': per[-1]['t7_frame'],
        'worst_m': max(p['worst_m'] for p in per), 'mean_m': round(float(np.mean([p['mean_m'] for p in per])), 4),
        'travel_m': {'wh_hips': round(wh_tr, 3), 't7_root': round(t7_tr, 3)}, 'per_frame': per}
if mout: json.dump(summ, open(mout, 'w'), indent=1)
print(out, n, 'frames', os.path.getsize(out), 'worst', summ['worst_m'], 'mean', summ['mean_m'], 'travel', summ['travel_m'])
