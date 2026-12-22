#!/usr/bin/env python3
"""Tekken 7 roster wave 5 gate (2026-12-21, locked Pantera method).

Bases after wave 4 (pau, ste, xia, yos, zaf, aki, merged PR #1957 main
31af25) in roster (per-base) order: ann, arb, asa, ask, bob-graph, bry.
Identity is file-stated in each base's stance.json `character` (Anna
Williams, Shaheen, Alisa Bosconovitch, Asuka Kazama, Bob, Bryan Fury).
bry has no pack/wire in the graph-base dir (character wired via bryan
named dir). ann/arb contacts.json already on main and match the wave-5
measurement within 0.0001 (kept untouched); asa atama_Km_n/atama_Km_y is a
release pair (empty contact rows, never faked contact).

Data-only checks, no game code executed:
- throws/pairs.json unique motion/receiver pairs == throws/contacts.json
  pairs (all measured, release pairs are empty rows, never faked contact);
  motion names end _n (file-stated variants: _km, e.g. asa atama_Km_n),
  receiver names end _y / _km+y (pairing not swapped).
- graph-clips/index.json clip_count matches its clips table.
- moves.pack.json where present in the base dir: every move references a
  clip in the pack; every pack clip has 21 bones and unit quaternions.
- wire.json where present: contacts points at throws/contacts.json.
Full FK contact/facing measurement for every pair is in
proof/tekken7-roster-wave5-dec21/gate.json (same formula as
tools/anim/t7_throw_contacts.py: pair frame fwd=root_t.x, lat=root_t.z,
contact = thrower hand to nearest receiver grab joint under 0.30 m).
Exit 1 on any broken reference.
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
CODES = ["ann", "arb", "asa", "ask", "bob-graph", "bry"]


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
                    if not re.search(r"(_n(Br|_km)?|_[Kk]m_n|[0-9]n)$", m["name"]) or not re.search(r"(_y(Br|_km)?|_[Kk]m_y|[0-9]y)$", r["name"]):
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
        pack_path = base / "moves.pack.json"
        if pack_path.exists():
            pack = json.loads(pack_path.read_text())
            pack_moves, pack_clips = len(pack["moves"]), len(pack["clips"])
            for name, mv in pack["moves"].items():
                if mv.get("clip") not in pack["clips"]:
                    errors.append(f"{code} pack move {name} missing clip {mv.get('clip')}")
            for name, clip in pack["clips"].items():
                if len(clip.get("bones", [])) != 21:
                    errors.append(f"{code} pack clip {name} bones {len(clip.get('bones', []))}")
                for bone, qs in clip.get("rot_xyzw", {}).items():
                    for q in qs:
                        if abs(sum(x * x for x in q) ** 0.5 - 1) > 1e-4:
                            errors.append(f"{code} pack clip {name} {bone} non-unit quat")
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
    print("PASS Tekken 7 roster wave 5 gate (6 bases)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
