#!/usr/bin/env python3
"""Build DOA/AKI/DefJam/KOC2 registry + converted clips. See convert_lane.py.

Usage: build_registry.py --doa6-zips DIR --held DIR --out-root DIR
  held/ contains: doa.json wrestling.json doa6-index.json nomercy-map.json
  aki-clips.txt koc2-clips.txt defjam-waza.json defjam-fighters.json
  defjam-motion-index.json kc2firemvs.csv samples/*.json
— Muse Cape (doa-aki-defjam-koc2 lane)
"""
import argparse, collections, json, os, re, sys, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from convert_lane import (convert_doa6_stance, convert_pose_clip, parse_ifp,
                          stance_loop_score)

def load(p):
    with open(p) as f: return json.load(f)
def dump(obj, p):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w") as f: json.dump(obj, f, separators=(",", ":"))

def doa6(zips_dir, held, out):
    idx = load(os.path.join(held, "doa6-index.json"))
    results, unmapped = {}, []
    for fighter, info in sorted(idx["per_fighter"].items()):
        zip_name = info["bank_file"].replace(".json", ".zip")
        zip_path = os.path.join(zips_dir, zip_name)
        entry = {"clips_held": info["clips"], "stance_before": info["stance_clip"]}
        if not os.path.exists(zip_path):
            entry["status"] = "zip-not-downloaded"; results[fighter] = entry; continue
        with zipfile.ZipFile(zip_path) as zf:
            names = [n for n in zf.namelist() if n.lower().endswith(".ifp")]
            entry["ifp_files_in_zip"] = len(names)
            candidates = []
            if info["stance_clip"]:
                candidates = [info["stance_clip"] + ".ifp"]
            else:
                candidates = [n for n in names
                              if re.search(r"00000|\(loop\)", n)]
            best = None
            for cand in candidates:
                if cand not in names:
                    # stance_clip key may omit dir prefix variants; match suffix
                    match = [n for n in names if n.endswith(cand.split("/")[-1])]
                    if not match: continue
                    cand = match[0]
                try:
                    tracks = parse_ifp(zf.read(cand))
                except Exception as e:
                    continue
                score = stance_loop_score(tracks)
                if score:
                    score["clip"] = cand[:-4]
                    if best is None or (score["normal_dot"] + score["pelvis_dot"]
                                        > best["normal_dot"] + best["pelvis_dot"]):
                        best = score
            entry["candidates_scored"] = len(candidates)
            entry["best_candidate"] = best
            ok = best and best["normal_dot"] >= 0.99 and best["pelvis_dot"] >= 0.99 \
                and best["root_travel_max"] <= 0.60
            if ok:
                clip, _ = convert_doa6_stance(
                    fighter, best["clip"], zf.read(best["clip"] + ".ifp"), zip_name)
                if not clip["pose_sanity_midframe"]["ordered"]:
                    entry.update(status="loop-candidate-rejected-not-standing",
                                 pose_sanity=clip["pose_sanity_midframe"])
                    unmapped.append(fighter)
                    results[fighter] = entry
                    continue
                fname = fighter.replace("doa6-", "").lower() + "_stance.json"
                dump(clip, os.path.join(out, "game/assets/anim/doa6-wh", fname))
                entry.update(status="stance-retargeted-wh", clip_file=fname,
                             frames=len(clip["root_t"]),
                             pose_sanity=clip["pose_sanity_midframe"],
                             newly_mapped=not bool(info["stance_clip"]))
            else:
                entry["status"] = "no-looping-stance-candidate"
                unmapped.append(fighter)
        results[fighter] = entry
    mapped = [f for f, e in results.items() if e["status"] == "stance-retargeted-wh"]
    return {"fighters": len(results), "clips_held": idx["totals"]["clips"],
            "stance_mapped_before": idx["totals"]["stance_mapped"],
            "stance_retargeted_wh": len(mapped),
            "newly_mapped": [f for f in mapped if results[f].get("newly_mapped")],
            "stance_unmapped": unmapped,
            "fight_moves_mapped": 0,
            "fight_moves_note": "numbered clips, no number->DOA-move mapping held; "
                                "only stance (00000/loop-verified) is mapped, never guessed",
            "per_fighter": results}

