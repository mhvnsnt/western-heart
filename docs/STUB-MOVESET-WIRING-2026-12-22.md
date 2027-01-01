# Western Heart — stub movesets wiring start — 2026-12-22

Base: `mhvnsnt/western-heart` main `9f0bc23`. Audit basis PR #1987 / lane-b:
28/35 non-Tekken movesets stub ≤60 moves; 25 `bf-*` at 11/11, no index bank,
0/25 gate-clean; Bannon 27, Cain Elias 46, Vain Abel 60, Kevin 207/13;
Zen + Vain Abel missing stance/walkFwd/light; Fire Pro 0/13; gate-clean
ready Deathfang/Cornerstone/Kronos 3/35; 15 baked Tekken bases unassigned
(33,071 moves) — owner assignment owed, none invented here.

**Lane claim (files touched, no other lane should overwrite):**
`game/assets/movesets/{bf-el-toro-de-oro,bf-pablo,vainabel,index}.json`,
`game/js/ai/cpu-personality.js`, `test/wiring.test.mjs`,
`docs/STUB-MOVESET-WIRING-2026-12-22.md`,
`docs/stub-moveset-registry-2026-12-22.json`.

## Key finding: bf-* banks exist, inputs don't

Every `bf-*` file (26 incl. duplicate `bf-bannon`) already names a native
Urban Reign donor (`ur-charNNN`, `pmotNNN.ppk` bank, `anim_set_lock`) and all
11 moves carry `ur:` anim_refs. The index shows "no bank" because it only
records `anim_bank`/`t3_source`. Donor banks hold 21–56 motions each
(944 across the 25 roster fighters); only 11 per fighter are input-mapped.
The rest cannot be input-mapped honestly yet: clip semantics are largely
name-unproven (e.g. `ur-char060`: 4/34 motdat names proven). Mapping
unproven clips to inputs would invent moves — not done. Next unlock is a
motdat name-proof pass per donor, then input mapping.

| Fighter | Index donor label | UR donor / bank | Donor motions | Moves/inputs before | Unmapped motions | Gate-clean |
|---|---|---|---:|---:|---:|---|
| AARON RUBEN `bf-aaron-ruben` | king | ur-char002 / pmot002.ppk | 56 | 11/11 | 45 | no |
| BANNON `bf-bannon` | king | ur-char042 / pmot042.ppk | 51 | 11/11 | 40 | no |
| BRUTUS `bf-brutus` | king | ur-char032 / pmot032.ppk | 39 | 11/11 | 28 | no |
| CIPHER `bf-cipher` | xiaoyu | ur-char045 / pmot045.ppk | 21 | 11/11 | 10 | no |
| CODY `bf-cody` | jin | ur-char022 / pmot022.ppk | 31 | 11/11 | 20 | no |
| ECHO `bf-echo` | xiaoyu | ur-char046 / pmot046.ppk | 21 | 11/11 | 10 | no |
| EDWIN KENNEDY `bf-edwin-kennedy` | heihachi | ur-char061 / pmot061.ppk | 55 | 11/11 | 44 | no |
| EL TORO DE ORO `bf-el-toro-de-oro` | king | ur-char030 / pmot030.ppk | 43 | 11/11 | 32 | no |
| FINXSSE `bf-finxsse` | xiaoyu | ur-char060 / pmot060.ppk | 34 | 11/11 | 23 | no |
| HALL NIGHTER `bf-hall-nighter` | king | ur-char058 / pmot058.ppk | 35 | 11/11 | 24 | no |
| HOLLOW `bf-hollow` | yoshimitsu | ur-char063 / pmot063.ppk | 34 | 11/11 | 23 | no |
| JAGER `bf-jager` | bryan | ur-char044 / pmot044.ppk | 31 | 11/11 | 20 | no |
| KOBRA `bf-kobra` | bryan | ur-char043 / pmot043.ppk | 35 | 11/11 | 24 | no |
| MAIME `bf-maime` | jin | ur-char020 / pmot020.ppk | 31 | 11/11 | 20 | no |
| MASTER SENSEI `bf-master-sensei` | heihachi | ur-char016 / pmot016.ppk | 47 | 11/11 | 36 | no |
| ONYX `bf-onyx` | bryan | ur-char056 / pmot056.ppk | 23 | 11/11 | 12 | no |
| PABLO `bf-pablo` | king | ur-char003 / pmot003.ppk | 56 | 11/11 | 45 | no |
| STAN COMBS `bf-stan-combs` | jin | ur-char055 / pmot055.ppk | 39 | 11/11 | 28 | no |
| STATIC `bf-static` | bryan | ur-char054 / pmot054.ppk | 40 | 11/11 | 29 | no |
| STICK-UP `bf-stick-up` | xiaoyu | ur-char059 / pmot059.ppk | 35 | 11/11 | 24 | no |
| TARZANIAN DEVIL `bf-tarzanian-devil` | yoshimitsu | ur-char041 / pmot041.ppk | 44 | 11/11 | 33 | no |
| TITAN `bf-titan` | king | ur-char001 / pmot001.ppk | 56 | 11/11 | 45 | no |
| TRIPLE XXX `bf-triple-xxx` | yoshimitsu | ur-char062 / pmot062.ppk | 23 | 11/11 | 12 | no |
| TYNESHIA `bf-tyneshia` | jin | ur-char057 / pmot057.ppk | 34 | 11/11 | 23 | no |
| VIPER `bf-viper` | bryan | ur-char021 / pmot021.ppk | 38 | 11/11 | 27 | no |
| WRECK PATTERSON `bf-wreck-patterson` | king | ur-char031 / pmot031.ppk | 43 | 11/11 | 32 | no |

