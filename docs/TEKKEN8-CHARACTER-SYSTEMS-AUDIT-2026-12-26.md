# Western Heart — Tekken 8 character-systems lane A: held vs missing (Dec 26, 2026)

PARTIAL: audit + joint-limits layer landed; solver integration and in-engine proof still owed, Tekken 8 character bytes 0/43 held (no buy without owner money word). Clean stays 19/83.

Signed: Muse Fringe. Owner Dec 26 17:58 CST: keep bringing everything
from Tekken 8 wiring to models/characters — joint
restrictions/limits, bone/rig, weights (own bone weights per model
if needed), targeting, IK, collision/self-collision, fingers/hands,
physics, abilities/mechanics, cleaner fighting/looking better, no
shortcuts. Chimera law: systems exact, look/identity owner
characters. Repo mhvnsnt/western-heart, main checked Dec 26
`c08867ea`. Machine-readable twin:
`game/data/t8-character-systems-audit.json`.

## Plain truth first

Tekken 8 **character bytes are still 0 held**: meshes 0, clips 0,
skeletons/rigs 0, Physics Assets/joint-limit values 0, skin weights
0, finger/hand bytes 0, IK rigs 0, collision code 0, arenas/audio/
FX/UI 0 — out of 43 characters. Xbox Season 2 Ultimate is owned but
the install is encrypted and unreadable here; Steam is not owned
($23.99 sale to Jan 4, checked Dec 24/26) and **no buy was made —
that needs the owner's money word**. Community "decoded packs" of
meshes/clips are redistributed game files and were not pulled.
What IS held exact: frame data **43/43 chars / 6,676 moves** (+48
generic), 8 clip-maps, moveset exports for 7 named chars + 24-char
screw pack, 45,716 name keys, systems registry 49/49 items / 43
chars / 22 stages, Tekken graph banks wired 50/50.

So this lane did the two honest things available today: (1) audited
every named system against held WH code/data with denominators, and
(2) built the missing joint-limits layer WH did not have at all, in
Unreal Physics Asset data shape, so WH solvers stop bending joints
impossibly now and extracted T8 values drop into the same fields
per-model later. It is labelled WH-authored anatomical defaults —
**not** Tekken 8 values, never claimed as such.

## Held vs missing, per named system (exact denominators)

| System | T8 exact held | WH system held today | Missing / owed |
|---|---|---|---|
| Joint restrictions/limits | **0/43** chars (no PhAT values) | **NEW staged** `game/js/joint-limits.js`: swing-cone + twist + hinge flex per joint class (incl. fingers/thumb), per-model overrides win field-by-field, `auditFlexAngles` defect gate, swing-twist quaternion clamp; tests **6/6 pass** | Wire clamp into limb-collision / t7-fbik / handPoses solvers + gate column + in-engine proof; T8 values on extraction |
| Bone/rig | **0/43** skeletons | Structural **83/83** skinned, joints ≥20 (verify-clean-all Dec 25); T7-skeleton-based rigs (e.g. Rin 21/21) | Dynamic clean **19/83 = 22.9%**; 64/83 rig quality owed |
| Weights (own per model) | **0/43** | Structural hasWeights **83/83** | Per-model weight quality is the 64/83 clean gap (Dio robe, Chatur ankle, Burger attires 2–7 named); own weights per model, no cousin substitution |
| Targeting | Data **43/43**: target/startup/block/hit/CH + tracksLeft/tracksRight; property rows of 6,724 incl. generic: homing 379, tornado 527, Heat Engager 224, Heat Smash 51, floor break 297, throw 707, parry 153, reversal 124, Power Crush 47 | Frame tables + t8-systems property routing | In-match tracking/homing behaviour proof reel owed (data held ≠ behaviour proven) |
| IK | **0/43** IK rigs | `t7-fbik.js` 17-joint full-body pair pose match, `retarget.js`, `stance-aim.js` | Foot/hand IK goals roster-wide; joint-limit clamp inside solver (this pack supplies it) |
| Collision/self-collision | **0** T8 code | `limb-collision.js` universal capsule spec baked (`game/data/limb-collision-baked.json`), attach all 83 rigs; Chatur penetration 0.1909 m → 0, Ryusan untouched | 83-rig attach audit counts published; opponent/floor proof; Chatur ankle source-clip fix (56–60° spike) |
| Fingers/hands | **0** finger bytes | `handPoses.js` fist/palm/point/grip/per-finger wired in fighter.js | Roster finger-capability % **unmeasured**; clips lack finger channels (Okashii named); moving-fingers proof roster-wide owed |
| Physics | **0/43** PhAT/cloth | cannon-es props/debris/KO (visuals only, sim never reads it), springbones, hair-spring, cloth-hair, jiggle, softbody, partial ragdoll | Per-model cloth/hair colliders; joint limits inside ragdoll |
| Abilities/mechanics | Rules+frame data held | `t8-systems.js` Heat 900f / Burst −300f / Engager +30 recoverable / S2 chip 20% / Tornado once-per-combo / Rage ≤25% / stage blast-bound-hard-break; registry 49/49 | In-match integration + named Heat/Tornado/blast proof reel owed |
| Cleaner fighting/looking | — | Tekken wired 50/50; roster 84/84 selectable | Clean **19/83 = 22.9%** on main; no % moves without in-engine recapture + owner eye |

