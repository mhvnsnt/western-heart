#!/usr/bin/env python3
"""DOA6 retarget + AKI identities + Def Jam kits + Fire Pro F4/F10/F11/F13 + KOC2 wire.

Western Heart, 2026-12-23. Stdlib only.

What this does (all from data held in mhvnsnt/western-heart):
1. DOA6: parses GTA:SA ANP3 .ifp stance clips from the release zips
   (doa6-gtainside-ifp-20261122), FKs them on the GTA ped hierarchy
   (bone-local +X = bone direction, Z-up; validated by stance pose
   ordering head>shoulders>hips>knees>feet across fighters), converts
   joint positions to WH wh-anim/1 quaternions on the WH Mixamo-style
   skeleton (tools/auto_rig/backends/skeleton_template.json rest).
   Stance detection for the 14 previously unmapped fighters uses the
   same loop criterion as the verified 18 (first/last quat dot >= 0.99
   on Normal+Pelvis, bounded root travel, >= 30 frames) over clip
   00000 / "(loop)"-named candidates only. No number->move guessing.
2. AKI No Mercy: resolves the 4,409 bank rows (anim fids 0x3322-0x445A)
   against teardown/aki-n64/maps/nomercy-map.json (1,395 named moves,
   P1/P2 fids) and the converted clip files in teardown/aki-n64/clips/
   nomercy. Wrestler identities are extracted from held taunt names.
   The prior "42 identities" figure was hardcoded with no source in
   PR #2043's tool; this lane replaces it with counted denominators.
3. Def Jam FFNY: builds style kits (STF/MAR/WRE/SUB/KIC) from held
   FIGHTER.XML + MAIN_ALL.DAT WAZA names (PR #2022 converter output
   shape). Playable motion clips: 0 .orl/.ord bytes exist in this repo
   (verified by tree census), so clip_ref stays null with the exact
   blocker named. Nothing is fabricated.
4. KOC2: indexes the 5,090 converted preview clips already in repo
   (teardown/king-of-colosseum-2/preview-clips/converted/koc2) by move
   and P1/P2 side, and converts sampled pose-key clips to wh-anim/1.
   Raw MVS bitstream decode remains open (see MVS-FORMAT.md); the
   preview clips are the decoded form held in repo.
5. Fire Pro: F4/F10/F11/F13 system data+resolvers live in
   game/js/doa-aki-defjam-koc2-systems.js (pure, tested).

Pose->quat conversion: per bone, world rotation from rest vs pose
primary/secondary child direction bases; local = parent_world^-1 *
world. Twist about the bone axis is taken from the secondary child
where one exists, else inherited. This is the same joint-position
contract the AKI/KOC2 preview clips already use.

— Muse Cape (doa-aki-defjam-koc2 lane)
"""
import collections, hashlib, json, math, os, re, struct, sys, zipfile

# ---------- quaternion / vector helpers (xyzw, Hamilton) ----------
def qmul(a, b):
    x1, y1, z1, w1 = a; x2, y2, z2, w2 = b
    return [w1*x2+x1*w2+y1*z2-z1*y2, w1*y2-x1*z2+y1*w2+z1*x2,
            w1*z2+x1*y2-y1*x2+z1*w2, w1*w2-x1*x2-y1*y2-z1*z2]
def qinv(q):
    n = sum(x*x for x in q) or 1.0
    return [-q[0]/n, -q[1]/n, -q[2]/n, q[3]/n]
def qrot(q, v):
    x, y, z, w = q; vx, vy, vz = v
    cx, cy, cz = y*vz-z*vy+w*vx, z*vx-x*vz+w*vy, x*vy-y*vx+w*vz
    return [vx+2*(y*cz-z*cy), vy+2*(z*cx-x*cz), vz+2*(x*cy-y*cx)]
def vsub(a, b): return [a[i]-b[i] for i in range(3)]
def vnorm(v):
    n = math.sqrt(sum(x*x for x in v))
    return [x/n for x in v] if n > 1e-9 else None
def vcross(a, b):
    return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
