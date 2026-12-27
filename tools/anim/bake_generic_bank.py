#!/usr/bin/env python3
"""Prototype: bake a T7 base's OWN generic bank from held graph.json + graph-clips.

Replicates tools/anim/t7_generic_slots.py slot picks, but on the imported graph
(game/assets/anim/t7/<code>/graph.json, wh-t7-graph/2) instead of the private
mothead, and copies clips the way tools/anim/t7_bank_from_graph.py does for the
akuma bank. No repo code is imported or run; data is fetched read-only via
`gh api` raw contents (cached under --cache).

Slot identification (validated: reproduces all 20 akuma/mrx slot move+clip
picks in game/assets/anim/t3/akuma/t3_*.json t7_source exactly):
  neutral     graph['stance'] move (<P>_sKAM00_)
  walk/crouch/jump  stance cancels, buttons==0, dir f=0x40 b=0x10 d=0x4
              u=0x100 u/f=0x200 u/b=0x80; req==0 first, name family
              sWALK/st2cr/sJUMP (skips sTRN turn-arounds, req 216/218)
  dash/backdash/sidestep  stance cancels, buttons==0, cmd 0x8001/0x8002/
              0x8003/0x8004 (graph puts specials in 'cmd', dir=0); family
              sDASH (0x8002 also reaches sSTEPB req-gated), sidestep L/R by
              name suffix across both 0x8003+0x8004 (req swaps them)
  block/hit/hit_launch/crouch_hold  engine state names sGrd_YC00G /
              sDm_Aokimid00 / sDw_AIR00_ / cKAM__00_, else first own
              ^(\\w+_)?cKAM-style family member (only crouch_hold needs it)
  ko          own sDm_* playing Sco_nkdown, prefer sDm_nkdoBxC[25] then
              sDm_InkdowCE (NOT Fall_sKAM: knockdown-and-recover)
  light/medium/heavy  stance cancel dir=0x20 (neutral), buttons 1/4/8
              (buttons 1/3/4), req==0 -- the graph equivalent of the move
              pack's input 1/3/4 rows, and it also covers bases whose pack
              lacks a plain '3' row (arb) or has no pack at all (knm)
  grab        stance cancel dir=0, buttons=5 (1+3), req==0 -> ThrmvLB2_00
              (20th slot; t7_generic_slots.py's 19 excludes grab)

Clip key is f"{move.bank}_{move.clip}" (bank common/rotsm/motbin), looked up
in graph-clips/index.json -> shard. Graph clips are already wh-anim/1
(21 bones, rot_xyzw dict, root_t); baking = copy, drop root_motion_fwd_m,
set loop/for_fighter/character, stamp t7_source.moves + bank_from_graph.

Honest gap: block (common_188), hit (common_310) and ko (common_727) are
absent from every checked code's graph-clips (17/20 clips in-graph). Those
three are T7-shared common.arc clips; like the akuma bank, they are copied
from an existing bank slot holding that same common clip (here t3/akuma,
whose own provenance says copied from t3/luckychloe), never a generic/T3
fallback. Without that copy the bank is 16/19 (+grab = 17/20).

usage:
  bake_generic_bank.py --resolve arb ste ask mut ltn asa mig dra zaf lil jac knm
  bake_generic_bank.py --bake arb --fighter scimitar --character 'Shaheen (Tekken 7, arb)' --out bank/
— Muse Cape
"""
import argparse, copy, json, math, os, re, subprocess, sys

REPO = "mhvnsnt/western-heart"
LOOP = {"t3_neutral", "t3_walk_fwd", "t3_walk_back", "t3_crouch_hold", "t3_block"}
SLOTS19 = ["t3_neutral", "t3_walk_fwd", "t3_walk_back", "t3_crouch", "t3_crouch_hold",
           "t3_dash_fwd", "t3_backdash", "t3_sidestep_a", "t3_sidestep_b",
           "t3_jump_up", "t3_jump_fwd", "t3_jump_back", "t3_block", "t3_hit",
           "t3_hit_launch", "t3_ko", "t3_light", "t3_medium", "t3_heavy"]
DIR_SLOTS = [("t3_walk_fwd", 0x40, r"sWALK"), ("t3_walk_back", 0x10, r"sWALK"),
             ("t3_crouch", 0x4, r"st2cr"), ("t3_jump_up", 0x100, r"sJUMP"),
             ("t3_jump_fwd", 0x200, r"sJUMP"), ("t3_jump_back", 0x80, r"sJUMP")]
CMD_SLOTS = [("t3_dash_fwd", (0x8001,), r"sDASH"), ("t3_backdash", (0x8002,), r"sDASH"),
             ("t3_sidestep_a", (0x8003, 0x8004), r"sSTEP.*L$"),
             ("t3_sidestep_b", (0x8003, 0x8004), r"sSTEP.*R$")]