def doa_bank(held):
    moves = load(os.path.join(held, "doa.json"))["moves"]
    hold_dir = {"8H": "high", "4H": "mid-punch", "6H": "mid-kick", "2H": "low"}
    rows, counts = [], collections.Counter()
    for m in moves:
        inp = str(m.get("provenance", {}).get("doa_input") or "")
        if inp in hold_dir:
            kind, cls, basis = "hold", hold_dir[inp], "doa_input"
        elif m["type"] == "throw":
            kind, cls, basis = "throw", None, "type"
        else:
            level = next((l for l in ("high", "mid", "low")
                          if re.search(r"\b" + l + r"\b", m["name"].lower())), None)
            limb = m.get("limb") or ""
            strike_kind = "punch" if limb.startswith("arm") else \
                          "kick" if limb.startswith("leg") else None
            if m["type"] == "strike" and level == "mid" and strike_kind:
                kind, cls, basis = "strike", f"mid-{strike_kind}", "name+limb"
            elif m["type"] == "strike" and level in ("high", "low"):
                kind, cls, basis = "strike", level, "name"
            else:
                kind, cls, basis = m["type"], None, "unclassified"
        counts[(kind, cls)] += 1
        rows.append({"id": m["id"], "kind": kind, "hold_class": cls, "basis": basis})
    return {"bank_rows": len(moves),
            "holds": sum(v for (k, _), v in counts.items() if k == "hold"),
            "holds_by_class": {c: counts[("hold", c)] for c in hold_dir.values()},
            "strikes_classified": sum(v for (k, c), v in counts.items()
                                      if k == "strike" and c),
            "throws": counts[("throw", None)],
            "unclassified": sum(1 for r in rows if r["basis"] == "unclassified"),
            "unclassified_note": "hit_level null on 138/146 held rows; rows without "
                                 "proven level stay unclassified, never guessed",
            "rows": rows}

def aki(held, out):
    moves = load(os.path.join(held, "wrestling.json"))["moves"]
    amap = load(os.path.join(held, "nomercy-map.json"))
    clip_files = set(open(os.path.join(held, "aki-clips.txt")).read().split())
    fid_to_move = {}
    for move_id, v in amap.items():
        fid_to_move[v["p1_fid"].lower()] = (move_id, "P1", v["name"])
        if v.get("p2_fid"):
            fid_to_move[v["p2_fid"].lower()] = (move_id, "P2", v["name"])
    resolved, unresolved = 0, 0
    for m in moves:
        fid = re.search(r"anim_([0-9a-fA-F]+)\.npy", m["anim_ref"]).group(1).lower()
        if fid in fid_to_move:
            resolved += 1
        else:
            unresolved += 1
    moves_with_clips = sum(1 for mid in amap if f"{mid.replace(chr(58), chr(95))}__P1.json" in clip_files)
    p2_clips = sum(1 for mid in amap if f"{mid.replace(chr(58), chr(95))}__P2.json" in clip_files)
    taunts = [m for m in moves if "Taunt" in (m["provenance"].get("mk_category") or "")]
    identities = collections.Counter(
        re.sub(r"\s*\d+$", "", m["name"]) for m in taunts)
    identities = {k: v for k, v in identities.items()
                  if k not in ("Taunt", "NONE", "Fake Diving Attack",
                               "Flip Over Fake", "Women")}
    # convert sampled pose clips to wh-anim/1
    samples = []
    sdir = os.path.join(held, "samples")
    for fn in sorted(os.listdir(sdir)) if os.path.isdir(sdir) else []:
        if fn.startswith("aki_") and fn.endswith(".json"):
            data = load(os.path.join(sdir, fn))
            clip = convert_pose_clip(data, {
                "game": "WWF No Mercy (AKI, N64)", "clip": fn,
                "held_clip": "teardown/aki-n64/clips/nomercy/" + fn[4:],
                "retarget": "pose-key joint positions -> WH wh-anim/1 quats"})
            dump(clip, os.path.join(out, "game/assets/anim/wrestling-wh", fn))
            samples.append(fn)
    return {"bank_rows": len(moves),
            "rows_identity_resolved_by_fid": resolved,
            "rows_unresolved_anim_pool": unresolved,
            "named_moves_in_map": len(amap),
            "moves_with_converted_p1_clip": moves_with_clips,
            "p2_clips_converted": p2_clips,
            "clip_files_in_repo": len(clip_files),
            "wrestler_identities_from_held_taunt_names": len(identities),
            "identities": dict(sorted(identities.items())),
            "prior_42_note": "PR #2043 hardcoded identities_unmapped=42 with no "
                             "source; replaced by the counted denominators above. "
                             "source_character is null on all bank rows because the "
                             "pool is shared: identity lives in the fid->move map "
                             "and taunt names, not per-row character fields.",
            "sample_clips_converted_wh": samples}

