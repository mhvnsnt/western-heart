# Pantera: King T7 chain throws (grapples step 3) — inventory, 2026-12-04

Status: **inventory only, nothing wired.** This is the input list for grapples step 3 (chain throws). Step 2 (single
throws with opponent reactions) is PR #1874 / #1875 / PR-B.

## Source and method

- Data: King's T7 motbin as already imported in `game/assets/anim/t7/king/` (`graph.json`, `graph.props.json`,
  `graph.reactions.json`, `graph.commands.json`; kinmot.bin from the private RE repo, sha in `graph.json`).
- Tool: `tools/anim/t7_chain_throw_inventory.py --dir game/assets/anim/t7/king --md <out>` (new, read-only). It
  follows every cancel on a thrower motion (`*_n`) into another thrower motion. Chain links are input-sequence
  cancels (cmd `0x800D + seq`, TKMovesets2 / TekkenMovesetExtractor layout); sequences are chronological
  (mode 128 = release, 0 = press, 64 = final press; buttons 1=1, 2=2, 4=3, 8=4).
- Damage per link: `0x821b` Enable Scaled Damage (amount), `0x821c` / `0x821d` Hit with Scaled Damage
  (Opponent / Self) percent at a frame (TKMovesets2 `editor_t7_properties`). **A hit row with value 0 deals the
  remainder of the amount** (new finding, below). Damage on moves the motion flows into through its end
  transition is counted (Giant Swing finishers keep their damage on `*_5B_y`).