STATE_SLOTS = [("t3_block", "sGrd_YC00G", r"^(\w+_)?sGrd_"),
               ("t3_hit", "sDm_Aokimid00", r"^(\w+_)?sDm_"),
               ("t3_hit_launch", "sDw_AIR00_", r"^(\w+_)?sDw_AIR"),
               ("t3_crouch_hold", "cKAM__00_", r"^(\w+_)?cKAM")]
# existing bank slot holding each shared common.arc clip (akuma provenance chain)
COMMON_BANK = {188: "game/assets/anim/t3/akuma/t3_block.json",
               310: "game/assets/anim/t3/akuma/t3_hit.json",
               727: "game/assets/anim/t3/akuma/t3_ko.json"}

CACHE = None


def fetch(path):
    """Repo file bytes via gh api raw, cached. Read-only."""
    cache_file = os.path.join(CACHE, path.replace("/", "__"))
    if os.path.exists(cache_file):
        return open(cache_file, "rb").read()
    out = subprocess.run(["gh", "api", "-H", "Accept: application/vnd.github.raw",
                          f"repos/{REPO}/contents/{path}"],
                         capture_output=True, check=True).stdout
    os.makedirs(CACHE, exist_ok=True)
    open(cache_file, "wb").write(out)
    return out


def fetch_json(path):
    return json.loads(fetch(path))


def resolve(code):
    g = fetch_json(f"game/assets/anim/t7/{code}/graph.json")
    idx = fetch_json(f"game/assets/anim/t7/{code}/graph-clips/index.json")["clips"]
    F, ms = g["cancel_fields"], g["moves"]
    by_name = {m["name"]: m for m in ms}
    stance = ms[g["stance"]]
    cancels = [dict(zip(F, c)) for c in stance["cancels"]]
    slots = {}

    def put(slot, m, how):
        key = f"{m['bank']}_{m['clip']}"
        e = idx.get(key)
        slots[slot] = {"move": m["name"], "anim": m.get("anim"), "clip_key": key,
                       "bank": m["bank"], "clip": m["clip"], "fmt": m.get("fmt"),
                       "in_graph_clips": bool(e),
                       "frames": e["frames"] if e else None,
                       "shard": e["shard"] if e else None, "how": how}

    put("t3_neutral", stance, "graph stance index")
    for slot, dirv, fam in DIR_SLOTS:
        cand = [(e["req"], ms[e["to"]]) for e in cancels
                if e["dir"] == dirv and (e["buttons"] & 0xFF) == 0 and e["to"] < len(ms)]
        pick = next((m for r, m in cand if r == 0 and re.search(fam, m["name"])), None) \
            or next((m for r, m in cand if re.search(fam, m["name"])), None)
        if pick:
            put(slot, pick, f"stance cancel dir={hex(dirv)} buttons=0 family {fam}")
    for slot, cmds, fam in CMD_SLOTS:
        cand = [(e["req"], ms[e["to"]]) for e in cancels
                if e["cmd"] in cmds and (e["buttons"] & 0xFF) == 0 and e["to"] < len(ms)]
        pick = next((m for r, m in cand if r == 0 and re.search(fam, m["name"])), None) \
            or next((m for r, m in cand if re.search(fam, m["name"])), None)
        if pick:
            put(slot, pick, f"stance cancel cmd={'/'.join(hex(c) for c in cmds)} family {fam}")
    ko = [m for m in ms if m["name"].startswith("sDm_")
          and (m.get("anim") or "").startswith("Sco_nkdown")]
    pick = next((by_name[n] for n in ("sDm_nkdoBxC", "sDm_nkdoBxC25", "sDm_InkdowCE")
                 if any(m["name"] == n for m in ko)), ko[0] if ko else None)
    if pick:
        put("t3_ko", pick, "own sDm_ state playing Sco_nkdown")
    for slot, name, fam in STATE_SLOTS:
        if name in by_name:
            put(slot, by_name[name], "engine state name")
        else:
            alt = [m for m in ms if re.search(fam, m["name"])]
            if alt:
                put(slot, alt[0], f"own state family {fam} (first; judge by eye)")
    for slot, btn in [("t3_light", 1), ("t3_medium", 4), ("t3_heavy", 8)]:
        cand = [ms[e["to"]] for e in cancels if e["dir"] == 0x20
                and e["buttons"] == btn and e["req"] == 0 and e["to"] < len(ms)]
        if cand:
            put(slot, cand[0], f"stance cancel dir=0x20 buttons={btn} req=0")
    cand = [ms[e["to"]] for e in cancels if e["dir"] == 0
            and e["buttons"] == 5 and e["req"] == 0 and e["to"] < len(ms)]
    if cand:
        put("t3_grab", cand[0], "stance cancel dir=0 buttons=5 (1+3) req=0")
    unresolved = [s for s in SLOTS19 + ["t3_grab"] if s not in slots]
    return {"code": code, "stance": stance["name"], "slots": slots,
            "unresolved": unresolved,
            "resolved_19": sum(1 for s in SLOTS19 if s in slots),
            "in_graph_19": sum(1 for s in SLOTS19 if slots.get(s, {}).get("in_graph_clips")),
            "resolved_20": len(slots),
            "in_graph_20": sum(1 for v in slots.values() if v["in_graph_clips"])}


