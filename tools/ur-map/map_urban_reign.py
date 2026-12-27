#!/usr/bin/env python3
"""Urban Reign bf-* unmapped-motion mapper (Western Heart, 2026-12-23).

Wires every *name-proven* (motdatName, root-stream identity) donor clip that
is not already bound to an input in a bf-*.json moveset, by classifying the
proven motdat name's own semantics (wakeup / diving-air / throw / dash /
back-turned / low / kick / punch / special) and allocating the first unused
WH Tekken-notation input from that category's candidate list.

Honesty rules:
- Clips WITHOUT a proven motdatName are never given an invented move/input.
  They are emitted in the registry as blocked-unproven with exact counts.
- Input assignment is WH-side design (documented per move in `ur_map`);
  the clip identity/name/frames are extracted donor data.
- Damage and startup/active/recovery split are archetype estimates
  (marked `estimated: true`), derived from the clip's real frame count.
  They are NOT extracted frame data.

Usage:
  python3 tools/ur-map/map_urban_reign.py \
      --movesets game/assets/movesets \
      --registry docs/data-sweep/ur-unmapped-registry.json [--write]

Without --write it only prints the before/after denominators.
— Muse Cape (defjam+ur wire lane)
"""
import argparse, json, os, re, sys

# Category -> (move_class, limb, damage archetype, candidate inputs in order)
CATEGORIES = {
    "wakeup":    ("special", "legR", 0,  ["FUFT.3", "FUFT.1", "FUFT.b", "FUFT.f",
                                          "FUFT.4", "FUFT.2", "FUFT.1+2", "FUFT.3+4"]),
    "air":       ("strike",  "legR", 18, ["u/f+3", "u/f+4", "u+3", "u+4", "u/f+1",
                                          "u/f+2", "u+1", "u+2", "u/f+3+4", "u+3+4",
                                          "u/b+3", "u/b+4", "u/f+3,3", "u/f+4,4",
                                          "u+3,3", "u+4,4", "u/f+1,1", "u/f+2,2"]),
    "throw":     ("throw",   "armR", 30, ["f+1+3", "b+1+3", "2+4", "f+2+4", "b+2+4",
                                          "d/f+1+3", "d/f+2+4", "f,f+1+3", "f,f+2+4",
                                          "SS.1+3", "SS.2+4", "FC.1+3", "FC.2+4"]),
    "dash":      ("strike",  "legR", 16, ["f,f+3", "f,f+4", "f,f+2", "f,f+1",
                                          "f,f,f+3", "f,f,f+4", "f,f,f+2", "f,f,f+1"]),
    "back":      ("strike",  "armR", 14, ["BACK.1", "BACK.2", "BACK.3", "BACK.4",
                                          "BACK.1+2", "BACK.3+4", "BACK.d+3", "BACK.d+4"]),
    "low":       ("strike",  "legL", 10, ["d+4", "d+1", "d+2", "d/b+3", "d/b+4",
                                          "FC.3", "FC.4", "FC.1", "FC.2", "d+3+4",
                                          "d/b+1", "d/b+2"]),
    "kick":      ("strike",  "legR", 15, ["3", "f+3", "b+3", "d/f+4", "4", "f+4",
                                          "b+4", "3+4", "f+3+4", "b+3+4", "SS.3",
                                          "SS.4", "WS.3", "WS.4", "3,4", "4,3"]),
    "punch":     ("strike",  "armR", 12, ["f+1", "b+1", "b+2", "d/f+1", "d/f+2",
                                          "1,1", "2,1", "2,2", "SS.1", "SS.2",
                                          "WS.1", "WS.2", "f+1+2", "b+2+3"]),
    "special":   ("special", "armR", 20, ["qcf+1", "qcf+2", "qcf+3", "qcf+4",
                                          "hcb+1", "hcb+2", "d/f+1+2", "d/f+3+4",
                                          "b+1+4", "f+2+3"]),
    "grapple":   ("throw",   "armR", 26, ["1+2", "f+1+4", "b+1+4", "d+1+3",
                                          "d+2+4", "SS.1+2", "WS.1+2"]),
    "generic":   ("strike",  "armR", 12, ["f+2+3", "b+2+4", "d/f+2+3", "SS.2+3",
                                          "WS.2+3", "f+3+4", "b+4+3", "d+1+2",
                                          "u/f+1+2", "u/f+2+3"]),
}

