#!/usr/bin/env python3
"""Cape Jones rigging -> Western Heart, adapted (not copied) from cape-jones.

Sources (cape-jones repo, main):
  tools/rigging/joint_detect.py   - cross-section slice + cluster joint detection
  tools/rigging/blenrig_fit.py    - BlenRig guide fitting to measured joints
  tools/rigging/blenrig_warp.py   - EDIT-mode rest warp via nearest guide
  tools/rigging/weight_cage.py    - procedural zone weights (stretch/locked, max 4)

Adaptations for Western Heart, and why each was needed:
  * Pure stdlib (no bpy, no numpy). The CJ originals are Blender scripts that
    open .blend files and read /tmp/cj_verts.npy / /tmp/cj_joints.json. This
    version runs with plain `python3` so it can be tested and wired without a
    Blender session. The Blender step (import a WH GLB, add a BlenRig biped,
    apply the fitted guides, bind the cage) is still owed and is documented
    in README.md -- it is NOT claimed here.
  * Coordinates: CJ works Z-up, faces -Y, feet at z=0. WH uses the
    Mixamo-style template (tools/auto_rig/backends/skeleton_template.json):
    Y-up, faces -Z. detect_joints() keeps CJ space (Z-up) because it works
    on a mesh in CJ convention; fit_blenrig_guides() works in WH space
    (Y-up). The conversion CJ->WH is (x, z, y): CJ forward -Y becomes WH
    forward -Z, CJ up Z becomes WH up Y. Pole offsets are converted, not
    copied, so elbow poles stay behind and knee poles stay in front.
  * Absolute CJ heights (0.925 m character, waist hard-coded at 0.56 m) are
    replaced by height fractions, so the detector works on WH-scale
    characters instead of only on Cape Jones himself.
  * Cage weights: CJ's zone engine (LOCKED bones snap to 1.0, stretch bones
    get 1/d^2 falloff, max 4 influences) is kept exactly in spirit; the
    per-vertex loop is stdlib instead of numpy.

Usage:
  python3 tools/retarget/cape-rigging/cape_rig.py --help
  python3 tools/retarget/cape-rigging/tests/test_cape_rig.py
"""
import argparse, json, math, sys

# ------------------------------------------------------------------ vectors
def vadd(a, b): return (a[0]+b[0], a[1]+b[1], a[2]+b[2])
def vsub(a, b): return (a[0]-b[0], a[1]-b[1], a[2]-b[2])
def vscale(a, s): return (a[0]*s, a[1]*s, a[2]*s)
def vdot(a, b): return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]
def vcross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def vlen(a): return math.sqrt(vdot(a, a))
def vnorm(a):
    l = vlen(a)
    return (0.0, 0.0, 0.0) if l < 1e-12 else vscale(a, 1.0/l)
def vdist(a, b): return vlen(vsub(a, b))

def cj_to_wh(p):
    """CJ (x, y, z) Z-up -> WH (x, y, z) Y-up. See module docstring."""
    return (p[0], p[2], p[1])

# -------------------------------------------------------------- quaternions
# Quaternions are (w, x, y, z) tuples.
def qmul(a, b):
    aw, ax, ay, az = a; bw, bx, by, bz = b
    return (aw*bw-ax*bx-ay*by-az*bz, aw*bx+ax*bw+ay*bz-az*by,
            aw*by-ax*bz+ay*bw+az*bx, aw*bz+ax*by-ay*bx+az*bw)
def qnorm(q):
    l = math.sqrt(sum(c*c for c in q))
    return tuple(c/l for c in q) if l > 1e-12 else (1.0, 0.0, 0.0, 0.0)
def qrot_diff(a, b):
    """Shortest-arc quaternion rotating unit vector a onto unit vector b."""
    a, b = vnorm(a), vnorm(b)
    d = max(-1.0, min(1.0, vdot(a, b)))
    if d > 0.999999: return (1.0, 0.0, 0.0, 0.0)
    if d < -0.999999:
        axis = (1.0, 0.0, 0.0) if abs(a[0]) < 0.9 else (0.0, 1.0, 0.0)
        axis = vnorm(vsub(axis, vscale(a, vdot(axis, a))))
        return (0.0, axis[0], axis[1], axis[2])
    c = vcross(a, b)
    return qnorm((1.0+d, c[0], c[1], c[2]))
def qapply(q, v):
    """Rotate vector v by unit quaternion q."""
    qv = (0.0, v[0], v[1], v[2])
    qc = (q[0], -q[1], -q[2], -q[3])
    r = qmul(qmul(q, qv), qc)
    return (r[1], r[2], r[3])

