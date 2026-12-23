#!/usr/bin/env python3
"""Western Heart lane A: bf-* 25 Urban Reign own banks.
Reads repo JSON data as text (no repo code run). Writes lane-a deliverables:
 expanded bf movesets (proven UR motions wired to own inputs), index patch,
 own-bank manifest accounting for all 944 motions, proof denominators.
Classification uses ONLY motdat-proven names; unproven clips stay unmapped.
— Muse Cape
"""
import json, re, collections, pathlib, hashlib
ROOT = pathlib.Path(__file__).parent
MS = ROOT / "repo/game/assets/movesets"
OUT = ROOT / "push/game/assets/movesets"
OUT.mkdir(parents=True, exist_ok=True)
(ROOT / "push/docs/anim").mkdir(parents=True, exist_ok=True)
(ROOT / "push/game/js").mkdir(parents=True, exist_ok=True)

BF25 = ["bf-aaron-ruben","bf-brutus","bf-cipher","bf-cody","bf-echo","bf-edwin-kennedy",
"bf-el-toro-de-oro","bf-finxsse","bf-hall-nighter","bf-hollow","bf-jager","bf-kobra",
"bf-maime","bf-master-sensei","bf-onyx","bf-pablo","bf-stan-combs","bf-static",
"bf-stick-up","bf-tarzanian-devil","bf-titan","bf-triple-xxx","bf-tyneshia","bf-viper",
"bf-wreck-patterson"]  # bf-bannon excluded: dup/retired, BANNON owner call owed

LEG = ["kick","keri","hiza","knee","leg","heel","toe","foot","screw","senpuk","capo","rolk","dropk","dvk","wleg","asi"]
ARM = ["punch","hook","upper","elbow","hiji","chop","backhand","seiken","hanchi","rp","lp","blow","whammer","atama"]
GRAP = ["spd","tackle","catch","salbrol","suplex","hagapan","dvkdvk","dvbdvk","brolreg","brolk","pakkick","nage","g_haga","moushuk","rigo","rigoutai","kakehiji","doubleleg","senpo2kobi"]
def classify(name):
    n = name.lower()
    if "dwngnuke" in n: return "down-reaction"
    if any(t in n for t in GRAP): return "grapple"
    if any(t in n for t in LEG): return "kick"
    if any(t in n for t in ARM): return "strike"
    if "_sp_" in n or n.split("_")[1:2]==["sp"]: return "special"
    if "_tp_" in n: return "special"
    return "strike-unclassified-token"  # proven name, no limb token: still own attack, limb unknown
def limb(name, cls):
    n=name.lower()
    if cls=="kick": return "legL" if re.search(r"(^|_)l(k|ow|eg)|left",n) else "legR"
    if cls in ("strike","special","strike-unclassified-token"): return "armL" if re.search(r"(^|_)l(p|hook|upper)|left",n) else "armR"
    return "armR"
def dir_hint(name):
    n=name.lower()
    if "bckturn" in n: return "BT "
    if "dash" in n or "_run" in n or "rundrop" in n: return "f,f+"
    if "jump" in n or "tobi" in n or "air" in n or "moonsalt" in n or "jamping" in n: return "u/f+"
    if "low" in n or "rklow" in n or "llow" in n: return "d+"
    if "bck" in n or "back" in n: return "b+"
    if "_sp_" in n: return "qcf+"
    if "_tp_" in n: return "f+"
    return None
DIRS = ["","f+","df+","b+","db+","d+","u/f+","f,f+","qcf+","qcb+","hcf+","ws","BT ","ss+"]
BTNS = {"strike":["1","2","1+2","2+3"],"kick":["3","4","3+4","2+4"],
        "grapple":["1+3","2+4","1+2","3+4"],"special":["1+2","1+3","2+4","3+4"],
        "strike-unclassified-token":["1+2","2","1"]}
def notations(cls, hint):
    dirs = ([hint] if hint else []) + [d for d in DIRS if d != hint]
    out=[]
    for b in BTNS[cls]:
        for d in dirs: out.append(d+b)
    for s in ["1,1","2,2","1,2","3,3","4,4","1,1,1","2,2,2","3,3,3","4,4,4","1,2,1","2,1,2"]:
        out.append(s)
    return out
DMG = {"strike":12,"kick":16,"grapple":24,"special":20,"strike-unclassified-token":14}

manifest={"lane":"A bf-* Urban Reign own banks","date":"2026-12-23","base":"PR #2035 head be790f2",
 "rule":"no generic proxy; proven motdat names only; unproven never guessed","fighters":{}}