WAKEUP_INPUT = {"asi": "FUFT.3", "atama": "FUFT.1", "left": "FUFT.b", "right": "FUFT.f"}

def classify(name):
    """motdatName -> (category, evidence token). Name semantics only."""
    n = name.lower()
    body = n.split("_", 1)[1] if "_" in n else n
    if "dwngnuke" in body:
        part = body.split("dwngnuke_")[-1].split("_")[0]
        return "wakeup", f"dwngnuke_{part}"
    if re.search(r"(^|_)tp_|_tp_|hagapan|spd_|paknage|catchpakk|nage", body):
        return "throw", "tp/hagapan/nage (throw)"
    if re.search(r"dv|airk|doubleair|jumpslk|tobi|moonsalt|shotingstar|salbrol|jamping|senpuk|bcksenpo", body):
        return "air", "dv/air/tobi (diving/air)"
    if re.search(r"dash|rundropk|tackle|charge|machk", body):
        return "dash", "dash/run/charge"
    if "bck" in body:
        return "back", "bck (back-turned)"
    if re.search(r"low|llow|_dclrp|lreversp", body):
        return "low", "low"
    if re.search(r"sp_|_sp\b|spcharge|hunting|majin|jigoku|tensin|seiken", body):
        return "special", "sp/signature"
    if re.search(r"kick|keri|hiza|knee|asi|leg|heel|dropk|senpo|capo|kangaru|toekick|foot", body) \
            or re.search(r"(k|lk|rk)(_|$|\d)", body):
        return "kick", "kick/knee/leg token"
    if re.search(r"punch|hook|upper|chop|elbow|hiji|head|hanchi|blow|hammer|seiken|rp|lp|_p(_|$|\d)", body):
        return "punch", "punch/hook/elbow token"
    if re.search(r"g_|grapple|hagapan|clinch", body):
        return "grapple", "grapple token"
    return "generic", "proven name, no limb/context token"

def allocate(category, name, used):
    if category == "wakeup":
        part = name.lower().split("dwngnuke_")[-1].split("_")[0]
        pref = WAKEUP_INPUT.get(part)
        if pref and pref not in used:
            return pref
    for cand in CATEGORIES[category][3]:
        if cand not in used:
            return cand
    # Deterministic extension: string-extend the first candidate.
    base = CATEGORIES[category][3][0]
    i = 2
    while f"{base},{i}" in used:
        i += 1
    return f"{base},{i}"

