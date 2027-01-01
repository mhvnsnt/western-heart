# Dio on Akuma's own Tekken 7 motion (2026-12-14)

Owner (2026-10-22, docs/owner-directives.md): "Dio takes over AKUMA's slot completely — all of Akuma's moves,
stance, animations, everything." Before this change `bankIdFor('dio')` returned null: no bank, no stance, no move
clip could load, and the 2026-12-14 coverage audit listed Dio as "no anim bank".

Akuma's own clips were already in the repo (`game/assets/anim/t7/mrx/graph-clips`, 532 clips converted by the roster
batch through TKMovesets2). Nothing was authored or borrowed from another character.

- Bank `game/assets/anim/t3/akuma/` (20 slots): `tools/anim/t7_bank_from_graph.py --code mrx`. Slot moves are the
  ones `tools/anim/t7_generic_slots.py` picks from Akuma's stance cancel table (Mx_sKAM00_, sWALK_00F/B, Mx_sDASHF/B,
  st2cr_00_, Mx_sJUMP_00_/F/B, sSTEP_01L/R; 1/3/4 = Mx_lp00/Mx_lk00/Mx_rk00; grab = his *+1+3 ThrmvLB2_00).
  Guard (common 188), standing hit (common 310) and knockdown (common 727) are T7's shared common.arc clips, which
  T7 plays for every character; they are copied from a bank that already holds that exact clip.
- Move pack `game/assets/anim/t7/mrx/moves.pack.json`: `tools/moveset-merge/t7_fighter_wire.py --fighter dio
  --code mrx --graph --slot-free`. 40 moves on Akuma's real clips (26 clips), 19 source rows added, 18 free inputs
  slotted. 39/40 keep the body above -0.15 m on Dio's model (`tools/anim/t7_pack_model_check.mjs --fighter dio`);
  `(d/f+2),1` dips to -0.186 m at its lowest skinned bone (cloth on the Tripo body; no sinking seen in the render).

Renders: flat clay renders of the game's own animation path on `dio-attire1` (front and side per frame).
Rows of `dio_sheet_stance_ko_dfp2-1_fff3.png`: stance, knockdown, (d/f+2),1, f,f,f+3.
Rows of `dio_sheet_walk_block_hit_2_dfp4_dp3p4.png`: stance, walk, guard, standing hit, 2, d/f+4, d+3+4.

Not done: Akuma's T7 moves that are not single inputs or simple strings (119 rows, e.g. motion inputs the resolver
does not map) stay on their current tier. In-game check on the real renderer still needs a browser.
