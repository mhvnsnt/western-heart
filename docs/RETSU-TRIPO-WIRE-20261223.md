# Retsu Tripo model wired + Gigas bank (2026-12-23)

Owner yes 2026-12-23 15:49 CST: process/run checkout, Tripo-pull/rig/proof, wire Retsu.
Base: PR #2048 (59-joint chest-face/ooze, spider/tentacles removed; rigged GLB was not in repo).
Main Retsu was a Bryan donor; Retsu = Gigas lock, Skull sole Bryan.

## Done
- Re-pulled owner Tripo model via tools/tripo-pull (public API, no sign-in):
  project 685d977d-d4b6-4016-8943-975e61d14d20, source GLB sha256
  00a3d323e3728ef7acdc4a64e70c796b9f1cfae4ffe23796c3e326553b8257a9 (exact PR #2048 scan match).
- Rig rebuilt with tools/retsu-tripo/build_rigged.py: 59 joints, chest-face rig
  (chestFace/chestJaw/chestTongue/chestEye_L/R/coreOrb), chest aperture cut 6,377 faces,
  black-ooze drips, clips gigas_stance/chest_mouth_open/chest_emote_roar/ooze_escalation/crouch.
  Geometry/weights/textures identical to PR #2048 build (meshopt weight streams byte-identical);
  joint names canonical Mixamo so the game bank binds. Landed:
  roster/retsu/attires/attire1/model-tripo-rigged.glb (59,530,240 B,
  sha256 8d6a9c841510c08c949c7dd8f256ca5a0b0eb10abbf8433eb6baa609cceb9940).
  No spider/tentacle nodes (owner transformation model separate).
- Select wired: MODEL_URLS retsu-body -> Tripo GLB (Bryan donor kept in repo, unserved);
  model-facing retsu-body +X; OVER_CAP_REMOTE_FIRST entry (bucket upload owed).
- Moves: Gigas generic bank game/assets/anim/t3/t7_crz/ baked 19/19 slots from crz
  graph-clips (tools/anim/t7_bank_from_graph.py): stance Mt_sKAM00_, light Cz_lp00,
  medium Cz_lk00, heavy Cz_rk00, walk/dash/backdash/crouch/jump/sidestep/block/hit/
  hit-launch/KO. fighter.js FIGHTER_BANK + OWN_SLOT_BANKS retsu=t7_crz;
  t3anims T3_BANKS t7_crz, T7_STANCES/T7_MOVES retsu -> crz. Roster base label Gigas.
- game/js/retsu-ooze.js carried from PR #2048 (9 emitters, escalation); not yet imported
  by fighter (liquid-library.js is in the ooze lane, not on main).
- Proof: clay_render game-path (bankIdFor -> retarget -> mixer) stance/walkFwd/light,
  front+side, eye-checked: model clean, chest-face visible, Gigas poses bind, no
  crush/twist seen. Panel + video in proof/retsu-tripo-20261223/.
  Named defect: ooze drip strands are Chest-rigid, some float off-body in walk frames.

## Owed (honest denominators)
- Bucket upload of the 59.5 MB GLB for remote-first live load: 0/1.
- Gigas per-move pack + moveset row rebase: 0/1 (Bryan moveset rows interim, labeled in code).
- liquid-library + ooze import wiring: 0/1. Owner transformation model: owner's build.
- Roster clean re-gate with new model: not run this lane (proof is stance/walk/light only).

— Muse (Retsu lane retry, 2026-12-23)