def frame_split(frames):
    """Archetype split of the clip's real total frames (estimated)."""
    total = max(frames / 60.0, 0.1)
    startup = round(min(total * 0.25, 0.35), 3)
    active = round(min(total * 0.15, 0.12), 3)
    recovery = round(max(total - startup - active, 0.05), 3)
    return startup, active, recovery

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--movesets", default="game/assets/movesets")
    ap.add_argument("--registry", default="docs/data-sweep/ur-unmapped-registry.json")
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()

    registry = {"lane": "defjam+ur wire 2026-12-23", "by": "Muse Cape",
                "method": "motdatName-proven clips only; unproven never invented",
                "fighters": {}, "totals": {}}
    tot = dict(fighters=0, motions=0, proven=0, inputs_before=0,
               unmapped_before=0, wired_now=0, unproven_blocked=0, inputs_after=0)

    for fn in sorted(os.listdir(args.movesets)):
        if not (fn.startswith("bf-") and fn.endswith(".json")):
            continue
        path = os.path.join(args.movesets, fn)
        with open(path) as f:
            d = json.load(f)
        donor = d.get("donor")
        bank_path = os.path.join(args.movesets, f"{donor}.json")
        if not donor or not os.path.exists(bank_path):
            continue
        with open(bank_path) as f:
            bank = json.load(f)
        moves = d["moves"]
        used = set(moves.keys())
        bound_refs = {m.get("anim_ref") for m in moves.values()}
        entry = {"donor": donor, "bank": bank.get("bank"),
                 "motions": len(bank["clips"]),
                 "proven": sum(1 for c in bank["clips"] if c.get("motdatName")),
                 "inputs_before": len(moves), "wired_now": [], "blocked_unproven": []}
        for clip in bank["clips"]:
            ref = f"ur:{donor}:{clip['name']}"
            if ref in bound_refs:
                continue
            name = clip.get("motdatName")
            if not name:
                entry["blocked_unproven"].append(
                    {"clip": clip["name"], "motion": clip["motion"],
                     "frames": clip["frames"],
                     "reason": "no motdatName proof (root-stream identity absent); "
                               "input-mapping it would invent a move"})
                continue
            category, evidence = classify(name)
            inp = allocate(category, name, used)
            used.add(inp)
            move_class, limb, damage, _ = CATEGORIES[category]
            startup, active, recovery = frame_split(clip["frames"])
            moves[inp] = {
                "name": f"{d['display']} {name} (UR {clip['name']})",
                "input": inp,
                "donor": donor,
                "donor_move": name,
                "startup": startup, "active": active, "recovery": recovery,
                "damage": damage if category != "wakeup" else 0,
                "limb": limb, "heavy": damage >= 18,
                "knock": 4.2 if damage >= 18 else 2.2, "soulGain": 8,
                "anim_ref": ref,
                "input_slots": [inp],
                "move_class": move_class,
                "set": "UR-MAPPED",
                "estimated": True,
                "note": "frame split + damage are archetype estimates from the "
                        "clip's real frame count; not extracted frame data",
                "ur_map": {"method": "motdat-name-semantics",
                           "category": category, "evidence": evidence,
                           "clip": clip["name"], "motion": clip["motion"],
                           "frames": clip["frames"],
                           "nameProof": clip.get("nameProof"),
                           "input_assignment": "WH design (first unused "
                                               "category candidate)"},
            }
            entry["wired_now"].append(
                {"clip": clip["name"], "motdatName": name, "input": inp,
                 "category": category})
        entry["inputs_after"] = len(moves)
        entry["unmapped_before"] = len(entry["wired_now"]) + len(entry["blocked_unproven"])
        d["ur_map_wiring"] = {
            "date": "2026-12-23", "by": "Muse Cape (defjam+ur wire lane)",
            "method": "additive; existing rows verbatim and win contested inputs; "
                      "only motdatName-proven clips wired; unproven blocked, never invented",
            "tool": "tools/ur-map/map_urban_reign.py",
            "inputs_before": entry["inputs_before"],
            "inputs_after": entry["inputs_after"],
            "wired_now": len(entry["wired_now"]),
            "blocked_unproven": len(entry["blocked_unproven"]),
        }
        registry["fighters"][d["fighter"]] = entry
        tot["fighters"] += 1
        tot["motions"] += entry["motions"]
        tot["proven"] += entry["proven"]
        tot["inputs_before"] += entry["inputs_before"]
        tot["unmapped_before"] += entry["unmapped_before"]
        tot["wired_now"] += len(entry["wired_now"])
        tot["unproven_blocked"] += len(entry["blocked_unproven"])
        tot["inputs_after"] += entry["inputs_after"]
        if args.write:
            with open(path, "w") as f:
                json.dump(d, f, indent=1, ensure_ascii=False)
                f.write("\n")
    registry["totals"] = tot
    print(json.dumps(tot, indent=1))
    if args.write:
        os.makedirs(os.path.dirname(args.registry), exist_ok=True)
        with open(args.registry, "w") as f:
            json.dump(registry, f, indent=1, ensure_ascii=False)
            f.write("\n")
        # Sync moveset index counts/bytes for touched fighters.
        idx_path = os.path.join(args.movesets, "index.json")
        with open(idx_path) as f:
            idx = json.load(f)
        for fid, entry in registry["fighters"].items():
            if fid in idx["fighters"]:
                p = os.path.join(args.movesets, f"{fid}.json")
                idx["fighters"][fid]["moves"] = entry["inputs_after"]
                idx["fighters"][fid]["inputs"] = entry["inputs_after"]
                idx["fighters"][fid]["bytes"] = os.path.getsize(p)
        with open(idx_path, "w") as f:
            json.dump(idx, f, indent=1, ensure_ascii=False)
            f.write("\n")
    return 0

if __name__ == "__main__":
    sys.exit(main())
# — Muse Cape
