# Rin v21 — extreme-wide creepy jaw, stretch blending, no tears/holes

Owner 2026-12-23: jaw/mouth opening needs blending/mesh-vertex
stretching so it doesn't tear/hole/deform the face past source, and
Rin must unrealistically open his jaw extremely wide (creepy
super-open) with face stretching/deforming correctly, no holes in
face/skin. Industry-standard/computing, no hand-tool/shortcut.

Base: v20 (interior mouth wall black, teeth preserved, exterior
untouched; contained bag/GNM sock; FACS morphs; 73 joints; Kunimitsu).

## Method
1. **Harmonic jaw skin weights** (bounded-harmonic-weights route):
   Laplace equation solved (CG, residual 6.6e-10) over the actual
   Tripo mesh graph (7,488,472 unique edges) in the lower-face band
   (184,531 free verts). Dirichlet boundaries = existing weights at
   rigid mandible/lower-teeth, skull/ears/top/back/upper-teeth.
   Harmonic field is continuous across every edge by construction —
   no weight discontinuity to tear. Blended alpha 0.3 toward harmonic
   (delta clipped ±0.4; alpha 1.0 measured lower strain but cheek
   ramus flapped visually, rejected by proof render). Head weight
   absorbs the delta; mouth-corner/other weights preserved.
2. **PSD corrective morph** `extreme_jaw_open_corrective`: graph-
   Laplacian-smoothed (lambda 40) extreme-pose (48deg) displacement
   minus LBS displacement, compact support exactly 0 at teeth/ears,
   driven at 0.6 in clip. Small by design — harmonic weights do most
   of the work; corrective removes residual collapse.
3. **Cavity stretch morphs**: oral bag side walls fill the aperture
   at extreme (upper widen, lower tuck in — widening the lower bag
   poked outside the jaw, caught in proof, fixed), GNM sock and
   tongue stretch so no hole opens between lower teeth and cavity
   floor. Teeth stay rigid on the jaw bone, morph displacement on
   teeth/ears = 0 exactly.
4. **Clip `creepy_extreme_jaw_open`** (2.4s loop): jaw 0→52deg
   (existing clips max ~24deg), TMJ forward/down glide, FACS AUs at
   reduced stack (creepy composite NOT stacked on its own AUs),
   corrective + bag/sock/tongue morphs, mouth corners, tongue,
   head tilt.

Tripo topology/texture/UVs preserved; only jaw/head weights in the
lower-face band + morphs + clip added. Aura after-effect only, ooze
separate.

## Audit (skin face edges, 791,538; teeth band excluded)
Edge strain |len/rest − 1|, old weights/no morph → v21:
- 20deg: p95 0.131→0.100, tear edges (>100%) 41→29
- 35deg: p95 0.181→0.148, tear 335→112
- 48deg: p95 0.247→0.189, tear 1,666→753
- 52deg: p95 0.277→0.202, p99 0.732→0.519, tear 2,686→1,099
- Jaw weight gradient across face edges: max 0.157→0.124, p99
  0.020→0.017
Residual tear-proxy edges are degenerate micro-edges at the aperture
rim/teeth linework, not visible holes: proof front/3-4 at 52deg
shows black cavity filling the whole opening, teeth intact, head
attached side/back, no black clipping out of skin.

Honest owed: side/back at 52deg still shows stretched cheek-ramus
skin streaks/flap under the ear (grin aperture is cut almost to the
ears; a cheek membrane mesh is the next step if owner wants that
cleaner); software render, not in-engine; owner eye verdict +
in-engine capture owed. GLB `roster/rin/source/rin-jaw-extreme-v21.glb`
in 25 parts (`cat *.part* > glb`), sha256 in manifest. Build/render/
audit in docs/, gate `game/tests/rin-jaw-extreme-v21.test.mjs` PASS
locally. Merge green-only, stacked on v20 branch.

— Muse Cape
