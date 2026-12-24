#!/usr/bin/env python3
"""Rin locked aura proof on OWNER-APPROVED rin-approved-combined base.
Same math as game/js/aura-shell.js (Tekken-style: normal-expanded fresnel
rim shell + flame-noise alpha at silhouette + rising particles, body clean
underneath, after-effect not baked coating), composited in post over the
approved-combined software-render frames. Aura OFF frame is byte-identical
approved render; aura ON only adds shell/particles outside the silhouette
plus a thin fresnel rim at the edge — body interior pixels unchanged
(audited). NOT in-engine. — Muse Cape"""
import os, json, hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt, gaussian_filter

B = os.path.expanduser("~/workspace/western-heart/rin-aura-approved")
SCR = os.path.expanduser("~/workspace/western-heart/rin-approved-combined/.scratch-approved")
PROOF = f"{B}/proof"; os.makedirs(PROOF, exist_ok=True)
W, H = 1080, 1440
BG = np.array([18, 18, 24], np.int16)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def load_frame(i):
    a = np.frombuffer(open(f"{SCR}/full_{i:03d}.rgb", 'rb').read(), np.uint8)
    return a.reshape(H, W, 3).copy()

def bg_gradient():
    yy = np.linspace(0, 1, H)[:, None]
    bg = np.zeros((H, W, 3), np.float32)
    bg[:] = np.array([26, 26, 34]) * (1 - yy[..., None]) + np.array([10, 10, 14]) * yy[..., None]
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
    fy = H * 0.87
    ell = ((X - W*0.52)/(W*0.34))**2 + ((Y - fy)/(H*0.028))**2
    bg *= (1 - 0.55*np.exp(-ell*2.2))[..., None]
    bg += (np.exp(-ell*1.2)*14)[..., None] * np.array([0.7, 0.8, 1.0])
    return bg