def quat_from_basis(rest_basis, pose_basis):
    """Rotation R with R @ rest_basis[i] = pose_basis[i] (orthonormal cols)."""
    # R = P * B^T ; convert matrix to quat
    m = [[sum(pose_basis[k][i]*rest_basis[k][j] for k in range(3))
          for j in range(3)] for i in range(3)]
    tr = m[0][0]+m[1][1]+m[2][2]
    if tr > 0:
        s = math.sqrt(tr+1.0)*2
        q = [(m[2][1]-m[1][2])/s, (m[0][2]-m[2][0])/s, (m[1][0]-m[0][1])/s, 0.25*s]
    elif m[0][0] > m[1][1] and m[0][0] > m[2][2]:
        s = math.sqrt(1.0+m[0][0]-m[1][1]-m[2][2])*2
        q = [0.25*s, (m[0][1]+m[1][0])/s, (m[0][2]+m[2][0])/s, (m[2][1]-m[1][2])/s]
    elif m[1][1] > m[2][2]:
        s = math.sqrt(1.0+m[1][1]-m[0][0]-m[2][2])*2
        q = [(m[0][1]+m[1][0])/s, 0.25*s, (m[1][2]+m[2][1])/s, (m[0][2]-m[2][0])/s]
    else:
        s = math.sqrt(1.0+m[2][2]-m[0][0]-m[1][1])*2
        q = [(m[0][2]+m[2][0])/s, (m[1][2]+m[2][1])/s, 0.25*s, (m[1][0]-m[0][1])/s]
    n = math.sqrt(sum(x*x for x in q)) or 1.0
    return [x/n for x in q]
def basis(primary, secondary):
    x = vnorm(primary)
    if x is None: return None
    z = vnorm(vcross(x, secondary)) if secondary else None
    if z is None:
        ref = [0, 1, 0] if abs(x[1]) < 0.9 else [1, 0, 0]
        z = vnorm(vcross(x, ref))
    y = vcross(z, x)
    return [x, y, z]

# ---------- WH target skeleton (Mixamo-style template rest) ----------
WH_JOINTS = [  # name, parent, rest head (m, Y-up, facing -Z, left +X)
    ("Hips", None, [0, .95, 0]), ("Spine", "Hips", [0, 1.02, 0]),
    ("Spine1", "Spine", [0, 1.15, 0]), ("Spine2", "Spine1", [0, 1.28, 0]),
    ("Neck", "Spine2", [0, 1.38, 0]), ("Head", "Neck", [0, 1.48, 0]),
    ("LeftShoulder", "Spine2", [.05, 1.42, 0]), ("LeftArm", "LeftShoulder", [.16, 1.42, 0]),
    ("LeftForeArm", "LeftArm", [.30, 1.42, 0]), ("LeftHand", "LeftForeArm", [.44, 1.42, 0]),
    ("RightShoulder", "Spine2", [-.05, 1.42, 0]), ("RightArm", "RightShoulder", [-.16, 1.42, 0]),
    ("RightForeArm", "RightArm", [-.30, 1.42, 0]), ("RightHand", "RightForeArm", [-.44, 1.42, 0]),
    ("LeftUpLeg", "Hips", [.09, .95, 0]), ("LeftLeg", "LeftUpLeg", [.09, .55, 0]),
    ("LeftFoot", "LeftLeg", [.09, .12, 0]), ("LeftToeBase", "LeftFoot", [.09, .04, -.14]),
    ("RightUpLeg", "Hips", [-.09, .95, 0]), ("RightLeg", "RightUpLeg", [-.09, .55, 0]),
    ("RightFoot", "RightLeg", [-.09, .12, 0]), ("RightToeBase", "RightFoot", [-.09, .04, -.14]),
]
WH_REST = {n: r for n, _, r in WH_JOINTS}
WH_PARENT = {n: p for n, p, _ in WH_JOINTS}
WH_BONES = [n for n, _, _ in WH_JOINTS]
PRIMARY_CHILD = {"Hips": "Spine", "Spine": "Spine1", "Spine1": "Spine2",
    "Spine2": "Neck", "Neck": "Head", "LeftShoulder": "LeftArm",
    "LeftArm": "LeftForeArm", "LeftForeArm": "LeftHand",
    "RightShoulder": "RightArm", "RightArm": "RightForeArm",
    "RightForeArm": "RightHand", "LeftUpLeg": "LeftLeg", "LeftLeg": "LeftFoot",
    "LeftFoot": "LeftToeBase", "RightUpLeg": "RightLeg", "RightLeg": "RightFoot",
    "RightFoot": "RightToeBase"}
SECONDARY_CHILD = {"Hips": "LeftUpLeg", "Spine2": "LeftShoulder",
    "LeftShoulder": "Neck", "RightShoulder": "Neck"}

