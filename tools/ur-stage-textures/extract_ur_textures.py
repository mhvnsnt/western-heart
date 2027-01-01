#!/usr/bin/env python3
"""Urban Reign stage texture decoder + atlas packer (lane E, 2026-12-21).

WHY THIS EXISTS
  The 6 registered UR arenas (stage003/004/028/029/030/031) render real
  decoded geometry with vertex colours only: the original export decoded
  the stage textures (135 for stage003 alone, per lane-2 handoff) and
  discarded them, and per-face texture assignment is not in the shipped
  OBJs. The stage PPKs are held in the repo at
  teardown/urban-reign/ppks/stages/stageNNN.ppk.

DECODER HUNT (exhausted 2026-12-21, see docs/LANE-E-*.md)
  - Redux Editor (Jasonafex/urban-reign-redux): Windows portable exe,
    complete source NOT in the repo; needs a USA ISO. Not runnable here.
  - QuickBMS PPK script (ResHax/ZenHAX thread, OAleex 2024): container
    extract/reimport only, no texture decode, script behind forum zip.
  - Noesis: imports Namco NUDP/TIM2 (Tekken 5 PS2), no UR PPK/VMD plugin.
  - PCSX2 texture dump / TexMaster HD pack / Redux HD textures: dumped
    replacement textures keyed by GS hash — no per-face assignment to
    the shipped OBJ, so they cannot texture these shells correctly.
  => The community route that actually fits is: scan the held PPK for
     embedded PS2 TIM2 pictures (the Namco PS2 texture format; Tekken 5
     PS2 textures are TIM2, magic 54 49 4D 32), decode them here, pack
     one atlas per stage. This tool is that decoder. It is pure
     stdlib + Pillow, deterministic, and self-tested (--selftest).

USAGE (run where the PPKs are on disk — repo checkout):
  python3 tools/ur-stage-textures/extract_ur_textures.py \
      teardown/urban-reign/ppks/stages/stage003.ppk \
      --out game/assets/stages/ur/stage003_atlas.png \
      --manifest game/assets/stages/ur/stage003_atlas.json
  ... repeat for 004/028/029/030/031, then flip texturesReady=true
  for those defs in game/js/stages.js IN THE SAME COMMIT as the
  atlas files (builder is fail-loud if the atlas is missing).

HONEST LIMIT OF THIS TOOL ALONE
  It recovers every TIM2 picture in the PPK and packs the atlas.
  Mapping atlas cells onto OBJ faces still needs the per-mesh
  texture index from the stage VMD (teardown/urban-reign/stages/
  stageNNN.vmd.json is held in repo) joined to the OBJ face groups.
  The manifest records each picture's PPK offset/size so that join
  is mechanical. Do NOT flip texturesReady until the UV remap from
  that join is in the OBJ — a wrong atlas is worse than vertex
  colours. The join + flip is the exact remaining step, named in
  docs/LANE-E-ARENAS-MODES-2026-12-21.md.
"""
import argparse, hashlib, json, struct, sys
from pathlib import Path

TIM2_MAGIC = b"TIM2"

def _a8(v):  # PS2 alpha 0..128 -> 0..255
    return min(255, v * 2)

