PARTIAL: software proof only, in-engine capture + owner eye verdict on Dorowani remain open; Charger/Diablo bake-lock is complete as specified.
# Bake Charger + Diablo, perfect Dorowani stance/card (2026-12-27)

Owner V 2026-12-27: bake Charger and Diablo; Dorowani so close to source,
perfect him, stance/posing carded, closer to fixed like source.

## Charger + Diablo baked/locked
Rig/weights/pivots/IBM/stance/self-collision already baked in ship GLBs;
now hash-locked exact (Slice/Deathfang-eye pattern), gate FAILS on drift:
- Charger `roster/charger/attires/attire1/model-rigged.glb` 35,222,508 B
  sha256 `c33cbe8f...914ca`, registry `game/data/charger-approved-lock.json`.
  Gap named: Bryan-bank stance, Blanka/SF6 clip bytes 0; attire2 not locked.
- Diablo `roster/diablo/attires/attire1/model-rigged.glb` 27,178,972 B
  sha256 `9899af02...e38c6`, registry `game/data/diablo-approved-lock.json`.
  Gap named: RightUpper capsule proximal-shoulder, hair shell gaps.
- Gate `game/tests/charger-diablo-approved-lock.test.mjs`.

## Dorowani stance perfected + carded
Base clean80 Gon stance hands sat at hip height (y 0.529/0.522, head 1.04),
elbows wide - posing read broken. Automated CCD guard raise, stance clip
only (geometry/UV/texture/skeleton/weights/bind/other clips untouched):
hands to (0.278,0.731,0.171)/(-0.277,0.734,0.178), elbow pole down/out/back,
capsule clearance worst +0.074 m all frames, grounding ymin 0.000,
arm-leg bleed 0, zero-quat keys 0, decode-verified meshopt ship GLB
40,640,684 B sha256 `848203a7...92cf`.
Trade named: stance strain p95 1.304 -> 1.329, p99 2.197 -> 2.314
(guard readability; gentler raise measured similar strain, less readable).
- New select card `game/assets/portraits/dorowani.png` 768x768 transparent
  full-body stance three-quarter clean source (old card was broken head crop,
  saved exact `dorowani-alt-old-broken.png`).
- Registry `game/data/dorowani-stance-card-20261227.json`,
  gate `game/tests/dorowani-stance-card.test.mjs`.
- Proof `docs/proof/bake-charger-diablo-dorowani/` front/three-quarter/card/before.

Honest: Blender Cycles software proof, not in-engine; dynamic-clean 19/83;
owner verdict + in-engine capture open. Slice/Dio/Deathfang-eye untouched.

— Muse Cape