- Chain totals count the parent's damage only if it lands at or before the frame the link fires
  (e.g. Pile Driver's own 30 lands at f144, but the 1+2,1+2 link fires at f90, so it is never dealt).
- Breaks: receiver cancels gated on requirement 131 / 132 / 133 (Pressed ONLY 1 / 2 / 1+2), with their frame window.
- Cross-checked against geppopotamus King T7 frame data Ver.5.01
  (https://geppopotamus.info/game/tekken7fr/king/data_en.htm).

## Finding: value-0 hit rows deal the remainder (affects shipped data)

`0x821c` rows with value 0 were being skipped. In T7 they close the list and deal what is left of the amount:

| move | rows | old | fixed | geppopotamus |
|---|---|---|---|---|
| Kg_com02_n Triple Arm Breaker | 30: 40% f33, 0 f100 | 12 | 30 | 30 |
| Kg_com07_n + Kg_com08_n Rolling Death Cradle | 26 (partials, 0 f240) + 44 | 21.32 + 39.6 | 70 | 70 |
| Kg_Lnage_n Argentina Backbreaker (left-side throw) | 40: 50% f140, 0 f142 | 20 | 40 | 40 |
| Kg_Dbuster_n Muscle Buster | 50: 30% f124, 0 f147 | 15 | 50 | 50 |

`tools/anim/t7_throw_pairs_export.py` has the same skip; `throws/pairs.json` on main ships the left-side throw at 20
(T7 40). The exporter fix and corrected `pairs.json` go in with the step-2 PR-B (feat/t7-throws-next-b-20261204).

## The chains (data, checked against geppopotamus)

Inputs use T7 notation (1 = LP, 2 = RP, 3 = LK, 4 = RK). "Window" is the frame range of the previous throw
motion in which the sequence must be completed; the link fires at the frame shown.

### Arm Breaker chain — CD (f,n,d,d/f) + 1+4 → `Thrmv_B2_03` → `Kg_com01_n`

| link | input | window / fires | damage | break | geppo |
|---|---|---|---|---|---|
| Arm Breaker | CD+1+4 | — | 20 | 1 (f1-15) | 20 |
| → Triple Arm Breaker `Kg_com02` | 1+2, 1+2 | f1-67 / f67 | 30 (total 50) | 1 (f1-5) | 30 |
| → Head Jammer `Kg_com03` | 1+2, 4, 2+4 | f1-67 / f67 | 20 (40) | 2 (f1-5) | 20 |
| →→ Struggle Combination `Kg_com04` | 4, 3, 4, 3+4, 1+2 | f1-156 / f156 | 25 (65) | none | 25 |
| → Chicken Wing Face Lock `Kg_com05` | 2, 1, 1+2+3 | f1-67 / f67 | 20 (40) | 1+2 (f1-5) | 20 |
| →→ Dragon Sleeper Finish `Kg_com06` | 2, 1, 3, 1+2+4, 1+2+4 | f1-138 / f138 | 30 (70) | 1 (f1-5) | 30 |
| →→ Rolling Death Cradle `Kg_com07`+`Kg_com08` | 1+3, 3+4, 2+4, 1+2, 1+2+3 | f1-138 / f138 | 70 (110) | 2 (f1-5) | 70 |

### Reverse Arm Slam chains — d/f+1+3 → `Thrmv_B2_04` → `Kg_Wgyak_n`

| link | input | window / fires | damage (path total) | break | geppo |
|---|---|---|---|---|---|
| Reverse Arm Slam | d/f+1+3 | — | 22 | 1 (f1-15) | 22 |
| → Backdrop `Kg_Wbd2` | 2, 1, 1+2 | f1-64 / f64 | 15 (37) | 1 (f1-9) | 15 |
| →→ German Suplex `Kg_Wgm3` | 3+4, 1+2 | f1-165 | 15 (52) | 1 (f1-9) | 15 |
| →→→ Power Bomb `Kg_Wpb4` | 1, 2, 3+4 | f1-129 | 22 (74) | none | 22 |
| →→→→ Giant Swing `Kg_Wgs5A`→`5B` | 2, 1, 3, 4 | f1-190 | 25 (99) | 1 (f1-9) | 25 (wall 31) |
| →→→→ Muscle Buster `Kg_Wbus5` | 3, 1, 2, 3+4, 1+2+3+4 | f1-190 | 30 (104) | 2 (f1-25) | 30 |
| →→ Cannonball Buster `Kg_MEX2_1` | 2, 2, 1+2 | f1-165 | 15 (52) | 2 (f1-54) | 15 |
| →→→ Power Bomb `Kg_MEX331` | 1, 2, 3+4 | f1-143 | 22 (74) | 1 (f1-5) | 22 |
| →→→→ Giant Swing `Kg_MEX333` / Muscle Buster `Kg_MEX332` | 2,1,3,4 / 3,1,2,3+4,1+2+3+4 | f1-138 / f1-131 | 25 (99) / 30 (104) | 1 (f1-11) / 2 (f1-25) | 25 / 30 |
| →→→ Manhattan Drop `Kg_MEX232` | 3+4, 1+2, 1+2+4 | f1-143 | 15 (67) | 2 (f1-5) | 15 |
| →→→→ Victory Bomb `Kg_MEX233` | 1, 2, 3+4, 1+2 | f1-140 | 18 (85) | none | 18 |
| →→→→→ Giant Swing `Kg_MEX235` / Muscle Buster `Kg_MEX234` | 2,1,3,4 / 3,1,2,3+4,1+2+3+4 | f1-165 / f1-150 | 25 (110) / 30 (115) | 1 (f1-11) / 2 (f1-20) | 25 / 30 |

### Reverse Special Stretch Bomb chains — d/f+2+4 → `Thrmv_B2_06` → `Kgnewco_1_n`

(also the front connect of the side-throw attempts `Kg_Thrside1` / `Kg_ThrsideL`)

| link | input | damage (path total) | break |
|---|---|---|---|
| Reverse Special Stretch Bomb | d/f+2+4 | 25 | 2 (f1-15) |
| → `Kgnewco_2` | 2, 2, 1+2 (f1-170) | 15 (40) | none |
| →→ Power Bomb `Kgnewcok3` | 1, 2, 3+4 (f1-139) | 22 (62) | 1 (f1-5) |
| →→→ Giant Swing `Kgnewcok4` / Muscle Buster `Kgnewco_6` | 2,1,3,4 / 3,1,2,3+4,1+2+3+4 | 25 (87) / 30 (92) | 1 (f1-11) / none |

Crouching-opponent starters `n,d/f,n,d/f+1+3` (`KgnewcoL_1Bn`, 25, break 1) and `n,d/f,n,d/f+2+4` (`KgnewcoR_1Bn`)
feed the same `Kgnewco_2` tree. Side starters `Kg_cbL_n` / `Kg_cbR_n` / `Kg_cbB_n` (15) feed `Kg_cbp3` (22) /
`Kg_mdm3` (15) → `Kg_tdb13` (18) → Giant Swing 25 / Muscle Buster 30 (names by damage pattern only).

### Jaguar Step throw chains — 3+4 (JGS) then 1+4 / 2+3 → `Kg_TTT1a_n` / `Kg_TTT1b_n`

20 damage (geppo "3+4, 1+4 or 3+4, 2+3": 20), break 1 / 2. Links: `2+4, 1+2, 1+2` → `Kg_StSH2` (25),
`3+4, 3+4, 1+2` → `Kg_StSH3` (15) → `Kg_StSH4` / `Kg_StSH5`, and `1, 4, 2, 3` → `Kg_TTT2` (12), which opens a long
tree ending in Power Bomb → Giant Swing / Muscle Buster and Rolling Death Cradle → Giant Swing / Muscle Buster
(`Kg_TTTMHD` → `Kg_MHDtoDOC` → `Kg_DOCtoGSW` 2,1,3,4 / `Kg_DOCtoBUS` 3,1,2,3+4,1+2+3+4; up to 126). Full tree in
the appendix. geppo lists a "Standing Heel Hold Combo" (25 → Indian Death Lock 25 → King's Bridge 45, S.T.F. 35,
Scorpion Death Lock 40) whose numbers do not line up 1:1 with `StSH2..5` (25, 15, 20, 23): **check in-game before
wiring this tree.**

### Pile Driver — n,d,d/f,f+1 → `Thrmv_B1_L0` → `Kg_tiger_n`

30 (lands f144, break 1 f1-15 and f91-99). `1+2, 1+2` (f1-89, fires f90) → `tigerEX` + `tiger2` 35 + 35;
`1+2, 3, 4, 1+2` → `boston` 30 + 15. Both links fire before Pile Driver's own hit, so the paths total 70 and 45.
geppo lists Pile Driver 30, Double Arm Face Buster 35, Boston Crab 15 (= 65 / 45): the Face Buster path is
**5 off; check in-game before wiring.**

### Throw Away (rope throw) — b+1+2 → `Thrmv_WD_00` → `Kg_rope_n` (already wired, 0 damage)

geppo: Throw Away Th(H) / 0, 14F, BT +9F; wall hit 5 (close) / 3 (distant). Motbin: `Kg_rope_n` / `Kg_rope_y` carry
no damage property and 0 hit-condition damage; the only damage is the receiver's near-wall cancel at f70
(`wDm_Kg_rope_00H` 5 / `wDm_Kg_rope_00` 3, requirement 17 = wallsplat flag + Near Wall). Follow-ups in f1-16:
1+3 → `Kg_rope1` and 1+2 → `Kg_rope4` (gated on req 60) are geppo's Feint / Turn Around, both 0 damage (so `Kg_rope1`'s
hit-condition value 35 is **not** dealt in T7), 2+4 → `Kg_rope2` (Knockdown 8, break 2), 3+4 → `Kg_rope3` (Throw and
Destroy 10, floor break; geppo 10).
Break of the base throw: 1+2 in f1-15.

### Ultimate Tackle — FC starter per geppo (shared `Ul_` / `Co_` moves; no neutral attempt row in graph.commands)

Tackle 5 → 1+2 → Cross Arm Lock `Ul_tacUdeh` 25 → 1+2 → Arm Twist `Ul_tacArml` 10; 3+4 → Leg Cross Hold
`Ul_tacHiza` 20 → 1+2 (f68-70) → Stretch Combo `Ul_tacArmf` 30. All match geppo. (Ultimate Punch 5,5,5,15 is not a
throw-motion link and is not in this list.)

### Air throws — `Kg_AirWaki_n` (Double Heel Hold, 15)

1+2, 1+2 → Flapjack `Kg_AirFlap` 15; 2, 1, 3, 4 → Giant Swing `Kg_AirGsw` 25 (geppo 12(,13)).

### Not chains

Stretch Buster (back throw, 75) has no follow-up link in the data; it is already wired as b,n,f+1+2 vs a
back-turned opponent (PR-B).

## Wiring plan for step 3 (not done here)

1. Arm Breaker chain first (smallest tree, all links match geppo), then Reverse Arm Slam, RSSB, then the JGS tree.
2. Runtime: when a chain link's sequence completes inside its window, cancel the current pair at the link frame
   into the next `*_n` / `*_y` pair (same pair path as single throws in `t7-throw-clips.js`), deal only the parent
   events that already landed, and arm the receiver's break window.
3. Bake/export the link clips with `t7_graph_bake.py --reactions` / `t7_throw_pairs_export.py` (extend the export
   to the link moves), and prove each link in the harness: both clips play, damage per link and path total = this
   table, correct break escapes, wrong break doesn't.
4. Do not use the hit-condition fallback for chain links (`Kg_rope1` would deal 35 instead of 0).

## Appendix: full generated tree

Generated by `tools/anim/t7_chain_throw_inventory.py`; damage is the link's own damage, "total" is the path total if
the chain ends at that link.

#### Kg_tiger_n (`V_kjdz_n(DVD)`)
Reached by: front Thrmv_B1_L0 via n,d,d/f,f+1

- **Kg_tiger_n** (receiver Kg_tiger_y): 30.0 dmg; break 1 (f1-15), 1 (f91-99); total if the chain ends here **30.0**
  - then `1+2, 1+2` (input window f1-89 of Kg_tiger_n, link fires f90; 0 of its damage already dealt)
    - **tigerEX_n** (receiver tigerEX_y): 70.0 dmg; break 2 (f1-9); total if the chain ends here **70.0**
  - then `1+2, 3, 4, 1+2` (input window f1-89 of Kg_tiger_n, link fires f90; 0 of its damage already dealt)
    - **boston_n** (receiver boston_y): 45.0 dmg; break 1+2 (f1-9); total if the chain ends here **45.0**

#### Kg_rope_n (`kmkg_rope_f(DVD)`)
Reached by: front Thrmv_WD_00 via b+1+2

- **Kg_rope_n** (receiver Kg_rope_y): 0 dmg (hit-condition value, see notes); break 1+2 (f1-15); total if the chain ends here **0**
  - then `1+3` (input window f1-16 of Kg_rope_n, link fires f17; 0 of its damage already dealt)
    - **Kg_rope1_n** (receiver Kg_rope1_y): 35 dmg (hit-condition value, see notes); break 1 (f1-9); total if the chain ends here **35**
  - then `2+4` (input window f1-16 of Kg_rope_n, link fires f27; 0 of its damage already dealt)
    - **Kg_rope2_n** (receiver Kg_rope2_y): 8.0 dmg; break 2 (f1-7); total if the chain ends here **8.0**
  - then `3+4` (input window f1-16 of Kg_rope_n, link fires f50; 0 of its damage already dealt)
    - **Kg_rope3_n** (receiver Kg_rope3_y): 10.0 dmg; break no break; total if the chain ends here **10.0**
  - then `1+2` (input window f1-16 of Kg_rope_n, link fires f60; 0 of its damage already dealt)
    - **Kg_rope4_n** (receiver Kg_rope4_y): 0 dmg (hit-condition value, see notes); break no break; total if the chain ends here **0**

#### Kg_AirWaki_n (`sukg_skywaki_n(DVD)`)
Reached by: air_front_faceup Kg_12ThrmvL via d/b|d|d/f+2+4; air_front_faceup Kg_123ThrmvL via d/b|d|d/f/d/b|d|d/f+2+4; air_front_faceup ThrmvLOW_00 via d+1+3/d/b|d+1+3; air_front_faceup ThrmvLOW_01 via d+2+4/d/b|d+2+4

- **Kg_AirWaki_n** (receiver Kg_AirWaki_y): 15.0 dmg; break no break; total if the chain ends here **15.0**
  - then `1+2, 1+2` (input window f1-50 of Kg_AirWaki_n, link fires f50; 15.0 of its damage already dealt)
    - **Kg_AirFlap_n** (receiver Kg_AirFlap_y): 15.0 dmg; break 1 (f1-15); total if the chain ends here **30.0**
  - then `2, 1, 3, 4` (input window f1-50 of Kg_AirWaki_n, link fires f50; 15.0 of its damage already dealt)
    - **Kg_AirGsw_n** (receiver Kg_AirGsw_y): 25.0 dmg; break 2 (f1-15); total if the chain ends here **40.0**

#### Kg_Wgyak_n (`gyaku_nxt(DVD)`)
Reached by: front Thrmv_B2_04 via *

- **Kg_Wgyak_n** (receiver Kg_Wgyak_y): 22.0 dmg; break 1 (f1-15); total if the chain ends here **22.0**
  - then `2, 1, 1+2` (input window f1-64 of Kg_Wgyak_n, link fires f64; 22.0 of its damage already dealt)
    - **Kg_Wbd2_n** (receiver Kg_Wbd2_y): 15.0 dmg; break 1 (f1-9); total if the chain ends here **37.0**
      - then `3+4, 1+2` (input window f1-165 of Kg_Wbd2_n, link fires f165; 15.0 of its damage already dealt)
        - **Kg_Wgm3_n** (receiver Kg_Wgm3_y): 15.0 dmg; break 1 (f1-9); total if the chain ends here **52.0**
          - then `1, 2, 3+4` (input window f1-129 of Kg_Wgm3_n, link fires f130; 15.0 of its damage already dealt)
            - **Kg_Wpb4_n** (receiver Kg_Wpb4_y): 22.0 dmg; break no break; total if the chain ends here **74.0**
              - then `2, 1, 3, 4` (input window f1-190 of Kg_Wpb4_n, link fires f190; 22.0 of its damage already dealt)
                - **Kg_Wgs5A_n** (receiver Kg_Wgs5A_y): 25.0 dmg; break 1 (f1-9); total if the chain ends here **99.0**
              - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-190 of Kg_Wpb4_n, link fires f190; 22.0 of its damage already dealt)
                - **Kg_Wbus5_n** (receiver Kg_Wbus5_y): 30.0 dmg; break 2 (f1-25); total if the chain ends here **104.0**
      - then `2, 2, 1+2` (input window f1-165 of Kg_Wbd2_n, link fires f165; 15.0 of its damage already dealt)
        - **Kg_MEX2_1_n** (receiver Kg_MEX2_1_y): 15.0 dmg; break 2 (f1-54); total if the chain ends here **52.0**
          - then `1, 2, 3+4` (input window f1-143 of Kg_MEX2_1_n, link fires f143; 15.0 of its damage already dealt)
            - **Kg_MEX331_n** (receiver Kg_MEX331_y): 22.0 dmg; break 1 (f1-5); total if the chain ends here **74.0**
              - then `2, 1, 3, 4` (input window f1-138 of Kg_MEX331_n, link fires f138; 22.0 of its damage already dealt)
                - **Kg_MEX333_n** (receiver Kg_MEX333_y): 25.0 dmg; break 1 (f1-11); total if the chain ends here **99.0**
              - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kg_MEX331_n, link fires f131; 22.0 of its damage already dealt)
                - **Kg_MEX332_n** (receiver Kg_MEX332_y): 30.0 dmg; break 2 (f1-25); total if the chain ends here **104.0**
          - then `3+4, 1+2, 1+2+4` (input window f1-143 of Kg_MEX2_1_n, link fires f143; 15.0 of its damage already dealt)
            - **Kg_MEX232_n** (receiver Kg_MEX232_y): 15.0 dmg; break 2 (f1-5); total if the chain ends here **67.0**
              - then `1, 2, 3+4, 1+2` (input window f1-140 of Kg_MEX232_n, link fires f140; 15.0 of its damage already dealt)
                - **Kg_MEX233_n** (receiver Kg_MEX233_y): 18.0 dmg; break no break; total if the chain ends here **85.0**
                  - then `2, 1, 3, 4` (input window f1-165 of Kg_MEX233_n, link fires f165; 18.0 of its damage already dealt)
                    - **Kg_MEX235_n** (receiver Kg_MEX235_y): 25.0 dmg; break 1 (f1-11); total if the chain ends here **110.0**
                  - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-150 of Kg_MEX233_n, link fires f150; 18.0 of its damage already dealt)
                    - **Kg_MEX234_n** (receiver Kg_MEX234_y): 30.0 dmg; break 2 (f1-20); total if the chain ends here **115.0**

