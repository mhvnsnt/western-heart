# Tekken 7 unwired-15 bake — 2026-12-22 (lane 3, item 3)

Base main `decefbd4` (PR #1970), landing rebased on current main. Owner
plain yes Dec 22 10:23 CST: process/run checkout despite execution-risk
flag (issue #1971). Bake executed with the exact command from
`docs/TEKKEN7-UNWIRED15-TEKKEN8-PULL-2026-12-22.md`.

## Owner direction (verbatim, as handed to this lane)

- "Owner plain yes Dec22 10:23 CST process/run checkout despite execution-risk flag."
- "Owner Dec22 10:24 CST: Madeline/Madelyn probably test rig morphs/bones/joints/keys, not roster/fighter/moveset. Verify repo files, remove from moveset denominators/assignment blockers if evidence supports, keep test reference, document verbatim, no deletion."
- "Owner Dec22 10:39 CST: top-level industry standard decoded Tekken7/8 fully decrypted/decoded/extracted legitimate owned-copy/modding-community routes to fix targeting/IK/weights/topology/ankle/knee, 60Hz eye-check, no hand-tooling from scratch. Apply to unwired-15 bake/wiring, document verbatim."

Method actually used: decoded owned-copy source (private GRE mothead,
owner Steam T7 tkdata, sha256 manifest in the registry) + TKMovesets2
native (Kiloutre, GPL-3.0, pinned build) via the repo's locked Pantera
pipeline (`t7_roster_batch.sh`: graph import, props, native bake, pack,
stance, commands, throw pairs, chains) + `t7_throw_contacts.py` FK
contact measurement. No hand-tooling, no cousin-base substitution, no
invented WH assignment. Tekken 8: no readable owned install held
(Xbox Standard owned, pass not owned, install encrypted), so T8 stays
frame data 43/43 chars / 6,676 moves, meshes 0, clips 0, arenas 0 —
extraction pipeline in `game/assets/anim/t8/T8-PULL-REGISTRY.json`,
no pirated route. Targeting/IK/weights/topology/ankle/knee are gated
below on the baked source clips (21-bone mannequin FK, knee/ankle
ranges, facing, throw contacts); WH model weights/topology remain the
roster lane's Pantera-standard work, not claimed here.

## Result: baked 15/15, gated 15/15

33,071 graph moves; reachable unique clips 9,274; baked clips
**9,272/9,274** (745,766 frames at 60Hz); throw pairs 106, contacts
with frames 105, release 1 (knm `motbin_385|motbin_386`, no hand
within 0.30 m), throw clips 465. Bases land in
`game/assets/anim/t7/<code>/` (graph, coverage, reactions, props,
commands, skeleton, stance, graph-clips shards, throws + contacts).

| character | code | graph moves | baked/reachable clips | throw pairs (contact) |
|---|---|---|---|---|
| claudio | ita | 2109 | 564/564 | 6 (6) |
| devil-jin | dvj | 2222 | 638/638 | 9 (9) |
| eliza | elz | 2076 | 543/543 | 6 (6) |
| fahkumram | nsc | 2089 | 623/623 | 7 (7) |
| feng | fen | 2293 | 629/629 | 7 (7) |
| geese | mry | 2081 | 527/527 | 6 (6) |
| gigas | crz | 2109 | 565/565 | 7 (7) |
| kazumi | kzm | 2226 | 584/585 | 6 (6) |
| kazuya | kaz | 2333 | 626/626 | 6 (6) |
| kunimitsu | knm | 2309 | 730/731 | 8 (7, 1 release) |
| leo | leo | 2258 | 634/634 | 5 (5) |
| leroy | nsb | 2230 | 694/694 | 6 (6) |
| lidia | nsd | 2272 | 671/671 | 6 (6) |
| marduk | mar | 2365 | 671/671 | 15 (15) |
| noctis | mrz | 2099 | 573/573 | 6 (6) |

Quarantined (named, never hand-tooled): kzm `rotsm_534`
(`vlc_start_ka_01_a(DVD)`) and knm `motbin_429` (move `kt_s04`) —
FK self-check 1.4e-05 m (14 microns, 6dp quaternion rounding) over the
1e-5 pack threshold. `t7_graph_pack.py` now quarantines the single
clip and records it in `graph-clips/index.json` instead of failing the
whole character. nsb/nsc/nsd `rotsm.arc` byte-identical in GRE was
checked in bake: throw pairs/contacts measured per character from each
graph (leroy 6, fahkumram 7, lidia 6 pairs), not assumed from the arc.

## 60Hz gate + reels (eye-checked)

`tools/anim/t7_unwired15_bake_gate.py` PASS 15/15: fps 60 exact,
frames/bones (21) per clip, unit quaternions (0 non-unit), 0 flips,
0 NaN, knee FK range ~19–180°, ankle ~25.5–179°, hips facing at
first-active frame recorded per selected move, throw contacts subset
of pairs. Proof: `proof/tekken7-unwired15-bake-dec22/gate.json`,
15 named-move reels (8 named damaging moves + throw pairs each,
180 segments, labeled) + 15 contact sheets, eye-checked frame sheets:
poses clean, throw pairs in contact, no crush/handcuff/backward-facing
defect seen at sheet scale. Owner eye verdict still owed.

## Wiring state (exact)

Graph bases are wired as standalone `t7-<code>` bases. **WH fighter
assignment is still owner-owed for all 15** (`wh: []` in
`t7_codes.json`); feng/birodo and marduk/jotei are file-stated
claimed-base patterns only (INDEX `no_file_characters`, pattern
PATTERN UNCLEAR), pattern decision owner-owed. No T7_MOVES WH wiring
invented. Counts: graph bases gated **35/35 → 50/50** distinct T7
source characters (denominator = 50 overlay fighters; 51 codes incl.
lee-graph variant dir), all-wave graph clips 22,863 + 9,272 =
32,135 baked; wired distinct WH fighters stays **36/50** until owner
assignment. `UNWIRED15-JOIN.json` rows now
`GRAPH_BASE_BAKED_WH_ASSIGNMENT_OWED`.

## Madelyn (owner 10:24 CST, evidence verified)

Repo evidence supports the owner: `game/js/roster-full.js` madelyn
entry is name + model only (no base, moveset, title, style, archetype
— unlike every fighter entry); `game/js/assets.js` states "153 morph
targets: 92 body + 61 face; deform-only 170-joint rig — wired in
as-is, bare: no canon written". She is a morph/bone/joint/key test
rig, not a moveset. Removed from moveset denominators and assignment
blockers: item 7 missing-clips denominator is 14 missing-clip fighters
of 83 moveset fighters (84 selectable incl. madelyn test reference,
selectable denominator unchanged), and "madelyn base unnamed" is no
longer a blocker anywhere. Kept in roster/model/test reference, no
deletion, no canon invented.

## Ranked next

1. Owner WH assignment list for the 15 (feng/birodo, marduk/jotei
   pattern first) → wire T7_MOVES per move from UNWIRED15-JOIN.json.
2. Owner eye verdict on the 15 reels.
3. Readable owned T8 install → registry extraction pipeline
   (meshes/clips/arenas); pass characters only when pass owned.
