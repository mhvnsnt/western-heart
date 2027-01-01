# Synced side-by-side MP4: LEFT = King T7 stick mocap (FK of the same clip frames, side view, solid orange thrower /
# blue receiver) with the WH joints dashed on top; RIGHT = WH live side camera (HUD off) at the same virtual frame.
# usage: make_video.py probe.json shotsdir out.mp4 "title"
import json, sys, os, subprocess, tempfile, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import compare as C
probe, shots, out, title = sys.argv[1:5]
d = json.load(open(probe)); c = d['connect']; rows = d['rows']; mk = rk = None
for r in rows:
    for nm, t, w in r['p1']['clips']:
        if 'rotsm' in nm and w > 0.9: mk = nm.split('t7throw_pantera_')[1].split('@')[0]
    for nm, t, w in r['p2']['clips']:
        if 'rotsm' in nm and w > 0.9: rk = nm.split('t7throw_pantera_')[1].split('@')[0]
    if mk and rk: break
A = json.load(open(C.KD + 'throws/%s.json' % mk)); B = json.load(open(C.KD + 'throws/%s.json' % rk)); o = B['root_t'][0]
anc = [r for r in rows if r['f'] == c][0]['p2']; ax0, az0 = anc['x'], anc['z']
def t7(clip, f):
    p = C.fk(clip, f); rt = np.array(clip['root_t'][min(f, len(clip['root_t']) - 1)]); h = p['Hips']
    return {k: np.array([rt[0] - o[0] + (v[2] - h[2]), v[1], rt[2] - o[2] + (v[0] - h[0])]) for k, v in p.items()}
def wh(b): return {n: (lambda v: None if v is None else np.array([v[0] - ax0, v[1], -(v[2] - az0)]))(C.wh_j(b, n)) for n in C.JOINTS}
tmp = tempfile.mkdtemp(prefix='sbs_'); n = 0; last_f = 0
for r in rows:
    if r['f'] < c: continue
    shot = os.path.join(shots, os.path.basename(probe).replace('.json', '-%d.png' % (r['f'] - c)))
    if not os.path.exists(shot): continue
    tm = [t for nm, t, w in r['p1']['clips'] if mk in nm and w > 0.9]
    if tm: last_f = int(round(tm[0] * 60))
    elif n == 0: continue
    f = last_f
    Ta, Tb = t7(A, f), t7(B, f); Wa, Wb = wh(r['p1']['bones']), wh(r['p2']['bones'])
    xs = [P[k][0] for P in (Ta, Tb) for k in ('Hips', 'Head')]; mid = (min(xs) + max(xs)) / 2; half = max(1.6, (max(xs) - min(xs)) / 2 + 0.6)
    fig = plt.figure(figsize=(6.4, 5.4), dpi=100); a = fig.add_axes([0.06, 0.06, 0.92, 0.84])
    for P, col, ls, lw in ((Ta, '#ff8c1a', '-', 3), (Tb, '#2b7bff', '-', 3), (Wa, '#ff2020', '--', 1.6), (Wb, '#00d0d0', '--', 1.6)):
        for u, v in C.BONES:
            if P.get(u) is not None and P.get(v) is not None: a.plot([P[u][0], P[v][0]], [P[u][1], P[v][1]], color=col, ls=ls, lw=lw)
    a.axhline(0, color='#888', lw=1); a.set_xlim(mid - half, mid + half); a.set_ylim(-0.05, max(2.3, half * 2 * 540 / 590 * 0.75)); a.set_aspect('equal'); a.tick_params(labelsize=6)
    a.set_title('%s  King T7 mocap  T7 frame %d\nsolid: T7 (orange thrower, blue receiver)  dashed: WH joints' % (title, f), fontsize=8)
    fig.savefig(os.path.join(tmp, 'l.png')); plt.close(fig)
    L = Image.open(os.path.join(tmp, 'l.png')).convert('RGB'); R = Image.open(shot).convert('RGB').resize((960, 540))
    canvas = Image.new('RGB', (640 + 960, 540), 'white'); canvas.paste(L, (0, 0)); canvas.paste(R, (640, 0))
    canvas.save(os.path.join(tmp, 'f%05d.png' % n)); n += 1
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(tmp, 'f%05d.png'), '-vf', 'scale=1280:-2',
                '-c:v', 'libx264', '-crf', '30', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], check=True)
print(out, n, 'frames', os.path.getsize(out), 'bytes')
