# Urban Reign loader + per-donor pack bake — 2026-12-23

Stacked on PR #2042 (bf Urban Reign own-bank, lane A) + the ur-461
classification lane. This PR lands the engine tier and the packs that make
the 25 bf fighters playable on their own Urban Reign donor motion.

## What landed

- **Engine `ur:` loader** (`game/js/fighter.js`, `game/js/t3anims.js`):
  - `T3_BANKS` registers the 25 donor banks `ur-charNNN` and the three
    general pools; `parseUrAnimRef` parses `ur:<donor|general_pool>:ur_mNNN`.
  - `bankIdFor`: all 25 bf-* bind their **own** UR donor bank (lane A
    explicit nulls replaced; never generic, no Jin/Steve fallback touched).
  - `getRealMove` copies `anim_ref`/`donor`/`donor_move` through.
  - `_attackClipPlan` UR tier (before the T7 tier): own-donor refs play the
    bound bank's `row:<clip>`; general-pool refs play the shared pool bank
    row via the existing stepBank mechanism (lazy retarget + root motion
    included). A ref naming a different donor than the bound bank is a data
    error: logged, never played. Timing is proportional from move S/A/R
    (UR has no decoded hit window; none invented).
  - `_bindT3` preloads the three general pools beside the donor bank.
- **Per-donor packs** (`game/assets/anim/ur-charNNN/`): canonical wh-anim
  `skeleton.json` + `rows.pack.json` (decodePackRow format, bank identity
  `pmotNNN.ppk`) + `clips.json` manifest + action-slot files. Baked by
  `tools/anim/ur_pack_bake.py` from the held donor GLB animation channels
  (channel index = motion-bone slot, 12 = root; euler delta recovered per
  channel target bind local; axis conjugation to canonical; 65° shoulder
  arm-frame alignment constant, labelled — owner eye verdict owed; root
  stream step-clamped where banks carry wrapped samples).
- **General pools converted** to the same canonical format, referenced
  clips only: normal 20, weapon 1 (`ur_m033` weapon stance), 30frame 1
  (Finxsse kamae). Labelled shared pool / cross-bank proven, never own-bank.
- **ur-461 classification** files (bf movesets +33 general inputs = 529,
  proven state slots, classification JSON/proof/tools) land in this PR.
- bf `own_bank.pack_status` updated to LANDED with FK-classified slot picks.

## Honest denominators

- Motions: **944 baked = 275 mapped + 178 wired + 30 down + 461 classified**
  (461 = 100 shared-signature + 361 duration-only), 74,811 frames.
- Inputs: **529 = 453 own-donor UR + 33 general-pool UR + 43 vf:** (vf refs
  are not UR and are not claimed fixed by this lane).
- Validator (`tools/anim/ur_loader_validate.py`): **PASS** — every `ur:` ref
  resolves in its bank, own-donor isolation holds, pack bank identity is
  `pmotNNN.ppk`, rows decode at manifest frame counts.
- Action slots per 25 (FK-metadata classified own-bank candidates unless
  noted): stance 25, walkFwd 25, walkBack 24, block 25, light/medium/heavy
  25, dash 14, backdash 10, sidestepA 9, sidestepB 8, crouch 13,
  crouchHold 2, hit 11, launch 15, ko 7, jumpUp 13, jumpFwd 9, jumpBack 1,
  intro 11, win 9. Missing slots stay missing (engine tolerates absent
  action files); nothing substituted from another fighter.
- Name-proven state slots remain: stance kamae 3/25 (Brutus/Viper/Finxsse,
  cross-bank), weapon stance 25/25. The FK-classified stance/walk/etc.
  picks are candidates with clip-metadata proof, **not** name-proven.
- Finxsse donor `ur-char060` GLB carries only 15 of 21 motion channels;
  missing bones bake as identity and are labelled partial in its manifest.
- Playable definition: code-path playable 25/25 (binds own donor bank,
  stance/walk/block slots load, 486 UR inputs resolve to row clips).
  In-engine owner eye verdict still owed; no visual-quality claim beyond
  the FK contact sheets (`docs/proof/ur-stance-25.png`,
  `docs/proof/ur-titan-slots.png`).

## Remaining blockers (named)

1. Owner in-engine visual verdict (arm-frame alignment, facing/lateral
   sign, retarget corrections on UR banks).
2. 87 name-only motdat records: no motion held anywhere searched;
   PCSX2 runtime capture is the only source.
3. Master Sensei (`ur-char016`) general inputs reconcile with the Leroy
   assignment lane.
4. Merge order: #2035 → #2042 → this PR, green-only.

— Muse Cape
