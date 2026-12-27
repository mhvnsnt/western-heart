# Western Heart — Tekken 8 character-systems lane B (Dec 26, 2026)

Implementation audit + per-character wiring. Signed: Muse Fringe.
Chimera law: systems exact, look is the owner's. No procedural
substitutes. Approved models untouched.

## Denominators (recorded state, percentages move only on re-gate)

| Item | State | % |
|---|---|---|
| Selectable | 85 | — |
| Structural clean | 83/83 | 100% |
| Dynamic clean (60Hz gate) | 19/83 | 22.9% |
| Tekken 8 frame data held | 43/43 chars, 6,676 moves | 100% |
| Tekken 8 meshes / clips / collision code / FX held | 0 | 0% |

Madeline/Madelyn = test rig, excluded from the 83 denominator.
Megami So Real default merged (PR #2179), Okashii baked merged,
universal collision merged, deep customization merged — recorded
state taken as given for this lane, none of it re-touched here.

## Audit: what exists vs what was missing per character

Read as plain text from the Dec 26 clone (`wh-lane1-dec26/repo`,
game/js) and main tip `c08867ea` listing via GitHub connector.
No code/tests/git were run inside existing clones (execution-risk
notice on the first listing); the only code executed is this
lane's new staged test.

| System | Held module (universal) | Per-character before this lane |
|---|---|---|
| Joint restrictions/limits | none (handPoses finger angles only) | **missing** |
| Bone/rig | rig-compat.js, rig-gate test, landmark-fit law | structural 83/83, no registry |
| Own weights per model | AGENTS rig law (continuous top-4, UV-seam identical) | **UNMAPPED per model** |
| Targeting | facing==velocity law, throw contacts in fighter.js | **no gate** |
| IK | t7-fbik.js (17 joints, global chain + FBIK sweep) | chains UNMAPPED except Chatur |
| Capsule/self-collision | limb-collision.js + baked.json radii, PBD de-penetration | universal, no-chain rigs counted |
| Fingers/hands | handPoses.js, 5 naming schemes, fist 60/75/65 thumb 45/60/50 | channels UNMAPPED; Megami/Michiko not per-finger drivable |
| Hair/cloth physics | springbones.js verlet, cloth-hair.js | defaults global, overrides unrecorded |
| Heat/Rage/Tornado | t8-systems.js (900f gauge, 300f burst, 20% chip, Tornado once/combo, Rage 25%), rage.js, kumite-core.js 60Hz | move assignment UNMAPPED per fighter |
| Retarget profiles | retarget.js semantic roles + extra arm/tail/ear roles | profile not bound per character |

## Wired in this lane (staged patch)

- `game/js/character-systems-registry.js` — per-character profile
  builder + registry + coverage with denominators + deterministic
  60Hz gate. Joint gate limits (hinge/ball/twist, finger channels
  30 max), retarget profile, own-weights spec, targeting spec
  (facing dot velocity ≥ 0.999, contact ≤ 0.03 m, foot slide,
  floor penetration 0), IK chains, capsule radii mirroring
  limb-collision-baked.json, finger scheme/channels, hair/cloth
  physics defaults + per-character overrides slot, Heat/Rage/
  Tornado/stage-gimmick constants mirroring t8-systems.js/rage.js.
  Unmeasured facts stay `UNMAPPED`; the module invents no roster
  (caller passes FULL_ROSTER ids) and no per-character facts.
  Locked untouched: Pantera, Ryusan, Megami, Okashii.
  Measured exception carried: Chatur 6 chains incl. waist arms.
- `test/character-systems-registry.test.mjs` — 26/26 green
  (run Dec 26 in staging): denominators, UNMAPPED honesty,
  locked flags, Chatur/Megami exceptions, gate catches crush,
  stretch, twist, ankle, knee, handcuff, facing, contact,
  penetration; unmeasured/empty never passes/clean.

## 60Hz gate design (gateFrame / gateClip)

Per tick, measured values only: segment length ratios (crush
< 0.82, stretch > 1.18), joint twist (per-joint twistMax, cap
35°), joint flexion vs limits (ankle/knee named families,
matching recorded defect counts), both wrists behind pelvis
plane > 0.02 m = handcuff, facing·velocity < 0.999, contact
error > 0.03 m, capsule penetration > 0.001 m. A character is
dynamic-clean only when every gated frame is measured and
passing — unmeasured frames block clean, so 19/83 cannot move
on wiring alone.

## Honest limits

- Joint-limit numbers are WH gate limits (anatomical + proven
  handPoses angles), status `gate-limit-unverified-vs-t8`.
  Tekken 8 meshes/clips/collision code held: 0. Source-exact T8
  joint values need a readable owned T8 copy; none claimed.
- This lane did not re-gate any model, render, or playtest;
  dynamic clean stays 19/83 = 22.9% until measured frames run.
- Staged only: not committed/pushed/merged (existing clones not
  executed in; parent lands via PR with deletion check).

## UNFINISHED BOARD — Western Heart (lane B view)

1. Dynamic clean 19/83 → 83/83: run gateClip on measured 60Hz
   frames per character/clip; fix ankle/crush-stretch/knee/
   handcuff/facing families at source rig/weights, re-gate.
2. Own-weights audit per model (83): continuous top-4, UV-seam
   identical, dead-bone count → fill `weightsOwn` in registry.
3. Finger channels per character (30 max): scheme + skinned-vert
   proof; Okashii finger channels owed; Megami/Michiko need real
   finger rigs, not single-bone claims.
4. IK chains mapped per character (83) incl. extra pairs;
   no-chain rigs counted until discoverable.
5. Heat Engager/Smash, Tornado, Rage Art move assignment per
   fighter from held T8 frame data (43/43) + own moveset.
6. Hair/cloth per-character physics overrides recorded + gated
   (stretch ≤ 1.02, collider penetration 0).
7. Targeting proof in-engine: facing/contact/foot-plant frames
   for throws/grapples; owner eye + device playtest.
8. Readable owned Tekken 8 copy for source-exact joint/collision
   values (held 0; no buy without owner money word).

— Muse Fringe