# ------------------------------------------------- 1. joint detection (CJ)
def _slice_clusters(verts_at_z, dz_cell=0.012, min_n=8):
    """Grid-cell clustering of one horizontal slice, CJ slice_clusters logic.

    verts_at_z: points whose z is within the slice band. Returns clusters
    {centre (x, y), radius (90th percentile), n} with >= min_n points.
    """
    cells = {}
    for p in verts_at_z:
        cells.setdefault((math.floor(p[0]/dz_cell), math.floor(p[1]/dz_cell)), []).append(p)
    parent = {c: c for c in cells}
    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]; a = parent[a]
        return a
    for c in cells:
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                n = (c[0]+dx, c[1]+dy)
                if n in cells:
                    ra, rb = find(c), find(n)
                    if ra != rb: parent[ra] = rb
    groups = {}
    for c, pts in cells.items(): groups.setdefault(find(c), []).extend(pts)
    out = []
    for pts in groups.values():
        if len(pts) >= min_n:
            cx = sum(p[0] for p in pts)/len(pts); cy = sum(p[1] for p in pts)/len(pts)
            ds = sorted(vlen((p[0]-cx, p[1]-cy, 0.0)) for p in pts)
            r = ds[int(0.9*(len(ds)-1))]
            out.append({'x': cx, 'y': cy, 'r': float(r), 'n': len(pts)})
    return out