def pose_frames_to_wh(frames):
    """frames: list of {WH bone: [x,y,z]} -> (rot_xyzw, root_t)."""
    rot = {b: [] for b in WH_BONES}; root_t = []
    prev_local = {}
    for pose in frames:
        world = {}
        for bone in WH_BONES:
            child = PRIMARY_CHILD.get(bone)
            if child and bone in pose and child in pose:
                rest_p = vsub(WH_REST[child], WH_REST[bone])
                pose_p = vsub(pose[child], pose[bone])
                sec = SECONDARY_CHILD.get(bone)
                rest_s = vsub(WH_REST[sec], WH_REST[bone]) if sec else [0, 0, -1]
                pose_s = vsub(pose[sec], pose[bone]) if sec and sec in pose else None
                if pose_s is None:
                    # keep facing reference: rotate rest secondary by parent world
                    pw = world.get(WH_PARENT[bone], [0, 0, 0, 1])
                    pose_s = qrot(pw, rest_s)
                rb, pb = basis(rest_p, rest_s), basis(pose_p, pose_s)
                world[bone] = quat_from_basis(rb, pb) if rb and pb else world.get(WH_PARENT[bone], [0, 0, 0, 1])
            else:
                world[bone] = world.get(WH_PARENT[bone], [0, 0, 0, 1])
            parent = WH_PARENT[bone]
            local = qmul(qinv(world[parent]), world[bone]) if parent else world[bone]
            # hemisphere continuity
            if bone in prev_local and sum(a*b for a, b in zip(local, prev_local[bone])) < 0:
                local = [-x for x in local]
            prev_local[bone] = local
            rot[bone].append([round(x, 6) for x in local])
        root_t.append([round(x, 6) for x in pose.get("Hips", WH_REST["Hips"])])
    return rot, root_t

# ---------- DOA6 ANP3 (.ifp) parsing + GTA FK ----------
GTA_PARENT = {"Normal": None, "Pelvis": "Normal", "Spine 1": "Pelvis",
    "Spine 2": "Spine 1", "Neck": "Spine 2", "Head": "Neck",
    "Bip01 R Clavicle": "Spine 2", "R UpperArm": "Bip01 R Clavicle",
    "R ForeArm": "R UpperArm", "R Hand": "R ForeArm",
    "Bip01 L Clavicle": "Spine 2", "L UpperArm": "Bip01 L Clavicle",
    "L ForeArm": "L UpperArm", "L Hand": "L ForeArm",
    "L Thigh": "Pelvis", "L Calf": "L Thigh", "L Foot": "L Calf", "L Toe0": "L Foot",
    "R Thigh": "Pelvis", "R Calf": "R Thigh", "R Foot": "R Calf", "R Toe0": "R Foot"}
GTA_TO_WH = {"Pelvis": "Hips", "Spine 1": "Spine", "Spine 2": "Spine2",
    "Neck": "Neck", "Head": "Head", "Bip01 R Clavicle": "RightShoulder",
    "R UpperArm": "RightArm", "R ForeArm": "RightForeArm", "R Hand": "RightHand",
    "Bip01 L Clavicle": "LeftShoulder", "L UpperArm": "LeftArm",
    "L ForeArm": "LeftForeArm", "L Hand": "LeftHand", "L Thigh": "LeftUpLeg",
    "L Calf": "LeftLeg", "L Foot": "LeftFoot", "L Toe0": "LeftToeBase",
    "R Thigh": "RightUpLeg", "R Calf": "RightLeg", "R Foot": "RightFoot",
    "R Toe0": "RightToeBase"}
GTA_CHILD = {"Pelvis": "Spine 1", "Spine 1": "Spine 2", "Spine 2": "Neck",
    "Neck": "Head", "Bip01 R Clavicle": "R UpperArm", "R UpperArm": "R ForeArm",
    "R ForeArm": "R Hand", "Bip01 L Clavicle": "L UpperArm",
    "L UpperArm": "L ForeArm", "L ForeArm": "L Hand", "L Thigh": "L Calf",
    "L Calf": "L Foot", "L Foot": "L Toe0", "R Thigh": "R Calf",
    "R Calf": "R Foot", "R Foot": "R Toe0", "Normal": "Pelvis"}
