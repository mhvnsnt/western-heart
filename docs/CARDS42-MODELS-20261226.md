# 42 broken-card fighters: model status, Slice card, Cipher keep — 2026-12-26

Owner direction: improve models if broken; check all 42 broken-card fighters for fixed models; Dio model/card already fixed; Slice model fixed, fix his card; Cipher stretched mouth looks cool, keep it. Onyx head tilt / Echo stretched mouth and positioning keep, bodies improve, old cards saved alternate.

## Denominator (exact)

- Owner-named broken cards: 43.
- Dio: model + card fixed and owner-approved in PR #2187, excluded here.
- This denominator: **42**.
- Slice: **1/42 model owner-approved perfect and hash-locked** (`8d944cdd…`, PR #2187). New bind card candidate in this update, owner verdict owed. Model untouched.
- Card keep exact: **3/42** — Onyx head tilt, Echo stretched mouth, Cipher stretched mouth. Improve bodies/models only; preserve heads/mouths/positioning; exact old cards saved as alternates.
- Card recapture + owner verdict owed: **38/42** after Slice candidate and 3 keeps.
- Dynamic-clean claimed by this lane: **0**. Structural verification is not dynamic proof or owner approval.

## Model status counts (42)

- Owner-approved perfect locked: 1 (Slice)
- Round-3 rig fix awaiting owner verdict, PR #2187: 4 (Diablo, Dorowani, Charger, Deathfang)
- Deep-refit done, in-engine recapture owed: 3 (Demonio, Michiko, Doc Frank)
- Spec-only, real model fix owed: 2 (Phantom, Rave)
- Named defect fix owed: 3 (Burger, Megami, Koreshi)
- Bank fixed, model recapture owed: 1 (Waterfall)
- Owner Tripo wired, not fully approved: 1 (Retsu)
- Body improve owed, head/position keep: 3 (Onyx, Echo, Cipher)
- Structurally verified, dynamic unverified: 24 (Cain Elias, Aaron Ruben, Brutus, Cody, Edwin Kennedy, El Toro de Oro, Finxsse, Hall Nighter, Hollow, Jager, Kobra, Maime, Mariposa, Master Sensei, Pablo, Stan Combs, Static, Stick-Up, Tarzanian Devil, Titan, Triple XXX, Tyneshia, Viper, Wreck Patterson)

Per-fighter defect and next action: `game/data/cards42-models-20261226.json`.

## Slice card

Old card was a cropped/twisted upper-body capture. New candidate is a transparent full-body Blender 4.2.3 Cycles render from the exact owner-perfect Slice plain master (`e617f64b…`; shipped meshopt GLB `8d944cdd…`) in bind/rest pose, camera/lighting only. No skeleton, weights, topology, UVs, textures, or model bytes changed.

Honest limit: stance pose still shows fused-leg sheeting, so this is a bind-pose card candidate, not a stance-card claim. Owner verdict owed; stance card requires the seam-split/morph decision without regressing the locked model. Old card saved exact as `game/assets/portraits/slice-alt-old-broken.png`.

## Cipher keep

Cipher (`bf-cipher`) stretched mouth is owner-liked/cool and must be kept. Current card is untouched; exact copy saved as `game/assets/portraits/bf-cipher-alt-owner-keep.png` (sha256 `64cc2952…`). Improve body/model only, preserve head/mouth/positioning. Do not recapture to “fix” the mouth without explicit owner instruction.

## Proof

- `docs/proof/cards42-models/slice-card-new.png`
- `docs/proof/cards42-models/slice-card-old.png`
- `docs/proof/cards42-models/bf-cipher-keep.png`
- `docs/proof/cards42-models/cards42-slice-cipher-sheet.png`
- Gate: `game/tests/cards42-models.test.mjs`

Software render, not in-engine select-screen capture. Merge green-only.

— Muse Cape
