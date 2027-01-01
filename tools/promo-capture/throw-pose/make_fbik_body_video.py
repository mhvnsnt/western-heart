# STEP7 proof (2026-12-09, Pantera full-body pose match on strikes / strings / stances), from
# tools/promo-capture/pantera-fbik-pose-probe.mjs runs:
#  - side-by-side MP4: LEFT = the T7 pose at Pantera's proportions (the solver's targets: King T7 FK of the frame the mixer
#    plays, T7 bone directions at the rig's bone lengths, on the rig's hips; solid orange) with Pantera's posed joints dashed
#    on top (no fitting: both are in the same world frame); RIGHT = the live side camera at the same virtual frame.
#  - per-joint overlay PNG at the frame of the largest mixer-pose error (before) with the same frame after the solve.
#  - metrics JSON: per frame, per joint error after (and before, from the FBIK=0 'measure' run, same targets).
# usage: make_fbik_body_video.py after.json before.json|- out_prefix "title"
import json, sys, os, subprocess, tempfile, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from PIL import Image
after, before, pre, title = sys.argv[1:5]
A = json.load(open(after)); B = json.load(open(before)) if before != '-' else None
LEG = ('UpLeg', 'Leg', 'Foot')
BONES = [('Hips', 'Spine'), ('Spine', 'Chest'), ('Chest', 'Neck'), ('Neck', 'Head'), ('Chest', 'LeftArm'), ('LeftArm', 'LeftForeArm'), ('LeftForeArm', 'LeftHand'),
         ('Chest', 'RightArm'), ('RightArm', 'RightForeArm'), ('RightForeArm', 'RightHand'), ('Hips', 'LeftUpLeg'), ('LeftUpLeg', 'LeftLeg'), ('LeftLeg', 'LeftFoot'),
         ('Hips', 'RightUpLeg'), ('RightUpLeg', 'RightLeg'), ('RightLeg', 'RightFoot')]
ALIAS = {'Chest': ['Chest', 'Spine2'], 'Spine': ['Spine', 'Spine1']}
def J(bones, n):
    for k in ALIAS.get(n, [n]):
        if k in bones: return np.array(bones[k])
    return None
def draw(ax, T, bones, ttl):
    for p, q in BONES:
        if p in T and q in T: ax.plot([T[p][0], T[q][0]], [T[p][1], T[q][1]], '-', color='#e67e22', lw=3)
        a, b = J(bones, p), J(bones, q)
        if a is not None and b is not None: ax.plot([a[0], b[0]], [a[1], b[1]], '--', color='#222', lw=1.4)
    m = T['Hips'][0]; ax.set_xlim(m - 1.3, m + 1.3); ax.set_ylim(-0.05, 2.4); ax.set_aspect('equal'); ax.axhline(A['rows'][0]['p1']['gy'], color='#888', lw=1)
    ax.tick_params(labelsize=6); ax.set_title(ttl, fontsize=7)
per = []; shots = os.path.dirname(after); tmp = tempfile.mkdtemp(prefix='fbb_'); n = 0
for r in A['rows']:
    fb = r['p1'].get('fbik')
    if not fb: continue
    e = fb['err']; up = max([v for k, v in e.items() if not any(x in k for x in LEG)] or [0])
    per.append({'f': r['f'], 'clip': fb['clip'].split('@')[0], 't7_frame': fb['f'], 'w': fb['w'], 'max_m': fb['max'], 'upper_max_m': round(up, 4), 'per_joint_m': e, 'feet': fb.get('feet'), 'hips_dy': fb.get('hips_dy')})
    if 'shot' not in r: continue
    shot = os.path.join(shots, os.path.basename(after).replace('.json', '-%d.png' % r['shot']))
    if not os.path.exists(shot): continue
    fig = plt.figure(figsize=(6.4, 5.4), dpi=100); ax = fig.add_axes([0.06, 0.06, 0.92, 0.80])
    k = max(e, key=e.get)
    draw(ax, fb['targets'], r['p1']['bones'], '%s  T7 %s frame %d (w %.2f)  worst joint %.3f m (%s), upper body %.3f m\nsolid orange: King T7 pose at Pantera proportions   dashed: Pantera (same world frame, no fit)' % (title, fb['clip'].split('@')[0].replace('t7_pantera_', ''), fb['f'], fb['w'], e[k], k, up))
    fig.savefig(os.path.join(tmp, 'l.png')); plt.close(fig)
    L = Image.open(os.path.join(tmp, 'l.png')).convert('RGB'); R = Image.open(shot).convert('RGB').resize((960, 540))
    cv = Image.new('RGB', (1600, 540), 'white'); cv.paste(L, (0, 0)); cv.paste(R, (640, 0)); cv.save(os.path.join(tmp, 'f%05d.png' % n)); n += 1
