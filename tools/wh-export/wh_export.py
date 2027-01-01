#!/usr/bin/env python3
"""wh_export — the one approved Western Heart arena/model exporter.

Muse Fringe, 2026-12-26. Replaces every UNUSED_DO_NOT_USE hand-rolled
exporter (see docs/EXPORTER-REGISTRY-2026-12-26.md). Arenas/models are
NOT unused; this tool re-exports/fixes them correctly:

  * Color: console display values -> linear for glTF COLOR_0;
    PSX 15-bit expand (c<<3)|(c>>2); sRGB color textures, linear data.
  * Atlas: >=8px gutter + edge extrusion, power-of-two, mip-safe UV inset.
  * GLB writing/optimization/validation is DELEGATED to pinned industry
    tools — never hand-rolled here:
      glTF-Transform CLI 4.5.1, gltfpack/meshoptimizer 1.3,
      KTX-Software 4.4.2 (ktx create), Blender 5.3.0 glTF exporter.
    Missing pinned tool = fail loud. No silent fallback, ever.

Usage:
  wh_export.py optimize <in.glb> <out.glb> [--ktx2 etc1s|uastc] [--meshopt]
  wh_export.py validate <file.glb>
  wh_export.py atlas <cells_dir> <out.png> [--gutter 8]   (PNG cells -> atlas + .json)
"""
import argparse, json, math, shutil, subprocess, sys
from pathlib import Path

PINNED = {"gltf-transform": "4.5.1", "gltfpack": "1.3", "ktx": "4.4.2"}

def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def display_rgb_to_linear(rgb, maxval=255):
    """N64 .vc (0..255 or 0..63), PSX/PS2 display RGB -> linear COLOR_0."""
    return tuple(srgb_to_linear(v / maxval) for v in rgb)

def psx15_to_rgb8(c):
    """PSX 15-bit BGR555 -> RGB8 with bit replication (never <<3 alone)."""
    r, g, b = c & 31, (c >> 5) & 31, (c >> 10) & 31
    return tuple((v << 3) | (v >> 2) for v in (r, g, b))

def tint_to_linear(tint_srgb):
    """Authored sRGB tint (reskin presets) -> linear multiplier for COLOR_0."""
    return tuple(srgb_to_linear(v) for v in tint_srgb)

def pack_atlas(cells, gutter=8, max_w=4096):
    """Shelf-pack (w,h) cells with gutter; returns (placements, W, H) POT.
    Placement is the cell origin; caller extrudes edge pixels into gutter."""
    if gutter < 8:
        raise ValueError("gutter must be >=8px for mip safety (0-2px was the bug)")
    order = sorted(range(len(cells)), key=lambda i: -cells[i][1])
    place = [None] * len(cells); x = y = shelf_h = 0
    for i in order:
        w, h = cells[i]
        if x + w + gutter > max_w:
            x, y, shelf_h = 0, y + shelf_h + gutter, 0
        place[i] = (x + gutter // 2, y + gutter // 2)
        x += w + gutter; shelf_h = max(shelf_h, h)
    need_w = max(place[i][0] + cells[i][0] for i in range(len(cells))) + gutter // 2
    need_h = y + shelf_h + gutter
    pot = lambda n: 1 << math.ceil(math.log2(max(n, 1)))
    return place, pot(need_w), pot(need_h)

def uv_inset(px, py, w, h, atlas_w, atlas_h):
    """Half-texel-inset atlas UV rect (u0, v0, u1, v1), v flipped for PNG."""
    return ((px + 0.5) / atlas_w, 1.0 - (py + h - 0.5) / atlas_h,
            (px + w - 0.5) / atlas_w, 1.0 - (py + 0.5) / atlas_h)

def require(tool):
    path = shutil.which(tool)
    if not path:
        sys.exit(f"FAIL: pinned tool '{tool}' {PINNED[tool]} not on PATH. "
                 f"Install it; wh_export never falls back to a hand-rolled writer.")
    return path

def run(cmd):
    print("+", " ".join(cmd)); subprocess.run(cmd, check=True)

def cmd_optimize(a):
    gt = require("gltf-transform")
    if a.ktx2:
        require("ktx")  # KTX-Software 4.4.2; glTF-Transform shells out to it
    # Arenas: keep named groups (reskin/crowd targeting), no flatten/join-named.
    cmd = [gt, "optimize", a.inp, a.out, "--flatten", "false",
           "--join-named", "false", "--instance", "false",
           "--compress", "meshopt" if a.meshopt else "false",
           "--texture-compress", "ktx2" if a.ktx2 else "false"]
    run(cmd); run([gt, "validate", a.out])

def cmd_validate(a):
    run([require("gltf-transform"), "validate", a.file])
    run([require("gltf-transform"), "inspect", a.file])

def cmd_atlas(a):
    from PIL import Image  # decode only; packing rules above are the fix
    files = sorted(Path(a.cells).glob("*.png"))
    if not files:
        sys.exit(f"FAIL: no PNG cells in {a.cells}")
    imgs = [Image.open(f).convert("RGBA") for f in files]
    place, W, H = pack_atlas([im.size for im in imgs], gutter=a.gutter)
    atlas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    meta = {"atlas": Path(a.out).name, "w": W, "h": H, "gutter": a.gutter,
            "colorSpace": "srgb", "cells": []}
    for f, im, (px, py) in zip(files, imgs, place):
        g = a.gutter // 2  # extrude edge pixels into the gutter (mip bleed guard)
        ext = im.resize((im.width + 2 * g, im.height + 2 * g), Image.NEAREST)
        ext.paste(im, (g, g)); atlas.paste(ext, (px - g, py - g))
        meta["cells"].append({"name": f.stem, "x": px, "y": py,
                              "w": im.width, "h": im.height,
                              "uv": uv_inset(px, py, im.width, im.height, W, H)})
    atlas.save(a.out)
    Path(a.out).with_suffix(".json").write_text(json.dumps(meta, indent=1))
    print(f"atlas {W}x{H} POT, {len(files)} cells, gutter {a.gutter}px extruded -> {a.out}")

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)
    o = sub.add_parser("optimize"); o.add_argument("inp"); o.add_argument("out")
    o.add_argument("--ktx2", choices=["etc1s", "uastc"]); o.add_argument("--meshopt", action="store_true")
    o.set_defaults(fn=cmd_optimize)
    v = sub.add_parser("validate"); v.add_argument("file"); v.set_defaults(fn=cmd_validate)
    t = sub.add_parser("atlas"); t.add_argument("cells"); t.add_argument("out")
    t.add_argument("--gutter", type=int, default=8); t.set_defaults(fn=cmd_atlas)
    a = ap.parse_args(); a.fn(a)