#### Kg_com01_n (`V_kgab_n(DVD)`)
Reached by: front Thrmv_B2_03 via *+1+4

- **Kg_com01_n** (receiver Kg_com01_y): 20.0 dmg; break 1 (f1-15); total if the chain ends here **20.0**
  - then `1+2, 1+2` (input window f1-67 of Kg_com01_n, link fires f67; 20.0 of its damage already dealt)
    - **Kg_com02_n** (receiver Kg_com02_y): 30.0 dmg; break 1 (f1-5); total if the chain ends here **50.0**
  - then `1+2, 4, 2+4` (input window f1-67 of Kg_com01_n, link fires f67; 20.0 of its damage already dealt)
    - **Kg_com03_n** (receiver Kg_com03_y): 20.0 dmg; break 2 (f1-5); total if the chain ends here **40.0**
      - then `4, 3, 4, 3+4, 1+2` (input window f1-156 of Kg_com03_n, link fires f156; 20.0 of its damage already dealt)
        - **Kg_com04_n** (receiver Kg_com04_y): 25.0 dmg; break no break; total if the chain ends here **65.0**
  - then `2, 1, 1+2+3` (input window f1-67 of Kg_com01_n, link fires f67; 20.0 of its damage already dealt)
    - **Kg_com05_n** (receiver Kg_com05_y): 20.0 dmg; break 1+2 (f1-5); total if the chain ends here **40.0**
      - then `2, 1, 3, 1+2+4, 1+2+4` (input window f1-138 of Kg_com05_n, link fires f138; 20.0 of its damage already dealt)
        - **Kg_com06_n** (receiver Kg_com06_y): 30.0 dmg; break 1 (f1-5); total if the chain ends here **70.0**
      - then `1+3, 3+4, 2+4, 1+2, 1+2+3` (input window f1-138 of Kg_com05_n, link fires f138; 20.0 of its damage already dealt)
        - **Kg_com07_n** (receiver Kg_com07_y): 70.0 dmg; break 2 (f1-5); total if the chain ends here **110.0**

#### Kgnewco_1_n (`V_kgrgz_n(DVD)`)
Reached by: front Thrmv_B2_06 via *; front Kg_Thrside1 via */AUTO; front Kg_ThrsideL via */AUTO

- **Kgnewco_1_n** (receiver Kgnewco_1_y): 25.0 dmg; break 2 (f1-15); total if the chain ends here **25.0**
  - then `2, 2, 1+2` (input window f1-170 of Kgnewco_1_n, link fires f170; 25.0 of its damage already dealt)
    - **Kgnewco_2_n** (receiver Kgnewco_2_y): 15.0 dmg; break no break; total if the chain ends here **40.0**
      - then `1, 2, 3+4` (input window f1-139 of Kgnewco_2_n, link fires f139; 15.0 of its damage already dealt)
        - **Kgnewcok3_n** (receiver Kgnewcok3_y): 22.0 dmg; break 1 (f1-5); total if the chain ends here **62.0**
          - then `2, 1, 3, 4` (input window f1-138 of Kgnewcok3_n, link fires f138; 22.0 of its damage already dealt)
            - **Kgnewcok4_n** (receiver Kgnewcok4_y): 25.0 dmg; break 1 (f1-11); total if the chain ends here **87.0**
          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kgnewcok3_n, link fires f131; 22.0 of its damage already dealt)
            - **Kgnewco_6_n** (receiver -): 30.0 dmg; break no break; total if the chain ends here **92.0**

#### KgnewcoL_1Bn (`V_kgrgsz_n(DVD)`)
Reached by: front_crouch ThrmvLOW_02 via n,d/f,n,d/f+1+3

- **KgnewcoL_1Bn** (receiver KgnewcoL_1By): 25.0 dmg; break 1 (f1-15); total if the chain ends here **25.0**
  - then `2, 2, 1+2` (input window f1-157 of KgnewcoL_1Bn, link fires f157; 25.0 of its damage already dealt)
    - **Kgnewco_2_n** (receiver Kgnewco_2_y): 15.0 dmg; break no break; total if the chain ends here **40.0**
      - then `1, 2, 3+4` (input window f1-139 of Kgnewco_2_n, link fires f139; 15.0 of its damage already dealt)
        - **Kgnewcok3_n** (receiver Kgnewcok3_y): 22.0 dmg; break 1 (f1-5); total if the chain ends here **62.0**
          - then `2, 1, 3, 4` (input window f1-138 of Kgnewcok3_n, link fires f138; 22.0 of its damage already dealt)
            - **Kgnewcok4_n** (receiver Kgnewcok4_y): 25.0 dmg; break 1 (f1-11); total if the chain ends here **87.0**
          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kgnewcok3_n, link fires f131; 22.0 of its damage already dealt)
            - **Kgnewco_6_n** (receiver -): 30.0 dmg; break no break; total if the chain ends here **92.0**

#### KgnewcoR_1Bn (`V_kgrgsz_n(DVD)`)
Reached by: front_crouch ThrmvLOW_03 via n,d/f,n,d/f+2+4

- **KgnewcoR_1Bn** (receiver KgnewcoR_1By): 25.0 dmg; break 2 (f1-15); total if the chain ends here **25.0**
  - then `2, 2, 1+2` (input window f1-157 of KgnewcoR_1Bn, link fires f157; 25.0 of its damage already dealt)
    - **Kgnewco_2_n** (receiver Kgnewco_2_y): 15.0 dmg; break no break; total if the chain ends here **40.0**
      - then `1, 2, 3+4` (input window f1-139 of Kgnewco_2_n, link fires f139; 15.0 of its damage already dealt)
        - **Kgnewcok3_n** (receiver Kgnewcok3_y): 22.0 dmg; break 1 (f1-5); total if the chain ends here **62.0**
          - then `2, 1, 3, 4` (input window f1-138 of Kgnewcok3_n, link fires f138; 22.0 of its damage already dealt)
            - **Kgnewcok4_n** (receiver Kgnewcok4_y): 25.0 dmg; break 1 (f1-11); total if the chain ends here **87.0**
          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kgnewcok3_n, link fires f131; 22.0 of its damage already dealt)
            - **Kgnewco_6_n** (receiver -): 30.0 dmg; break no break; total if the chain ends here **92.0**

#### Kg_cbL_n (`V_kgcbl_n(DVD)`)
Reached by: left Kg_Thrside1 via */AUTO; left Kg_ThrsideL via */AUTO

