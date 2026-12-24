#!/usr/bin/env python3
"""LOCK-FIX / UNUSED-BASE gate — Western Heart (universal, all models).

Owner law Dec 24, 2026 09:26 CST: every fix locks; the thing changed FROM
locks as UNUSED_DO_NOT_USE; future builds start from the locked fix.

Usage:
  # prove a build base is the locked one (not an unused superseded base)
  gate_lock_fix_unused.py --fighter okashii-gyoza --base-sha256 <hex>
  gate_lock_fix_unused.py --fighter okashii-gyoza --base-file <path.glb>

  # prove a candidate did not regress below the locked quality floor
  gate_lock_fix_unused.py --fighter okashii-gyoza --candidate <path.glb>

Exit 0 PASS, exit 1 FAIL (unused base, or quality/topology/texture
regression below the locked floor). A FAIL is fixed by rebuilding on the
locked base, never by editing the registry to match a regressed build.
Registry: docs/lock-fix-unused-registry.json
Doc:      docs/LOCK-FIX-UNUSED-LAW-2026-12-24.md
— Muse Fringe
"""
import argparse, hashlib, json, struct, sys
from pathlib import Path

REGISTRY = Path(__file__).resolve().parent.parent / "docs" / "lock-fix-unused-registry.json"


def sha256_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def glb_stats(p):
    """verts/tris/joints/texture_px from the GLB JSON chunk (no deps)."""
    data = Path(p).read_bytes()
    if data[:4] != b"glTF":
        raise ValueError("not a GLB")
    jlen = struct.unpack("<I", data[12:16])[0]
    gltf = json.loads(data[20:20 + jlen])
    verts = tris = 0
    for mesh in gltf.get("meshes", []):
        for prim in mesh.get("primitives", []):
            pos = prim.get("attributes", {}).get("POSITION")
            if pos is not None:
                verts += gltf["accessors"][pos]["count"]
            idx = prim.get("indices")
            if idx is not None:
                tris += gltf["accessors"][idx]["count"] // 3
    joints = max((len(s.get("joints", [])) for s in gltf.get("skins", [])), default=0)
    tex = 0
    # texture pixel size lives in the image bytes; report declared images count
    # and let the registry floor check use bytes/verts/tris/joints when the
    # candidate is not byte-identical. PNG/JPEG headers parsed when embedded.
    bin_off = 20 + jlen
    bin_chunk = b""
    if bin_off + 8 <= len(data):
        blen = struct.unpack("<I", data[bin_off:bin_off + 4])[0]
        bin_chunk = data[bin_off + 8:bin_off + 8 + blen]
    for img in gltf.get("images", []):
        bv = img.get("bufferView")
        if bv is None or not bin_chunk:
            continue
        view = gltf["bufferViews"][bv]
        off, ln = view.get("byteOffset", 0), view["byteLength"]
        raw = bin_chunk[off:off + ln]
        if raw[:8] == b"\x89PNG\r\n\x1a\n" and len(raw) > 24:
            w, h = struct.unpack(">II", raw[16:24])
            tex = max(tex, w, h)
        elif raw[:2] == b"\xff\xd8":  # JPEG SOF scan
            i = 2
            while i + 9 < len(raw):
                if raw[i] != 0xFF:
                    break
                marker, seglen = raw[i + 1], struct.unpack(">H", raw[i + 2:i + 4])[0]
                if marker in (0xC0, 0xC1, 0xC2):
                    h, w = struct.unpack(">HH", raw[i + 5:i + 9])
                    tex = max(tex, w, h)
                    break
                i += 2 + seglen
    return {"verts": verts, "tris": tris, "joints": joints,
            "texture_px": tex, "bytes": len(data)}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--fighter", required=True)
    ap.add_argument("--base-sha256")
    ap.add_argument("--base-file")
    ap.add_argument("--candidate")
    ap.add_argument("--registry", default=str(REGISTRY))
    a = ap.parse_args()

    reg = json.loads(Path(a.registry).read_text())
    entry = next((e for e in reg["entries"] if e["fighter"] == a.fighter), None)
    if entry is None:
        print(f"FAIL: no lock registry entry for '{a.fighter}'. "
              "Measure and lock it before building (see docs/LOCK-FIX-UNUSED-LAW-2026-12-24.md).")
        return 1
    locked = entry["locked"]["sha256"]
    unused = {u["sha256"]: u for u in entry.get("unused_do_not_use", [])}
    fails = []

    base = a.base_sha256 or (sha256_file(a.base_file) if a.base_file else None)
    if base:
        if base in unused:
            fails.append(f"base hash {base} is UNUSED_DO_NOT_USE "
                         f"({unused[base]['reason']}) — rebuild on LOCKED {locked}")
        elif base != locked:
            fails.append(f"base hash {base} is not the LOCKED base {locked} "
                         "— future builds must start from the locked fix")
        else:
            print(f"base OK: LOCKED {locked}")

    if a.candidate:
        chash = sha256_file(a.candidate)
        if chash in unused:
            fails.append(f"candidate hash {chash} is UNUSED_DO_NOT_USE — "
                         "this is the superseded base, not a fix")
        stats = glb_stats(a.candidate)
        floor = entry["locked"]["floor"]
        for key in ("verts", "tris", "texture_px", "joints", "bytes"):
            if key in floor and stats[key] < floor[key]:
                fails.append(f"{key} regressed: candidate {stats[key]} < "
                             f"locked floor {floor[key]}")
        print(f"candidate {chash} stats={stats} floor={floor}")

    if fails:
        for f in fails:
            print("FAIL:", f)
        return 1
    print(f"PASS: {a.fighter} lock-fix/unused gate")
    return 0


if __name__ == "__main__":
    sys.exit(main())