def decode_tim2(buf, off):
    """Decode first picture of a TIM2 at buf[off:]. Returns dict or None."""
    if buf[off:off+4] != TIM2_MAGIC or off + 16 > len(buf):
        return None
    _ver, _fmt, npics = buf[off+4], buf[off+5], struct.unpack_from("<H", buf, off+6)[0]
    if npics < 1:
        return None
    p = off + 16
    if p + 48 > len(buf):
        return None
    total, clut_size, image_size = struct.unpack_from("<III", buf, p)
    header_size, clut_colors = struct.unpack_from("<HH", buf, p+12)
    _pict_fmt, _mips, clut_type, image_type = buf[p+16], buf[p+17], buf[p+18], buf[p+19]
    width, height = struct.unpack_from("<HH", buf, p+20)
    if not (0 < width <= 2048 and 0 < height <= 2048) or total < 48:
        return None
    img = buf[p+header_size:p+header_size+image_size]
    clut = buf[p+header_size+image_size:p+header_size+image_size+clut_size]
    # CLUT entries: clut_type low nibble 1=16bpp 2=24bpp 3=32bpp
    palette = []
    ct = clut_type & 0x0F
    if ct == 3:
        for i in range(min(clut_colors, len(clut)//4)):
            r, g, b, a = clut[i*4:i*4+4]
            palette.append((r, g, b, _a8(a)))
    elif ct == 2:
        for i in range(min(clut_colors, len(clut)//3)):
            r, g, b = clut[i*3:i*3+3]
            palette.append((r, g, b, 255))
    elif ct == 1:
        for i in range(min(clut_colors, len(clut)//2)):
            v = struct.unpack_from("<H", clut, i*2)[0]
            palette.append(((v & 31)*255//31, ((v>>5) & 31)*255//31,
                            ((v>>10) & 31)*255//31, 255 if v & 0x8000 else 0))
    # PS2 CSM1 CLUT swizzle for 256-colour palettes
    if len(palette) == 256 and not (clut_type & 0x80):
        sw = palette[:]
        for i in range(256):
            j = (i & ~0x18) | ((i & 0x08) << 1) | ((i & 0x10) >> 1)
            sw[j] = palette[i]
        palette = sw
    px = []
    if image_type == 5:      # 8-bit indexed
        for i in range(width*height):
            idx = img[i] if i < len(img) else 0
            px.append(palette[idx] if idx < len(palette) else (255, 0, 255, 255))
    elif image_type == 4:    # 4-bit indexed
        for i in range(width*height):
            byte = img[i//2] if i//2 < len(img) else 0
            idx = (byte & 0x0F) if i % 2 == 0 else (byte >> 4)
            px.append(palette[idx] if idx < len(palette) else (255, 0, 255, 255))
    elif image_type == 3:    # 32-bit direct
        for i in range(width*height):
            r, g, b, a = (img[i*4:i*4+4] + b"\x00\x00\x00\x80")[:4]
            px.append((r, g, b, _a8(a)))
    elif image_type == 2:    # 24-bit direct
        for i in range(width*height):
            r, g, b = (img[i*3:i*3+3] + b"\x00\x00\x00")[:3]
            px.append((r, g, b, 255))
    elif image_type == 1:    # 16-bit direct
        for i in range(width*height):
            v = struct.unpack_from("<H", img, i*2)[0] if i*2+2 <= len(img) else 0
            px.append(((v & 31)*255//31, ((v>>5) & 31)*255//31,
                       ((v>>10) & 31)*255//31, 255 if v & 0x8000 else 0))
    else:
        return None
    return {"offset": off, "width": width, "height": height,
            "image_type": image_type, "clut_colors": clut_colors,
            "total_size": total, "pixels": px}

def scan_ppk(buf):
    """Every decodable TIM2 picture in the container, in offset order,
    de-duplicated by pixel hash (same texture stored twice = one cell)."""
    out, seen, i = [], set(), 0
    while True:
        i = buf.find(TIM2_MAGIC, i)
        if i < 0:
            break
        pic = decode_tim2(buf, i)
        if pic:
            h = hashlib.sha256(bytes(v for p in pic["pixels"] for v in p)).hexdigest()
            pic["sha256"] = h
            if h not in seen:
                seen.add(h); out.append(pic)
            i += max(16, pic["total_size"])
        else:
            i += 4
    return out

def pack_atlas(pics, out_png, max_w=2048):
    from PIL import Image
    # shelf pack, tallest first, deterministic
    order = sorted(range(len(pics)), key=lambda k: (-pics[k]["height"], k))
    x = y = shelf_h = 0
    cells = {}
    for k in order:
        w, h = pics[k]["width"], pics[k]["height"]
        if x + w > max_w:
            x, y, shelf_h = 0, y + shelf_h, 0
        cells[k] = (x, y)
        x += w; shelf_h = max(shelf_h, h)
    atlas_h = y + shelf_h
    atlas = Image.new("RGBA", (max_w, max(1, atlas_h)), (0, 0, 0, 0))
    manifest = []
    for k, pic in enumerate(pics):
        im = Image.new("RGBA", (pic["width"], pic["height"]))
        im.putdata(pic["pixels"])
        cx, cy = cells[k]
        atlas.paste(im, (cx, cy))
        manifest.append({kk: pic[kk] for kk in
                         ("offset", "width", "height", "image_type",
                          "clut_colors", "total_size", "sha256")} |
                        {"cell": [cx, cy], "uv": [cx/max_w, cy/max(1, atlas_h),
                         (cx+pic["width"])/max_w, (cy+pic["height"])/max(1, atlas_h)]})
    atlas.save(out_png)
    return {"atlas": str(out_png), "width": max_w, "height": atlas_h,
            "pictures": manifest}

def make_tim2_fixture():
    """Synthetic 4x2 8-bit indexed TIM2, palette red/green/blue/white."""
    palette = bytes([255,0,0,128, 0,255,0,128, 0,0,255,128, 255,255,255,128])
    img = bytes([0,1,2,3,3,2,1,0])
    header_size = 48
    total = header_size + len(img) + len(palette)
    pic = struct.pack("<IIIHHBBBBHHQQII", total, len(palette), len(img),
                      header_size, 4, 0, 1, 3, 5, 4, 2, 0, 0, 0, 0)
    assert len(pic) == 48, len(pic)
    return b"TIM2" + bytes([4, 0]) + struct.pack("<H", 1) + b"\x00"*8 + pic + img + palette

def selftest():
    buf = b"\x00"*64 + make_tim2_fixture() + b"\xff"*32 + make_tim2_fixture()
    pics = scan_ppk(buf)
    assert len(pics) == 1, f"dedupe failed: {len(pics)}"
    p = pics[0]
    assert (p["width"], p["height"]) == (4, 2)
    assert p["pixels"][0] == (255, 0, 0, 255), p["pixels"][0]
    assert p["pixels"][1] == (0, 255, 0, 255)
    assert p["pixels"][4] == (255, 255, 255, 255)
    import tempfile, os
    with tempfile.TemporaryDirectory() as d:
        m = pack_atlas(pics, os.path.join(d, "atlas.png"))
        assert m["pictures"][0]["cell"] == [0, 0]
        assert os.path.getsize(os.path.join(d, "atlas.png")) > 0
    print("SELFTEST PASS: TIM2 scan+decode+dedupe+atlas pack (4x2 indexed fixture)")
    return 0

def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("ppk", nargs="?")
    ap.add_argument("--out")
    ap.add_argument("--manifest")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args(argv)
    if a.selftest:
        return selftest()
    if not a.ppk or not a.out:
        ap.error("ppk and --out required (or --selftest)")
    buf = Path(a.ppk).read_bytes()
    pics = scan_ppk(buf)
    print(f"{a.ppk}: {len(buf)} bytes, {len(pics)} unique TIM2 pictures")
    for p in pics:
        print(f"  @{p['offset']} {p['width']}x{p['height']} type={p['image_type']} "
              f"clut={p['clut_colors']} sha={p['sha256'][:12]}")
    if not pics:
        print("FAIL-LOUD: no TIM2 pictures decoded — textures are NOT "
              "TIM2-embedded in this PPK; do not flip texturesReady.",
              file=sys.stderr)
        return 2
    m = pack_atlas(pics, a.out)
    if a.manifest:
        Path(a.manifest).write_text(json.dumps(m, indent=1))
    print(f"atlas -> {a.out} ({m['width']}x{m['height']}, {len(pics)} cells)")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
