#!/usr/bin/env python3
"""Tekken 7 roster wave 6 gate (2026-12-21, locked Pantera method).

Bases after wave 5 (ann, arb, asa, ask, bob-graph, bry, merged PR #1958 main
623071) in roster (per-base) order: dnc, dra, edd, frv, gan, hei.
Identity is file-stated in each base's stance.json `character` (Lucky Chloe,
Sergei Dragunov, Eddy Gordo, Master Raven, Ganryu, Heihachi Mishima).
Wired packs gated wherever they live (dnc ryusan luckychloe/, dra slice
in-dir, edd kai/kingtyrant/star in-dir, frv pond raven/, gan thor ganryu/,
hei diablo heihachi/); none of the six had throws/contacts.json on main.

Data-only checks, no game code executed:
- throws/pairs.json unique motion/receiver pairs == throws/contacts.json
  pairs (all measured, release pairs are empty rows, never faked contact);
  motion/receiver names are _n/_y incl. file-stated variants dnc
  Dc_monkey_n2/_y2 and hei He_Bnagen/He_Bnagey (stems match, not swapped).
- graph-clips/index.json clip_count matches its clips table.
- every wired pack: every move references a clip in the pack; every pack
  clip has 21 bones and unit quaternions.
- wire.json where present: contacts points at throws/contacts.json.
Full FK contact/facing measurement for every pair is in
proof/tekken7-roster-wave6-dec21/gate.json (same formula as
tools/anim/t7_throw_contacts.py: pair frame fwd=root_t.x, lat=root_t.z,
contact = thrower hand to nearest receiver grab joint under 0.30 m).
Exit 1 on any broken reference.
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
CODES = ["dnc", "dra", "edd", "frv", "gan", "hei"]
PACKS = {"dnc": ["luckychloe/moves.pack.json"], "dra": ["dra/moves.pack.json"],
         "edd": ["edd/moves.kai.pack.json", "edd/moves.kingtyrant.pack.json",
                 "edd/moves.star.pack.json"],
         "frv": ["raven/moves.pack.json"], "gan": ["ganryu/moves.pack.json"],
         "hei": ["heihachi/moves.pack.json"]}


def main():
    errors = []
    for code in CODES:
        base = ROOT / "game/assets/anim/t7" / code
        pairs = json.loads((base / "throws/pairs.json").read_text())
        contacts = json.loads((base / "throws/contacts.json").read_text())
        gidx = json.loads((base / "graph-clips/index.json").read_text())
        stance = json.loads((base / "stance.json").read_text())
        uniq = set()

        def walk(o):
            if isinstance(o, dict):
                m, r = o.get("motion"), o.get("receiver")
                if isinstance(m, dict) and isinstance(r, dict) and m.get("key"):
                    uniq.add((m["key"], r["key"]))
                    mn, rn = m["name"], r["name"]
                    ok = (re.search(r"(_n(Br|_km)?|_[Kk]m_n|[0-9]n)$", mn) and re.search(r"(_y(Br|_km)?|_[Kk]m_y|[0-9]y)$", rn)) or \
                         (re.sub(r"n[0-9]*$", "", mn) == re.sub(r"y[0-9]*$", "", rn) and re.search(r"n[0-9]*$", mn) and re.search(r"y[0-9]*$", rn))
                    if not ok:
                        errors.append(f"{code} pairing swapped/mislabeled: {m['name']} / {r['name']}")
                for v in o.values():
                    walk(v)
            elif isinstance(o, list):
                for v in o:
                    walk(v)

        walk(pairs)
        contact_keys = {tuple(k.split("|")) for k in contacts["pairs"]}
        if contact_keys != uniq:
            errors.append(f"{code} contacts {len(contact_keys)}/{len(uniq)} unique pairs")
        with_frames = sum(1 for v in contacts["pairs"].values()
                          if v["LeftHand"] or v["RightHand"])
        if gidx["clip_count"] != len(gidx["clips"]):
            errors.append(f"{code} graph index {gidx['clip_count']} != {len(gidx['clips'])}")
        pack_moves = pack_clips = 0
        for pack_rel in PACKS[code]:
            pack = json.loads((ROOT / "game/assets/anim/t7" / pack_rel).read_text())
            pack_moves += len(pack["moves"]); pack_clips += len(pack["clips"])
            for name, mv in pack["moves"].items():
                if mv.get("clip") not in pack["clips"]:
                    errors.append(f"{code} pack {pack_rel} move {name} missing clip {mv.get('clip')}")
            for name, clip in pack["clips"].items():
                if len(clip.get("bones", [])) != 21:
                    errors.append(f"{code} pack {pack_rel} clip {name} bones {len(clip.get('bones', []))}")
                for bone, qs in clip.get("rot_xyzw", {}).items():
                    for q in qs:
                        if abs(sum(x * x for x in q) ** 0.5 - 1) > 1e-4:
                            errors.append(f"{code} pack {pack_rel} clip {name} {bone} non-unit quat")
                            break
        wire_path = base / "wire.json"
        if wire_path.exists():
            wire = json.loads(wire_path.read_text())
            for fighter, w in wire.get("fighters", {}).items():
                if w.get("contacts") != "throws/contacts.json":
                    errors.append(f"{code} wire {fighter} contacts={w.get('contacts')}")
        print(f"{code} ({stance.get('character')}): throw_pairs={len(uniq)} "
              f"contacts={len(contact_keys)} with_contact_frames={with_frames} "
              f"release={len(contact_keys) - with_frames} "
              f"throw_clips={len(pairs['clips'])} pack_moves={pack_moves} "
              f"pack_clips={pack_clips} graph_clips={gidx['clip_count']}")
    if errors:
        print("FAIL")
        for e in errors[:50]:
            print(" -", e)
        return 1
    print("PASS Tekken 7 roster wave 6 gate (6 bases)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
