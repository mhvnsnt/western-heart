#!/usr/bin/env python3
"""Select portrait from a textured clay_render frame, for fighters whose card can't be
captured with tools/portraits/capture.mjs because this machine has no browser.

The frame comes from tools/anim/clay_render.mjs: the game's own loader, materials and
bank-stance retarget (game/js/t3anims.js), drawn by a software rasterizer with the model's
textures. Not the WebGL game renderer, so re-run capture.mjs when a browser is available.

Steps: clay_render's background is a fixed per-pixel gradient
(v = 34 + floor(18 * (i / W) / H), blue +6), so any pixel that differs from it exactly is
the fighter. That mask becomes alpha. The card is a square crop of the upper body
(top of the head down to ~CROP_FRAC of the figure's height), scaled to 320x320 RGBA,
the size and framing of the capture.mjs cards.

Usage:
  node tools/anim/clay_render.mjs --fighter ID --size 1000x1000 --views front --secs 0.07 --out /tmp/p-ID
  python3 tools/portraits/node_portrait.py /tmp/p-ID/stance/f000.png game/assets/portraits/ID.png
"""
import sys
from PIL import Image

CROP_FRAC = 0.42  # head + shoulders + chest, like the capture.mjs cards
BORDER = 4        # clay_render draws a 4 px red border on frames a gate fails


def main(src, dst, size=320):
    im = Image.open(src).convert('RGB')
    W, H = im.size
    px = im.load()
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    op = out.load()
    xs, ys = [], []
    for y in range(BORDER, H - BORDER):
        for x in range(BORDER, W - BORDER):
            i = y * W + x
            v = 34 + (18 * i // W) // H
            r, g, b = px[x, y]
            if (r, g, b) != (v, v, v + 6):
                op[x, y] = (r, g, b, 255)
                xs.append(x); ys.append(y)
    if not xs:
        sys.exit('no figure pixels found')
    top, bot = min(ys), max(ys)
    side = int((bot - top) * CROP_FRAC)
    # centre the crop on the figure's pixels inside the crop band
    band = [x for x, y in zip(xs, ys) if y <= top + side]
    cx = (min(band) + max(band)) // 2
    y0 = max(0, top - side // 12)
    box = (cx - side // 2, y0, cx - side // 2 + side, y0 + side)
    card = out.crop(box).resize((size, size), Image.LANCZOS)
    card.save(dst)
    print(f'{dst}: figure y {top}..{bot}, crop {box} -> {size}x{size}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