- **Kg_cbL_n** (receiver Kg_cbL_y): 15.0 dmg; break 1 (f1-10); total if the chain ends here **15.0**
  - then `1, 2, 3+4` (input window f1-107 of Kg_cbL_n, link fires f107; 15.0 of its damage already dealt)
    - **Kg_cbp3_n** (receiver Kg_cbp3_y): 22.0 dmg; break 1 (f1-5); total if the chain ends here **37.0**
      - then `2, 1, 3, 4` (input window f1-138 of Kg_cbp3_n, link fires f138; 22.0 of its damage already dealt)
        - **Kg_pbgA3_n** (receiver Kg_pbgA3_y): 25.0 dmg; break 1 (f1-11); total if the chain ends here **62.0**
      - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kg_cbp3_n, link fires f131; 22.0 of its damage already dealt)
        - **Kg_cbbus_n** (receiver -): 30.0 dmg; break no break; total if the chain ends here **67.0**
  - then `3+4, 1+2, 1+2+4` (input window f1-107 of Kg_cbL_n, link fires f107; 15.0 of its damage already dealt)
    - **Kg_mdm3_n** (receiver Kg_mdm3_y): 15.0 dmg; break 2 (f1-5); total if the chain ends here **30.0**
      - then `1, 2, 3+4, 1+2` (input window f1-140 of Kg_mdm3_n, link fires f140; 15.0 of its damage already dealt)
        - **Kg_tdb13_n** (receiver Kg_tdb13_y): 18.0 dmg; break no break; total if the chain ends here **48.0**
          - then `2, 1, 3, 4` (input window f1-165 of Kg_tdb13_n, link fires f165; 18.0 of its damage already dealt)
            - **Kg_dggA3_n** (receiver Kg_dggA3_y): 25.0 dmg; break 1 (f1-11); total if the chain ends here **73.0**
          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-150 of Kg_tdb13_n, link fires f150; 18.0 of its damage already dealt)
            - **Kg_bus3_n** (receiver Kg_bus3_y): 30.0 dmg; break 2 (f1-20); total if the chain ends here **78.0**

#### Kg_cbR_n (`V_kgcbr_n(DVD)`)
Reached by: right Kg_Thrside1 via */AUTO; right Kg_ThrsideL via */AUTO

- **Kg_cbR_n** (receiver Kg_cbR_y): 15.0 dmg; break 2 (f1-10); total if the chain ends here **15.0**
  - then `1, 2, 3+4` (input window f1-107 of Kg_cbR_n, link fires f107; 15.0 of its damage already dealt)
    - **Kg_cbp3_n** (receiver Kg_cbp3_y): 22.0 dmg; break 1 (f1-5); total if the chain ends here **37.0**
      - then `2, 1, 3, 4` (input window f1-138 of Kg_cbp3_n, link fires f138; 22.0 of its damage already dealt)
        - **Kg_pbgA3_n** (receiver Kg_pbgA3_y): 25.0 dmg; break 1 (f1-11); total if the chain ends here **62.0**
      - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kg_cbp3_n, link fires f131; 22.0 of its damage already dealt)
        - **Kg_cbbus_n** (receiver -): 30.0 dmg; break no break; total if the chain ends here **67.0**
  - then `3+4, 1+2, 1+2+4` (input window f1-107 of Kg_cbR_n, link fires f107; 15.0 of its damage already dealt)
    - **Kg_mdm3_n** (receiver Kg_mdm3_y): 15.0 dmg; break 2 (f1-5); total if the chain ends here **30.0**
      - then `1, 2, 3+4, 1+2` (input window f1-140 of Kg_mdm3_n, link fires f140; 15.0 of its damage already dealt)
        - **Kg_tdb13_n** (receiver Kg_tdb13_y): 18.0 dmg; break no break; total if the chain ends here **48.0**
          - then `2, 1, 3, 4` (input window f1-165 of Kg_tdb13_n, link fires f165; 18.0 of its damage already dealt)
            - **Kg_dggA3_n** (receiver Kg_dggA3_y): 25.0 dmg; break 1 (f1-11); total if the chain ends here **73.0**
          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-150 of Kg_tdb13_n, link fires f150; 18.0 of its damage already dealt)
            - **Kg_bus3_n** (receiver Kg_bus3_y): 30.0 dmg; break 2 (f1-20); total if the chain ends here **78.0**

#### Kg_cbB_n (`V_kgcbb_n(DVD)`)
Reached by: back Kg_Thrside1 via */AUTO; back Kg_ThrsideL via */AUTO

- **Kg_cbB_n** (receiver Kg_cbB_y): 15.0 dmg; break no break; total if the chain ends here **15.0**
  - then `1, 2, 3+4` (input window f1-107 of Kg_cbB_n, link fires f107; 15.0 of its damage already dealt)
    - **Kg_cbp3_n** (receiver Kg_cbp3_y): 22.0 dmg; break 1 (f1-5); total if the chain ends here **37.0**
      - then `2, 1, 3, 4` (input window f1-138 of Kg_cbp3_n, link fires f138; 22.0 of its damage already dealt)
        - **Kg_pbgA3_n** (receiver Kg_pbgA3_y): 25.0 dmg; break 1 (f1-11); total if the chain ends here **62.0**
      - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kg_cbp3_n, link fires f131; 22.0 of its damage already dealt)
        - **Kg_cbbus_n** (receiver -): 30.0 dmg; break no break; total if the chain ends here **67.0**
  - then `3+4, 1+2, 1+2+4` (input window f1-107 of Kg_cbB_n, link fires f107; 15.0 of its damage already dealt)
    - **Kg_mdm3_n** (receiver Kg_mdm3_y): 15.0 dmg; break 2 (f1-5); total if the chain ends here **30.0**
      - then `1, 2, 3+4, 1+2` (input window f1-140 of Kg_mdm3_n, link fires f140; 15.0 of its damage already dealt)
        - **Kg_tdb13_n** (receiver Kg_tdb13_y): 18.0 dmg; break no break; total if the chain ends here **48.0**
          - then `2, 1, 3, 4` (input window f1-165 of Kg_tdb13_n, link fires f165; 18.0 of its damage already dealt)
            - **Kg_dggA3_n** (receiver Kg_dggA3_y): 25.0 dmg; break 1 (f1-11); total if the chain ends here **73.0**
          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-150 of Kg_tdb13_n, link fires f150; 18.0 of its damage already dealt)
            - **Kg_bus3_n** (receiver Kg_bus3_y): 30.0 dmg; break 2 (f1-20); total if the chain ends here **78.0**

#### Kg_TTT1a_n (`sukg_ncbnage1_n(DVD)`)
Reached by: front Thrmv_B2_07 via *+1+4

