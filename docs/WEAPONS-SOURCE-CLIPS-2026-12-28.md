# Western Heart — weapons SOURCE clips from WWE 2K26 files — 2026-12-28 evening

PARTIAL: real source swing/drag/rope clips decoded, retargeted, wired
(swing plays source when loaded) + proof video eye-checked. The 9
SYSTEM interactions (pickup/retrieve/carry-loco/setup-table/lean/
setup-ladder/climb-ladder/open-chair/pour) source clips are still
**0/9 actions decoded** — exact banks named below, money word owed.
Owner eye + device owed. Signed Muse Fringe.

## Owner verdict
Interim held-bank scrub+IK (PR #2251) read as hand-tooled. Order:
get it from the WWE 2K26 code/files, replace interim.

## What was actually in hand (corrected denominator)
Bannon-game `assets/moves/2k26/clips-animit/` holds **6,405 decoded
clips**; 588 beyond the old 5,277 catalog include **126 weapon-motion
clips**: 15030 Chair Strike vs Standing x34, 15038 Running Chair
Strike x34, 15042 Chair Strike vs Downed x38, 15085 Kendo Yes Lock
OMG x18, 15812 Sledgehammer Strike vs Top Rope x1, 15960 Springboard
to Opp on Ladder Bridge x1. Swing source was never 0 — the registry
only audited 183 CAM rows and missed the later decode.

## Landed
- `game/assets/anim/k26-weapons/` 7 wh-anim/1 clips (60fps) +
  summary.json: chair_swing_standing (15030 FDC40D01801F8F7A),
  chair_running (15038 4F60E43F402C1F52), chair_downed (15042
  D09E0EF6B8FB497B), kendo_yes_lock (15085 203D3382FAFCF36A, 26
  tracks, paired lock NOT standing swing), sledgehammer_top_rope
  (15812 C3A45ABB6B97E819), drag_to_table_lean (843
  4632C95D34F92258), rope_climb (154 ACD3D07531176494, rope never
  ladder).
- Method: FK decoded clip on 2K rig rest (REF_T-adjusted) -> world
  joints -> segment-direction solve on Mixamo rest. Bind directly,
  never double-retarget. Max local step <=21.8deg/frame.
- `weapons-anim.js`: WEAPON_SOURCE_CLIPS + WEAPON_SYSTEM_BANKS +
  sourceClipForSwing + ensureWeaponSourceAction (fetch/build/register
  `k26:<name>` action); swing pose carries sourceClip, clip switches
  interim `light` -> `k26:chair_swing_standing` /
  `k26:sledgehammer_top_rope` once loaded. Ladder/table/kendo/bat
  swing: no standing-swing source decoded, interim stays labelled.
- `fighter.js`: ensures source action, scrub maps pose progress to
  the source window frames (chair 15-215/60fps).
- Proof `proof/weapons-source-dec28.mp4` + panel: chair swing ->
  drag-to-table -> rope climb, real fighter/prop GLBs, no burned
  labels, eye-checked no statue/twist, chair in hands.

## System interactions: exact missing
Not CAM motions, no motion IDs. General-purpose animbanks
`Animation/animbanks/ingame/general_purpose/`: climb.clips
7,761,896B (ladder climb), carry.clips 1,746,872 + nav.clips
12,376,808 (carry loco), scripted.clips 515,720 (pickup/retrieve/
set table/lean/set ladder/open chair/pour ranked first),
ring_nav.clips 160,000, repos.clips 650,152,
new_ingame_folders.clips 9,147,440. Catalogued both bakedfile01/03.
Decoder in hand (AnimIT K26Decode --decodebank). Missing only the
7 bank files (~32MB) from a readable owned PC copy (Aurora Forge /
CakeTools free); Xbox copy encrypted, no PC, **money word owed, no
purchase made**. weapons.clips (1,736 entries) audited: paired moves
only, zero system clips. Interim scrub+IK remains ONLY for these 9,
labelled interim, never source.

## Board numbers
Weapons source clips: swing/drag/rope **0 -> 7 clips landed/wired**;
system interactions **0/9 actions**; body posed 10/10; fielded
7/7 + Inferno fire; clean 19/84, arena clean 0/51, T8 bytes 0/43
unmoved. Owner eye/device owed.

— Muse Fringe
