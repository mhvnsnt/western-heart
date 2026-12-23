#!/usr/bin/env python3
"""Lane A validation: data-only checks, no repo code run. — Muse Cape"""
import json, re, pathlib, collections
ROOT=pathlib.Path(__file__).parent; MS=ROOT/"repo/game/assets/movesets"; OUT=ROOT/"push/game/assets/movesets"
man=json.load(open(ROOT/"ur-own-bank-manifest.json")); idx=json.load(open(OUT/"index.json"))
errs=[]; tot=collections.Counter()
for fid,f in man["fighters"].items():
    bf=json.load(open(OUT/f"{fid}.json")); ur=json.load(open(MS/f"{f['donor']}.json"))
    clipnames={c["name"] for c in ur["clips"]}
    if bf["anim_bank"]!=f["donor"] or bf["proxy"] is not False: errs.append(f"{fid} bank/proxy")
    # bankIdFor simulation: FIGHTER_BANK null (patch) wins; else anim_bank not in SOURCE_TO_BANK -> null. Never proxy.
    for inp,m in bf["moves"].items():
        tot["inputs"]+=1
        r=m.get("anim_ref") or ""
        mm=re.match(r"ur:(ur-char\d+):(ur_m\d+)$",r)
        if mm:
            tot["ur_refs"]+=1
            if mm.group(1)!=f["donor"]: errs.append(f"{fid} {inp} wrong donor {r}")
            if mm.group(2) not in clipnames: errs.append(f"{fid} {inp} clip not in own bank {r}")
        elif r.startswith("vf:"): tot["vf_refs"]+=1
        else: errs.append(f"{fid} {inp} unexpected ref {r}")
    e=idx["fighters"][fid]
    if e["moves"]!=len(bf["moves"]) or e["anim_bank"]!=f["donor"]: errs.append(f"{fid} index mismatch")
    acct=f["already_mapped"]+f["newly_mapped"]+f["down_reaction_slots"].__len__()+f["unproven_unmapped"]
    if acct!=f["motions"]: errs.append(f"{fid} accounting {acct}!={f['motions']}")
print(dict(tot)); print("fighters",len(man["fighters"]),"motions",man["totals"]["motions"])
print("ERRORS",errs if errs else "none — PASS")
assert not errs