if n: subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(tmp, 'f%05d.png'), '-vf', 'scale=1280:-2', '-c:v', 'libx264', '-crf', '28',
                      '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', pre + '-t7-vs-wh.mp4'], check=True)
full = [p for p in per if p['w'] >= 0.999]
summ = {'input': A['input'], 'frames': len(per), 'full_weight_frames': len(full), 'damage': A['total'],
        'after': {'worst_m': max([p['max_m'] for p in full] or [0]), 'upper_worst_m': max([p['upper_max_m'] for p in full] or [0]),
                  'mean_of_frame_worst_m': round(float(np.mean([p['max_m'] for p in full])) if full else 0, 4)}}
if B:
    bf = [r for r in B['rows'] if r['p1'].get('fbik') and r['p1']['fbik']['w'] >= 0.999]
    summ['before'] = {'worst_m': max([r['p1']['fbik']['max'] for r in bf] or [0]), 'mean_of_frame_worst_m': round(float(np.mean([r['p1']['fbik']['max'] for r in bf])) if bf else 0, 4), 'damage': B['total']}
    # overlay: the before frame with the largest error, and the after frame on the same clip + T7 frame
    if bf:
        rb = max(bf, key=lambda r: r['p1']['fbik']['max']); fbb = rb['p1']['fbik']
        ra = min([r for r in A['rows'] if r['p1'].get('fbik') and r['p1']['fbik']['clip'] == fbb['clip']] or [None], key=lambda r: abs(r['p1']['fbik']['f'] - fbb['f']) if r else 0)
        fig, axs = plt.subplots(1, 3, figsize=(15, 5.4), dpi=90, gridspec_kw={'width_ratios': [1, 1, 1.1]})
        draw(axs[0], fbb['targets'], rb['p1']['bones'], 'BEFORE (mixer pose)  T7 frame %d  worst %.3f m' % (fbb['f'], fbb['max']))
        if ra: draw(axs[1], ra['p1']['fbik']['targets'], ra['p1']['bones'], 'AFTER (full-body solve + foot contacts)  T7 frame %d  worst %.3f m' % (ra['p1']['fbik']['f'], ra['p1']['fbik']['max']))
        js = list(fbb['err'].keys()); y = np.arange(len(js))
        axs[2].barh(y - 0.2, [fbb['err'][j] for j in js], 0.4, label='before', color='#c0392b')
        if ra: axs[2].barh(y + 0.2, [ra['p1']['fbik']['err'].get(j, 0) for j in js], 0.4, label='after', color='#27ae60')
        axs[2].axvline(0.03, color='#555', ls=':', lw=1); axs[2].set_yticks(y); axs[2].set_yticklabels(js, fontsize=7); axs[2].set_xlabel('per-joint error to the T7 pose (m); dotted = 3 cm', fontsize=7); axs[2].legend(fontsize=7)
        fig.suptitle('%s — per-joint overlay (%s)' % (title, fbb['clip'].split('@')[0].replace('t7_pantera_', '')), fontsize=9)
        fig.savefig(pre + '-overlay.png'); plt.close(fig)
if not B:
    # after-only overlay: the full-weight frame with the largest error, skeletons + per-joint bars
    af = [r for r in A['rows'] if r['p1'].get('fbik') and r['p1']['fbik']['w'] >= 0.999]
    if af:
        ra = max(af, key=lambda r: r['p1']['fbik']['max']); fa = ra['p1']['fbik']
        fig, axs = plt.subplots(1, 2, figsize=(11, 5.4), dpi=90, gridspec_kw={'width_ratios': [1, 1.1]})
        draw(axs[0], fa['targets'], ra['p1']['bones'], 'AFTER (full-body solve + foot contacts)  T7 frame %d  worst %.3f m' % (fa['f'], fa['max']))
        js = list(fa['err'].keys()); y = np.arange(len(js))
        axs[1].barh(y, [fa['err'][j] for j in js], 0.5, label='after', color='#27ae60')
        axs[1].axvline(0.03, color='#555', ls=':', lw=1); axs[1].set_yticks(y); axs[1].set_yticklabels(js, fontsize=7); axs[1].set_xlabel('per-joint error to the T7 pose (m); dotted = 3 cm', fontsize=7); axs[1].legend(fontsize=7)
        fig.suptitle('%s - per-joint overlay, worst frame (%s)' % (title, fa['clip'].split('@')[0].replace('t7_pantera_', '')), fontsize=9)
        fig.savefig(pre + '-overlay.png'); plt.close(fig)
summ['per_frame'] = per
json.dump(summ, open(pre + '.metrics.json', 'w'), indent=1)
print(pre, n, 'frames', {k: v for k, v in summ.items() if k in ('after', 'before', 'damage')})
