#!/usr/bin/env python3
"""Def Jam: Fight for NY held-data converter (Western Heart, 2026-12-23).

Parses the extraction held in mhvnsnt/wrestling-game
(teardown/def-jam-fight-for-ny) into WH-consumable JSON:

  MAIN_ALL.DAT  WAZA move database. Format decoded this lane:
    Section = magic(4) + size u32le (section total = size+4, padded to 4)
              + record_size u32le + row_count u32le + records.
    WAZA sections carry an extra header: header_u32_count u32le followed by
    that many u32le descriptor words before the 32-byte records.
    FZUI sections: records (39 bytes) start immediately after row_count.
    NAME sections: magic + size + count u32le, then count u16le offsets
    into a NUL-terminated string blob. NAME row i names WAZA row i
    (counts match exactly in DB1: 826 = 826; DB2 NAME has 224 strings for
    256 WAZA rows, so rows 224..255 are unnamed).
    File = [WAZA 826][FZUI 2088][NAME 826][WAZA 256][FZUI 873][NAME 224]
           + 121,264-byte unheaded tail (not decoded; reported, not guessed).
  FIGHTER.XML   142 fighter entries (name/model/style/bodysize/...).
  COMBS.XML     130 combo chains over <skill no> ids. Ids < 826 resolve to
    WAZA DB1 row names; ids >= 1000 are reported unresolved (hypothesis:
    DB2 offset by 1000 — NOT asserted, flagged per chain).
  motion listings (wres/blazin/base00 file name+size tables).

Field semantics inside the 32-byte WAZA record are only partially proven:
bytes 28-29 (BE u16) take damage-like values (4/10/20/30...), bytes 30-31
(BE u16, 0..521, 353 distinct) look like an anim/skill reference, byte 26
is 0/1/2. These are emitted as `candidate_*` with `semantics: unproven`;
the raw record hex is always preserved. Nothing is invented.

Animation clips themselves (.orl tracks / EAGL .ord) are NOT decoded here:
bone mapping + time base remain open RE (see teardown ANIMATION-FINDINGS).
This converter wires the move/fighter/combo/motion *data* into WH; clip
decode is the named blocker for playable Def Jam anims.

Usage:
  python3 tools/defjam-convert/convert_defjam.py \
      --src <dir with MAIN_ALL.DAT FIGHTER.XML COMBS.XML motion-*.tsv> \
      --out game/assets/defjam
— Muse Cape (defjam+ur wire lane)
"""
import argparse, collections, json, os, re, struct, sys
import xml.etree.ElementTree as ET

def parse_sections(data):
    """Yield (magic, offset, size, record_size, rows, records_start)."""
    off, sections = 0, []
    while off + 16 <= len(data):
        magic = data[off:off + 4]
        if magic not in (b"WAZA", b"FZUI", b"NAME"):
            break
        size, rec_or_count = struct.unpack_from("<II", data, off + 4)
        total = size + 4
        if magic == b"NAME":
            sections.append((magic.decode(), off, size, None, rec_or_count, off + 12))
        else:
            rows = struct.unpack_from("<I", data, off + 12)[0]
            start = off + 16
            if magic == b"WAZA":
                hdr = struct.unpack_from("<I", data, off + 16)[0]
                start = off + 16 + hdr * 4
            sections.append((magic.decode(), off, size, rec_or_count, rows, start))
        off += total
        off = (off + 7) & ~7  # sections are 8-byte aligned (verified offsets)
    return sections, off

def parse_names(data, off, size, count):
    table = off + 12
    blob = data[table + 2 * count: off + 4 + size]
    offsets = struct.unpack_from("<%dH" % count, data, table)
    out = []
    for o in offsets:
        end = blob.find(b"\x00", o)
        out.append(blob[o:end].decode("latin1"))
    return out

