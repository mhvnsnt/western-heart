# Rin head-attach v17 — jaw/expressions no longer disconnect side of head

Owner correction 2026-12-23: opening mouth/expressions disconnected side
of head and jaw, hemisphere cut; head must stay attached all the way
around. Fix industry/computing way, no shortcuts/hand-tool.

## Root cause (measured, not guessed)
FACS v10 cheek Gaussians (`_cheekL/R`) had **no lateral mask** and
jawskin falloff ran to |x|=0.19 (ear line). Raycast-free vertex audit of
v10 morph fields (game frame, head |x|~0.19):
- side head |x|>0.16: AU12 max 0.027, 12,210 verts >1mm; AU26 max 0.019,
  12,326 >1mm; AU10 10,195 >1mm; creepy_grin max 0.042, 13,072 >1mm
- ear zone |x|>0.17: AU12/AU26/AU10 max 0.005–0.010, ~3,300 verts >1mm each
- top head y>0.75: AU12/AU26/AU10 thousands of verts >1mm
- `creepy_grin_stretch` is a composite of AU12+AU20+AU10+AU16 but clips
  stacked it **on top of its own AUs** (double-count), and fields were
  amplified 2.4x. Mouth-corner/cheek joint weights also reached ears.

That is the hemisphere cut: front-face fields dragging side/top head.

## Fix (compact-support facial deformation, standard face-rig practice)
- Every morph field multiplied by C1 smoothstep compact-support mask:
  exactly 0 for |x|>=0.160 (before ears), z<=-0.01 (back/side head),
  y>=0.75 (top head), y<=0.42. Smoothstep = zero value AND zero slope at
  boundary, so no seam/crease where field ends.
- Cheek centers pulled in (0.15->0.135) and narrowed; jawskin lateral
  0.10–0.19 -> 0.09–0.145.
- Face-joint (upperLip/lowerLip/cheek/chin) and mouth-corner weights get
  the same compact-support mask: zero at ears/side/top.
- Amplification 2.4x -> 1.5x; creepy composite weight = 0 in all FACS
  clips (AUs carry the expression, no double-count).
- Jaw bone weights unchanged (already mandible-patch only, lat
  0.115–0.145, front only, skull/ears 100% head — v6 audit).
- Preserved: original Tripo topology/texture, measured aperture, teeth,
  sealed black GNM mouth-bag/tongue/uvula, aura after-effect only.

## Audit gate
`game/tests/rin-head-attach-v17.test.mjs` + build audit: morph
displacement in side/ear/top/back regions must be exactly 0; lips/
corners still travel. Proof: front+side open v10 vs v17 + open/close GIF
(CPU PBR, labelled not in-engine).

Honest owed: in-engine verdict; port compact-support fields into
combined/Kunimitsu GLB lane (same vert order, fields drop in verbatim).

— Muse Cape

V17b: mandible ramus skin partially follows jaw (max 0.38 share, C1 taper
to 0 at ear/TMJ) so jawline stretches continuous, no hard patch seam;
AU26 clip weight halved (morph + jaw bone were double-dropping chin).
Black shape behind jaw in side proof is the v8 cavity lining blob —
contained-bag replacement is the combined-v16 lane, not this lane.

— Muse Cape
