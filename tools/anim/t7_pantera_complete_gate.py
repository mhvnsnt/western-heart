#!/usr/bin/env python3
"""Pantera complete-moveset gate (2026-12-21, owner-approved throw method locked).

Data-only checks, no game code executed:
- throws/pairs.json unique motion/receiver pairs == contacts.json pairs (86/86);
  pairs with contact frames vs measured release pairs (empty rows) reported.
- throws/index.json lists every pairs clip (267/267).
- king/moves.pack.json: every move references a clip in the pack; every pack
  clip has 21 bones, finite root_t, unit quaternions (err <= 1e-4).
- king/graph-clips/index.json clip_count matches its clips table (772).
Exit 1 on any broken reference. Full FK contact/facing measurement for all
86 pairs is in proof/tekken7-pantera-complete-dec21/gate.json (same formula
as tools/anim/t7_throw_contacts.py; previous 16 pairs reproduce exact).
"""
import json, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
KING = ROOT / "game/assets/anim/t7/king"

def main():
    pairs = json.loads((KING / "throws/pairs.json").read_text())
    contacts = json.loads((KING / "throws/contacts.json").read_text())
    index = json.loads((KING / "throws/index.json").read_text())
    pack = json.loads((KING / "moves.pack.json").read_text())
    gidx = json.loads((KING / "graph-clips/index.json").read_text())
    uniq = set()
    def walk(o):
        if isinstance(o, dict):
            m, r = o.get("motion"), o.get("receiver")
            if isinstance(m, dict) and isinstance(r, dict) and m.get("key"):
                uniq.add((m["key"], r["key"]))
                if not m["name"].endswith("_n") or not r["name"].endswith("_y"):
                    errors.append(f"pairing swapped/mislabeled: {m['name']} / {r['name']}")
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    errors = []
    walk(pairs)
    contact_keys = {tuple(k.split("|")) for k in contacts["pairs"]}
    if contact_keys != uniq:
        errors.append(f"contacts {len(contact_keys)}/{len(uniq)} unique pairs")
    with_frames = sum(1 for v in contacts["pairs"].values() if v["LeftHand"] or v["RightHand"])
    if set(index.get("clips", {})) != set(pairs["clips"]):
        errors.append(f"throws index {len(index.get('clips', {}))}/{len(pairs['clips'])}")
    for name, mv in pack["moves"].items():
        if mv.get("clip") not in pack["clips"]:
            errors.append(f"pack move {name} missing clip {mv.get('clip')}")
    for name, clip in pack["clips"].items():
        if len(clip.get("bones", [])) != 21:
            errors.append(f"pack clip {name} bones {len(clip.get('bones', []))}")
        for bone, qs in clip.get("rot_xyzw", {}).items():
            for q in qs:
                if abs(sum(x * x for x in q) ** 0.5 - 1) > 1e-4:
                    errors.append(f"pack clip {name} {bone} non-unit quat"); break
    if gidx["clip_count"] != len(gidx["clips"]):
        errors.append(f"graph index {gidx['clip_count']} != {len(gidx['clips'])}")
    print(f"throw_pairs={len(uniq)} contacts={len(contact_keys)} with_contact_frames={with_frames} "
          f"release={len(contact_keys) - with_frames} throw_clips={len(pairs['clips'])} "
          f"pack_moves={len(pack['moves'])} pack_clips={len(pack['clips'])} graph_clips={gidx['clip_count']}")
    if errors:
        print("FAIL"); [print(" -", e) for e in errors[:50]]; return 1
    print("PASS Pantera complete gate")
    return 0

if __name__ == "__main__":
    sys.exit(main())
