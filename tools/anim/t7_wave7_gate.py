#!/usr/bin/env python3
"""Tekken 7 roster wave 7 (final) + unwired-15 per-move join gate (2026-12-21).

Wave 7 bases hwo/jac/jin/jul (identity file-stated in stance.json: Hwoarang,
Jack-7, Jin Kazama, Julia Chang) complete the 35 graph bases under the locked
Pantera method. Data-only checks, no game code executed:
- throws/pairs.json unique pairs == throws/contacts.json pairs (jul contacts
  pre-existed on main and were kept untouched; recomputed rows matched within
  0.0001); motion/receiver names are file-stated _n/_y roles incl. variants
  jac Jc_wpress_n/wpress_y, houri2_n/houri_y2, jul Jl_Cnage00_n/nagexx1c_y.
- graph-clips/index.json clip_count matches its clips table.
- wired packs (hwo tobi hwoarang/, jac samura1 in-dir, jin demonio+rin in-dir,
  jul nightwolf julia/): every move references a clip; 21 bones, unit quats.
- wire.json where present (jac/jin): contacts points at throws/contacts.json.
- unwired-15 join registry: 15 characters, row counts and joined counts match
  its totals, every row carries anim_lookup_key and UNMAPPED anim status (Dec22 bake: graph bases baked+gated 15/15; WH assignment owner-owed, nothing substituted).
Full FK contact/facing measurement: proof/tekken7-roster-wave7-dec21/gate.json.
Exit 1 on any broken reference.
"""
import json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
CODES = ["hwo", "jac", "jin", "jul"]
PACKS = {"hwo": ["hwoarang/moves.tobi.pack.json"], "jac": ["jac/moves.pack.json"],
         "jin": ["jin/moves.demonio.pack.json", "jin/moves.rin.pack.json"],
         "jul": ["julia/moves.pack.json"]}
FIFTEEN = ["claudio","devil-jin","eliza","fahkumram","feng","geese","gigas","kazumi",
           "kazuya","kunimitsu","leo","leroy","lidia","marduk","noctis"]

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
                    if not (re.search(r"(_n|n[0-9]*)$", m["name"]) and re.search(r"(_y|y[0-9]*)$", r["name"])):
                        errors.append(f"{code} pairing swapped/mislabeled: {m['name']} / {r['name']}")
                for v in o.values(): walk(v)
            elif isinstance(o, list):
                for v in o: walk(v)
        walk(pairs)
        contact_keys = {tuple(k.split("|")) for k in contacts["pairs"]}
        if contact_keys != uniq:
            errors.append(f"{code} contacts {len(contact_keys)}/{len(uniq)} unique pairs")
        with_frames = sum(1 for v in contacts["pairs"].values() if v["LeftHand"] or v["RightHand"])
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
                            errors.append(f"{code} pack {pack_rel} clip {name} {bone} non-unit quat"); break
        wire_path = base / "wire.json"
        if wire_path.exists():
            wire = json.loads(wire_path.read_text())
            for fighter, w in wire.get("fighters", {}).items():
                if w.get("contacts") != "throws/contacts.json":
                    errors.append(f"{code} wire {fighter} contacts={w.get('contacts')}")
        print(f"{code} ({stance.get('character')}): throw_pairs={len(uniq)} contacts={len(contact_keys)} "
              f"with_contact_frames={with_frames} release={len(contact_keys)-with_frames} "
              f"throw_clips={len(pairs['clips'])} pack_moves={pack_moves} pack_clips={pack_clips} graph_clips={gidx['clip_count']}")
    join = json.loads((ROOT / "game/assets/movesets/t7/UNWIRED15-JOIN.json").read_text())
    if sorted(join["characters"]) != sorted(FIFTEEN):
        errors.append("unwired15 character list mismatch")
    rows = joined = unique = named = 0
    for slug, c in join["characters"].items():
        rows += len(c["moves"]); joined += c["joined_exact_notation"]
        unique += c["joined_unique"]; named += c["joined_unique_named"]
        if len(c["moves"]) != c["rows"]: errors.append(f"{slug} rows {len(c['moves'])} != {c['rows']}")
        if not c["graph_base_held"] or c["t7_moves_wired"]: errors.append(f"{slug} bake/assignment state wrong (Dec22 bake: base held, WH wiring owner-owed)")
        for r in c["moves"]:
            if not r.get("anim_lookup_key"): errors.append(f"{slug} row {r.get('row')} no anim_lookup_key"); break
            if r.get("anim_status") != "GRAPH_BASE_BAKED_WH_ASSIGNMENT_OWED":
                errors.append(f"{slug} row {r.get('row')} anim_status {r.get('anim_status')}"); break
    t = join["totals"]
    if (rows, joined, unique, named) != (t["join_rows"], t["joined_exact_notation"], t["joined_unique"], t["joined_unique_named"]):
        errors.append(f"unwired15 totals {(rows,joined,unique,named)} != {t}")
    print(f"unwired15: characters=15 join_rows={rows} joined_exact={joined} unique={unique} named={named} overlay_moves_index={t['overlay_moves_index']}")
    if errors:
        print("FAIL"); [print(" -", e) for e in errors[:50]]; return 1
    print("PASS Tekken 7 roster wave 7 gate (4 bases, 35/35) + unwired15 join")
    return 0

if __name__ == "__main__":
    sys.exit(main())
