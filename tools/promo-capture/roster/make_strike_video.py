#!/usr/bin/env python3
"""Synced side-by-side MP4 per fighter: LEFT = the T7 base's mocap (FK of the same pack clip at the same clip time, side
view, solid orange) with WH p1 joints dashed red on top (both hips-anchored); RIGHT = WH live side camera, HUD off, same
virtual frame. One segment per probed input, title card line with input / clip / T7 frame / damage dealt.
usage: make_strike_video.py <fighter> <t7dir> <pack> <out.mp4> probe1.json [probe2.json ...]"""
import json, os, sys, subprocess, tempfile, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from PIL import Image, ImageDraw
from scipy.spatial.transform import Rotation as R
F, D, PACK, OUT = sys.argv[1:5]; probes = sys.argv[5:]
pack = json.load(open(os.path.join(D, PACK))); sk = json.load(open(os.path.join(D, 'skeleton.json')))
J = sk['joints']; prest = {j['name']: j['rest'] for j in J}
BONES = [('Hips', 'Spine'), ('Spine', 'Chest'), ('Chest', 'Neck'), ('Neck', 'Head'), ('Chest', 'LeftArm'), ('LeftArm', 'LeftForeArm'), ('LeftForeArm', 'LeftHand'),
         ('Chest', 'RightArm'), ('RightArm', 'RightForeArm'), ('RightForeArm', 'RightHand'), ('Hips', 'LeftUpLeg'), ('LeftUpLeg', 'LeftLeg'), ('LeftLeg', 'LeftFoot'),
         ('Hips', 'RightUpLeg'), ('RightUpLeg', 'RightLeg'), ('RightLeg', 'RightFoot')]
ALIAS = {'Chest': ['Chest', 'Spine2'], 'Spine': ['Spine', 'Spine1']}
def fk(clip, f):
    out, G = {}, {}
    for j in J:
        n, p = j['name'], j['parent']; arr = clip['rot_xyzw'].get(n); q = arr[min(f, len(arr) - 1)] if arr else [0, 0, 0, 1]
        L = R.from_quat(q)
        if p is None: G[n] = L; out[n] = np.array(clip['root_t'][min(f, len(clip['root_t']) - 1)])
        else: G[n] = G[p] * L; out[n] = out[p] + G[p].apply(np.array(j['rest']) - np.array(prest[p]))
    return out
def wj(b, n):
    for k in ALIAS.get(n, [n]):
        for kk in b:
            if kk == k or kk.endswith(':' + k) or kk.endswith('_' + k): return np.array(b[kk])
    return None
tmp = tempfile.mkdtemp(prefix='strike_'); n = 0
for pr in probes:
    d = json.load(open(pr)); rows = d['rows']; hp0 = rows[0]['hp2'] if rows else 0
    for r in rows:
        shot = pr.replace('.json', '-%d.png' % r['f'])
        if not os.path.exists(shot): continue
        t7c = [(c[0], c[1]) for c in r['clips'] if c[0].startswith('t7_%s_' % F) and c[2] > 0.5]
        Ta = None; label = 'no T7 clip running (neutral / recovery)'
        if t7c:
            cname = t7c[0][0][len('t7_%s_' % F):]; fr = int(round(t7c[0][1] * 60)); clip = pack['clips'].get(cname)
            if clip:
                Ta = fk(clip, fr); h = Ta['Hips']; Ta = {k: np.array([v[2] - h[2], v[1]]) for k, v in Ta.items()}
                label = '%s  T7 frame %d' % (cname, fr)
        Wa = None; wh = wj(r['bones'], 'Hips')
        if wh is not None:
            Wa = {nm: (lambda v: None if v is None else np.array([v[0] - wh[0], v[1]]))(wj(r['bones'], nm)) for nm in set(sum(BONES, ()))}
        fig = plt.figure(figsize=(6.4, 5.4), dpi=100); a = fig.add_axes([0.06, 0.06, 0.92, 0.82])
        for P, col, ls, lw in ((Ta, '#ff8c1a', '-', 3), (Wa, '#ff2020', '--', 1.6)):
            if not P: continue
            for u, v in BONES:
                if P.get(u) is not None and P.get(v) is not None: a.plot([P[u][0], P[v][0]], [P[u][1], P[v][1]], color=col, ls=ls, lw=lw)
        a.axhline(0, color='#888', lw=1); a.set_xlim(-1.3, 1.3); a.set_ylim(-0.05, 2.3); a.set_aspect('equal'); a.tick_params(labelsize=6)
        a.set_title('%s  input %s\n%s\nsolid: %s T7 mocap   dashed: WH %s' % (F, d['input'], label, pack['character'], F), fontsize=8)
        fig.savefig(os.path.join(tmp, 'l.png')); plt.close(fig)
        L = Image.open(os.path.join(tmp, 'l.png')).convert('RGB'); Rr = Image.open(shot).convert('RGB').resize((960, 540))
        cv = Image.new('RGB', (1600, 540), 'white'); cv.paste(L, (0, 0)); cv.paste(Rr, (640, 0))
        ImageDraw.Draw(cv).text((650, 8), 'WH live (HUD off)  vframe %d  damage dealt %.0f' % (r['f'], hp0 - r['hp2']), fill=(255, 255, 0))
        cv.save(os.path.join(tmp, 'f%05d.png' % n)); n += 1
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(tmp, 'f%05d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', OUT], check=True)
# contact sheet every 8th frame for looking
fr = sorted(f for f in os.listdir(tmp) if f.startswith('f'))[::8][:24]
if fr:
    W = 4; H = (len(fr) + W - 1) // W; sheet = Image.new('RGB', (W * 800, H * 270), 'white')
    for i, f in enumerate(fr): sheet.paste(Image.open(os.path.join(tmp, f)).resize((800, 270)), ((i % W) * 800, (i // W) * 270))
    sheet.save(OUT.replace('.mp4', '-sheet.jpg'), quality=80)
print(OUT, n, 'frames')
