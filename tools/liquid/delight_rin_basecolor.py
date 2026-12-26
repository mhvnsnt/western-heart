#!/usr/bin/env python3
"""Rin top-lip colour squares: root cause + source-derived fix.

Diagnosis (measured 2026-12-23): the squares are NOT mesh topology and NOT
sampler settings (GLB sampler is already LINEAR / LINEAR_MIPMAP_LINEAR).
The Tripo basecolor itself is pink patchy UV islands with baked shading:
adjacent islands differ in brightness/hue, so island borders read as
rectangular colour squares across the upper lip/face.

Industry fix = delighting / seam levelling (same family as photogrammetry
delight + texture seam levelling in Substance/Meshroom): keep the source's
dark linework (teeth separators, mouth line) verbatim, replace the baked
pink island shading on bright skin/teeth with a smooth near-white derived
from the source's own low-frequency luminance. Rin is a white featureless
character (owner canon), so neutral white is the source intent, not a
repaint. Normal/ORM maps untouched; topology/UVs untouched.

— Muse Cape
"""
import json, sys
import numpy as np
from PIL import Image, ImageFilter

def delight(src_path, out_path):
    im = Image.open(src_path).convert('RGB')
    a = np.asarray(im).astype(np.float32) / 255.0
    lum = a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    # dark linework mask: teeth separators / mouth line stay source-verbatim
    dark = lum < 0.45
    # low-frequency source luminance with dark linework inpainted bright,
    # so blur does not bleed black teeth lines into skin
    bright = np.where(dark, 0.93, lum)
    blur = np.asarray(Image.fromarray((bright * 255).astype(np.uint8))
                      .filter(ImageFilter.GaussianBlur(48))).astype(np.float32) / 255.0
    # smooth skin: near-white, +-3% source luminance variation, neutral
    var = np.clip(blur / max(blur[~dark].mean(), 1e-6), 0.9, 1.1)
    skin_lum = 0.965 * (0.97 + 0.03 * var)
    skin = np.stack([skin_lum, skin_lum * 0.995, skin_lum * 0.99], -1)
    # smooth blend across the linework boundary (no hard mask edge)
    t = np.clip((lum - 0.42) / 0.18, 0, 1)[..., None]
    t = t * t * (3 - 2 * t)
    out = a * (1 - t) + skin * t
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(out_path, quality=94)
    def stats(x):
        l = x @ np.array([0.2126, 0.7152, 0.0722], np.float32)
        m = l > 0.6  # bright skin/teeth only
        pink = float((x[..., 0] - x[..., 2])[m].mean())
        # island-square edge energy: gradient magnitude on bright pixels
        gx = np.abs(np.gradient(l, axis=1))[m].mean()
        gy = np.abs(np.gradient(l, axis=0))[m].mean()
        return {'pinkness_RminusB_bright': round(pink, 4),
                'edge_energy_bright': round(float(gx + gy), 5),
                'dark_linework_frac': round(float((l < 0.45).mean()), 4)}
    return {'before': stats(a), 'after': stats(out),
            'dark_pixels_preserved_frac': round(float((np.abs(out - a).max(-1)[dark] < 0.02).mean()), 4)}

if __name__ == '__main__':
    print(json.dumps(delight(sys.argv[1], sys.argv[2]), indent=1))

def level_normal(src_path, out_path, flat_blend=0.75):
    """Normal-map island patches also read as squares in specular; blend
    75% toward flat tangent normal, renormalize. Geometry keeps the form."""
    a = np.asarray(Image.open(src_path).convert('RGB')).astype(np.float32) / 255.0
    n = a * 2 - 1
    n = n * (1 - flat_blend) + np.array([0, 0, 1], np.float32) * flat_blend
    n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9
    Image.fromarray(((n * 0.5 + 0.5) * 255).astype(np.uint8)).save(out_path)
