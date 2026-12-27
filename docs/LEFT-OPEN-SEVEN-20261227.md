# Left-open seven: bases + clips, all routes (2026-12-27)

Owner direction 2026-12-27: "go get this stuff on that list that say left open seven not held yet. Go get all of that."
This lane pulled every route that exists today and lined up one distinct primary per fighter.
**Proposal + intake only — assignments lock when V approves who gets who.** No fighter moveset
file is changed here; the 12 held picks wiring lane and the Tekken 8 clips pull (PR #2225) run
in parallel and are not duplicated. Perfected 0/83, dynamic-clean 19/83.

## The seven

| Fighter | Primary lined up | Held today | Clip bytes | Route to finish |
|---|---|---|---|---|
| Cody | Jacky Bryant (VF5 R.E.V.O.) | recorded candidate; no vf-jacky file on main | 0 | Owned VF5 R.E.V.O. PC extract + VFDC command/frame list, source-import-18 vf5 intake |
| Echo | Azucena (Tekken 8) | **149 frame rows** in `game/data/t8_frame_tables.json`; interim DOA6 Nyotengu bank 238 clips, stance verified | 0 | Owned T8 PC extract (FModel/umodel PSA, PR #2225) |
| Hall Nighter | Bayman (DOA6) | **685 clips banked/indexed** on main (`game/assets/anim/doa6/INDEX.json`) | banked, fight moves mapped 0 | Number→move map from owned DOA6 PC install (G1M Tools / REDELBE Layer2); no stance clip verified yet |
| Jager | Vanessa Lewis (VF5 R.E.V.O.) | recorded candidate, two-stance kit; no vf-vanessa file on main | 0 | Owned VF5 R.E.V.O. PC extract + VFDC list, vf5 intake |
| Stan Combs | Victor Chevalier (Tekken 8) | **122 frame rows** held | 0 | Owned T8 PC extract (PR #2225); corporate-spy kit reskinned dirty fighter |
| Static | Reina Mishima (Tekken 8) | **150 frame rows** held, Purple Lightning electric kit | 0 | Owned T8 PC extract (PR #2225) |
| Wreck Patterson | Clive Rosfield (Tekken 8) | **122 frame rows** held; interim DOA6 Zack bank 483 clips | 0 | Owned T8 PC extract (PR #2225) |

Victor is used once (Stan), not shared with Cody/Jager. 7 fighters, 7 distinct primaries.

## Denominators, honest

- Tekken 8 frame rows held for these picks: **543** (149+122+150+122). T8 clip bytes held: **0**.
  Frame rows build move lists today; they are not playable clips and are never labelled as such.
- DOA6: **12,816 clips banked/indexed** across 31 fighters + Common, stance verified 18 banks,
  fight moves mapped **0** — clips are numbered, no number→move mapping exists yet. Guessing
  mappings is banned; the map comes from an owned DOA6 PC install.
- Virtua Fighter: Jacky/Vanessa clip bytes **0**, moveset files on main **0** for both. VF5
  R.E.V.O. is on Steam PC; extraction needs the owned PC install. No complete converted pack
  exists in the community for any of these routes (complete pack 0/18, source-import-18).
- Nothing here is wired or perfected. On V's lock: build rows from held frame data, wire
  stance/bank where verified, clips UNMAPPED explicit until extracts land, retarget +
  self-collision/weight gate + in-engine every-input proof + verdict before bake.

Registry: `game/data/left-open-seven-20261227.json` · Gate: `game/tests/left-open-seven.test.mjs`

— Muse Cape
