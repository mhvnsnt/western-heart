# Western Heart — jiggle / secondary motion registry — 2026-12-30

— Muse Fringe

Owner order Dec 30: Unreal jiggle physics solved route + Tekken 8 jiggle
physics pulled/wired to models everywhere, correct industry-standard mod
tools, no rush, no shortcuts, models perfected, animations everything done.
Roster clean stays **20/84**; this lane moves no number. Numbers move only
on re-gate proof + owner eye. No hand-tooled claim: everything below is
either already in the repo (audited plain-text via GitHub API, no checkout
code executed locally), the Dec 30 T8/Unreal research, or named missing.

Machine-readable twin: `jiggle-secondary-registry.json` (same folder).
Test: `game/tests/jiggle-secondary-registry.test.mjs` (CI executes).

## What WH already holds (audited main 8f484cd2)

| System | Wired in fight? | Key params |
|---|---|---|
| `game/js/springbones.js` verlet chains | YES, integration.js autoDiscover+update | chain stiff 0.9/drag 0.35/grav 0.6/hitR 0.06; hair 0.92→0.3, drag 0.3, grav 0.45, substeps 3; cloth 0.95→0.5, drag 0.35, grav 0.6 |
| `game/js/hair-spring.js` | YES, fighter-depth.js | stiff 0.55, drag 0.28, gravityPower 1.0, wind, substeps 2, head collider r 0.115 |
| `game/js/cloth-hair.js` + `fx/cloth.js` XPBD | YES, autoAttachCloth whCloth extras | fabrics silk/cotton/denim/leather/cape/hair compliance+damping; LOD sleep 14 m; 900-particle budget |
| `game/js/jiggle.js` + `tools/jiggle/jiggle_chains.json` | **WIRED Dec 30 (GAP-1 closed, see WIRED-2026-12-30.md)** | breast 0.45/0.35/0.6, butt 0.50/0.40/0.6, belly 0.50/0.45/0.6, thigh 0.60/0.50/0.7, pelvic 0.55/0.40/0.5; intensity 1.0/1.5/2.2; MAX_OFFSET 0.06 m |
| `game/js/cape-cloth.js` | tuning only | stiff 0.95→0.50, drag 0.25→0.50 |
| `game/js/softbody.js` Jolt XPBD torso | **NO import in fight loop (GAP-2)** | volume dent+wobble, after jiggle per its contract |
| creation-suite `secondary.js` + jiggle-schema | suite only | fat-mass-driven per-area amplitude/frequency/damping/stiffness |

Stale note flagged: `jiggle_chains.json` calls Tekken the negative example
(no jiggle bones). Superseded Dec 30 — T8 native dynamic bone exists below.
Update the note when wiring; keep history.

## Tekken 8 native (research + PR #2257; content bytes held 0/7)

- **PheonixDynamicBone `DYB_`** (Bandai spelling exact): `DYB_CH_female_bust`,
  bones `SWG_L_Bust`/`SWG_R_Bust`, params airResistance 9000, goalStrength
  700, gravityScale 0.5, fakeFrictionRateBust 0.4, goalStrengthCoefBust 0.2,
  horizontalVelocityLimit 60, per-asset angle limits (exact values only from
  decoded asset — 0 bytes held, PC copy is owner money word).
- **CatwalkCloth `CL_`**: cloth collision for skirt/cape/coat items.
- **SqueezeBoneAssets**: anti-clip pull-in when limbs penetrate garment/soft
  tissue. WH has no equivalent module — named missing system.
- Modder route for custom bones: RigidBody/AnimDynamics in Polaris Project
  ABP via CopyPoseFromMesh/SetLeaderPoseComponent, cloth first.
- Tools pinned PR #2257: retoc/repak, FModel+CUE4Parse+usmap 2026-01-28,
  UAssetGUI/UAssetAPI, peek6/koenjicode Polaris-Project.

## Unreal solved route

- **AnimDynamics** for cheap chains (hair/tails/accessories/bust): box
  approximation, chain, **local joint offset required**, angular limits,
  spherical/planar pseudo-collision, no true collision.
- **RigidBody + PhysicsAsset** for collision chains (skirt/cape vs legs).
- **Spring Controller: avoid** — inverted/jittery; WH verlet already covers it.

WH 0–1 spring params are **not** unit-equivalent to DYB
airResistance/goalStrength. No invented conversion: calibration comes from
the decoded `DYB_` asset or side-by-side eye test.

## Category map

- **Hair**: WH hair-spring + springbones hair preset held/wired → T8 `DYB_`
  SWG hair chains + Squeeze anti-clip → Unreal AnimDynamics. Gap: per-model
  chain inventory for 84 not in repo.
- **Bust/soft tissue where rigged**: WH jiggle.js params held, unwired → T8
  `DYB_CH_female_bust` exact params above → AnimDynamics 1–2 joints/side,
  tight angular limits. Gap: calibration only (wiring closed Dec 30).
- **Cloth/skirt/cape**: WH XPBD wired → T8 `CL_` + Squeeze → RigidBody/
  PhysicsAsset. Gap: whCloth tagging coverage unknown; squeeze missing.
- **Tails/accessories**: WH generic chains only if names match → T8 `DYB_`
  accessory swing / ABP workaround → AnimDynamics. Gap: CHAIN_PATTERNS has
  no tail/ear/strap/accessory tokens.

## Closest-done queue gaps (PR #2258 queue)

- **Ryusan**: approved perfect, untouched. Read-only chain inventory; male
  family butt-only; wiring after re-gate + owner eye.
- **Rin**: approved base chunked/unwired, gate model rejected. Blender
  lowercase names vs CHAIN_PATTERNS risk; inventory on approved base only.
- **Burger**: source-rig crush/ankle/shin defect first; secondary motion
  must not mask it.
- **Megami**: female breast/butt/belly + hair; verify bones on rig, wire
  family, eye-check against DYB bust reference.
- **14 ankle near-miss**: secondary does not move ankle gate; inventory in
  same re-gate pass, no claim from secondary.

## Next, in order

1. Wire `jiggle.js` in integration.js (after pose, before springbones),
   intensity natural default.
2. Per-model chain inventory, closest queue first, names only.
3. CHAIN_PATTERNS tail/accessory tokens + tests.
4. Squeeze-equivalent from Polaris-Project class shape onto WH colliders.
5. On PC-copy money word: decode one `DYB_`, one `CL_`, one Squeeze asset
   exact; calibration table replaces research params.
6. Proof video per fighter + owner eye before any board move.

— Muse Fringe

Update Dec 30 wired lane: GAP-1 closed, 84/84 chain inventory landed, tail/accessory tokens + squeeze anti-clip in, proof in proof/jiggle-secondary-dec30/. See WIRED-2026-12-30.md. Clean stays 20/84, T8 bytes 0/7. — Muse Fringe
