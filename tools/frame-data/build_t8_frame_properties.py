#!/usr/bin/env python3
"""Build compact T8 frame-property table from hash-pinned tekkendocs/wavu CSVs.
Data usable with credit (tekkendocs.com / rbnorway.org / wavu.wiki CC0).
Signed Muse Fringe, Dec 31 2026."""
import csv, glob, hashlib, json, os, re

SRC = os.path.expanduser("~/workspace/wh-t8-universal-dec31/input/tekkendocs-csv")
OUT = os.path.expanduser("~/workspace/wh-t8-universal-dec31/patch/game/data/t8-frame-properties.json")

def first_int(s):
    m = re.search(r"-?\d+", str(s or ""))
    return int(m.group()) if m else None

def parse_startup(s):
    # "i16", "i15~16", "i10, i23" -> first impact frame + raw
    m = re.search(r"i(\d+)", str(s or ""))
    return int(m.group(1)) if m else None

chars = {}
manifest = {}
for f in sorted(glob.glob(os.path.join(SRC, "*-special.csv"))):
    slug = os.path.basename(f).replace("-special.csv", "")
    raw = open(f, "rb").read()
    manifest[slug] = {"bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest()}
    moves = {}
    for r in csv.DictReader(open(f, encoding="utf-8"), delimiter=";"):
        cmd = (r.get("Command") or "").strip()
        if not cmd:
            continue
        tags = [t for t in re.split(r"\s+", (r.get("Tags") or "").strip()) if t]
        startup = parse_startup(r.get("Start up frame"))
        recovery = first_int(r.get("Recovery"))
        total = first_int(r.get("Total frames"))
        active = None
        if startup and recovery and total and total - startup - recovery + 1 > 0:
            active = total - startup - recovery + 1  # derived, labelled in schema
        notes = r.get("Notes") or ""
        tracking = None
        if any(t.startswith("hom") for t in tags):
            tracking = "homing"
        elif re.search(r"[Tt]racks left", notes):
            tracking = "tracks-left"
        elif re.search(r"[Tt]racks right|right sidestep tracking", notes):
            tracking = "tracks-right"
        elif re.search(r"[Tt]racks side", notes):
            tracking = "tracks-sidestep"
        key = cmd if cmd not in moves else cmd + "#dup" + str(sum(1 for k in moves if k.startswith(cmd+"#dup"))+2)
        moves[key] = {
            "name": (r.get("Name") or "").strip() or None,
            "hitLevel": (r.get("Hit level") or "").strip() or None,
            "damage": (r.get("Damage") or "").strip() or None,
            "startup": startup,
            "startupRaw": (r.get("Start up frame") or "").strip() or None,
            "activeDerived": active,
            "recovery": recovery,
            "total": total,
            "block": (r.get("Block frame") or "").strip() or None,
            "hit": (r.get("Hit frame") or "").strip() or None,
            "ch": (r.get("Counter hit frame") or "").strip() or None,
            "tags": tags,
            "tracking": tracking,
            "transition": (r.get("Transitions") or "").strip() or None,
            "wavuId": (r.get("Wavu id") or "").strip() or None,
        }
    chars[slug] = moves
    manifest[slug]["moves"] = len(moves)

doc = {
    "schema": "wh-t8-frame-properties/1",
    "date": "2026-12-31",
    "signed": "Muse Fringe",
    "source": "pbruvoll/tekkendocs data/wavuConvertedCsv @ 5044abc80dc64f13bd4095c007b789ec89033f5a (2026-12-31), wavu.wiki frame data; data usable with credit to tekkendocs.com, rbnorway.org, wavu.wiki",
    "note": "activeDerived = total-startup-recovery+1 where all three held; derived, not source-exact. T8 clip bytes held 0/7 classes; this is frame/property data only.",
    "chars": {k: len(v) for k, v in chars.items()},
    "totalMovesExclGeneric": sum(len(v) for k, v in chars.items() if k != "generic"),
    "manifest": manifest,
    "moves": chars,
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w") as fh:
    json.dump(doc, fh, separators=(",", ":"))
print("chars", len(chars), "moves excl generic", doc["totalMovesExclGeneric"], "bytes", os.path.getsize(OUT))
for k in sorted(chars):
    print(k, len(chars[k]))
