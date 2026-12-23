# Western Heart — proof/systems + collision/self-collision — 2026-12-23

Owner orders: Dec 23 proof/systems lane (in-engine 3D proofs owed:
wrestling capture, arena last-5 capture, menus real screens with audio,
Kumite/knockdown in-game Pantera vs Tobi, schematic banned; Charger SF6
Blanka esf015 held 0 ownership unknown no buy; Tekken 8 held 0 Xbox
encrypted registry) and Dec 23 16:11 CST "pull collision self-collision
everything models/characters need everything Tekken8 no clipping
themselves don't make him name everything".

Basis: origin/main `5367f89` (49 stages). Captures run the real game
(`game/index.html`) in headless Chromium (SwiftShader, 960x540) served
from this checkout; missing asset files proxy from the game's own
remote asset worker / jsDelivr main and cache locally. Capture frame
rate is low on this 1.5-CPU box (~1 fps screencast); frames are real
in-engine frames, not schematics, and are labelled as capture-rate
proof, not smoothness proof. Smoothness/device playtest stays owed.

## Character systems audit (what exists, what was wired this lane)

| System | State on main 5367f89 | This lane |
|---|---|---|
| Hit/hurtboxes | `hitbox.js` capsule segments from live bones, swept test; `fighter.getHurtboxes`; BVH verify layer `hitdetect.js` opt-in | audited, untouched |
| Pushback / body separation | game.js combat resolve + kumite pushbox (hit != push) | audited |
| Wall / floor | stage `dims.wallDistance` -> `setArenaLimit`; `GROUND_Y`/stage-break ground; ring ropes/ring-out in wrestling | audited |
| IK | `t7-fbik.js` full-body pair pose match + foot contact; fighter `_ik` two-bone | audited |
| Cloth/hair secondary | `springbones.js` verlet chains; `cloth-hair.js` XPBD facade; `cape-cloth.js`; `hair-spring/strands.js` + `collision.js` (BodySDF/SelfCollider) — baked SDF held for Megami only (1/84), strands not in fight loop | see below |
| Self-collision (hair/cloth vs body) | spring chains got body colliders ONLY if named `*_jiggle`/ponytail; plain `hair_*`, `cape_*`, `skirt_*` chains were never discovered -> clipped. Collider set was head/neck/chest/shoulders/upper-arms/thighs only | **wired**: chain discovery expanded to hair/braid/dread/cape/cloak/skirt/robe/strap/sleeve/scarf/ribbon/tail/cloth families; full-body capsule set 15 capsules (head, neck, chest, abdomen, pelvis, shoulder x2, upperArm x2, forearm x2, thigh x2, shin x2) with Mixamo/GameRig/UE bone-name aliases; `capsulePenetration()` gate helper; test `test/self-collision-capsules.test.mjs` (penetration < 2 cm after solve, 16/16 with springbones+kumite suites) |
| Physics | cannon-es props/debris/KO tumble (visuals only), Jolt XPBD softbody, Rapier ragdoll KO/launch/wall-splat only | audited, untouched |
| Kumite | `kumite-core.js` standalone, game integration 0/1 | **wired**: `kumite-live.js` shadow sim in `integration.js` — deterministic 60 Hz core stepped from live Pantera/Tobi state, events/checksum/knockdown-getup at `window.__kumite`, never writes combat state |
| Wrestling | 8/8 systems + lines; proof was systems render | in-engine capture this lane (below) |
| Menus | 6/6 wired; proof was schematic cards, video no audio | real screens + tapped game audio this lane |
| Arena | 49/49 real-asset claimed; last-5 capture owed | last-5 capture this lane via game's own `stage-thumb-capture.html` harness (real Arena + buildStage) |

Honest limits: animated FK limbs (arms/legs in clips) are not
capsule-resolved against the torso — Tekken-class games solve that in
the animation/IK layer, and moving FK bones here would break approved
clips. Hair/cloth/spring chains now collide against the full body;
baked BodySDF remains Megami-only (1/84) and is not claimed universal.
No board percentage moves on this lane; owner eye/ear verdict owed.

## Charger / SF6 Blanka esf015

- Held: **0** SF6 meshes/clips. Charger in game = owner Tripo ice
  monster (attires 1/2) with Blanka's renamed moveset (RENAME-MAP.md);
  that is not the SF6 esf015 model and is not claimed as it.
- `esf015` = Blanka's SF6 character code (community code list,
  Nexus SF6 modding docs).
- Ownership: unknown -> **no buy**.
- Legitimate community route (documented, not executed — needs an
  owned readable SF6 install): RE Engine pak extraction with
  RETool / Ekey REE.PAK.Tool + SF6 file list, then
  `natives/stm/product/model/esf/esf015/...` mesh/tex via Noesis +
  alphazolam `fmt_RE_MESH` plugin (SF6 supported) or RE Mesh Editor
  Blender addon; Fluffy Mod Manager mods are replacements that require
  the base game, not a standalone mesh source. No extracted Capcom
  mesh was downloaded from any site this lane.

## Tekken 8 registry update

See `game/assets/anim/t8/T8-PULL-REGISTRY.json` update this lane:
Xbox Standard + Season 1/2 Ultimate owned (owner Dec 22), Season 3 not
bought; readable install held 0 (Xbox encrypted), meshes 0, clips 0,
arenas 0, audio 0. Held exact remains CC0 frame data 43 chars / 6,676
moves + clip-maps. Route unchanged: readable owned-copy install ->
UE5 pak/FModel-style extraction with manifest/hash/read-back before
any pull claim. No T8 asset is claimed in hand.

## Proof files

Named videos/panels in `proof/proof-systems-dec23/` in repo and
owner copies in `your_files/` (same names), eye-checked panels,
audio volume-detected (not silent):

- `western-heart-menus-real-audio-20261223.mp4` 21.0 s 960x540,
  42 real frames (title -> main -> Versus incl. WRESTLING entry ->
  Arcade -> Training), tapped game audio mean -34.3 dB max -1.8 dB
  (loudnorm; menu audio is sparse clicks/music).
- `western-heart-kumite-knockdown-pantera-tobi-20261223.mp4` 12.0 s,
  24 frames, Shrine of the Blade, ROUND 1 -> hits -> K.O. (Tobi
  hp 45->0, state ko, Pantera victory in log), audio mean -26.7 dB.
  Kumite shadow: 498 ticks, checksum recorded; shadow hits 0 (pads
  derived from state names; live combat is authority — named gap).
  Capture setup disclosed: fighters closed to +-0.9 m and Tobi hp
  capped 45 so the KO lands in-window on this slow box.
- `western-heart-wrestling-inengine-20261223.mp4` 10.0 s, 20 frames,
  Cape Jones Arena, `wrestling:true` in log, attack/block/KO,
  audio mean -22.1 dB. Pin/submission/count not shown in this cut —
  still owed visually; systems count unchanged.
- `western-heart-arena-last5-20261223-panel.jpg` — last 5 of 49
  stages (nm-boiler-room, nm-hallway, nm-locker-room, nm-parking-lot,
  nm-lobby-glb) via the game's own stage harness. **Defect named:**
  all five render untextured beige/blocky with blown highlights in
  this capture — capture does NOT prove finished look; arena eye
  verdict still owed and these five need texture/lighting work or a
  capture-environment explanation before any 49/49 finished claim.

Capture logs (`*-log.json`: state samples, kumite snapshot) sit
beside the videos in the proof folder.
