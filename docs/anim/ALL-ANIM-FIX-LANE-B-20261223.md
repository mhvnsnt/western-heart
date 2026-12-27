# Western Heart — All-anim-fix Lane B (remaining proxy, non-bf) 2026-12-23

Main audited: `5fb164772fafc345bf1c5cdcff9f234b90850835`. Static parse of
fighter.js / t3anims.js / moveset JSONs / repo tree; repo code not run.
Rule: own-base animations, stance, attacks, grapples, strikes from held
DOA/VF/wrestling/DefJam/FirePro/Tekken data — **no generic/proxy bank**.
Where source motion is not held as a playable bank, the fighter binds
explicit `null` (embedded/procedural plays their own inputs/frame data)
instead of another character's clips. Nothing fabricated.

Machine-readable denominators: `game/data/all-anim-fix-lane-b.json`.
Proof sheet: `docs/proof/all-anim-fix-lane-b-20261223.png` (sheet, not
in-engine capture). Test: `game/tests/all-anim-fix-lane-b.test.mjs`
(static source assertions).

## Summary denominators (15 lane fighters)

- Own bank bound this PR: **2/15** (Kevin/Baek, Byou/Wang)
- Own-slot layer activated this PR: **1/15** (Star/Christie over capoeira kit)
- Mokujin mimicry wired: **1/15** (DXMMII)
- Explicit null, no generic (source clips owed, named below): **8/15**
- Dependency PR #2035 (own T7 bank 20/20, not duplicated here): **3/15**
  (Mariposa/Zafina, Silvertongue/Lili, SAM-UR-A1/Jack-7) — these three
  remain proxy on main until #2035 merges green.
- Jin generic in lane: 2 → **0** (Byou, DXMMII). Steve generic: 0.

## Per fighter

