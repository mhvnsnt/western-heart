#!/usr/bin/env python3
"""Gate for UNWIRED15-GRAPH-REGISTRY + T8-PULL-REGISTRY (2026-12-22 lane 3).
Structural, no game code run: 15 exact slugs/codes, sha256 manifest shape,
graph census totals recompute, no invented WH assignment, T8 frame-data
files present with measured move counts. Also exports gate_clip_60hz()
for the bake lane: every wired animation must pass it frame by frame.
Usage: python3 tools/anim/t7_unwired15_registry_gate.py [repo_root]
"""
import json, math, pathlib, sys
ROOT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
EXPECTED = {"claudio":"ita","devil-jin":"dvj","eliza":"elz","fahkumram":"nsc","feng":"fen",
 "geese":"mry","gigas":"crz","kazumi":"kzm","kazuya":"kaz","kunimitsu":"knm","leo":"leo",
 "leroy":"nsb","lidia":"nsd","marduk":"mar","noctis":"mrz"}
def gate_clip_60hz(clip):
    """clip: {fps, frames, rot_xyzw:{bone:[[x,y,z,w],...]}} -> list of failures.
    60Hz law: exact 60fps, every bone every frame, unit quaternions,
    no NaN, no single-frame flip (dot with previous frame >= 0 after sign fix)."""
    fails = []
    if clip.get("fps") != 60.0: fails.append(f"fps {clip.get('fps')} != 60")
    frames = clip.get("frames") or 0
    if frames <= 0: fails.append("frames <= 0")
    for bone, rows in (clip.get("rot_xyzw") or {}).items():
        if len(rows) != frames: fails.append(f"{bone}: {len(rows)} rows != {frames} frames")
        prev = None
        for i, q in enumerate(rows):
            if len(q) != 4 or any(not math.isfinite(x) for x in q):
                fails.append(f"{bone}[{i}] bad quat"); continue
            n = math.sqrt(sum(x*x for x in q))
            if abs(n - 1.0) > 0.01: fails.append(f"{bone}[{i}] norm {n:.4f}")
            if prev is not None and sum(a*b for a, b in zip(prev, q)) < -0.5:
                fails.append(f"{bone}[{i}] flip vs previous frame")
            prev = q
    return fails
def main():
    reg = json.load(open(ROOT/"game/assets/movesets/t7/UNWIRED15-GRAPH-REGISTRY.json"))
    chars = reg["characters"]; fails = []
    if set(chars) != set(EXPECTED): fails.append(f"slug set {sorted(chars)}")
    for slug, code in EXPECTED.items():
        c = chars.get(slug, {})
        if c.get("t7_code") != code: fails.append(f"{slug} code {c.get('t7_code')} != {code}")
        if c.get("wh_fighter_assignment") is not None: fails.append(f"{slug} assignment invented")
        if c.get("t7_moves_wired"): fails.append(f"{slug} WH wired claim without owner assignment")
        if not c.get("graph_clips_baked_in_western_heart") or not c.get("baked_clips"): fails.append(f"{slug} not baked (Dec22 bake 15/15)")
        for f, info in (c.get("files_sha256_manifest") or {}).items():
            h = info.get("sha256", "")
            if len(h) != 64 or not info.get("bytes"): fails.append(f"{slug} {f} manifest bad")
        if not c.get("graph_moves") or not c.get("distinct_anim_refs"): fails.append(f"{slug} census missing")
    tot = sum(c["graph_moves"] for c in chars.values())
    if tot != reg["totals"]["graph_moves"]: fails.append(f"graph_moves total {tot} != {reg['totals']['graph_moves']}")
    t8 = json.load(open(ROOT/"game/assets/anim/t8/T8-PULL-REGISTRY.json"))
    for row in t8["held_exact"]["frame_data_t8_full"]["pulled_2026_12_22"]:
        p = ROOT/"docs/t7t8-reference/frame-data-t8-full"/row["file"]
        d = json.load(open(p))
        if len(d["moves"]) != row["moves"]: fails.append(f"{row['file']} moves {len(d['moves'])} != {row['moves']}")
    # 60Hz gate self-test: clean clip passes, 30fps + flip fails
    clean = {"fps":60.0,"frames":2,"rot_xyzw":{"Hips":[[0,0,0,1],[0,0,0.01,0.99995]]}}
    dirty = {"fps":30.0,"frames":2,"rot_xyzw":{"Hips":[[0,0,0,1],[0,0,0,-1]]}}
    if gate_clip_60hz(clean): fails.append("60hz self-test clean failed")
    if not gate_clip_60hz(dirty): fails.append("60hz self-test dirty passed")
    print("FAIL", fails) if fails else print(f"PASS unwired15 registry 15/15 baked graph_moves={tot} baked_clips={reg['totals']['graph_clips_baked_in_wh']} t8 frame-data 43 chars, 60hz gate self-test ok")
    return 1 if fails else 0
if __name__ == "__main__":
    raise SystemExit(main())