tot=collections.Counter()
index=json.load(open(MS/"index.json"))
for fid in BF25:
    bf=json.load(open(MS/f"{fid}.json")); donor=bf["donor"]
    ur=json.load(open(MS/f"{donor}.json"))
    clips={c["name"]:c for c in ur["clips"]}
    mapped={}  # clip -> input
    for inp,m in bf["moves"].items():
        r=m.get("anim_ref") or ""
        mm=re.match(r"ur:(ur-char\d+):(ur_m\d+)$",r)
        if mm: mapped[mm.group(2)]=inp
    used=set(bf["moves"].keys())
    new_moves={}; reactions=[]; unproven=[]; proven_unmapped=[]
    for c in ur["clips"]:
        tot["motions"]+=1
        if c["name"] in mapped:
            tot["already_mapped"]+=1; continue
        if not c.get("motdatName"):
            unproven.append(c); tot["unproven_unmapped"]+=1; continue
        cls=classify(c["motdatName"])
        if cls=="down-reaction":
            reactions.append(c); tot["down_reaction_slots"]+=1; continue
        proven_unmapped.append((c,cls))
    for c,cls in proven_unmapped:
        cand=[n for n in notations(cls,dir_hint(c["motdatName"])) if n not in used]
        assert cand, (fid,c)
        inp=cand[0]; used.add(inp)
        dur=min(max(c["duration_s"],0.35),1.2)
        new_moves[inp]={
          "name":f"{bf['display']} {c['motdatName']} (UR own {donor})","input":inp,
          "donor":donor,"donor_move":c["motdatName"],"donor_framed":False,
          "startup":round(dur*0.25,3),"active":round(max(dur*0.10,0.033),3),
          "recovery":round(dur*0.65,3),"damage":DMG[cls],"limb":limb(c["motdatName"],cls),
          "heavy":bool(cls=="grapple" or c["frames"]>=70),"knock":4.2 if cls in("kick","grapple") else 2.2,
          "soulGain":11 if cls=="grapple" else 8,
          "anim_ref":f"ur:{donor}:{c['name']}","input_slots":[inp],
          "move_class":"throw" if cls=="grapple" else "strike","set":"FIGHT",
          "ur_class":cls,"ur_frames":c["frames"],"ur_duration_s":c["duration_s"],
          "name_proof":c.get("nameProof"),"wiring":"lane-a 2026-12-23 proven-name mapping; timing derived from clip duration, damage class tier — owner-tunable, not donor frame data"}
        tot["newly_mapped"]+=1; tot[f"new_{cls}"]+=1
    bf["moves"].update(new_moves)
    bf["proxy"]=False; bf["proxy_retired"]=bf.get("tekken_base")
    bf["anim_bank"]=donor; bf["own_bank"]={"donor":donor,"bank":ur["bank"],
      "pack_path":f"game/assets/anim/{donor}/","pack_status":"OWED bake from pmot bank (Batch1 link 4); until pack lands bound bank is null, never proxy",
      "down_reaction_clips":[c["name"] for c in reactions]}
    bf["proxy_note"]=("Lane A 2026-12-23: attacks/grapples wired to OWN Urban Reign donor "
      f"{donor} ({ur['bank']}) proven motions; T3 proxy {bf.get('tekken_base')} retired. "
      "Stance/loco/block/hit slots: no proven UR name held — unproven candidates in "
      "docs/anim/UR-OWN-BANK-MANIFEST-20261223.json, gated on pack bake + render verify, never generic.")
    data=json.dumps(bf,indent=1,ensure_ascii=False)+"\n"
    (OUT/f"{fid}.json").write_text(data)
    e=index["fighters"][fid]; e.update({"anim_bank":donor,"donor":donor,"proxy_retired":bf.get("tekken_base"),
        "moves":len(bf["moves"]),"inputs":len(bf["moves"]),"bytes":len(data.encode())})
    tot["inputs_after"]+=len(bf["moves"]); tot["inputs_before"]+=len(bf["moves"])-len(new_moves)
    tot["proven"]+=sum(1 for c in ur["clips"] if c.get("motdatName"))
    cand=sorted(unproven,key=lambda c:-c["frames"])[:5]
    manifest["fighters"][fid]={
      "display":bf["display"],"donor":donor,"bank":ur["bank"],"proxy_retired":bf.get("tekken_base"),
      "motions":ur["motions"],"proven":sum(1 for c in ur["clips"] if c.get("motdatName")),
      "already_mapped":len(mapped),"newly_mapped":len(new_moves),
      "down_reaction_slots":[{"clip":c["name"],"motdatName":c["motdatName"],"frames":c["frames"]} for c in reactions],
      "unproven_unmapped":len(unproven),
      "slots":{"stance":"UNPROVEN — no proven idle name; candidates below, render-gated",
        "walkF/walkB/sidestep/crouch/block/hit/launch/getup/intro/win":"UNPROVEN — same gate",
        "ko/down":[c["name"] for c in reactions] or "UNPROVEN — no dwngnuke clip in this bank",
        "grab":[i for i,m in new_moves.items() if m["move_class"]=="throw"],
        "light/medium/heavy":"own mapped strikes in moveset (damage tiers)"},
      "state_slot_candidates_unproven":[{"clip":c["name"],"frames":c["frames"]} for c in cand],
      "unproven_worklist":[{"clip":c["name"],"frames":c["frames"],"duration_s":c["duration_s"]} for c in unproven],
      "new_inputs":{i:m["anim_ref"] for i,m in new_moves.items()}}
    assert ur["motions"]==len(mapped)+len(new_moves)+len(reactions)+len(unproven), fid

manifest["totals"]=dict(tot)
manifest["accounting"]="944 = already_mapped + newly_mapped + down_reaction_slots + unproven_unmapped"
(ROOT/"ur-own-bank-manifest.json").write_text(json.dumps(manifest,indent=1)+"\n")
(ROOT/"push/docs/anim/UR-OWN-BANK-MANIFEST-20261223.json").write_text(json.dumps(manifest,indent=1)+"\n")
idata=json.dumps(index,indent=1,ensure_ascii=False)+"\n"
(OUT/"index.json").write_text(idata)
print(json.dumps(dict(tot),indent=1))
for fid,f in manifest["fighters"].items():
    print(fid,f["donor"],"motions",f["motions"],"proven",f["proven"],"mapped",f["already_mapped"],"+",f["newly_mapped"],
          "down",len(f["down_reaction_slots"]),"unproven",f["unproven_unmapped"])
