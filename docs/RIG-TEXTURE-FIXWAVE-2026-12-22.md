# Western Heart rig + texture fix wave — 2026-12-22

Owner verdicts 19:41-19:42 CST (Burger + a second name transcribed
"ammonia", uncertain — all affected models fixed so it is covered
either way; Purple Rain + Negativo textures broken through export;
schematic/2D proof banned as gameplay proof) and owner plain yes
20:33 CST to check out / run `mhvnsnt/western-heart` origin/main
(142bfa40+, built on 7045bd25). Netlify batch guard (owner
21:17 CST): max one production deploy/day, batch after 20:00 CST
or 5+ PRs, `[skip netlify]` except the final batch merge, first
batch Dec 23 — this lane lands as a PR only, no main merge outside
the batch.

## What was actually broken (measured, source-exact)

### Textures — Purple Rain / Negativo (+ whole-roster audit)
Quantized re-exports (`model-rerig`, `*-refit`, `model-rigged-cdn`
class) store UVs scaled down ~16x (measured UV range 0..0.0625 on
purplerain/negativo) and compensate with `KHR_texture_transform`
(scale 16.003664). The proof renderer (`tools/anim/tex_decode.mjs`
+ clay rasterizer) dropped the transform, so it sampled only the
texture corner — dark purple / white-black cropped sheets. The
game's three.js loader applies the transform; the proof path now
does too (offset/rotation/scale per spec).

Whole-roster texture audit (83 default models, GLB headers):
16 models carry texture transforms (purplerain, negativo,
cainelias, dio, dxmmii, gyou, kingtyrant, gashadokuro, thor,
scimitar, kiko-tanaka, cyborgx, parvati, vixen/menajerii,
madelyn test rig, star-house49). All now render through the
transform. 24 bf-* models carry WebP textures
(`EXT_texture_webp`) the Node proof path could not decode
(rendered grey / reported missing); `tex_decode` now decodes WebP
via ffmpeg. No wrong-slot base-colour maps found in the 83.

Texture gate family added to `roster_dynamic_gate.mjs`: base
texture present + decoded, UVs present, single-material UV
coverage after transform must cover the texture (not a corner,
not tiled), base colour must not point at a normal/ORM image.
Texture fails count against clean — purplerain/negativo can no
longer be "gate-clean but texture-broken".

### Skin weights — Burger + crush family
Measured: Pantera (clean standard) far-influence mass 2.2%,
22 core bones. Burger far-influence mass 11.7% — vertices carrying
weight from bones far from the vertex in bind space; when those
bones rotate apart the blend crushes/stretches away from the
source look. Generic cleanup (`game/js/skin-cleanup.js`, applied
once per geometry in `assets.createInstance`, so game + gate +
every attire share it; source GLBs untouched):
drop distant influences (bone-segment distance > 0.25 × body
height, w<0.65; a far bone may still own a vertex outright),
renormalize, strongest always kept. Deferred-apply mass gate:
only large meshes (>50k verts) whose pruned far-influence mass
exceeds 6% are cleaned (Burger 21.5%, Charger 23.5%, Pantera
0.0%); small accessory meshes and legitimate blends stay
byte-identical (pruning regressed retsu/nightwolf/deathfang
clean → crush in A/B, so they are not touched). A/B at 60 Hz: Burger crush 3.4%/4.4% → 0 fails (missing
light clip only); Charger crush+handcuff → clean; Pantera stays
clean. Sharpening and adjacency smoothing were measured worse
(LBS joint blend) and are not the default.

Burger attires 2-7 are unrigged statues (0 skins, measured):
the rig gate refuses them at instance creation. Rigging them by
weight transfer from attire 1 (same proportions, ~0.56 scale) is
the named next lane — not faked here.

### Legs — ankle / knee / toes / handcuff
DAZ rigs (vixen/menajerii, parvati) carry `foot.rev.L/R`
reverse-IK helpers; the leg gate's loose pattern matched the
helper before the real `RightFoot`, reporting ankle 105-123°,
knee-back and toes-backward on a bone that never deforms the
foot. `leg_gate.findLegs` now prefers exact deform names and
excludes rev/ik/fk/twk helpers. Menajerii stance legs now measure
clean (ankle 39°); walk ankle flip and the residual 50-58°
ankle family on jin/eddy-class banks remain named in the gate log.
Handcuff: Charger (the 1 handcuff fighter) is clean after skin
cleanup.

### Framing
Proof camera fits both axes with margin and centres bounds;
arena proof pre-samples clip bounds so head + feet stay in frame
every frame (purplerain/negativo cropped-low fix).

## Proof
`proof/rig-texture-fixwave-20261222/`: 60 Hz gate log/json for
all 83 fighters (texture family included), in-arena animated 3D
video + contact sheet (actual textured models on a 3D ring,
stance + light, front + side, named panels, eye-checked).
Schematic cards are not used as proof.

## Gate result
60 Hz, measured 83/83, **clean 23/83 = 27.7%** (was 19/83 =
22.9% before this wave, now WITH the texture family counting
against clean). Clean: retsu, pantera, phantom, diablo, skull,
sakura, purplerain, nightwolf, negativo, yukihyo,
mariposa-monarch, charger, pond, ryusan, tobi, kronos,
deathfang, ryuji-rock, koreshi, buffalo-bill, chordz,
gashadokuro, aotsuki. Families: crush/stretch 34 fighters
(was 39), L ankle 34, R ankle 28, toes-back 10 reports,
knee-back 0 (was 3), handcuff 0 (was 1, Charger clean),
missing clips 12 named (zen, kinpo, waterfall, burger light,
scimitar, cyborgx, michiko, bruno, slice, megami walkFwd,
menajerii light, vainabel), texture 1 (star material 4 base
colour points at "metal", wrong slot). Burger crush fixed,
missing light only. Dio/Cainelias-class joint-blend crush and
residual ankle twist remain named, not hidden. Exact per-fighter
rows in `gate-60hz.log`/`gate-60hz.json` in the proof pack.
