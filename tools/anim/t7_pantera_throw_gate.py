#!/usr/bin/env python3
"""Gate Pantera/King Tekken 7 throw pairing data (no game code executed).

Checks, from held repo data only:
- pairs.json inputs/situations/chains reference clips that exist in pairs.clips
- throws/index.json lists every pairs clip (regression: it once listed 10/267)
- contacts.json pairs are real motion/receiver pairs; reports ungated pairs
- motion/receiver names pair _n/_y (attacker motion / receiver), never swapped
Exit 1 on a broken reference or a stale index. Ungated contacts are reported,
not failed, until contacts coverage reaches all unique pairs.
"""
import json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
THROWS = ROOT / "game/assets/anim/t7/king/throws"
def main():
    pairs = json.loads((THROWS / "pairs.json").read_text())
    index = json.loads((THROWS / "index.json").read_text())
    contacts = json.loads((THROWS / "contacts.json").read_text())
    errors, sits, links = [], [], []
    for inp, rows in pairs["inputs"].items():
        for row in rows:
            for sit, v in row["situations"].items():
                sits.append((inp, sit, v))
    for parent in pairs["chains"].values():
        links.extend(parent["links"])
    uniq = set()
    for label, v in [(f"{i}/{s}", v) for i, s, v in sits] + [("chain", l) for l in links]:
        m, r = v["motion"], v["receiver"]
        uniq.add((m["key"], r["key"]))
        for role, clip in (("motion", m), ("receiver", r)):
            if clip["key"] not in pairs["clips"]:
                errors.append(f"{label} {role} {clip['key']} not in pairs.clips")
        # attacker motion names end n / n2 / 00n / Bn in held data; receiver names end y (2026-12-21 lane 3:
        # the old _n/_y-only check false-failed 10 correctly paired rows, e.g. Kg_AirRRbom_n2/Kg_AirRRbom_y)
        if not re.search(r"n\d*$", m["name"]) or not r["name"].endswith("y"):
            errors.append(f"{label} pairing swapped/mislabeled: {m['name']} / {r['name']}")
    listed = set(index.get("clips", {}))
    if listed != set(pairs["clips"]):
        errors.append(f"index.json lists {len(listed)}/{len(pairs['clips'])} pairs clips")
    contact_pairs = set(tuple(k.split("|")) for k in contacts["pairs"])
    ungated = sorted(uniq - contact_pairs)
    print(f"inputs={len(pairs['inputs'])} situations={len(sits)} chain_links={len(links)} "
          f"unique_pairs={len(uniq)} clips={len(pairs['clips'])} index_listed={len(listed)} "
          f"contacts_gated={len(contact_pairs & uniq)} ungated={len(ungated)}")
    if ungated:
        print("ungated contacts (next action):", ", ".join(f"{a}|{b}" for a, b in ungated))
    if errors:
        print("FAIL"); [print(" -", e) for e in errors]; return 1
    print("PASS pairing/index gate")
    return 0
if __name__ == "__main__":
    sys.exit(main())