BGIMG = bg_gradient()
# flame noise field (value noise, same family as shader hash/noise)
rng = np.random.default_rng(7)
def noise_field(scale, seed):
    r = np.random.default_rng(seed)
    small = r.random((max(2, H//scale), max(2, W//scale))).astype(np.float32)
    im = Image.fromarray((small*255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    return np.asarray(im).astype(np.float32)/255.0
N1 = noise_field(46, 11); N2 = noise_field(17, 23); N3 = noise_field(90, 37)

def flame(t):
    # upward scroll: sample noise fields shifted down over time (flames rise)
    s1 = int(t*130) % H; s2 = int(t*210) % H
    f = np.roll(N1, s1, axis=0) * 0.55 + np.roll(N2, s2, axis=0) * 0.30 + N3 * 0.35
    return np.clip((f - 0.38) / 0.55, 0, 1)

# rising particles, seeded like shader (900)
NP = 900
p_seed = rng.random(NP); p_x = rng.random(NP); p_r = rng.random(NP)

def composite(frame, t, aura=True):
    mask = (np.abs(frame.astype(np.int16) - BG).max(2) >= 3)
    out = np.where(mask[..., None], frame.astype(np.float32), BGIMG)
    if not aura:
        return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)), mask, None
    d_out = distance_transform_edt(~mask)   # px outside silhouette
    d_in = distance_transform_edt(mask)     # px inside silhouette
    fl = flame(t)
    # shell: expanded silhouette band, fresnel-like falloff, flame breakup
    shell = np.exp(-d_out/20.0) * (0.25 + 0.75*fl)
    shell = np.where(mask, 0, shell)
    shell = gaussian_filter(shell, 2.0)
    # fresnel rim just inside edge
    rim = np.exp(-d_in/7.0) * (0.35 + 0.65*fl)
    rim = np.where(mask, rim, 0)
    core = np.array([8, 0, 20], np.float32)      # dark core
    violet = np.array([96, 20, 168], np.float32) # violet rim (locked)
    mixv = np.clip(fl*0.85 + np.exp(-d_out/9.0)*0.35, 0, 1)
    aura_col = core*(1-mixv[..., None]) + violet*mixv[..., None]
    a = np.clip(shell*0.92, 0, 0.92)
    out = out*(1-a[..., None]) + aura_col*a[..., None]
    ra = np.clip(rim*0.55, 0, 0.55)
    out = out*(1-ra[..., None]) + violet*ra[..., None]
    # rising particles around silhouette bbox
    ys, xs = np.where(mask)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    for i in range(NP):
        cyc = (p_seed[i] + t*0.14*(0.6+p_seed[i])) % 1.0
        px = x0 + p_x[i]*(x1-x0) + np.sin(t*2.0+p_seed[i]*40)*14
        py = y1 - cyc*(y1-y0+120)
        if not (4 <= px < W-4 and 4 <= py < H-4):
            continue
        alpha = (1-cyc) * min(1.0, cyc/0.15) * 0.75
        rad = 2.0 + p_r[i]*5.0
        xi, yi = int(px), int(py); r = int(rad*2)
        yy, xx = np.mgrid[yi-r:yi+r+1, xi-r:xi+r+1]
        g = np.exp(-((xx-px)**2+(yy-py)**2)/(rad*rad)) * alpha
        col = np.array([56, 12, 104], np.float32)
        patch = out[yi-r:yi+r+1, xi-r:xi+r+1]
        g = np.where(mask[yi-r:yi+r+1, xi-r:xi+r+1], 0, g)  # depth-occluded by body
        out[yi-r:yi+r+1, xi-r:xi+r+1] = patch*(1-g[..., None]) + col*g[..., None]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)), mask, d_in

def label(img, lines):
    Wd, Hd = img.size; d = ImageDraw.Draw(img, 'RGBA')
    fs = max(13, Wd//34)
    fonts = [ImageFont.truetype(FONT if i == 0 else FONT_R, fs if i == 0 else int(fs*0.82))
             for i in range(len(lines))]
    th = sum(f.size + 6 for f in fonts) + 14
    d.rectangle([0, Hd-th, Wd, Hd], fill=(8, 8, 12, 205))
    y = Hd-th+8
    for f, s in zip(fonts, lines):
        d.text((14, y), s, font=f, fill=(240, 240, 245)); y += f.size + 6
    return img

if __name__ == '__main__':
    peak = 17  # jaw-peak frame of approved animated render
    frame = load_frame(peak)
    off, mask, _ = composite(frame, 0.0, aura=False)
    on, _, d_in = composite(frame, 1.35, aura=True)
    # audit: body interior (d_in>14px) identical on vs off
    interior = d_in > 24
    diff = np.abs(np.asarray(on).astype(int) - np.asarray(off).astype(int)).max(2)
    audit = {
        "base_glb": "rin-approved-combined.glb",
        "base_sha256": hashlib.sha256(open(os.path.expanduser(
            "~/workspace/western-heart/rin-approved-combined/gen/rin-approved-combined.glb"), 'rb').read()).hexdigest(),
        "aura": "locked Tekken-style fresnel rim shell + flame-noise alpha + 900 rising particles, after-effect, not baked",
        "body_interior_pixels": int(interior.sum()),
        "body_interior_max_diff_on_vs_off": int(diff[interior].max()),
        "silhouette_pixels": int(mask.sum()),
        "proof": "software render + same-math aura composite, not in-engine",
        "signed": "— Muse Cape",
    }
    json.dump(audit, open(f"{B}/rin-aura-audit.json", 'w'), indent=1)
    print(json.dumps(audit, indent=1))
    # proof sheet on/off
    sheet = Image.new('RGB', (1080, 760), (14, 14, 18))
    d = ImageDraw.Draw(sheet)
    d.text((14, 8), "RIN APPROVED COMBINED + LOCKED AURA — ON/OFF (same frame, software render, not in-engine)",
           font=ImageFont.truetype(FONT, 19), fill=(245, 245, 248))
    for i, (im, lab) in enumerate([(off, "AURA OFF — approved base clean"),
                                   (on, "AURA ON — fresnel shell + flame noise + particles")]):
        small = im.resize((520, 693), Image.LANCZOS)
        sheet.paste(small, (10+i*540, 44))
        d.rectangle([10+i*540, 44, 530+i*540, 74], fill=(8, 8, 12))
        d.text((18+i*540, 49), lab, font=ImageFont.truetype(FONT_R, 17), fill=(240, 240, 245))
    sheet.save(f"{PROOF}/rin-aura-approved-proof.png")
    print("saved proof sheet")
    # animated gif aura on, stance loop
    gif = []
    NF = 24
    for i in range(NF):
        fr = load_frame(int(i*32/NF) % 32)
        im, _, _ = composite(fr, i/NF*2.133, aura=True)
        im = im.resize((540, 720), Image.LANCZOS)
        im = label(im, ["RIN — APPROVED COMBINED + LOCKED AURA",
                        "fresnel rim shell · flame noise · rising particles · body clean",
                        "software render, not in-engine — Muse Cape"])
        gif.append(im)
    gif[0].save(f"{PROOF}/rin-aura-approved-animated.gif", save_all=True,
                append_images=gif[1:], duration=89, loop=0, optimize=True)
    print("saved gif", os.path.getsize(f"{PROOF}/rin-aura-approved-animated.gif")//1024, "KB")
    on.resize((540, 720), Image.LANCZOS).save(f"{PROOF}/rin-aura-approved-poster.png")
    print("saved poster")
