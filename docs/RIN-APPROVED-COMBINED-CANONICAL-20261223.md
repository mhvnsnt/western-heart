# Rin canonical approved combined — APPROVED-BASE LOCK

Owner rule locked 2026-12-23: **when owner approves something, lock it as
the base to be worked on and combined into.** All future Rin lanes branch
from `rin-approved-combined` only. Never regress to unapproved versions.

## Why it regressed (root causes)
- Hand v14 standalone contained v13 armpit weights (football/bulging arms);
  showing it after v19 looked like the rig went backwards. Approved arms are
  v15: JOINTS/WEIGHTS accessor hashes identical v15=v16=v18=v19
  (`dfabfc5ea1f5`/`0e689322b027`), v13 differs (`8dfb50436cbf`, rejected).
- Extreme-jaw v21 and no-goo were built on v20 mouth-wall (unapproved, jaw
  hinge break), so black mouth/gums regressed: v20/v18 bag shrunk, interior
  corner faces white-prim, pink gum strips left textured. Ported onto v19.
- Gums: source statue mouth was closed with teeth/gum fill painted on the
  surface; aperture cut removed only the narrow measured mouth line
  (10,293 faces; source 4,979,296 − 10,293 = 4,969,003 present), so gum
  fill around teeth is retained geometrically — it read invisible/white
  because pink gum faces were left in skin/white prims. Now pink gum faces
  adjacent to teeth / interior-facing are black cavity prim; teeth
  101,699 faces preserved.

## Approved pieces only (kept)
v19 mouth whole-interior-black sealed contained bag (base hash
`cd59bd39…e936`, PR #2093) + v15 arms source-true + v14 hands + v11 legs +
v12 twist + FACS masked (head attached) + Kunimitsu stance + extreme-jaw
harmonic stretch (52°) ported onto v19 + black gums.

## Unapproved removed / superseded
Old procedural goo drip mesh/clip DELETED. v13 armpit #2081, v20 mouth-wall
#2094, v20 no-goo #2095, v21-on-v20 #2096, v14-standalone #2098 superseded
do-not-merge (fixes ported/kept via approved base).

## Audits
- Weight changes vs v19: 63,077 verts, all lower-face; arm/hand
  (|z|>0.13) changed 0, leg (y<0.20) changed 0.
- Magenta cavity pixels: front 56,997 (interior black), back 937,
  back_low 44, side 4,398 (through grin) — no black exterior head/neck.
- Body prims skin/cavity/white 4,933,239 / 25,933 / 9,831.
- 52° strain p95 0.277→0.202, tear edges 2,686→1,099.
- Gate `game/tests/rin-approved-combined.test.mjs` FAILS on wrong base
  hash, goo, arm-weight change, black exterior, missing cavity/teeth.
- Proof: docs/proof/rin-approved-combined-proof.png (one picture),
  rin-approved-mouth-closeup.png, rin-kunimitsu-approved-animated.gif.
  Software render, not in-engine; owner eye + in-engine verdict owed.
- Honest residual: small pink inner-cheek strips at lower grin corners
  remain (broad gum reclassification blackened exterior jaw/neck in proof,
  rejected; adjacency/interior-only criteria kept).

— Muse Cape