- **Kg_TTT1a_n** (receiver Kg_TTT1a_y): 20.0 dmg; break 1 (f1-15); total if the chain ends here **20.0**
  - then `1, 4, 2, 3` (input window f1-118 of Kg_TTT1a_n, link fires f118; 20.0 of its damage already dealt)
    - **Kg_TTT2_n** (receiver Kg_TTT2_y): 12.0 dmg; break no break; total if the chain ends here **32.0**
      - then `2, 1, 1+3` (input window f1-160 of Kg_TTT2_n, link fires f160; 12.0 of its damage already dealt)
        - **Kg_TTT3a_n** (receiver Kg_TTT3a_y): 13.0 dmg; break 1 (f1-15); total if the chain ends here **45.0**
          - then `1+2, 1, 2, 1+2+3` (input window f1-127 of Kg_TTT3a_n, link fires f127; 13.0 of its damage already dealt)
            - **Kg_TTT4a_n** (receiver Kg_TTT4a_y): 16.0 dmg; break 1 (f1-15); total if the chain ends here **61.0**
              - then `3+4, 1+2` (input window f1-185 of Kg_TTT4a_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5a_n** (receiver Kg_TTT5a_y): 15.0 dmg; break no break; total if the chain ends here **76.0**
                  - then `1+2, 3, 4, 1+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6a_n** (receiver Kg_TTT6a_y): 18.0 dmg; break 1 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 3, 4, 2+4` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6b_n** (receiver Kg_TTT6b_y): 18.0 dmg; break 2 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 4, 1+2, 1+2+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6c_n** (receiver Kg_TTT6c_y): 27.0 dmg; break 1+2 (f1-15); total if the chain ends here **103.0**
              - then `2, 2, 1+2` (input window f1-185 of Kg_TTT4a_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5b_n** (receiver Kg_TTT5b_y): 13.0 dmg; break no break; total if the chain ends here **74.0**
                  - then `1, 2, 3+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTPWB_n** (receiver Kg_TTTPWB_y): 16.0 dmg; break 1 (f1-5); total if the chain ends here **90.0**
                      - then `2, 1, 3, 4` (input window f1-138 of Kg_TTTPWB_n, link fires f138; 16.0 of its damage already dealt)
                        - **Kg_PWBtoGSW_n** (receiver Kg_PWBtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **110.0**
                      - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kg_TTTPWB_n, link fires f131; 16.0 of its damage already dealt)
                        - **Kg_PWBtoBUS_n** (receiver Kg_PWBtoBUS_y): 25.0 dmg; break 2 (f1-25); total if the chain ends here **115.0**
                  - then `3+4, 1+2, 1+2+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTMHD_n** (receiver Kg_TTTMHD_y): 12.0 dmg; break 2 (f1-5); total if the chain ends here **86.0**
                      - then `1, 2, 3+4, 1+2` (input window f1-141 of Kg_TTTMHD_n, link fires f141; 12.0 of its damage already dealt)
                        - **Kg_MHDtoDOC_n** (receiver Kg_MHDtoDOC_y): 15.0 dmg; break no break; total if the chain ends here **101.0**
                          - then `2, 1, 3, 4` (input window f1-165 of Kg_MHDtoDOC_n, link fires f165; 15.0 of its damage already dealt)
                            - **Kg_DOCtoGSW_n** (receiver Kg_DOCtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **121.0**
                          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-150 of Kg_MHDtoDOC_n, link fires f150; 15.0 of its damage already dealt)
                            - **Kg_DOCtoBUS_n** (receiver Kg_DOCtoBUS_y): 25.0 dmg; break 2 (f1-20); total if the chain ends here **126.0**
          - then `1+2, 1, 2, 1+2+4` (input window f1-127 of Kg_TTT3a_n, link fires f127; 13.0 of its damage already dealt)
            - **Kg_TTT4b_n** (receiver Kg_TTT4b_y): 16.0 dmg; break 2 (f1-15); total if the chain ends here **61.0**
              - then `3+4, 1+2` (input window f1-185 of Kg_TTT4b_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5a_n** (receiver Kg_TTT5a_y): 15.0 dmg; break no break; total if the chain ends here **76.0**
                  - then `1+2, 3, 4, 1+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6a_n** (receiver Kg_TTT6a_y): 18.0 dmg; break 1 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 3, 4, 2+4` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6b_n** (receiver Kg_TTT6b_y): 18.0 dmg; break 2 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 4, 1+2, 1+2+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6c_n** (receiver Kg_TTT6c_y): 27.0 dmg; break 1+2 (f1-15); total if the chain ends here **103.0**
              - then `2, 2, 1+2` (input window f1-185 of Kg_TTT4b_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5b_n** (receiver Kg_TTT5b_y): 13.0 dmg; break no break; total if the chain ends here **74.0**
                  - then `1, 2, 3+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTPWB_n** (receiver Kg_TTTPWB_y): 16.0 dmg; break 1 (f1-5); total if the chain ends here **90.0**
                      - then `2, 1, 3, 4` (input window f1-138 of Kg_TTTPWB_n, link fires f138; 16.0 of its damage already dealt)
                        - **Kg_PWBtoGSW_n** (receiver Kg_PWBtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **110.0**
                      - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kg_TTTPWB_n, link fires f131; 16.0 of its damage already dealt)
                        - **Kg_PWBtoBUS_n** (receiver Kg_PWBtoBUS_y): 25.0 dmg; break 2 (f1-25); total if the chain ends here **115.0**
                  - then `3+4, 1+2, 1+2+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTMHD_n** (receiver Kg_TTTMHD_y): 12.0 dmg; break 2 (f1-5); total if the chain ends here **86.0**
                      - then `1, 2, 3+4, 1+2` (input window f1-141 of Kg_TTTMHD_n, link fires f141; 12.0 of its damage already dealt)
                        - **Kg_MHDtoDOC_n** (receiver Kg_MHDtoDOC_y): 15.0 dmg; break no break; total if the chain ends here **101.0**
                          - then `2, 1, 3, 4` (input window f1-165 of Kg_MHDtoDOC_n, link fires f165; 15.0 of its damage already dealt)
                            - **Kg_DOCtoGSW_n** (receiver Kg_DOCtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **121.0**
                          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-150 of Kg_MHDtoDOC_n, link fires f150; 15.0 of its damage already dealt)
                            - **Kg_DOCtoBUS_n** (receiver Kg_DOCtoBUS_y): 25.0 dmg; break 2 (f1-20); total if the chain ends here **126.0**
          - then `2, 3, 1, 1+2` (input window f1-127 of Kg_TTT3a_n, link fires f127; 13.0 of its damage already dealt)
            - **Kg_TTT4c_n** (receiver Kg_TTT4c_y): 24.0 dmg; break 1+2 (f1-15); total if the chain ends here **69.0**
      - then `2, 1, 2+4` (input window f1-160 of Kg_TTT2_n, link fires f160; 12.0 of its damage already dealt)
        - **Kg_TTT3b_n** (receiver Kg_TTT3b_y): 13.0 dmg; break 2 (f1-15); total if the chain ends here **45.0**
          - then `1+2, 1, 2, 1+2+3` (input window f1-127 of Kg_TTT3b_n, link fires f127; 13.0 of its damage already dealt)
            - **Kg_TTT4a_n** (receiver Kg_TTT4a_y): 16.0 dmg; break 1 (f1-15); total if the chain ends here **61.0**
              - then `3+4, 1+2` (input window f1-185 of Kg_TTT4a_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5a_n** (receiver Kg_TTT5a_y): 15.0 dmg; break no break; total if the chain ends here **76.0**
                  - then `1+2, 3, 4, 1+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6a_n** (receiver Kg_TTT6a_y): 18.0 dmg; break 1 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 3, 4, 2+4` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6b_n** (receiver Kg_TTT6b_y): 18.0 dmg; break 2 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 4, 1+2, 1+2+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6c_n** (receiver Kg_TTT6c_y): 27.0 dmg; break 1+2 (f1-15); total if the chain ends here **103.0**
              - then `2, 2, 1+2` (input window f1-185 of Kg_TTT4a_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5b_n** (receiver Kg_TTT5b_y): 13.0 dmg; break no break; total if the chain ends here **74.0**
                  - then `1, 2, 3+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTPWB_n** (receiver Kg_TTTPWB_y): 16.0 dmg; break 1 (f1-5); total if the chain ends here **90.0**
                      - then `2, 1, 3, 4` (input window f1-138 of Kg_TTTPWB_n, link fires f138; 16.0 of its damage already dealt)
                        - **Kg_PWBtoGSW_n** (receiver Kg_PWBtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **110.0**
                      - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kg_TTTPWB_n, link fires f131; 16.0 of its damage already dealt)
                        - **Kg_PWBtoBUS_n** (receiver Kg_PWBtoBUS_y): 25.0 dmg; break 2 (f1-25); total if the chain ends here **115.0**
                  - then `3+4, 1+2, 1+2+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTMHD_n** (receiver Kg_TTTMHD_y): 12.0 dmg; break 2 (f1-5); total if the chain ends here **86.0**
                      - then `1, 2, 3+4, 1+2` (input window f1-141 of Kg_TTTMHD_n, link fires f141; 12.0 of its damage already dealt)
                        - **Kg_MHDtoDOC_n** (receiver Kg_MHDtoDOC_y): 15.0 dmg; break no break; total if the chain ends here **101.0**
                          - then `2, 1, 3, 4` (input window f1-165 of Kg_MHDtoDOC_n, link fires f165; 15.0 of its damage already dealt)
                            - **Kg_DOCtoGSW_n** (receiver Kg_DOCtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **121.0**
                          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-150 of Kg_MHDtoDOC_n, link fires f150; 15.0 of its damage already dealt)
                            - **Kg_DOCtoBUS_n** (receiver Kg_DOCtoBUS_y): 25.0 dmg; break 2 (f1-20); total if the chain ends here **126.0**
          - then `1+2, 1, 2, 1+2+4` (input window f1-127 of Kg_TTT3b_n, link fires f127; 13.0 of its damage already dealt)
            - **Kg_TTT4b_n** (receiver Kg_TTT4b_y): 16.0 dmg; break 2 (f1-15); total if the chain ends here **61.0**
              - then `3+4, 1+2` (input window f1-185 of Kg_TTT4b_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5a_n** (receiver Kg_TTT5a_y): 15.0 dmg; break no break; total if the chain ends here **76.0**
                  - then `1+2, 3, 4, 1+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6a_n** (receiver Kg_TTT6a_y): 18.0 dmg; break 1 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 3, 4, 2+4` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6b_n** (receiver Kg_TTT6b_y): 18.0 dmg; break 2 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 4, 1+2, 1+2+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6c_n** (receiver Kg_TTT6c_y): 27.0 dmg; break 1+2 (f1-15); total if the chain ends here **103.0**
              - then `2, 2, 1+2` (input window f1-185 of Kg_TTT4b_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5b_n** (receiver Kg_TTT5b_y): 13.0 dmg; break no break; total if the chain ends here **74.0**
                  - then `1, 2, 3+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTPWB_n** (receiver Kg_TTTPWB_y): 16.0 dmg; break 1 (f1-5); total if the chain ends here **90.0**
                      - then `2, 1, 3, 4` (input window f1-138 of Kg_TTTPWB_n, link fires f138; 16.0 of its damage already dealt)
                        - **Kg_PWBtoGSW_n** (receiver Kg_PWBtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **110.0**
                      - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kg_TTTPWB_n, link fires f131; 16.0 of its damage already dealt)
                        - **Kg_PWBtoBUS_n** (receiver Kg_PWBtoBUS_y): 25.0 dmg; break 2 (f1-25); total if the chain ends here **115.0**
                  - then `3+4, 1+2, 1+2+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTMHD_n** (receiver Kg_TTTMHD_y): 12.0 dmg; break 2 (f1-5); total if the chain ends here **86.0**
                      - then `1, 2, 3+4, 1+2` (input window f1-141 of Kg_TTTMHD_n, link fires f141; 12.0 of its damage already dealt)
                        - **Kg_MHDtoDOC_n** (receiver Kg_MHDtoDOC_y): 15.0 dmg; break no break; total if the chain ends here **101.0**
                          - then `2, 1, 3, 4` (input window f1-165 of Kg_MHDtoDOC_n, link fires f165; 15.0 of its damage already dealt)
                            - **Kg_DOCtoGSW_n** (receiver Kg_DOCtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **121.0**
                          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-150 of Kg_MHDtoDOC_n, link fires f150; 15.0 of its damage already dealt)
                            - **Kg_DOCtoBUS_n** (receiver Kg_DOCtoBUS_y): 25.0 dmg; break 2 (f1-20); total if the chain ends here **126.0**
          - then `2, 3, 1, 1+2` (input window f1-127 of Kg_TTT3b_n, link fires f127; 13.0 of its damage already dealt)
            - **Kg_TTT4c_n** (receiver Kg_TTT4c_y): 24.0 dmg; break 1+2 (f1-15); total if the chain ends here **69.0**
  - then `2+4, 1+2, 1+2` (input window f1-118 of Kg_TTT1a_n, link fires f118; 20.0 of its damage already dealt)
    - **Kg_StSH2_n** (receiver Kg_StSH2_y): 25.0 dmg; break 1 (f1-15); total if the chain ends here **45.0**
  - then `3+4, 3+4, 1+2` (input window f1-118 of Kg_TTT1a_n, link fires f118; 20.0 of its damage already dealt)
    - **Kg_StSH3_n** (receiver Kg_StSH3_y): 15.0 dmg; break 2 (f1-15); total if the chain ends here **35.0**
      - then `1, 1, 1+2` (input window f1-93 of Kg_StSH3_n, link fires f93; 15.0 of its damage already dealt)
        - **Kg_StSH4_n** (receiver Kg_StSH4_y): 20.0 dmg; break 1 (f1-15); total if the chain ends here **55.0**
      - then `3, 4, 1+2, 3+4` (input window f1-93 of Kg_StSH3_n, link fires f93; 15.0 of its damage already dealt)
        - **Kg_StSH5_n** (receiver Kg_StSH5_y): 23.0 dmg; break 2 (f1-15); total if the chain ends here **58.0**

#### Kg_TTT1b_n (`sukg_ncbnage1_n(DVD)`)
Reached by: front Thrmv_B2_08 via *+2+3

- **Kg_TTT1b_n** (receiver Kg_TTT1b_y): 20.0 dmg; break 2 (f1-15); total if the chain ends here **20.0**
  - then `1, 4, 2, 3` (input window f1-118 of Kg_TTT1b_n, link fires f118; 20.0 of its damage already dealt)
    - **Kg_TTT2_n** (receiver Kg_TTT2_y): 12.0 dmg; break no break; total if the chain ends here **32.0**
      - then `2, 1, 1+3` (input window f1-160 of Kg_TTT2_n, link fires f160; 12.0 of its damage already dealt)
        - **Kg_TTT3a_n** (receiver Kg_TTT3a_y): 13.0 dmg; break 1 (f1-15); total if the chain ends here **45.0**
          - then `1+2, 1, 2, 1+2+3` (input window f1-127 of Kg_TTT3a_n, link fires f127; 13.0 of its damage already dealt)
            - **Kg_TTT4a_n** (receiver Kg_TTT4a_y): 16.0 dmg; break 1 (f1-15); total if the chain ends here **61.0**
              - then `3+4, 1+2` (input window f1-185 of Kg_TTT4a_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5a_n** (receiver Kg_TTT5a_y): 15.0 dmg; break no break; total if the chain ends here **76.0**
                  - then `1+2, 3, 4, 1+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6a_n** (receiver Kg_TTT6a_y): 18.0 dmg; break 1 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 3, 4, 2+4` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6b_n** (receiver Kg_TTT6b_y): 18.0 dmg; break 2 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 4, 1+2, 1+2+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6c_n** (receiver Kg_TTT6c_y): 27.0 dmg; break 1+2 (f1-15); total if the chain ends here **103.0**
              - then `2, 2, 1+2` (input window f1-185 of Kg_TTT4a_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5b_n** (receiver Kg_TTT5b_y): 13.0 dmg; break no break; total if the chain ends here **74.0**
                  - then `1, 2, 3+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTPWB_n** (receiver Kg_TTTPWB_y): 16.0 dmg; break 1 (f1-5); total if the chain ends here **90.0**
                      - then `2, 1, 3, 4` (input window f1-138 of Kg_TTTPWB_n, link fires f138; 16.0 of its damage already dealt)
                        - **Kg_PWBtoGSW_n** (receiver Kg_PWBtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **110.0**
                      - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kg_TTTPWB_n, link fires f131; 16.0 of its damage already dealt)
                        - **Kg_PWBtoBUS_n** (receiver Kg_PWBtoBUS_y): 25.0 dmg; break 2 (f1-25); total if the chain ends here **115.0**
                  - then `3+4, 1+2, 1+2+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTMHD_n** (receiver Kg_TTTMHD_y): 12.0 dmg; break 2 (f1-5); total if the chain ends here **86.0**
                      - then `1, 2, 3+4, 1+2` (input window f1-141 of Kg_TTTMHD_n, link fires f141; 12.0 of its damage already dealt)
                        - **Kg_MHDtoDOC_n** (receiver Kg_MHDtoDOC_y): 15.0 dmg; break no break; total if the chain ends here **101.0**
                          - then `2, 1, 3, 4` (input window f1-165 of Kg_MHDtoDOC_n, link fires f165; 15.0 of its damage already dealt)
                            - **Kg_DOCtoGSW_n** (receiver Kg_DOCtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **121.0**
                          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-150 of Kg_MHDtoDOC_n, link fires f150; 15.0 of its damage already dealt)
                            - **Kg_DOCtoBUS_n** (receiver Kg_DOCtoBUS_y): 25.0 dmg; break 2 (f1-20); total if the chain ends here **126.0**
          - then `1+2, 1, 2, 1+2+4` (input window f1-127 of Kg_TTT3a_n, link fires f127; 13.0 of its damage already dealt)
            - **Kg_TTT4b_n** (receiver Kg_TTT4b_y): 16.0 dmg; break 2 (f1-15); total if the chain ends here **61.0**
              - then `3+4, 1+2` (input window f1-185 of Kg_TTT4b_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5a_n** (receiver Kg_TTT5a_y): 15.0 dmg; break no break; total if the chain ends here **76.0**
                  - then `1+2, 3, 4, 1+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6a_n** (receiver Kg_TTT6a_y): 18.0 dmg; break 1 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 3, 4, 2+4` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6b_n** (receiver Kg_TTT6b_y): 18.0 dmg; break 2 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 4, 1+2, 1+2+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6c_n** (receiver Kg_TTT6c_y): 27.0 dmg; break 1+2 (f1-15); total if the chain ends here **103.0**
              - then `2, 2, 1+2` (input window f1-185 of Kg_TTT4b_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5b_n** (receiver Kg_TTT5b_y): 13.0 dmg; break no break; total if the chain ends here **74.0**
                  - then `1, 2, 3+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTPWB_n** (receiver Kg_TTTPWB_y): 16.0 dmg; break 1 (f1-5); total if the chain ends here **90.0**
                      - then `2, 1, 3, 4` (input window f1-138 of Kg_TTTPWB_n, link fires f138; 16.0 of its damage already dealt)
                        - **Kg_PWBtoGSW_n** (receiver Kg_PWBtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **110.0**
                      - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kg_TTTPWB_n, link fires f131; 16.0 of its damage already dealt)
                        - **Kg_PWBtoBUS_n** (receiver Kg_PWBtoBUS_y): 25.0 dmg; break 2 (f1-25); total if the chain ends here **115.0**
                  - then `3+4, 1+2, 1+2+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTMHD_n** (receiver Kg_TTTMHD_y): 12.0 dmg; break 2 (f1-5); total if the chain ends here **86.0**
                      - then `1, 2, 3+4, 1+2` (input window f1-141 of Kg_TTTMHD_n, link fires f141; 12.0 of its damage already dealt)
                        - **Kg_MHDtoDOC_n** (receiver Kg_MHDtoDOC_y): 15.0 dmg; break no break; total if the chain ends here **101.0**
                          - then `2, 1, 3, 4` (input window f1-165 of Kg_MHDtoDOC_n, link fires f165; 15.0 of its damage already dealt)
                            - **Kg_DOCtoGSW_n** (receiver Kg_DOCtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **121.0**
                          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-150 of Kg_MHDtoDOC_n, link fires f150; 15.0 of its damage already dealt)
                            - **Kg_DOCtoBUS_n** (receiver Kg_DOCtoBUS_y): 25.0 dmg; break 2 (f1-20); total if the chain ends here **126.0**
          - then `2, 3, 1, 1+2` (input window f1-127 of Kg_TTT3a_n, link fires f127; 13.0 of its damage already dealt)
            - **Kg_TTT4c_n** (receiver Kg_TTT4c_y): 24.0 dmg; break 1+2 (f1-15); total if the chain ends here **69.0**
      - then `2, 1, 2+4` (input window f1-160 of Kg_TTT2_n, link fires f160; 12.0 of its damage already dealt)
        - **Kg_TTT3b_n** (receiver Kg_TTT3b_y): 13.0 dmg; break 2 (f1-15); total if the chain ends here **45.0**
          - then `1+2, 1, 2, 1+2+3` (input window f1-127 of Kg_TTT3b_n, link fires f127; 13.0 of its damage already dealt)
            - **Kg_TTT4a_n** (receiver Kg_TTT4a_y): 16.0 dmg; break 1 (f1-15); total if the chain ends here **61.0**
              - then `3+4, 1+2` (input window f1-185 of Kg_TTT4a_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5a_n** (receiver Kg_TTT5a_y): 15.0 dmg; break no break; total if the chain ends here **76.0**
                  - then `1+2, 3, 4, 1+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6a_n** (receiver Kg_TTT6a_y): 18.0 dmg; break 1 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 3, 4, 2+4` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6b_n** (receiver Kg_TTT6b_y): 18.0 dmg; break 2 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 4, 1+2, 1+2+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6c_n** (receiver Kg_TTT6c_y): 27.0 dmg; break 1+2 (f1-15); total if the chain ends here **103.0**
              - then `2, 2, 1+2` (input window f1-185 of Kg_TTT4a_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5b_n** (receiver Kg_TTT5b_y): 13.0 dmg; break no break; total if the chain ends here **74.0**
                  - then `1, 2, 3+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTPWB_n** (receiver Kg_TTTPWB_y): 16.0 dmg; break 1 (f1-5); total if the chain ends here **90.0**
                      - then `2, 1, 3, 4` (input window f1-138 of Kg_TTTPWB_n, link fires f138; 16.0 of its damage already dealt)
                        - **Kg_PWBtoGSW_n** (receiver Kg_PWBtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **110.0**
                      - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kg_TTTPWB_n, link fires f131; 16.0 of its damage already dealt)
                        - **Kg_PWBtoBUS_n** (receiver Kg_PWBtoBUS_y): 25.0 dmg; break 2 (f1-25); total if the chain ends here **115.0**
                  - then `3+4, 1+2, 1+2+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTMHD_n** (receiver Kg_TTTMHD_y): 12.0 dmg; break 2 (f1-5); total if the chain ends here **86.0**
                      - then `1, 2, 3+4, 1+2` (input window f1-141 of Kg_TTTMHD_n, link fires f141; 12.0 of its damage already dealt)
                        - **Kg_MHDtoDOC_n** (receiver Kg_MHDtoDOC_y): 15.0 dmg; break no break; total if the chain ends here **101.0**
                          - then `2, 1, 3, 4` (input window f1-165 of Kg_MHDtoDOC_n, link fires f165; 15.0 of its damage already dealt)
                            - **Kg_DOCtoGSW_n** (receiver Kg_DOCtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **121.0**
                          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-150 of Kg_MHDtoDOC_n, link fires f150; 15.0 of its damage already dealt)
                            - **Kg_DOCtoBUS_n** (receiver Kg_DOCtoBUS_y): 25.0 dmg; break 2 (f1-20); total if the chain ends here **126.0**
          - then `1+2, 1, 2, 1+2+4` (input window f1-127 of Kg_TTT3b_n, link fires f127; 13.0 of its damage already dealt)
            - **Kg_TTT4b_n** (receiver Kg_TTT4b_y): 16.0 dmg; break 2 (f1-15); total if the chain ends here **61.0**
              - then `3+4, 1+2` (input window f1-185 of Kg_TTT4b_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5a_n** (receiver Kg_TTT5a_y): 15.0 dmg; break no break; total if the chain ends here **76.0**
                  - then `1+2, 3, 4, 1+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6a_n** (receiver Kg_TTT6a_y): 18.0 dmg; break 1 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6a_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 3, 4, 2+4` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6b_n** (receiver Kg_TTT6b_y): 18.0 dmg; break 2 (f1-15); total if the chain ends here **94.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+3` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7a_n** (receiver Kg_TTT7a_y): 32.0 dmg; break 1 (f1-15); total if the chain ends here **126.0**
                      - then `2+4, 3+4, 1+3, 1+2, 1+2+4` (input window f1-193 of Kg_TTT6b_n, link fires f193; 18.0 of its damage already dealt)
                        - **Kg_TTT7b_n** (receiver Kg_TTT7b_y): 32.0 dmg; break 2 (f1-15); total if the chain ends here **126.0**
                  - then `1+2, 4, 1+2, 1+2+3` (input window f1-115 of Kg_TTT5a_n, link fires f115; 15.0 of its damage already dealt)
                    - **Kg_TTT6c_n** (receiver Kg_TTT6c_y): 27.0 dmg; break 1+2 (f1-15); total if the chain ends here **103.0**
              - then `2, 2, 1+2` (input window f1-185 of Kg_TTT4b_n, link fires f185; 16.0 of its damage already dealt)
                - **Kg_TTT5b_n** (receiver Kg_TTT5b_y): 13.0 dmg; break no break; total if the chain ends here **74.0**
                  - then `1, 2, 3+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTPWB_n** (receiver Kg_TTTPWB_y): 16.0 dmg; break 1 (f1-5); total if the chain ends here **90.0**
                      - then `2, 1, 3, 4` (input window f1-138 of Kg_TTTPWB_n, link fires f138; 16.0 of its damage already dealt)
                        - **Kg_PWBtoGSW_n** (receiver Kg_PWBtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **110.0**
                      - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-131 of Kg_TTTPWB_n, link fires f131; 16.0 of its damage already dealt)
                        - **Kg_PWBtoBUS_n** (receiver Kg_PWBtoBUS_y): 25.0 dmg; break 2 (f1-25); total if the chain ends here **115.0**
                  - then `3+4, 1+2, 1+2+4` (input window f1-139 of Kg_TTT5b_n, link fires f139; 13.0 of its damage already dealt)
                    - **Kg_TTTMHD_n** (receiver Kg_TTTMHD_y): 12.0 dmg; break 2 (f1-5); total if the chain ends here **86.0**
                      - then `1, 2, 3+4, 1+2` (input window f1-141 of Kg_TTTMHD_n, link fires f141; 12.0 of its damage already dealt)
                        - **Kg_MHDtoDOC_n** (receiver Kg_MHDtoDOC_y): 15.0 dmg; break no break; total if the chain ends here **101.0**
                          - then `2, 1, 3, 4` (input window f1-165 of Kg_MHDtoDOC_n, link fires f165; 15.0 of its damage already dealt)
                            - **Kg_DOCtoGSW_n** (receiver Kg_DOCtoGSW_y): 20.0 dmg; break 1 (f1-11); total if the chain ends here **121.0**
                          - then `3, 1, 2, 3+4, 1+2+3+4` (input window f1-150 of Kg_MHDtoDOC_n, link fires f150; 15.0 of its damage already dealt)
                            - **Kg_DOCtoBUS_n** (receiver Kg_DOCtoBUS_y): 25.0 dmg; break 2 (f1-20); total if the chain ends here **126.0**
          - then `2, 3, 1, 1+2` (input window f1-127 of Kg_TTT3b_n, link fires f127; 13.0 of its damage already dealt)
            - **Kg_TTT4c_n** (receiver Kg_TTT4c_y): 24.0 dmg; break 1+2 (f1-15); total if the chain ends here **69.0**
  - then `2+4, 1+2, 1+2` (input window f1-118 of Kg_TTT1b_n, link fires f118; 20.0 of its damage already dealt)
    - **Kg_StSH2_n** (receiver Kg_StSH2_y): 25.0 dmg; break 1 (f1-15); total if the chain ends here **45.0**
  - then `3+4, 3+4, 1+2` (input window f1-118 of Kg_TTT1b_n, link fires f118; 20.0 of its damage already dealt)
    - **Kg_StSH3_n** (receiver Kg_StSH3_y): 15.0 dmg; break 2 (f1-15); total if the chain ends here **35.0**
      - then `1, 1, 1+2` (input window f1-93 of Kg_StSH3_n, link fires f93; 15.0 of its damage already dealt)
        - **Kg_StSH4_n** (receiver Kg_StSH4_y): 20.0 dmg; break 1 (f1-15); total if the chain ends here **55.0**
      - then `3, 4, 1+2, 3+4` (input window f1-93 of Kg_StSH3_n, link fires f93; 15.0 of its damage already dealt)
        - **Kg_StSH5_n** (receiver Kg_StSH5_y): 23.0 dmg; break 2 (f1-15); total if the chain ends here **58.0**

#### Ul_tacF_n (`kmco_tac_takedown_f_f(DVD)`)
Reached by: not a neutral attempt

- **Ul_tacF_n** (receiver Ul_tacF_y): 5.0 dmg; break no break; total if the chain ends here **5.0**
  - then `1+2` (input window f1-55 of Ul_tacF_n, link fires f25; 5.0 of its damage already dealt)
    - **Ul_tacUdeh_n** (receiver Ul_tacUdeh_y): 25.0 dmg; break no break; total if the chain ends here **30.0**
      - then `1+2` (input window f1-95 of Ul_tacUdeh_n, link fires f95; 25.0 of its damage already dealt)
        - **Ul_tacArml_n** (receiver Ul_tacArml_y): 10.0 dmg; break no break; total if the chain ends here **40.0**
  - then `3+4` (input window f1-55 of Ul_tacF_n, link fires f25; 5.0 of its damage already dealt)
    - **Ul_tacHiza_n** (receiver Ul_tacHiza_y): 20.0 dmg; break no break; total if the chain ends here **25.0**
      - then `1+2` (input window f68-70 of Ul_tacHiza_n, link fires f90; 20.0 of its damage already dealt)
        - **Ul_tacArmf_n** (receiver Ul_tacArmf_y): 30.0 dmg; break no break; total if the chain ends here **55.0**

#### Ul_tacFEscRol_n (`kmco_tgaesi_f(DVD)`)
Reached by: not a neutral attempt

- **Ul_tacFEscRol_n** (receiver Ul_tacFEscRol_y): 0 dmg (hit-condition value, see notes); break no break; total if the chain ends here **0**
  - then `1+2` (input window f30-55 of Ul_tacFEscRol_n, link fires f55; 0 of its damage already dealt)
    - **Ul_tacUdeh_n** (receiver Ul_tacUdeh_y): 25.0 dmg; break no break; total if the chain ends here **25.0**
      - then `1+2` (input window f1-95 of Ul_tacUdeh_n, link fires f95; 25.0 of its damage already dealt)
        - **Ul_tacArml_n** (receiver Ul_tacArml_y): 10.0 dmg; break no break; total if the chain ends here **35.0**
  - then `3+4` (input window f30-55 of Ul_tacFEscRol_n, link fires f55; 0 of its damage already dealt)
    - **Ul_tacHiza_n** (receiver Ul_tacHiza_y): 20.0 dmg; break no break; total if the chain ends here **20.0**
      - then `1+2` (input window f68-70 of Ul_tacHiza_n, link fires f90; 20.0 of its damage already dealt)
        - **Ul_tacArmf_n** (receiver Ul_tacArmf_y): 30.0 dmg; break no break; total if the chain ends here **50.0**

#### Ul_tp_L_Udeh_n (`kmco_taclrlw_f(DVD)`)
Reached by: not a neutral attempt

- **Ul_tp_L_Udeh_n** (receiver Ul_tp_L_Udeh_y): 25.0 dmg; break no break; total if the chain ends here **25.0**
  - then `1+2` (input window f1-79 of Ul_tp_L_Udeh_n, link fires f79; 25.0 of its damage already dealt)
    - **Ul_tacArml_n** (receiver Ul_tacArml_y): 10.0 dmg; break no break; total if the chain ends here **35.0**

#### Ul_tp_R_Udeh_n (`kmco_tacrlrw_f(DVD)`)
Reached by: not a neutral attempt

- **Ul_tp_R_Udeh_n** (receiver Ul_tp_R_Udeh_y): 25.0 dmg; break no break; total if the chain ends here **25.0**
  - then `1+2` (input window f1-79 of Ul_tp_R_Udeh_n, link fires f79; 25.0 of its damage already dealt)
    - **Ul_tacArml_n** (receiver Ul_tacArml_y): 10.0 dmg; break no break; total if the chain ends here **35.0**

#### Ul_tp_L_Hiza_n (`kmco_taclrlwk_f(DVD)`)
Reached by: not a neutral attempt

- **Ul_tp_L_Hiza_n** (receiver -): 20.0 dmg; break no break; total if the chain ends here **20.0**
  - then `1+2` (input window f65-67 of Ul_tp_L_Hiza_n, link fires f80; 20.0 of its damage already dealt)
    - **Ul_tacArmf_n** (receiver Ul_tacArmf_y): 30.0 dmg; break no break; total if the chain ends here **50.0**

#### Ul_tp_R_Hiza_n (`kmco_tacrlrwk_f(DVD)`)
Reached by: not a neutral attempt

- **Ul_tp_R_Hiza_n** (receiver Ul_tp_R_Hiza_y): 20.0 dmg; break no break; total if the chain ends here **20.0**
  - then `1+2` (input window f65-67 of Ul_tp_R_Hiza_n, link fires f80; 20.0 of its damage already dealt)
    - **Ul_tacArmf_n** (receiver Ul_tacArmf_y): 30.0 dmg; break no break; total if the chain ends here **50.0**

#### Co_tacF_n (`kmco_tac_takedown_f_f(DVD)`)
Reached by: not a neutral attempt

- **Co_tacF_n** (receiver Co_tacF_y): 5.0 dmg; break no break; total if the chain ends here **5.0**
  - then `1+2` (input window f1-55 of Co_tacF_n, link fires f25; 5.0 of its damage already dealt)
    - **Ul_tacUdeh_n** (receiver Ul_tacUdeh_y): 25.0 dmg; break no break; total if the chain ends here **30.0**
      - then `1+2` (input window f1-95 of Ul_tacUdeh_n, link fires f95; 25.0 of its damage already dealt)
        - **Ul_tacArml_n** (receiver Ul_tacArml_y): 10.0 dmg; break no break; total if the chain ends here **40.0**
  - then `3+4` (input window f1-55 of Co_tacF_n, link fires f25; 5.0 of its damage already dealt)
    - **Ul_tacHiza_n** (receiver Ul_tacHiza_y): 20.0 dmg; break no break; total if the chain ends here **25.0**
      - then `1+2` (input window f68-70 of Ul_tacHiza_n, link fires f90; 20.0 of its damage already dealt)
        - **Ul_tacArmf_n** (receiver Ul_tacArmf_y): 30.0 dmg; break no break; total if the chain ends here **55.0**

#### Co_tacL_n (`kmco_tac_takedown_l_f(DVD)`)
Reached by: not a neutral attempt

- **Co_tacL_n** (receiver Co_tacL_y): 5.0 dmg; break no break; total if the chain ends here **5.0**
  - then `1+2` (input window f1-55 of Co_tacL_n, link fires f25; 5.0 of its damage already dealt)
    - **Ul_tacUdeh_n** (receiver Ul_tacUdeh_y): 25.0 dmg; break no break; total if the chain ends here **30.0**
      - then `1+2` (input window f1-95 of Ul_tacUdeh_n, link fires f95; 25.0 of its damage already dealt)
        - **Ul_tacArml_n** (receiver Ul_tacArml_y): 10.0 dmg; break no break; total if the chain ends here **40.0**
  - then `3+4` (input window f1-55 of Co_tacL_n, link fires f25; 5.0 of its damage already dealt)
    - **Ul_tacHiza_n** (receiver Ul_tacHiza_y): 20.0 dmg; break no break; total if the chain ends here **25.0**
      - then `1+2` (input window f68-70 of Ul_tacHiza_n, link fires f90; 20.0 of its damage already dealt)
        - **Ul_tacArmf_n** (receiver Ul_tacArmf_y): 30.0 dmg; break no break; total if the chain ends here **55.0**

#### Co_tacR_n (`kmco_tac_takedown_r_f(DVD)`)
Reached by: not a neutral attempt

- **Co_tacR_n** (receiver Co_tacR_y): 5.0 dmg; break no break; total if the chain ends here **5.0**
  - then `1+2` (input window f1-55 of Co_tacR_n, link fires f25; 5.0 of its damage already dealt)
    - **Ul_tacUdeh_n** (receiver Ul_tacUdeh_y): 25.0 dmg; break no break; total if the chain ends here **30.0**
      - then `1+2` (input window f1-95 of Ul_tacUdeh_n, link fires f95; 25.0 of its damage already dealt)
        - **Ul_tacArml_n** (receiver Ul_tacArml_y): 10.0 dmg; break no break; total if the chain ends here **40.0**
  - then `3+4` (input window f1-55 of Co_tacR_n, link fires f25; 5.0 of its damage already dealt)
    - **Ul_tacHiza_n** (receiver Ul_tacHiza_y): 20.0 dmg; break no break; total if the chain ends here **25.0**
      - then `1+2` (input window f68-70 of Ul_tacHiza_n, link fires f90; 20.0 of its damage already dealt)
        - **Ul_tacArmf_n** (receiver Ul_tacArmf_y): 30.0 dmg; break no break; total if the chain ends here **55.0**
