# Western Heart — weapons animations: holding/setup/climb grip — 2026-12-28

PARTIAL: wired + contact proof harness + test PASS; owner eye +
device playtest owed. Source carry/setup/climb clips still **0/183**
verified (see exact slots below) — interim body is real held bank
clips, labelled, never claimed as source clips. Signed Muse Fringe.

## Owner defect (Dec 28)

Setting up table/ladder, carrying ladder: model stiff frozen statue,
weapons floating in front, arms down, no grip. Proven on the Dec 27
proof (`proof/weapons-surface-setup-dec27.mp4`): t=2s table floats
in front, t=4s legs unfold beside a statue, t=8s ladder tilts up
alone, t=10s upright statue rises on the ladder arms down.

## Root cause (audited main 813e0c24)

1. `game/js/weapons-inferno-field.js` animated only the PROP: timed
   `p.lift/p.unfold`, carried table/ladder pinned
   `x = fighter.x + facing*0.85, y = surface+0.95` (floating front,
   beyond the measured ~0.46 m arm), climb only raised
   `root.position.y`. It never set `fighter.state`, played a clip,
   or IK'd a hand. Only small `held` weapons were hand-parented;
   `carried` table/ladder explicitly were not.
2. `game/js/fighter.js` `_animate` had no weapon case
   (`_whBusy/_whOnLadder/_whSwing` 0 hits): body stayed in idle
   stance/walk while the prop moved alone — the statue.
   `canAct()` ignored `_whBusy`, so the fighter could walk/attack
   mid-setup.
3. `game/js/game.js` routed only `claimInput` + field update for
   announcer events, after fighter update. No pose feed.

## Fix landed in this PR

- NEW `game/js/weapons-anim.js`: `WEAPON_ANIM_SLOTS` (source status
  per action, empty where 0 held), pure `weaponPoseFor(state,
  fighter)`, `carriedSeat()`. Interim body = REAL held bank clips
  only (`t3anims.js` stance/walkFwd/walkBack/crouchHold loops,
  grab/crouch one-shots phase-scrubbed across the action so they
  cannot clamp into a statue), no procedural substitute body, no
  invented clip. Hand targets on the prop near edge / ladder rails
  and rungs, grip reach measured against arm length (table reach
  0.38/half 0.34, ladder 0.36/0.30), hands point at the prop for
  diagonal lean/retrieve, climb hands/feet alternate rungs.
- `weapons-inferno-field.js`: action carries its prop; carried
  table/ladder seated at the hands (centre reach+0.08, underside
  table 0.50/ladder 0.68 so the top edge sits at grip height,
  was floating 0.85/0.95); `poseStep(fighters)` sets
  `fighter._whPose` and roots busy/climb fighters (anti-spam
  vulnerability/interrupt kept).
- `fighter.js`: `canAct()`/`tryAttack` blocked while
  `_whBusy/_whOnLadder` (walk/jump/dodge/block all gate on
  canAct); weapon clip scrubbed BEFORE `mixer.update` at
  timeScale 0 (restored after), loco embedded layer zeroed via
  `t3Wanted`; `_animate` weapon branch (hitstun/KO/thrown still
  override) runs the same two-bone `_ik` as wrestlingCover/Lock
  for hands (+feet on rungs), grip hand pose.
- `game.js`: `poseStep` before fighter update. Tekken inputs
  unchanged and core: neutral 1+2 interact, held 1/2/f+1/3/4,
  directional moves always pass through; stage-based availability
  unchanged (ring/backstage/cage/Inferno carry weapons, other
  arenas none yet).

## Source clips, exact denominators (registry #2247, 183 rows)

13 verified rows = 3 motions only: 154/155 ROPE climb, 843 Drag to
Table Lean/on Fire. Those slot to rope-climb and drag-to-leaning-
table paired states ONLY — 154/155 is never slotted as ladder
climb, 843 is not table setup. Verified carry / setup-table /
setup-ladder / ladder-climb / open-chair / pour rows: **0/183**.
File-known for those exact actions: **0/183** (nearest bank-named:
60455 HIAC Pickup, 28450 SETUP Announce Table OMG, 24096 Carry
Reposition to Ladder Bridge, swing rows 15030/15032/15038/15085).
56 file-known rows / 20 MotionArea banks and 114 unlinked rows
need the named banks pulled/decoded from a readable owned PC copy
(Aurora Forge + CakeTools); no purchase made, money word owed.
When a source clip lands in a slot it replaces `interim` for that
slot; nothing else changes.

## Proof

- `test/weapons-anim-dec28.test.mjs` PASS (slots honest, scrub,
  hands on prop within arm reach, carry seat at hands, climb rungs
  alternate, lean direction, no-weapon = null).
- `proof/weapons-anim-dec28.mp4` + panel: contact proof harness,
  real fighter + prop GLBs, staged `weapons-anim.js` pose targets,
  two-bone IK hands/feet on the prop, sequence retrieve → pickup →
  carry table → setup table → pickup ladder → carry ladder →
  setup ladder → climb → dive → pickup/open chair. Labels in the
  verification doc only, none burned in. Harness limits named in
  `proof/weapons-anim-dec28-VERIFICATION.md` (bank clip body is
  in-game; harness lean/dip stand-in, full-game run + owner eye +
  device owed).

## Board numbers

Weapons/Inferno fielded stays **7/7 props + Inferno fire**;
weapons body animation 0/10 actions posed → **10/10 actions posed**
(pickup/retrieve/carry/setup-table/lean-table/setup-ladder/
climb-ladder/open-chair/pour/swing) on held-bank interim;
source carry/setup/climb clips stay **0/183** verified.
Clean roster 19/84, arenas clean 0/51, T8 bytes 0/43 unmoved.

— Muse Fringe