def defjam(held):
    waza = load(os.path.join(held, "defjam-waza.json"))
    fighters = load(os.path.join(held, "defjam-fighters.json"))
    motion = load(os.path.join(held, "defjam-motion-index.json"))
    dbs = waza["databases"]
    named = sum(db["named_rows"] for db in dbs)
    total = sum(db["rows"] for db in dbs)
    styles = collections.Counter(f.get("style") for f in fighters["fighters"])
    return {"waza_rows": total, "waza_named": named,
            "fighters": fighters["count"], "styles": dict(styles),
            "motion_files_indexed": motion["counts"],
            "playable_clips": 0,
            "blocker": "0 .orl/.ord motion bytes exist in mhvnsnt/western-heart "
                       "(tree census of teardown/def-jam-fight-for-ny/surgical: "
                       "156 .o, 78 .ssh, 10 XML, 2 DAT, 0 .orl, 0 .ord). The "
                       "wres/blazin/base00 motion files are indexed (423/329/3) "
                       "but their bytes are not held in this repo, so no clip "
                       "can be decoded or wired from held data. WAZA move data "
                       "+ fighter/style kits are wired; clip_ref stays null.",
            "style_kits": {s: {"fighters": n, "clip_ref": None}
                           for s, n in styles.items() if s}}

def koc2(held, out):
    files = [l.strip() for l in open(os.path.join(held, "koc2-clips.txt")) if l.strip()]
    moves = collections.defaultdict(dict)
    for fn in files:
        m = re.match(r"koc2_(.+)__full__(P[12])\.json", fn)
        if m:
            moves[m.group(1)][m.group(2)] = fn
    pairs = sum(1 for v in moves.values() if len(v) == 2)
    mvs_rows = sum(1 for _ in open(os.path.join(held, "kc2firemvs.csv"))) - 1
    samples = []
    sdir = os.path.join(held, "samples")
    for fn in sorted(os.listdir(sdir)) if os.path.isdir(sdir) else []:
        if fn.startswith("koc2_") and fn.endswith(".json"):
            data = load(os.path.join(sdir, fn))
            clip = convert_pose_clip(data, {
                "game": "King of Colosseum II (Spike, PS2)", "clip": fn,
                "held_clip": "teardown/king-of-colosseum-2/preview-clips/converted/koc2/" + fn,
                "mvs_file": data.get("_koc2", {}).get("mvs_file"),
                "retarget": "pose-key joint positions -> WH wh-anim/1 quats"})
            dump(clip, os.path.join(out, "game/assets/anim/wrestling-wh", fn))
            samples.append(fn)
    return {"mvs_files_indexed": mvs_rows,
            "converted_clip_files_in_repo": len(files),
            "distinct_moves": len(moves), "p1_p2_pairs": pairs,
            "p1_only": len(moves) - pairs,
            "raw_paths_note": "prior '39,467 raw paths, 0 decoded' is stale: "
                              "16,660 MVS files are indexed in kc2firemvs.csv and "
                              "5,090 converted preview clips are already in repo. "
                              "Raw MVS bitstream decode remains open "
                              "(teardown/king-of-colosseum-2/MVS-FORMAT.md); the "
                              "converted clips are wired here by move/side.",
            "sample_clips_converted_wh": samples,
            "moves": {k: v for k, v in sorted(moves.items())}}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--doa6-zips", required=True)
    ap.add_argument("--held", required=True)
    ap.add_argument("--out-root", required=True)
    a = ap.parse_args()
    reg = {"format": "wh-doa-aki-defjam-koc2-registry/1", "date": "2026-12-23",
           "by": "Muse Cape (doa-aki-defjam-koc2 lane)",
           "doa_bank": doa_bank(a.held),
           "doa6": doa6(a.doa6_zips, a.held, a.out_root),
           "aki_no_mercy": aki(a.held, a.out_root),
           "defjam": defjam(a.held),
           "koc2": koc2(a.held, a.out_root),
           "fire_pro": {"transfers_before": "9/13 (F1,F2,F3,F5,F6,F7,F8,F9,F12)",
                        "transfers_this_lane": ["F4 sim resolver", "F10 layered-part "
                                                "scale validation", "F11 move-forge "
                                                "assembly format", "F13 ring/entrance "
                                                "data resolver"],
                        "seat": "game/js/doa-aki-defjam-koc2-systems.js (pure resolvers; "
                                "in-engine seams owned by combat/customization/stage lanes)",
                        "formulas": "exact Fire Pro rates still BLOCKED on "
                                    "Assembly-CSharp.dll + saves; mechanism only, "
                                    "WH-tuned defaults marked as such"}}
    dump(reg, os.path.join(a.out_root, "game/data/doa-aki-defjam-koc2-registry.json"))
    for k in ("doa_bank", "doa6", "aki_no_mercy", "defjam", "koc2"):
        print(k, {kk: vv for kk, vv in reg[k].items()
                  if kk not in ("rows", "per_fighter", "moves", "identities")})

if __name__ == "__main__":
    main()
