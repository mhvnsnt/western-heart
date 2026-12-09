# Synced chain side-by-side MP4 (2026-12-04): LEFT = King T7 stick mocap (FK of the clip frames the WH fighters are
# playing, side view; solid orange thrower / blue receiver) with WH joints dashed on top; RIGHT = WH live side camera
# (HUD off) at the same virtual frame. Re-anchored at each link (origin = receiver root at the link's first frame,
# both T7 and WH), so each link is compared from the same start. Title: link motion, presses, damage so far.
# usage: make_chain_video.py probe.json kingdir out.mp4 "title" [stills.jpg]
import json, sys, os, subprocess, tempfile, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import compare as C
probe, KD, out, title = sys.argv[1:5]; sheet = sys.argv[5] if len(sys.argv) > 5 else None
d = json.load(open(probe)); rows = d['rows']; hp0 = d['idle']['p2']['hp']; shots_dir = os.path.dirname(probe)
cache = {}
def clip(k):
    if k not in cache: cache[k] = json.load(open(os.path.join(KD, 'throws', k + '.json')))
    return cache[k]
def cur(clips):
    best = None
    for nm, t, w in clips:
        if 'rotsm' in nm and (best is None or w > best[2]): best = (nm.split('t7throw_pantera_')[1].split('@')[0], t, w)
    return best
tmp = tempfile.mkdtemp(prefix='csbs_'); n = 0; anchor = None; lastpair = None; stills = []
for r in rows:
    if 'shot' not in r: continue
    a, b = cur(r['p1']['clips']), cur(r['p2']['clips'])
    shot = probe.replace('.json', '-%d.png' % r['shot'])
    if not os.path.exists(shot): continue
    L = None
    if a and b:
        A, B = clip(a[0]), clip(b[0]); fa, fb = int(round(a[1] * 60)), int(round(b[1] * 60))
        if (a[0], b[0]) != lastpair:
            lastpair = (a[0], b[0]); anchor = (np.array(B['root_t'][min(fb, len(B['root_t']) - 1)]), r['p2']['x'], r['p2']['z'])
            stills.append((r, shot, a[0], b[0]))
        o, ax0, az0 = anchor
        def t7(cl, f):
            p = C.fk(cl, f); rt = np.array(cl['root_t'][min(f, len(cl['root_t']) - 1)]); h = p['Hips']
            return {k: np.array([rt[0] - o[0] + (v[2] - h[2]), v[1], rt[2] - o[2] + (v[0] - h[0])]) for k, v in p.items()}
        def wh(bn): return {k: (lambda v: None if v is None else np.array([v[0] - ax0, v[1], -(v[2] - az0)]))(C.wh_j(bn, k)) for k in C.JOINTS}
        Ta, Tb, Wa, Wb = t7(A, fa), t7(B, fb), wh(r['p1']['bones']), wh(r['p2']['bones'])
        xs = [P[k][0] for P in (Ta, Tb) for k in ('Hips', 'Head')]; mid = (min(xs) + max(xs)) / 2; half = max(1.6, (max(xs) - min(xs)) / 2 + 0.6)
        fig = plt.figure(figsize=(6.4, 5.4), dpi=100); ax = fig.add_axes([0.06, 0.06, 0.92, 0.80])
        for P, col, ls, lw in ((Ta, '#ff8c1a', '-', 3), (Tb, '#2b7bff', '-', 3), (Wa, '#ff2020', '--', 1.6), (Wb, '#00d0d0', '--', 1.6)):
            for u, v in C.BONES:
                if P.get(u) is not None and P.get(v) is not None: ax.plot([P[u][0], P[v][0]], [P[u][1], P[v][1]], color=col, ls=ls, lw=lw)
        ax.axhline(0, color='#888', lw=1); ax.set_xlim(mid - half, mid + half); ax.set_ylim(-0.05, max(2.3, half * 1.4)); ax.set_aspect('equal'); ax.tick_params(labelsize=6)
        L = '%s\n%s / %s  T7 f%d   damage so far %.0f\nsolid: King T7 mocap  dashed: WH joints' % (title, r.get('motion') or a[0], b[0], fa, hp0 - r['p2']['hp'])
        ax.set_title(L, fontsize=8); fig.savefig(os.path.join(tmp, 'l.png')); plt.close(fig)
        Lim = Image.open(os.path.join(tmp, 'l.png')).convert('RGB')
    else:
        if n == 0: continue
        Lim = Image.open(os.path.join(tmp, 'l.png')).convert('RGB')
    R = Image.open(shot).convert('RGB').resize((960, 540))
    cv = Image.new('RGB', (1600, 540), 'white'); cv.paste(Lim, (0, 0)); cv.paste(R, (640, 0)); cv.save(os.path.join(tmp, 'f%05d.png' % n)); n += 1
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(tmp, 'f%05d.png'), '-vf', 'scale=1280:-2',
                '-c:v', 'libx264', '-crf', '30', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], check=True)
print(out, n, 'frames', os.path.getsize(out), 'bytes, links', [s[2] for s in stills])
if sheet:
    # HUD-off stills: for each link, the WH shot ~20 frames into the link (or the last one available)
    pick = []
    for i, (r0, shot0, ak, bk) in enumerate(stills):
        idx = rows.index(r0); cand = [r for r in rows[idx:idx + 21] if 'shot' in r]; r1 = cand[-1]
        pick.append((probe.replace('.json', '-%d.png' % r1['shot']), '%d. %s / %s  dmg %.0f' % (i + 1, r1.get('motion') or ak, bk, hp0 - r1['p2']['hp'])))
    cols = 3; rws = (len(pick) + cols - 1) // cols; W, H = 640, 360
    sh = Image.new('RGB', (cols * W, rws * (H + 30)), 'white'); from PIL import ImageDraw; dr = ImageDraw.Draw(sh)
    for i, (p, lab) in enumerate(pick):
        x, y = (i % cols) * W, (i // cols) * (H + 30); sh.paste(Image.open(p).convert('RGB').resize((W, H)), (x, y + 30)); dr.text((x + 8, y + 8), lab, fill='black')
    sh.save(sheet, quality=85); print(sheet, len(pick), 'stills')