No blended overall %: denominators differ (43 T8 chars, 83 WH rigs,
49 system items, 6,676 moves). T8 character-byte systems: **0/9
categories exact**; T8 data/rules: frame 43/43 = 100%, registry
49/49 registered, combat core wired, in-match integration owed.

## Legitimate pull routes, rechecked Dec 26 (free, in hand or registered)

- **umin135/Polaris_TKDataModLoader** v0.802 (2026-06-01, pushed
  Dec 21, no license declared — registered only): injects modded
  moveset/customization/stage files into owned PC `tkdata.bin`.
- **umin135/Polaris_TKDataModEditor**: pushed Dec 14, no release,
  no license — registered only.
- **4sval/FModel** GPL-3.0, nov-2026 release, pushed Dec 26: UE
  pak/ucas/utoc explorer for an owned PC copy — skeleton/Physics
  Asset/mesh/clip JSON paths (AES key from the owned install).
- **peek6/Polaris-Project + umodel glTF** (Nexus tutorial 435):
  mesh export with all weights per vertex, UE 5.2 custom project,
  FModel JSON export for skeleton/material paths. This is the
  documented route to per-character skeleton + weights + PhAT.
- **Kaiutzi21/Tekken8Movesets** latest release `fahkumram`
  (2026-09-05): moveset data only; held exports already in GRE
  `t8-community-pieces-v1` (26 assets).
- **pbruvoll/tekkendocs / wavu CC0**: pushed Dec 26; frame/targeting
  refresh route, 43/43 already in repo.
- Not legitimate / not pulled: community mesh/clip packs
  (redistributed files). Xbox install: owned, encrypted, unreadable.

Unlock is one owner decision: Steam T8 **$23.99 before Jan 4** →
same-day extraction with the pinned chain (FModel → skeleton/PhAT/
mesh JSON; umodel glTF all-weights; TKData movesets), each WH host
gets its source character's joint limits/rig/weights/finger bones
as per-model overrides in `joint-limits.js` shape, reskinned to
owner identity. Without that word, the no-buy path below continues
and nothing is faked.

## Staged in this pack (not yet landed on main)

- `game/js/joint-limits.js` — joint-limit layer above.
- `test/joint-limits.test.mjs` — **6/6 pass** (naming schemes,
  per-model override, audit excess, twist clamp 120°→45°, swing
  cone 90°→40°, inside-limit untouched).
- `game/data/t8-character-systems-audit.json` — this audit, machine
  readable.
- `docs/TEKKEN8-CHARACTER-SYSTEMS-AUDIT-2026-12-26.md` — this doc.
- Proof panel: `proof/t8-char-systems-panel-dec26.png`.

Landing: PR `[skip netlify]`, merge gate-green only, no deletions;
integration into solvers is the follow-on lane, not claimed here.

## UNFINISHED board (exact)

Announcer 100%, ear verdict owed · match smoother approved, device
playtest owed · Tekken graph 50/50, wired 50/50 · wrestling 100%,
device owed · arena 49/49, T8-quality pass + eye owed · menus 6/6 ·
roster 84/84 selectable, clean **19/83 = 22.9%** · T8 frame 43/43,
character bytes **0/43** · joint-limits staged, solver integration
+ in-engine proof owed · finger-capability % unmeasured ·
t8-systems in-match integration owed.

## Ranked next

1. Land this pack; wire joint-limit clamp+audit into limb-collision,
   t7-fbik, handPoses; gate column; in-engine proof (Chatur ankle
   spike is the first named test case).
2. Measure roster finger capability (83 rigs, capability % with
   denominator) + moving-fingers proof.
3. t8-systems in-match integration + Heat/Tornado/blast reel;
   targeting/homing behaviour reel from held frame data.
4. Owner money word on Steam T8 $23.99 (to Jan 4) → source-exact
   skeleton/PhAT/weights/fingers/clips per WH host, same-day chain.

— Muse Fringe
