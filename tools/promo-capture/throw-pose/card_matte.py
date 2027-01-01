# Exact alpha matte of a two-background render (2026-12-09, Pantera STEP6 card photo): the same frame rendered by the
# game on a black and on a white clear colour (pantera-card-probe.mjs). alpha = 1 - (white - black), colour =
# black / alpha (premultiplied -> straight). Then a square crop around the opaque pixels (top margin, bust framing)
# resized to the card size. No colour grading: every RGB value comes from the game render.
# usage: card_matte.py black.png white.png out.png [size] [top_margin_frac]
import sys, numpy as np
from PIL import Image
b = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float64) / 255
w = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.float64) / 255
out = sys.argv[3]; size = int(sys.argv[4]) if len(sys.argv) > 4 else 320; top = float(sys.argv[5]) if len(sys.argv) > 5 else 0.04
a = np.clip(1 - (w - b).mean(2), 0, 1)
rgb = np.where(a[..., None] > 1e-3, np.clip(b / np.maximum(a[..., None], 1e-3), 0, 1), 0)
img = np.dstack([rgb, a]); H, W = a.shape
ys, xs = np.nonzero(a > 0.05)
y0 = max(0, ys.min() - int(top * H)); side = min(H - y0, W)
cx = int((xs.min() + xs.max()) / 2); x0 = max(0, min(W - side, cx - side // 2))
crop = (img[y0:y0 + side, x0:x0 + side] * 255).round().astype(np.uint8)
Image.fromarray(crop, 'RGBA').resize((size, size), Image.LANCZOS).save(out, optimize=True)
print(out, 'crop', x0, y0, side, 'opaque px', int((a > 0.99).sum()), 'max|w-b| outside', round(float((w - b).mean(2)[a < 0.01].min() if (a < 0.01).any() else 0), 4))
