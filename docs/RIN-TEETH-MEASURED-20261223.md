# Rin teeth lines — measured from Tripo source, procedural removed — 2026-12-23

Owner: procedural/hand-tooled teeth lines wrong; he already has lines,
follow them, compute/measure, cut aperture along them.

## What was procedural (removed)
- Ellipse slit `((x/0.115)^2+((y-0.628)/0.010)^2<1)` — straight bar across
  the curved grin (proof panel 2).
- Periodic separator ticks `(x+0.12)%0.027` — evenly spaced hand-tooled
  vertical lines that don't match his actual teeth.

## Measured method (build_fullres.py)
1. Sample original Tripo basecolor at every face-centroid UV.
2. Dark linework = luminance < 0.22 in mouth region.
3. Per x-column (0.005 bins), histogram dark-face y: three bands measured —
   lower gum, mouth line, upper gum (42/37/42 column points).
4. Robust quadratic fit per band (sigma-clipped):
   lower [3.104,-0.012,0.572] rms 0.0009; mouth [2.361,-0.004,0.619]
   rms 0.0011; upper [1.515,0.003,0.661] rms 0.0008 (game frame).
   Mouth line curves up at corners (0.619 center -> ~0.65 at |x|=0.12),
   following his grin — not a straight bar.
5. Aperture cut = ONLY faces that are dark linework in the source texture
   (mouth line + existing vertical separators + gum lines) between the
   measured gum curves, |x|<0.13, plus 1,566 faces straddling the measured
   mouth curve. Total 41,384 faces cut of 4,979,296. White teeth faces
   never cut. No ellipse, no periodic ticks, nothing drawn.
6. Jaw-weight boundary = measured mouth curve at each vertex x, transition
   +-0.002 inside the dark line band. Also fixed: jaw weights were
   quantized to 0 in v3 (fall*2 swamped by head distance weight) so the
   mouth never actually opened; jaw now owns verts below the measured line.

GLB v4: gen/rin-tripo-fullres-rigged-v4.glb 44,046,440 bytes
sha256 326cc7e0558c3e4cb857b5fd8319e006a75ec834c2c5dba287bf05ea8f2612f2
(parts in repo: cat part0* > glb). Original topology/texture/material
preserved as before; Hunyuan = attire 2; aura = engine shell, not baked.
Measurement record: gen/rin-teeth-measured.json (points + fits).

Proof: proof/teeth-measured/rin-teeth-measured-proof.png
1 source / 2 old procedural (wrong) / 3 measured closed / 4 measured open.
Closed teeth lines now read exactly like source. Honest: jaw-open panel
still shows goo blobs + pink sock tint + some streaking at 14deg in CPU
render; in-engine verdict owed. — Muse Cape