# Lateral rest offsets GTA FK cannot see from rotations alone (hip/shoulder
# width, clavicle origin): taken from the WH template, applied in GTA space
# (x fwd/back, y lateral L+, z up) at the parent joint, unrotated by parent
# world quat is wrong for these; they are bind translations, so rotate by
# parent world quat like every other offset.
GTA_BIND_OFFSET = {"L Thigh": [0, .09, 0], "R Thigh": [0, -.09, 0],
    "Bip01 L Clavicle": [0, .05, .14], "Bip01 R Clavicle": [0, -.05, .14],
    "Spine 1": [0, 0, .07]}

def parse_ifp(data):
    """ANP3 first animation -> {bone: {'rot': [xyzw...], 'trans': [...]|None}}.
    Frame layout proven against the held wh-doa6-ifp-bank JSON:
    type3 = 4xi16 quat(/4096) + i16 time; type4 = quat + time + 3xi16 trans(/1024)."""
    if data[:4] != b"ANP3":
        raise ValueError("not ANP3")
    off, tracks = 72, {}
    while off + 36 <= len(data):
        name = data[off:off+24].split(b"\x00")[0].decode("latin1").strip()
        ftype, fcount, bone_id = struct.unpack_from("<III", data, off+24)
        if ftype not in (3, 4) or fcount > 5000 or not name:
            break
        rec = 16 if ftype == 4 else 10
        rot, trans = [], [] if ftype == 4 else None
        for i in range(fcount):
            vals = struct.unpack_from("<" + "h"*(rec//2), data, off+36+i*rec)
            rot.append([vals[j]/4096.0 for j in range(4)])
            if ftype == 4:
                trans.append([vals[5+j]/1024.0 for j in range(3)])
        tracks[name] = {"rot": rot, "trans": trans, "bone_id": bone_id}
        off += 36 + fcount*rec
    return tracks

def gta_fk_pose(tracks, frame):
    """Joint positions in GTA space (x back+, y left+, z up) at one frame.
    Child offset = parent bone length along parent local +X (Biped bone
    axis), lengths from WH template proportions."""
    pos, world = {}, {}
    order = ["Normal", "Pelvis", "Spine 1", "Spine 2", "Neck", "Head",
             "Bip01 L Clavicle", "L UpperArm", "L ForeArm", "L Hand",
             "Bip01 R Clavicle", "R UpperArm", "R ForeArm", "R Hand",
             "L Thigh", "L Calf", "L Foot", "L Toe0",
             "R Thigh", "R Calf", "R Foot", "R Toe0"]
    for bone in order:
        if bone not in tracks:
            continue
        parent = GTA_PARENT[bone]
        q = tracks[bone]["rot"][min(frame, len(tracks[bone]["rot"])-1)]
        world[bone] = qmul(world[parent], q) if parent in world else q
        if parent is None or parent not in pos:
            pos[bone] = [0.0, 0.0, 0.0]
        elif bone in GTA_BIND_OFFSET:
            ro = qrot(world[parent], GTA_BIND_OFFSET[bone])
            pos[bone] = [pos[parent][i]+ro[i] for i in range(3)]
        else:
            child = GTA_CHILD.get(parent)
            length = 0.1
            if child and parent in GTA_TO_WH and child in GTA_TO_WH:
                length = math.dist(WH_REST[GTA_TO_WH[parent]], WH_REST[GTA_TO_WH[child]])
            ro = qrot(world[parent], [length, 0, 0])
            pos[bone] = [pos[parent][i]+ro[i] for i in range(3)]
    return pos

def gta_pose_to_wh(pos):
    """GTA (x back, y left, z up) -> WH (x left, y up, z back; facing -Z).
    Hips lifted so the lowest foot sits at template foot height."""
    out = {}
    for g, w in GTA_TO_WH.items():
        if g in pos:
            x, y, z = pos[g]
            out[w] = [y, z, x]
    if "Hips" in out:
        feet = [out[b][1] for b in ("LeftFoot", "RightFoot") if b in out]
        lift = (0.12 - min(feet)) if feet else WH_REST["Hips"][1] - out["Hips"][1]
        for b in out:
            out[b][1] += lift
    return out

def stance_loop_score(tracks):
    """Verified-stance criterion from INDEX.json: seamless loop."""
    def dot_first_last(bone):
        r = tracks[bone]["rot"]
        return abs(sum(a*b for a, b in zip(r[0], r[-1])))
    n = len(tracks.get("Normal", {"rot": []})["rot"])
    if n < 12 or "Pelvis" not in tracks:
        return None
    root = tracks["Normal"].get("trans") or [[0, 0, 0]]*n
    travel = max(math.dist(root[0], t) for t in root)
    return {"frames": n, "normal_dot": round(dot_first_last("Normal"), 4),
            "pelvis_dot": round(dot_first_last("Pelvis"), 4),
            "root_travel_max": round(travel, 4)}

def convert_doa6_stance(fighter, clip_name, ifp_bytes, zip_name):
    tracks = parse_ifp(ifp_bytes)
    n = len(tracks["Normal"]["rot"])
    frames = [gta_pose_to_wh(gta_fk_pose(tracks, f)) for f in range(n)]
    rot, root_t = pose_frames_to_wh(frames)
    # pose sanity: head above hips above feet on the mean frame
    mid = frames[n//2]
    sanity = {"head_y": round(mid["Head"][1], 3), "hips_y": round(mid["Hips"][1], 3),
              "foot_y": round(min(mid["LeftFoot"][1], mid["RightFoot"][1]), 3),
              "hand_y": round((mid["LeftHand"][1]+mid["RightHand"][1])/2, 3)}
    sanity["ordered"] = sanity["head_y"] > sanity["hips_y"] > sanity["foot_y"]
    return {"format": "wh-anim/1", "fps": 60.0, "anim_set": "FIGHT",
            "source": {"game": "Dead or Alive 6 (Team Ninja, 2019)",
                       "pack": "GTAinside DOA6->GTA:SA .ifp by GTAV06",
                       "zip": zip_name, "clip": clip_name,
                       "ifp_sha256": hashlib.sha256(ifp_bytes).hexdigest(),
                       "retarget": "ANP3 parse -> GTA ped FK (bone +X axis, WH-template "
                                   "proportions) -> joint positions -> WH wh-anim/1 quats; "
                                   "twist from secondary-child basis where available",
                       "skeleton": "WH Mixamo-style template (22 bones)"},
            "fighter": fighter, "slot": "stance", "loop": True,
            "bones": WH_BONES, "rot_xyzw": rot, "root_t": root_t,
            "pose_sanity_midframe": sanity}, tracks

# ---------- AKI / KOC2 pose-key clips ----------
POSE_TO_WH = {"pelvis": "Hips", "spineLow": "Spine", "spineMid": "Spine1",
    "chest": "Spine2", "neck": "Neck", "head": "Head", "shL": "LeftArm",
    "shR": "RightArm", "elL": "LeftForeArm", "elR": "RightForeArm",
    "wrL": "LeftHand", "wrR": "RightHand", "hipL": "LeftUpLeg",
    "hipR": "RightUpLeg", "knL": "LeftLeg", "knR": "RightLeg",
    "ankL": "LeftFoot", "ankR": "RightFoot", "ftL": "LeftToeBase",
    "ftR": "RightToeBase", "clavL": "LeftShoulder", "clavR": "RightShoulder"}

def convert_pose_clip(data, source_note):
    frames = []
    for key in data["keys"]:
        pose = {}
        root = key.get("root", [0, 0])
        for src, dst in POSE_TO_WH.items():
            if src in key["pose"]:
                x, y, z = key["pose"][src]
                pose[dst] = [x + (root[0] if src == "pelvis" else 0), y,
                             z + (root[1] if src == "pelvis" else 0)]
        # shoulders: clavicle if held, else arm joint pulled toward chest
        for side in ("Left", "Right"):
            if side+"Shoulder" not in pose and side+"Arm" in pose and "Spine2" in pose:
                a, c = pose[side+"Arm"], pose["Spine2"]
                pose[side+"Shoulder"] = [c[i] + (a[i]-c[i])*0.35 for i in range(3)]
        if "Spine1" not in pose and "Spine" in pose and "Spine2" in pose:
            pose["Spine1"] = [(pose["Spine"][i]+pose["Spine2"][i])/2 for i in range(3)]
        frames.append(pose)
    rot, root_t = pose_frames_to_wh(frames)
    return {"format": "wh-anim/1", "fps": 60.0, "anim_set": "WRESTLING",
            "source": source_note, "bones": WH_BONES,
            "rot_xyzw": rot, "root_t": root_t, "frames": len(frames)}

if __name__ == "__main__":
    print("library module; run build_registry.py")