def validate_clip(slot, clip, expect_frames):
    bones, root, rot = clip["bones"], clip["root_t"], clip["rot_xyzw"]
    assert clip["format"] == "wh-anim/1", (slot, clip["format"])
    assert len(bones) == 21 and set(rot) == set(bones), (slot, len(bones))
    assert all(len(rot[b]) == len(root) for b in bones), slot
    assert all(len(r) == 3 and all(math.isfinite(x) for x in r) for r in root), slot
    max_dev = 0.0
    for b in bones:
        for q in rot[b]:
            assert len(q) == 4 and all(math.isfinite(x) for x in q), (slot, b)
            max_dev = max(max_dev, abs(math.sqrt(sum(x * x for x in q)) - 1.0))
    assert max_dev < 1e-3, (slot, max_dev)
    if expect_frames is not None:
        assert len(root) == expect_frames, (slot, len(root), expect_frames)
    return {"frames": len(root), "bones": len(bones),
            "quat_norm_max_dev": round(max_dev, 8),
            "root_y_first": root[0][1], "root_y_last": root[-1][1],
            "root_y_min": min(r[1] for r in root), "root_y_max": max(r[1] for r in root)}


def bake(code, fighter, character, out_dir):
    plan = resolve(code)
    os.makedirs(out_dir, exist_ok=True)
    shards, report = {}, {}
    for slot in SLOTS19 + ["t3_grab"]:
        s = plan["slots"].get(slot)
        if not s:
            report[slot] = {"error": "unresolved"}
            continue
        if s["in_graph_clips"]:
            if s["shard"] not in shards:
                shards[s["shard"]] = fetch_json(
                    f"game/assets/anim/t7/{code}/graph-clips/clips.{s['shard']:02d}.json")["clips"]
            clip = copy.deepcopy(shards[s["shard"]][s["clip_key"]])
            src = f"{code}/graph-clips {s['clip_key']}"
        elif s["bank"] == "common" and s["clip"] in COMMON_BANK:
            clip = fetch_json(COMMON_BANK[s["clip"]])
            assert (clip.get("t7_source") or {}).get("clip") == s["clip"], slot
            src = (f"common.arc clip {s['clip']} (T7 shared clip, absent from "
                   f"{code}/graph-clips; copied from {COMMON_BANK[s['clip']]})")
        else:
            report[slot] = {**s, "error": "clip not in graph-clips and no common-bank copy"}
            continue
        clip.pop("root_motion_fwd_m", None)
        clip["for_fighter"] = fighter
        clip["character"] = character
        clip["loop"] = slot in LOOP
        ts = dict(clip.get("t7_source") or {})
        ts["moves"] = [s["move"]]
        ts["bank_from_graph"] = {"tool": "bake_generic_bank.py (prototype of "
                                 "tools/anim/t7_bank_from_graph.py)", "code": code, "source": src}
        clip["t7_source"] = ts
        check = validate_clip(slot, clip, s["frames"])
        with open(os.path.join(out_dir, slot + ".json"), "w") as f:
            json.dump(clip, f, separators=(",", ":"))
        report[slot] = {**s, "source": src, **check}
    skel = fetch_json(f"game/assets/anim/t7/{code}/skeleton.json")
    with open(os.path.join(out_dir, "skeleton.json"), "w") as f:
        json.dump(skel, f, indent=1)
    baked = [s for s, r in report.items() if "error" not in r]
    summary = {"code": code, "fighter": fighter, "character": character,
               "baked_19": f"{sum(1 for s in SLOTS19 if s in baked)}/19",
               "baked_20_with_grab": f"{len(baked)}/20",
               "in_graph_clips_19": f"{plan['in_graph_19']}/19",
               "common_bank_copies": [s for s in baked
                                      if not plan["slots"][s]["in_graph_clips"]],
               "slots": report}
    with open(os.path.join(out_dir, "bake-report.json"), "w") as f:
        json.dump(summary, f, indent=1)
    return summary


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", default="/tmp/wh-generic-bank-cache")
    ap.add_argument("--resolve", nargs="+", metavar="CODE")
    ap.add_argument("--bake", metavar="CODE")
    ap.add_argument("--fighter", default="scimitar")
    ap.add_argument("--character", default="Shaheen (Tekken 7, arb)")
    ap.add_argument("--out", default="bank")
    a = ap.parse_args()
    CACHE = a.cache
    if a.resolve:
        json.dump({c: resolve(c) for c in a.resolve}, sys.stdout, indent=1)
        print()
    if a.bake:
        s = bake(a.bake, a.fighter, a.character, a.out)
        print(json.dumps({k: v for k, v in s.items() if k != "slots"}, indent=1))
        for slot, r in s["slots"].items():
            print(f"{slot:16} {r.get('move','-'):22} {r.get('clip_key','-'):14} "
                  f"{r.get('frames')}f bones={r.get('bones')} src={r.get('source', r.get('error'))}")