def _smooth_arg(vals, zs, win=3, mode='min'):
    k = [1.0/win]*win
    sm = []
    for i in range(len(vals)):
        lo, hi = max(0, i-win//2), min(len(vals), i+win//2+1)
        sm.append(sum(vals[lo:hi])/(hi-lo))
    i = sm.index(min(sm)) if mode == 'min' else sm.index(max(sm))
    return zs[i]

def detect_joints(verts, step=0.01, cell=0.012, min_n=8):
    """Detect leg/torso joints from a T-pose mesh point cloud (CJ Z-up space).

    Returns a dict of CJ-space joint positions. Heights are fractions of the
    character height H (max z), not CJ's hard-coded 0.925 m values.
    """
    if not verts: raise ValueError("no verts")
    H = max(p[2] for p in verts)
    # Bucket verts by z once (CJ rescans the whole array per slice; same
    # result, far less work on a synthetic / dense mesh).
    buckets = {}
    for p in verts: buckets.setdefault(round(p[2]/step), []).append(p)
    def clusters_at(zc, dz=0.005):
        pts = []
        for k, v in buckets.items():
            if abs(k*step - zc) < dz + step/2: pts.extend(v)
        return _slice_clusters(pts, cell, min_n)
    prof = []
    z = 0.0
    while z <= H + 1e-9:
        prof.append((z, clusters_at(z))); z += step
    def at(zc):
        for zz, cl in prof:
            if abs(zz-zc) < step*0.51: return cl
        return []
    # ---- legs: exactly two clusters, |y| small, 0.015 < |x| < 0.20
    leg_prof = []
    for zz, cl in prof:
        if zz > 0.56*H or zz < 0.01: continue
        legs = [c for c in cl if abs(c['y']) < 0.09 and 0.015 < abs(c['x']) < 0.20]
        if len(legs) == 2:
            legs.sort(key=lambda c: c['x'])
            R, L = legs[0], legs[1]  # x<0 is R, x>0 is L (CJ convention)
            leg_prof.append((zz, L['x'], L['r'], R['x'], R['r'], L['y'], R['y']))
    if len(leg_prof) < 5: raise ValueError("leg profile too short: %d rows" % len(leg_prof))
    J = {}
    crotch_z = max(r[0] for r in leg_prof)
    J['crotch_z'] = float(crotch_z)
    J['hip_z'] = float(crotch_z + 0.035)
    top = max(leg_prof, key=lambda r: r[0])
    J['hip_L'] = [float(top[1]), float(top[5]), J['hip_z']]
    J['hip_R'] = [float(top[3]), float(top[6]), J['hip_z']]
    for side, (xi, ri, yi) in {'L': (1, 2, 5), 'R': (3, 4, 6)}.items():
        zs = [r[0] for r in leg_prof]; rs = [r[ri] for r in leg_prof]
        thigh = [i for i, zz in enumerate(zs) if 0.32*H < zz < 0.50*H]
        calf = [i for i, zz in enumerate(zs) if 0.06*H < zz < 0.24*H]
        zt = zs[max(thigh, key=lambda i: rs[i])]; zc = zs[max(calf, key=lambda i: rs[i])]
        band = [i for i, zz in enumerate(zs) if zc <= zz <= zt]
        zk = zs[min(band, key=lambda i: rs[i])]; i = zs.index(zk)
        J[f'knee_{side}'] = [float(leg_prof[i][xi]), float(leg_prof[i][yi]), float(zk)]
        low = [i for i, zz in enumerate(zs) if zz < 0.11*H]
        za = zs[min(low, key=lambda i: rs[i])]; i = zs.index(za)
        J[f'ankle_{side}'] = [float(leg_prof[i][xi]), float(leg_prof[i][yi]), float(za)]
    # ---- feet: lowest, most-forward / most-back points near each ankle
    for side in ('L', 'R'):
        ax, az = J[f'ankle_{side}'][0], J[f'ankle_{side}'][2]
        f = [p for p in verts if p[2] < az + 0.02 and abs(p[0]-ax) < 0.07]
        if not f: raise ValueError("no foot verts for " + side)
        J[f'toe_{side}'] = [float(ax), float(min(p[1] for p in f)), float(min(p[2] for p in f) + 0.012)]
        J[f'heel_{side}'] = [float(ax), float(max(p[1] for p in f)), float(min(p[2] for p in f) + 0.012)]
    # ---- torso: widest cluster in the chest band, waist at hip/chest midpoint
    def torso_width(zc):
        big = [c for c in at(zc) if abs(c['x']) < 0.16 and abs(c['y']) < 0.16]
        return (max(big, key=lambda c: c['n'])['r']*2) if big else 0.0
    zs_c = [0.65*H + i*step for i in range(int(0.15*H/step))]
    widths_c = [torso_width(zz) for zz in zs_c]
    J['chest_z'] = float(_smooth_arg(widths_c, zs_c, mode='max'))
    J['waist_z'] = float((J['hip_z'] + J['chest_z'])/2)
    J['neck_z'] = float(J['chest_z'] + 0.18*H)
    J['chin_z'] = float(J['chest_z'] + 0.24*H)
    J['head_top'] = [0.0, 0.0, float(H)]
    return J

# ------------------------------------------- 2. BlenRig guide fit (CJ fit)
def fit_blenrig_guides(wh):
    """Build BlenRig-style guide targets from WH skeleton joints (WH Y-up).

    wh: {joint_name: (head, tail)} for the WH 52 template joints.
    Returns {guide_name: (head, tail)}. This is the CJ blenrig_fit.py target
    table (torso chain, per-side limbs, poles, fingers) with the up axis
    moved from Z to Y and the joint sources switched from CJ's measured
    joints.json to WH template joints. A guide's head/tail are points, not
    bone lengths: the WH target keeps its own rest lengths (see warp).
    """
    def head(n): return wh[n][0]
    def tail(n): return wh[n][1]
    hip_y = head('Hips')[1]
    waist_y = head('Spine')[1]
    chest_y = head('Spine2')[1]
    neck_y = head('Neck')[1]
    chin_y = head('Head')[1]
    top_y = tail('Head')[1]
    T = {}
    T['master_torso_str'] = ((0.0, hip_y-0.02, 0.0), (0.0, chest_y, 0.0))
    T['pelvis_str'] = ((0.0, hip_y-0.04, 0.0), (0.0, hip_y+0.03, 0.0))
    T['spine_ctrl_1_str'] = ((0.0, waist_y-0.07, 0.0), (0.0, waist_y+0.01, 0.0))
    T['spine_ctrl_2_str'] = ((0.0, waist_y+0.01, 0.0), (0.0, (waist_y+chest_y)/2, 0.0))
    T['spine_ctrl_3_str'] = ((0.0, (waist_y+chest_y)/2, 0.0), (0.0, chest_y, 0.0))
    T['spine_ctrl_4_str'] = ((0.0, chest_y-0.02, 0.0), (0.0, chest_y+0.05, 0.0))
    T['neck_ctrl_2_str'] = ((0.0, neck_y-0.03, -0.01), (0.0, neck_y+0.005, -0.015))
    T['neck_ctrl_3_str'] = ((0.0, neck_y+0.005, -0.015), (0.0, neck_y+0.035, -0.02))
    T['neck_ctrl_4_str'] = ((0.0, neck_y+0.035, -0.02), (0.0, chin_y, -0.02))
    T['head_str'] = ((0.0, chin_y, -0.02), (0.0, top_y, -0.02))
    for side, wh_side in (('L', 'Left'), ('R', 'Right')):
        sh, el, wr = head(wh_side+'Shoulder'), head(wh_side+'Arm'), head(wh_side+'ForeArm')
        # In the WH template, a limb joint's head is the previous bone's tail.
        el = tail(wh_side+'Arm'); wr = tail(wh_side+'ForeArm'); tip = tail(wh_side+'Hand')
        hip, knee, ank, toe = head(wh_side+'UpLeg'), tail(wh_side+'UpLeg'), tail(wh_side+'Leg'), tail(wh_side+'Foot')
        heel = (ank[0], 0.02, ank[2] + 0.06)  # behind the ankle: WH forward is -Z, so heel is +Z
        T[f'clavi_str_{side}'] = ((0.0, neck_y, -0.01), sh)
        T[f'shoulder_str_{side}'] = (sh, el)
        T[f'elbow_str_{side}'] = (el, wr)
        T[f'wrist_str_{side}'] = (wr, tip)
        T[f'hand_str_{side}'] = (wr, tip)
        # CJ pole offsets converted CJ->WH: elbow pole behind (CJ +Y -> WH +Z),
        # knee pole in front (CJ -Y -> WH -Z), small down/up offsets swap axes.
        T[f'elbow_pole_str_{side}'] = (vadd(el, (0.0, -0.02, 0.24)), vadd(el, (0.0, -0.02, 0.30)))
        T[f'pelvis_str_{side}'] = (hip, knee)
        T[f'knee_str_{side}'] = (knee, ank)
        T[f'ankle_str_{side}'] = (ank, toe)
        T[f'foot_str_{side}'] = (ank, toe)
        T[f'toe_str_1_{side}'] = (toe, vadd(toe, (0.0, -0.004, -0.028)))
        T[f'toe_str_2_{side}'] = (vadd(toe, (0.0, -0.004, -0.028)), vadd(toe, (0.0, -0.006, -0.052)))
        T[f'sole_str_{side}'] = (heel, toe)
        T[f'knee_pole_str_{side}'] = (vadd(knee, (0.0, 0.02, -0.24)), vadd(knee, (0.0, 0.02, -0.30)))
        # Fingers: CJ builds 4x5 + thumbx4 segments along the measured finger
        # direction. WH has 3 segments per finger; use the WH finger chain
        # direction and the WH hand length so guides land on WH fingers.
        palm = head(wh_side+'Hand')
        fdir = vnorm(vsub(tip, palm))
        perp = vnorm(vcross(fdir, (0.0, 1.0, 0.0))) if vlen(vcross(fdir, (0.0, 1.0, 0.0))) > 1e-6 else (1.0, 0.0, 0.0)
        flen = max(0.035, vdist(tip, palm))
        seg = flen/5
        for fi, fn in enumerate(['ind', 'mid', 'ring', 'lit']):
            base = vadd(vadd(palm, vscale(fdir, 0.008)), vscale(perp, -0.018 + fi*0.012))
            for sg in range(1, 6):
                h = vadd(base, vscale(fdir, (sg-1)*seg))
                T[f'fing_{fn}_str_{sg}_{side}'] = (h, vadd(h, vscale(fdir, seg)))
        th = head(wh_side+'HandThumb1')
        tdir = vnorm(vadd(vscale(fdir, 0.6), (0.0, -0.45, -0.55)))
        tseg = flen*0.8/4
        for sg in range(1, 5):
            h = vadd(th, vscale(tdir, (sg-1)*tseg))
            T[f'fing_thumb_str_{sg}_{side}'] = (h, vadd(h, vscale(tdir, tseg)))
    return T

# ------------------------------------------------ 3. rest warp (CJ warp)
def warp_bones(bones, guide_rest, guide_targets):
    """Warp a rest skeleton so its guides land on fitted targets (CJ warp).

    bones: {name: (head, tail)}. guide_rest: {guide: (head, tail)} in the
    un-fitted rest pose. guide_targets: {guide: (head, tail)} fitted.
    Each guide gets a similarity transform (rotate + uniform scale +
    translate) from its rest segment to its target segment; every other
    bone endpoint is warped by its nearest guide's transform (by rest
    head position). Guide bones land exactly on their targets.
    """
    xforms = {}; rests = {}
    for name, (H, Tl) in guide_targets.items():
        if name not in guide_rest: continue
        h0, t0 = guide_rest[name]
        d0, d = vsub(t0, h0), vsub(Tl, H)
        L0, L = vlen(d0), vlen(d)
        if L0 < 1e-12 or L < 1e-12: continue
        q = qrot_diff(d0, d); s = L/L0
        def make_xform(H=H, h0=h0, q=q, s=s):
            def f(p):
                return vadd(H, qapply(q, vscale(vsub(p, h0), s)))
            return f
        xforms[name] = make_xform(); rests[name] = h0
    out = {}
    for name, (h, t) in bones.items():
        if name in xforms:
            out[name] = guide_targets[name]; continue
        if not xforms: out[name] = (h, t); continue
        nh = min(rests, key=lambda n: vdist(rests[n], h))
        nt = min(rests, key=lambda n: vdist(rests[n], t))
        out[name] = (xforms[nh](h), xforms[nt](t))
    return out

# ------------------------------------------- 4. cage weights (CJ cage)
def point_segment_dist(p, a, b):
    ab = vsub(b, a); denom = vdot(ab, ab) + 1e-12
    t = max(0.0, min(1.0, vdot(vsub(p, a), ab)/denom))
    return vdist(p, vadd(a, vscale(ab, t)))

def cage_weights(bones, verts, locked, max_influences=4):
    """Procedural zone weights, CJ weight_cage.py method, stdlib version.

    bones: {name: (head, tail)}. locked: set of bone names that are rigid
    (hands, feet, head, chest in CJ): if the nearest bone is locked, that
    vertex gets weight 1.0 on it. Otherwise 1/d^2 over the nearest
    max_influences bones, normalised to sum 1.0.
    Returns [{bone: weight, ...} per vertex].
    """
    names = list(bones.keys()); out = []
    for p in verts:
        dlist = sorted((point_segment_dist(p, bones[n][0], bones[n][1]), n) for n in names)
        top = dlist[:max_influences]
        if top[0][1] in locked:
            out.append({top[0][1]: 1.0})
        else:
            ws = [1.0/(d*d + 1e-6) for d, _ in top]; s = sum(ws)
            out.append({n: w/s for (_, n), w in zip(top, ws)})
    return out

def main(argv=None):
    p = argparse.ArgumentParser(description="Cape Jones rigging -> WH (pure-python core)")
    p.add_argument("--map", default=None, help="cape_rig_map.json (printed, not required)")
    p.add_argument("--demo", action="store_true", help="run a tiny synthetic demo and print counts")
    a = p.parse_args(argv)
    if a.map:
        m = json.load(open(a.map))
        print("map format:", m.get("format"))
        print("guides:", len(m.get("guides", {})))
        print("wh target bones:", len(m.get("wh_target_bones", [])))
        print("unmapped (toon-only):", m.get("unmapped", {}).get("cj_only", []))
    if a.demo:
        wh = {'Hips': ((0, 0.95, 0), (0, 1.02, 0)), 'Spine': ((0, 1.02, 0), (0, 1.15, 0)),
              'Spine1': ((0, 1.15, 0), (0, 1.28, 0)), 'Spine2': ((0, 1.28, 0), (0, 1.38, 0)),
              'Neck': ((0, 1.38, 0), (0, 1.48, 0)), 'Head': ((0, 1.48, 0), (0, 1.68, 0))}
        for side, s in (('L', 'Left'), ('R', 'Right')):
            sgn = 1 if side == 'L' else -1
            wh[s+'Shoulder'] = ((sgn*0.05, 1.42, 0), (sgn*0.16, 1.42, 0))
            wh[s+'Arm'] = ((sgn*0.16, 1.42, 0), (sgn*0.30, 1.42, 0))
            wh[s+'ForeArm'] = ((sgn*0.30, 1.42, 0), (sgn*0.44, 1.42, 0))
            wh[s+'Hand'] = ((sgn*0.44, 1.42, 0), (sgn*0.52, 1.42, 0))
            wh[s+'HandThumb1'] = ((sgn*0.46, 1.42, -0.06), (sgn*0.49, 1.42, -0.06))
            wh[s+'UpLeg'] = ((sgn*0.09, 0.95, 0), (sgn*0.09, 0.55, 0))
            wh[s+'Leg'] = ((sgn*0.09, 0.55, 0), (sgn*0.09, 0.12, 0))
            wh[s+'Foot'] = ((sgn*0.09, 0.12, 0), (sgn*0.09, 0.04, -0.14))
        guides = fit_blenrig_guides(wh)
        print("guides fitted:", len(guides))
        print("master_torso_str:", guides['master_torso_str'])
    return 0

if __name__ == "__main__":
    sys.exit(main())
