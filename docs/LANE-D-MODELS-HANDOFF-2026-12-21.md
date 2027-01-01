# Lane D — Models / No T-Pose / Portrait Cards — Handoff 2026-12-21

## PARTIAL — shortfalls first

1. **9 big dense models (1.0–1.4M verts) not proven fixed.** Deformation-aware
   weight repair ran on all 25 severe models. The 16 smaller models staged
   below improved measurably. The 9 big ones did not converge to clean:
   charger worst 1.58→1.52, diablo 1.03→1.14 (worse, not staged), phantom
   0.96→0.78, burger 0.96→0.98 (worse, not staged), michiko 0.90→0.84,
   silvertongue 0.77→0.34, koreshi 0.60→0.48, waterfall 0.53→0.50,
   nightwolf 0.46→0.46. Their repaired finals are held in the lane workspace
   `work/fixed/<id>-final.glb`, NOT staged: diablo/burger/charger/waterfall
   finals are not visual improvements, and phantom (27.9 MB), michiko
   (28.2 MB), silvertongue (31.7 MB), koreshi (24.1 MB), nightwolf (27.3 MB)
   exceed the 24 MB staged-file cap (their originals are already 23–32 MB).
   Exact route: silvertongue/koreshi/nightwolf/phantom/michiko finals land via
   chunk-store upload or B2 worker refresh at their exact repo paths (in
   `proof/laneD-models-20261221/repair-report.json`); charger/diablo/burger/
   waterfall need rig-proportion/retarget repair (crush is not weight bleed —
   charger rest render is a giant arm, stance is a crushed sled), source =
   held decoded Tekken bank fit gates first. No boss decision/money/voice
   needed except upload route choice by parent.
2. **Chatur / bf-echo / bf-cipher still above severe line after repair**
   (chatur worst 1.92 python pose test, bf-echo 0.82, bf-cipher 0.72).
   Finals staged (improved cards viewed) but they do not count clean; second
   pass owed. Cipher/echo mouth stretch remains visible on cards.
3. **Madelyn fight bank:** preview T-pose fixed and staged (below), but she
   has no moveset/bank mapping and no embedded clips, so in-fight idle needs
   a bank assignment. Exact route: add madelyn bank override (generic jin
   precedent exists for `custom` in fighter.js bankIdFor) or roster moveset —
   which base character is a boss design call.
4. **Attires beyond attire-1 not audited** (boss said every preview). Route:
   same capture+stretch audit per attire model; attire lists are in
   audit-capture.json dyn.attires.
5. **Probe-unmeasured models** (stretch probe returned worst=0, not proof
   clean): megami, menajerii, rave, gashadokuro. Visual check owed; rave had
   one arm out in fresh sheet.
6. **Byou bucket:** model loads fresh from Pages (79 bones, stance), fresh
   card staged; no bucket upload needed for card/model as served. If worker
   candidate order serves byou on some path, refresh worker copy at the byou
   model path from asset-config over-cap list at landing.
7. Local clone `~/workspace/wh-laneD/repo` was flagged execution-risk and was
   never checked out or executed; work used held lane2 text reads, live site
   assets, and a localhost caching mirror of the live build.
8. Stale manifest extras `sha` / `bf-bannon` kept untouched (no silent
   deletions); all 84 roster entries updated.

## Ordered

Boss 2026-12-21 14:05 CST: fix all models working/fighting, every preview in
idle stance, none in T-pose, animations/rigs/skeletons/topology/bone and skin
weights/deformation top industry standard from retail/commercial/modding
material. Addenda 14:06 (solve every shortfall 100%, measure dynamic
cleanliness per fighter, byou bucket route), 14:08 (all portrait cards clean
like byou's, same fixes in-game, Tekken 7 decoded first, decoded/decrypted/
extracted only), 14:10 (handoff in staging tree, nothing local-only), 15:16
(finished work straight to repo, checkpoint partial staging now).

## Delivered (staged in this tree)

- **Fresh stance portrait cards, all 84:** `game/assets/portraits/<id>.png`,
  captured through the game's own portrait-capture/PreviewPane path.
  Repaired-model cards re-captured after repair (18 fighters incl. madelyn,
  mariposa-monarch). Before/after sheet viewed:
  `proof/laneD-models-20261221/before-after-cards.jpg` — straps gone/reduced
  on bf-cody/jager/kobra/onyx/viper/hall-nighter, madelyn ears-only crop →
  head/shoulders stance card, mariposa framed.