## Wired this batch (additive union, existing rows verbatim, main wins)

Method precedent: `vainabel`/`doa-bass` `union_merge`. No invented moves, no
substituted bank; added rows keep source `anim_ref` + `stub_wiring_source`.

| Fighter | Source wired | Moves | Inputs | Bank after | Gate-clean after |
|---|---|---:|---:|---|---|
| EL TORO DE ORO | `vf-wolf.json` Wolf Hawkfield (Ashlane locked 2026-10-22, wol.farc) | 11 → 29 (+18) | 11 → 29 | pmot030.ppk UR refs (11) + `vf:wolf/*` refs; wol.farc clips NOT in public repo | no (unchanged) |
| PABLO | `vf-elblaze.json` El Blaze (Ashlane locked 2026-10-22, msk.farc) | 11 → 36 (+25) | 11 → 36 | pmot003.ppk UR refs (11) + `vf:elblaze/*` refs; msk.farc clips NOT in public repo | no (unchanged) |
| VAIN ABEL | `doa-bass.json` Bass Armstrong kit | 60 → 63 (+3: `d/f+3`,`d+3`,`f+1`) | 58 distinct → 61 distinct (index claimed 60; corrected) | none bound (see blocker) | stance/walk/light still missing |
| Fire Pro F3 | `teardown-fire-pro` WIRING-PLAN F3 Priority Attacks (sole PR-READY item) | — | 12 chains, 5 fighters | CPU identity only | Fire Pro 0/13 → 1/13 |

Stub count after: **28/35 → 27/35** by the ≤60-move definition (Vain Abel
60 → 63 leaves the stub set; El Toro 29 and Pablo 36 remain stubs); the two
bf fighters gained real source move lists but are not finished movesets and
not gate-clean. Owner verdict owed: El Toro/Pablo now carry both UR donor
identity and Ashlane VF technical base rows — confirm VF rows stay, or
revert to UR-only and wire VF as bank when farc clips land.

## Fire Pro F3 (first fighters)

`game/js/ai/cpu-personality.js`: `PRIORITY_ATTACKS` + `resolvePriority()`
(trigger move lands → per-phase Sml/Med/Lrg % roll → queue follow-up input,
else fresh table pick), carried by `resolvePersonality()`. First batch:
Bannon, El Toro, Pablo, Finxsse, Vain Abel — 12 chains, every trigger/
follow-up verified present in that fighter's moveset/strings. Percentages
are WH production tuning, NOT extracted Fire Pro values (internal formulas
BLOCKED-ON-FILES: `Assembly-CSharp.dll` + saves from owner's PC). Tests in
`test/wiring.test.mjs`: 100% chain always follows up, 0% never, first batch
wired. F1/F2/F4–F13 remain QUEUED per WIRING-PLAN.

## Zen / Vain Abel stance-walk-light: no public source, no substitution

- **ZEN:** Dural VF5 bank is private (`assets/private/anim/vf5/dural/`,
  loaded only with `__WH_PRIVATE_ASSETS`); public `game/assets/anim/` has
  no dural/VF directory (doa6/dw/made/oss/t3/t7/t8/ur-general-* only).
  Stance/walkFwd/light cannot be wired publicly without substituting
  another bank — not done.
- **VAIN ABEL:** DOA6 Bass bank exists as release asset (606 numbered
  clips), but `game/assets/anim/doa6/moves.pack.json` lists `doa6-Bass`
  under `fighters_without_verified_stance` and states no number→move
  mapping exists. Guessing a stance clip would be substitution — not done.
  Unlock: identify Bass idle/walk/light in the numbered pack by loop/root
  verification (same method as the 18 verified stances), then retarget.

## Exact blockers / owner assignments owed

1. 15 baked Tekken bases unassigned (33,071 moves) — owner assignment owed.
2. Finxsse ← Lei-Fei: `vf-leifei` 812/415 on Tekken `lei` bank held;
   merging replaces UR pmot060 identity at scale — owner verdict owed.
3. bf-* remaining donors: motdat name-proof pass before input-mapping the
   669 unmapped roster motions (944 − 25×11).
4. Bannon 27: Jeffry already verbatim; jef.farc clips + wrestling
   grapple/pin repertoire absent. Cain Elias 46: Glen Kluger UR char
   unidentified among 72 unnamed `ur-native-index` chars; Tombstone/Last
   Ride not evidenced. Kevin 207/13: notation remap pass owed.
5. Per-fighter wrestling repertoire (grapple/pin/submission) for 26
   wrestling-identity fighters: still absent; F3 is CPU identity only.
6. Gate-clean unchanged everywhere in this batch (0/25 bf, 3/35 ready);
   no dynamic gate re-run claimed — move-list wiring is not rig proof.

Machine-readable registry: `docs/stub-moveset-registry-2026-12-22.json`.

— Muse Cape (WH stub-moveset lane)