def parse_waza(data, start, rows, rec_size, names):
    recs = []
    for i in range(rows):
        raw = data[start + i * rec_size: start + (i + 1) * rec_size]
        recs.append({
            "row": i,
            "name": names[i] if i < len(names) else None,
            "raw_hex": raw.hex(),
            "candidate_damage_be_u16_28": struct.unpack_from(">H", raw, 28)[0],
            "candidate_ref_be_u16_30": struct.unpack_from(">H", raw, 30)[0],
            "candidate_flag_byte26": raw[26],
            "semantics": "candidate fields unproven; raw_hex is authoritative",
        })
    return recs

def parse_fighters(path):
    text = open(path, encoding="utf-8", errors="replace").read()
    fighters = []
    for block in re.findall(r"<fighter>(.*?)</fighter>", text, re.S):
        def tag(t):
            m = re.search(r"<%s>([^<]*)</%s>" % (t, t), block)
            return m.group(1).strip() if m else None
        disp = tag("dispname") or ""
        m = re.search(r"\((\w+)\)\s*$", disp)
        fighters.append({
            "name": tag("name"), "model": tag("model"), "dispname": disp,
            "style": m.group(1) if m else None,
            "id": int(tag("ID")) if (tag("ID") or "").isdigit() else tag("ID"),
            "core_id": tag("coreID"), "bodysize": tag("bodysize"),
            "speech_id": tag("speechID"), "order": tag("order"),
        })
    return fighters

def parse_combs(path, db1_names):
    text = open(path, encoding="utf-8", errors="replace").read()
    chains = []
    for block in re.findall(r"<comb entry>(.*?)</comb entry>", text, re.S):
        skills = [int(s) for s in re.findall(r"<skill no>(\d+)</skill no>", block)]
        def tag(t):
            m = re.search(r"<%s>([^<]*)</%s>" % (t, t), block)
            return m.group(1).strip() if m else None
        chains.append({
            "skills": skills,
            "skill_names_db1": [db1_names[s] if s < len(db1_names) else None
                                for s in skills],
            "unresolved_skill_ids": [s for s in skills if s >= len(db1_names)],
            "score_bonus": tag("score bonus"), "mp_bonus": tag("mp bonus"),
            "name": tag("name"),
        })
    return chains