- **Manifest updated:** `game/assets/portraits/portraits-manifest.json` —
  84/84 stance true (was madelyn+bannon false), byou model `byou` 79 bones
  (was stale `steve-fox` 49), madelyn stance true cmu-14_01 framed true.
- **Madelyn rig repair:** `roster/madelyn/attires/attire1/model.glb` —
  anatomical hierarchy + canonical core names, world bind transforms preserved
  (max error 7.16e-07), IBM/weights/geometry/materials untouched, original
  meshopt buffer kept (3.86 MB). Verified: stance true, armDeg L23/R12,
  render viewed, idle video proof.
- **Mariposa card framing:** `game/js/portrait-capture.js` — descriptive-rig
  aliases (same as stance-aim.js) for Head/Hips/arm measurement. Verified:
  framed true, armDeg L23/R12 (was null/false).
- **Weight-repaired GLBs, 16 models** (deformation-aware cleanup: hierarchy +
  neighbor-consensus + posed-stretch reassignment from dumped stance bone
  matrices; meshopt re-encoded changed views only, roundtrip asserted):
  bf-brutus (0.97→0.47), bf-titan (1.03→0.57), bf-hollow (1.03→0.51),
  bf-cody (0.92→0.51), bf-hall-nighter (0.94→0.62), bf-onyx (0.87→0.53),
  bf-echo (0.82→0.82, see shortfall), bf-cipher (0.80→0.72),
  bf-finxsse (0.80→0.30), bf-viper (0.79→0.38), bf-kobra (0.79→0.40),
  bf-stick-up (0.68→0.33), bf-jager (0.96→0.40), bf-maime (0.94, multi-mesh
  clean), kai (0.62, clean), chatur (1.16, see shortfall) — exact repo paths
  under `roster/...` and `game/assets/models/kai-soul-tex.glb`.
- **Proof:** `proof/laneD-models-20261221/` — audit-capture.json,
  stretch-before.json, severe.json, repair-report.json, recapture.json,
  live/fresh/before-after/facing sheets, bf-brutus-after-clean.png,
  worst-fixed-idle.gif + per-fighter idle .webp (bf-brutus, madelyn,
  mariposa-monarch, bf-jager; 24 frames each from PreviewPane, viewed).

## Audit counts (measured 2026-12-21, attire-1, live build)

- Load 84/84. Stance before fix 83/84 (only madelyn T-pose); after staged
  fixes 84/84 preview stance.
- Stance source: 47 tekken-bank, 36 CMU 14_01, 1 none → madelyn now CMU.
- Live cards 84/84 present but stale/wrong in places (byou MODEL PENDING,
  rin stick T-pose, bannon non-card, madelyn ears-only).
- Card framed false before: mariposa-monarch, madelyn (2/84) → 0/84 after.
- Severe posed stretch >0.45 m: 25/84 (list in severe.json). Root cause
  proven on bf-brutus: bind-proximity transfer gave hip/thigh verts to
  hand/finger/extra chains (bone_10-12/17-19); stance raises hands, straps
  stretch hands-to-hips.
- Dynamic: NaN bones 0/84, elbow hyperextension 0/84, head-hips collapse
  0/84, bbox height out of range 0/84.
- Facing suspects checked by rest/stance renders (facing-check.jpg):
  demonio/phantom rest front correct, stance side-on kamae is the bank, not
  a facing defect; retsu stance profile correct; dio rest blank, stance
  hair/back — no facing change staged, dio rest-render route owed.
- Baker: not in roster or portraits. Checked.

## Verified how

Headless Chromium through the game's own PreviewPane/portrait-capture on a
localhost mirror of western-heart.pages.dev; sheets, before/afters, and idle
video frames viewed by the agent. Posed stretch by CPU skinning in stance,
replicated in python from dumped stance matrices (bf-brutus 0.967 both ways).
Meshopt encode/decode roundtrip asserted per changed view. Every staged file
< 24 MB; no lane3/menu/stage paths in tree.

## Next steps

1. Land this tree; refresh B2 worker copies for staged model paths if worker
   candidate order serves them (paths in repair-report.json).
2. Chunk-store/worker landing for silvertongue/koreshi/nightwolf/phantom/
   michiko finals; rig-proportion repair charger/diablo/burger/waterfall.
3. Second pass chatur/bf-echo/bf-cipher; madelyn bank assignment (boss call
   on base); attire-2+ audit; probe-unmeasured visual check; dio rest proof.
