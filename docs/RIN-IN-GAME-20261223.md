# Rin in game — owner-locked approved base (2026-12-23)

Rin canonical = approved combined PR #2099 + locked aura PR #2100.
This lane wires him in game on that base only; no regression to
arms/hands/mouth/gums/goo/aura.

- Selectable: `game/js/roster-full.js` Rin entry, base corrected
  Yoshimitsu -> **Kunimitsu** (owner lock; Demonio sole Jin,
  Phantom sole Yoshimitsu).
- Model: `game/js/assets.js` `rin-body` now loads
  `roster/rin/source/rin-approved-combined.glb.part00..25`
  (26 parts, 218,139,932 bytes, sha256 `7c463ee8…b47b`),
  concatenated byte-identical and parsed once. Rejected
  `rin-body-v2.glb` no longer loaded. Practical note: 218MB
  first load is heavy; CDN/LFS single-file hosting still owed.
- Aura: `game/js/rin-in-game.js` `wireRinInGame(bodyMesh)`
  attaches locked aura (`rin-aura.js`) after-effect, body clean.
- Stance/moves: baked `kunimitsu_stance` + `finger_curl` clips in
  approved GLB (73 joints). Held Kunimitsu wiring inventory:
  T7 graph 2,309 moves, clips 730/731, throws 37/37 (PR #2072,
  not yet merged); `game/assets/movesets/rin.json` on main is
  still Jin-based and must be replaced by that Kunimitsu wiring —
  named gap, not claimed done here.

## Tekken 8 Kunimitsu hands/fingers denominator

- T8 frame rows held: **167/167**.
- T8 rig/skeleton/animation/hand-finger bytes held: **0/167**.
  Exact gap: no readable owned Tekken 8 install decode and no
  held community T8 Kunimitsu rig/clip bytes in repo; therefore
  no T8 hand rig is claimed or faked.
- Hands/fingers in approved GLB: held **T7 Kunimitsu skeleton
  21/21 bones**, expanded 15 finger joints/hand on measured
  Tripo pivots (v14 hand fix), `finger_curl` clip baked.
  Incorporate T8 hand data only when real bytes land, ported
  onto the approved base.

Proof: docs/proof/rin-aura-approved-animated.gif (approved base
+ aura, software render labelled — in-engine capture owed after
CI green merge to main; repo checkout execution-risk blocked
local engine run in this lane).

— Muse Cape