| Fighter | Before | After | Stance | Slots | Attacks/grapples held | Owed |
|---|---|---|---|---|---|---|
| KEVIN (Baek) | hwoarang proxy | `baek_doo_san` own TTT2 (bank was on disk, unregistered) | own neutral | 13/20 own, 7 unbound | 207 rows/181 inputs, throw 26; own light/medium/heavy; rows.pack 315 own rows | crouch/sidestep_b/block/hit/launch/ko/grab bake; Hwoarang row remap |
| MARIPOSA (Zafina) | xiaoyu proxy | #2035 `t7_zafina` | T7 zaf | 20/20 via #2035 (TTT2 zafina 5/20) | 405 rows, t7:zafina 236 + t8 146, throw 19 | merge #2035 |
| CHARGER (Blanka) | bryan proxy | explicit null | none held | 0/20 clips | 203 rows/202 inputs (sf6:blanka 85, sfv 24), throw 7, clip-wired 0 | SF6/SFV Blanka decoded motion |
| KRONOS (Zangief+Golem) | king proxy | explicit null | none held | 0/20 | 900 rows/264 inputs (sf6:zangief 408, sfv 144), throw 271, clip 0 | SF6 Zangief motion; UR Golem donor ID + bank bake |
| DEATHFANG (Iori) | heihachi proxy | explicit null | none held | 0/20 | 98 rows (kofxv refs 98; iori file 196), throw 6, clip 0 | KOF XV Iori decoded motion |
| CORNERSTONE (Ryuji+Rock) | king proxy | explicit null | none held | 0/20 | 129 rows (kofxv:ryuji 98), throw 21, clip 0 | KOF XV Yamazaki + WWE Rock motion |
| KORESHI (Kakashi) | heihachi proxy | explicit null | none held | 0/20 | 1080 rows/523 inputs, throw 91, clip 0; refs are Vega/Yoshimitsu/Xiaoyu donor rows | Naruto Storm Kakashi motion; donor-row purge |
| CAIN ELIAS (Undertaker) | king proxy | explicit null | none held | 0/20 | 46 rows, throw 23, No Mercy .npy refs 4, clip 0 | WWE 2K Undertaker motion or No Mercy decode+loader (FirePro/DefJam pools held as data, no playable clips mapped) |
| SILVERTONGUE (Lili) | xiaoyu proxy | #2035 `t7_lili` | T7 lil | 20/20 via #2035 (TTT2 emilie 4/20) | 397 rows, t7:lili 223 + t8 148, throw 18 | merge #2035 |
| BANNON (Jeffry VF) | king proxy | explicit null | none held | 0/20 | 27 Jeffry rows (vf: refs 25), throw 2, clip 0; UR char042 51 motions held under bf-bannon | VF5 Jeffry motion conversion or UR char042 bank bake — owner base call (Jeffry vs UR) |
| VAIN ABEL (Bass DOA) | null (bug) | explicit null | DOA6 Bass stance unverified | 0/20 | 63 rows, doa:bass 42+, throw 18; DOA6 Bass 606 numbered clips held, mapped 0 | Bass stance ID, number→move map, GTA-ped→WH retarget |
| BYOU (Wang) | **jin generic** | `wang` own TTT2 (on disk, unregistered) | own neutral | 7/20 own, 13 unbound | 157 rows Jin-sourced (row clips blocked on own bank), throw 8; wang rows.pack 302 own rows | walk/light/medium/heavy/grab/block/hit bake (gate-skipped toe penetration); row remap |
| DXMMII (Mokujin) | **jin generic** | mimic pool: 24 full banks, Jin/Steve excluded, stable pick per load | mimicked style | 20/20 of mimicked bank | 170 rows Jin-sourced blocked; mimic light/medium/heavy/grab play, throw 8 | per-round re-pick hook; mimic moveset rows |
| STAR (Christie) | eddy kit only | `christie` own-slot layer over eddy capoeira kit (owner-locked kit share 2026-12-14) | eddy kit (Christie neutral gate-skipped: toe jump 1.55 m) | 9/20 Christie own + 11 kit residual | 917 rows, T7 edd `moves.star` pack retained, throw 17; christie rows.pack 374 | Christie stance/walk/block/hit/ko/grab/medium bake |
| SAM-UR-A1 (Jack-7) | gunjack predecessor | #2035 `t7_jack7` | T7 jac | 20/20 via #2035 (TTT2 jack 7/20) | 914 rows, t7:jack-7 298 + t8 199, throw 65 | merge #2035 |

## Code changes

- `game/js/t3anims.js`: register `baek_doo_san` + `wang` banks (dirs
  already on main from Fill 3 TTT2); `SOURCE_TO_BANK` gains
  baek/wang/christie/zafina/lili/emilie own-base names.
- `game/js/fighter.js`: `FIGHTER_BANK` binds Kevin→baek_doo_san,
  Byou→wang, and explicit null for charger/kronos/deathfang/ryuji-rock/
  koreshi/cainelias/bannon/vainabel; `MOKUJIN_MIMIC_POOL` +
  `mokujinMimicBank()` for DXMMII; `OWN_SLOT_BANKS.star = 'christie'`.
- Preload already derives banks from `bankIdFor` + `ownSlotBankFor`
  (main.js), so new bindings load with no loader change; nulls filter out.

## Honest limits

- Partial TTT2 banks (Baek 13/20, Wang 7/20, Christie 9/20) were judged
  for forward pitch as own-slot candidates in 2026-11-07 for some
  fighters; Baek/Wang/Christie were not named in the pitch list, but
  in-engine eye proof is still owed before merge claims beyond wiring.
- Null fighters lose proxy stance/clips until their named source bank
  lands — that is the no-generic rule applied, not a finished animation.
- Mariposa/Silvertongue/SAM-UR-A1 are NOT fixed by this PR alone; they
  are fixed by #2035. Merge order: #2035 first or rebase this on it
  (fighter.js FIGHTER_BANK region will conflict textually, trivially).
- Merge green-only.

— Muse Cape (all-anim-fix lane B)
