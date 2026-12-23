# Star fully Christie + Kuma/Panda canon + Samura1 (2026-12-23)

Owner: "Star needs to be fully on Christie data. The Kuma and Panda bank —
who do they supposed to go to?"

## Canon answers
- **Kuma -> Gashadokuro** (tekken_base Kuma), **Panda -> Aotsuki**
  (tekken_base Panda). They were sharing the bound `kuma` bank with
  t7_kuma/t7_panda only as own-slot layers. Now direct own banks.
- **Star -> Christie Monteiro sole**; King Tyrant sole Eddy.
- **Samura1 -> Jack-7** (not Gun Jack predecessor).

## Wired (stacked on PR #2035 no-generic-fallback)
- Star: FIGHTER_BANK `star:'christie'` direct (was eddy), aggregate map
  christie (was xiaoyu), T7 eddy stance + moves.star pack retired for
  Star, index t3_source/anim_bank christie.
- Christie bank baked +3 own TTT2 slots from her rows.pack (374 rows):
  neutral Cp_Direct ygcp_kamae1 250f, medium Cp_lk00F 51f,
  grab ThrmvLB2_00i 180f. Bank now **12/20** Christie own
  (was 9/20: dash/backdash/crouch/crouch_hold/jumps/light/heavy).
- Gashadokuro/Aotsuki: direct `t7_kuma`/`t7_panda`, grab slot baked
  from own T7 graph (kum/pan ThrmvLB2_00 common_709) -> **20/20 each**.
  SOURCE_TO_BANK kuma->t7_kuma, panda->t7_panda (was panda->kuma shared),
  T7 stance/move dirs kum/pan.
- Samura1: verified t7_jack7 bank 20/20 in #2035, index tekken_base
  Jack-7 / anim_bank t7_jack7 (was Gun Jack/gunjack).

## Honest denominators
- Christie state slots walk_fwd/walk_back/sidestep_a/sidestep_b/block/
  hit/hit_launch/ko: **8/20 clip bytes not held in repo** (join records
  held: Cp_sWALK/Cp_sSTEP/sGrd_YC00G/sDm_Aokimid00/sDw_AIR00_/Fall_sKAM;
  bake owed from TTT2 decoded bins, same pipeline as existing 9).
  No Eddy clip substituted — those slots stay absent, not generic.
- Star moveset rows: 917 rows still carry capoeira-kit provenance
  (t7:eddy 337 / t3:eddy 218 / t8:eddy 152) in star.json; Christie
  TTT2 rows held 374, name-mapped t3 rows 28/218. Row-level Christie
  rebuild owed; bank/stance/generics are Christie now, Eddy pack no
  longer loads for Star.
- Proof is static audit + test, not in-engine capture.
- Test: game/tests/star-christie.test.mjs PASS.

— Muse Cape