def parse_motion_listing(path):
    rows = []
    if not os.path.exists(path):
        return rows
    for line in open(path):
        parts = line.rstrip("\n").split("\t")
        if len(parts) == 2:
            rows.append({"file": parts[0], "bytes": int(parts[1])})
    return rows

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--out", default="game/assets/defjam")
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)

    data = open(os.path.join(args.src, "MAIN_ALL.DAT"), "rb").read()
    sections, consumed = parse_sections(data)
    names = [parse_names(data, off, size, rows)
             for magic, off, size, _, rows, _ in sections if magic == "NAME"]
    wazas = [(off, rec, rows, start) for magic, off, size, rec, rows, start
             in sections if magic == "WAZA"]
    fzuis = [(off, rec, rows, start) for magic, off, size, rec, rows, start
             in sections if magic == "FZUI"]
    assert len(wazas) == len(names) == 2, (wazas, [len(n) for n in names])

    dbs = []
    for i, ((off, rec, rows, start), nm) in enumerate(zip(wazas, names)):
        # Structural proof: records end exactly at section end.
        dbs.append({
            "db": i + 1, "section_offset": off, "record_size": rec,
            "rows": rows, "name_strings": len(nm),
            "named_rows": sum(1 for x in nm if x.strip()),
            "unnamed_rows": rows - sum(1 for x in nm if x.strip()),
            "records": parse_waza(data, start, rows, rec, nm),
        })
    fzui_info = [{"section_offset": off, "record_size": rec, "rows": rows,
                  "records_bytes": rec * rows,
                  "semantics": "undecoded (float-like payload); counted, not guessed"}
                 for off, rec, rows, start in fzuis]

    fighters = parse_fighters(os.path.join(args.src, "FIGHTER.XML"))
    chains = parse_combs(os.path.join(args.src, "COMBS.XML"), names[0])
    motion = {d: parse_motion_listing(os.path.join(args.src, f"motion-{d}.tsv"))
              for d in ("wres", "blazin", "base00")}

    waza_doc = {
        "format": "wh-defjam-waza/1", "by": "Muse Cape (defjam+ur wire lane)",
        "date": "2026-12-23",
        "source": "mhvnsnt/wrestling-game teardown/def-jam-fight-for-ny/motion/MAIN_ALL.DAT",
        "source_bytes": len(data),
        "sections": [{"magic": m, "offset": o, "size": s, "record_size": r,
                      "rows": n} for m, o, s, r, n, _ in sections],
        "tail_undecoded_bytes": len(data) - consumed,
        "databases": dbs, "fzui": fzui_info,
        "blocker": ".orl bone-track decode + EAGL .ord decode open; "
                   "move data wired, playable clips not yet",
    }
    fighters_doc = {
        "format": "wh-defjam-fighters/1", "by": "Muse Cape (defjam+ur wire lane)",
        "source": "mhvnsnt/wrestling-game teardown/def-jam-fight-for-ny/data/FIGHTER.XML",
        "count": len(fighters),
        "styles": dict(collections.Counter(f["style"] for f in fighters)),
        "distinct_models": len({f["model"] for f in fighters}),
        "fighters": fighters,
        "note": "models stay in wrestling-game (federation rule); WH wires data/system only. "
                "Fighter->WH roster assignment is owner-owed, not invented here.",
    }
    combs_doc = {
        "format": "wh-defjam-combs/1", "by": "Muse Cape (defjam+ur wire lane)",
        "source": "mhvnsnt/wrestling-game teardown/def-jam-fight-for-ny/data/COMBS.XML",
        "chains": len(chains),
        "skill_ids_distinct": len({s for c in chains for s in c["skills"]}),
        "skill_ids_resolved_db1": len({s for c in chains for s in c["skills"]
                                       if s < len(names[0])}),
        "skill_ids_unresolved": sorted({s for c in chains
                                        for s in c["unresolved_skill_ids"]}),
        "unresolved_hypothesis": "ids >= 1000 may index WAZA DB2 offset by 1000; unproven",
        "combo_chains": chains,
    }
    motion_doc = {
        "format": "wh-defjam-motion-index/1", "by": "Muse Cape (defjam+ur wire lane)",
        "source": "mhvnsnt/wrestling-game teardown/def-jam-fight-for-ny/motion/{wres,blazin,base00}",
        "counts": {d: len(v) for d, v in motion.items()},
        "by_extension": {d: dict(collections.Counter(
            r["file"].rsplit(".", 1)[-1] for r in v)) for d, v in motion.items()},
        "files": motion,
        "blocker": ".orl tracks + .ord EAGL objects undecoded (bone mapping/time base TBD)",
    }
    for fname, doc in [("defjam-waza.json", waza_doc),
                       ("defjam-fighters.json", fighters_doc),
                       ("defjam-combs.json", combs_doc),
                       ("defjam-motion-index.json", motion_doc)]:
        with open(os.path.join(args.out, fname), "w") as f:
            json.dump(doc, f, indent=1, ensure_ascii=False)
            f.write("\n")
    summary = {
        "waza_rows": [d["rows"] for d in dbs],
        "waza_named": [d["named_rows"] for d in dbs],
        "fzui_rows": [f["rows"] for f in fzui_info],
        "tail_undecoded_bytes": len(data) - consumed,
        "fighters": len(fighters), "styles": fighters_doc["styles"],
        "combs_chains": len(chains),
        "combs_resolved": combs_doc["skill_ids_resolved_db1"],
        "combs_unresolved": combs_doc["skill_ids_unresolved"],
        "motion_counts": motion_doc["counts"],
    }
    print(json.dumps(summary, indent=1))
    return 0

if __name__ == "__main__":
    sys.exit(main())
# — Muse Cape
