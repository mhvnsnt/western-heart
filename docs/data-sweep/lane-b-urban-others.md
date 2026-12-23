# Western Heart data sweep — Lane B: Urban Reign + other fighters

Date: 2026-12-23. Basis: `mhvnsnt/western-heart` main `106b9c7` (gh API text/tree
reads only, no repo code run), source repos below at their mains. Denominators
are per-source, never blended. Prior lane basis: showcase lane B (PR #1987) +
stub-moveset wiring (landed; El Toro 29 / Pablo 36 / Vain Abel 63 / Fire Pro F3
first batch are on main and verified in the index below).

## Headline denominators

| Source | Held | Wired into WH | Gap |
|---|---|---|---|
| Urban Reign bf banks | 31/72 chars native `pmotNNN.ppk` banks, 1,124 motions; 41/72 proxy (no per-char bank) | 26 `bf-*` files (25 roster + dup `bf-bannon`) bound to 26 UR donors, 995 motions, 475 motdat-name-proven; only 318 roster inputs mapped (23 fighters still 11/11) | 669 roster motions unmapped; name-proof 434/944 roster motions; general pools converted (normal 342 + weapon 114 + 30frame 373 clips) but not per-fighter bound |
| Fire Pro (`teardown-fire-pro`) | 6 docs only, 0 game files; formulas BLOCKED-ON-FILES (`Assembly-CSharp.dll` + saves) | F3 Priority Attacks 1/13 transfers; this lane extends F3 from 5 to 28 fighters | F1/F2/F4–F13 QUEUED (12/13) |
| DOA4 (`doa4` + WH `teardown/dead-or-alive-4`) | 105 carved GLBs in `doa4/carved_models`, 378 GLBs in WH teardown, ISO 30/30 parts; 6 AFS archives encrypted | 0 DOA4-native fighters/moves wired; DOA kits in WH are community movelists (6 files, 130 moves), DOA6 bank 12,816 numbered clips / 32 fighters, stance verified 18/32 | Bass (Vain Abel) stance unverified, number→move mapping does not exist; DOA4 mot/anm still encrypted |
| Def Jam FFNY | ISO as release in `def-jam-fight-for-ny` (10 files, no game data in tree); `wrestling-game/teardown/def-jam-fight-for-ny` 10,734 files (~487 MB: 9,952 model files, 759 motion); WH `teardown/def-jam-fight-for-ny` 271 files | 0 Def Jam fighters/moves wired in WH index (no def-jam key in 192) | Motion format/converter + roster assignment entirely open; pull-plan checkboxes stale vs held extraction |
| No Mercy (mat-kings) | `wwe-wrestler-models/no-mercy` 2,700 OBJ + 2,700 .vc; WH `teardown/aki-n64` nomercy clips 2,005 + previews 220 | 4,409 move + 1,353 system clips catalogued MK-#### on Tekken inputs; 682 CAW parts; 17 stages playable | 42 wrestler identities unmapped (owner), stage canon names owed, 0 mat-kings-native fighters |
| WMXIX (mat-legends) | `wwe-wrestler-models/wmxix` 126 wrestler OBJs / 78 populated slots of 111; WH teardown docs/tools | 169/170 YANM clips registered on Tekken throw inputs; 2,690 CAW parts indexed; arena stage data wired | Clip semantics/names open, arena geometry point-cloud only (not playable), slot→WH assignment PENDING (owner), Revenge mode unimplemented |

## Urban Reign bf banks (per fighter, main index verified)

Index: 192 moveset entries; `bf-*` 26, of which 23 roster fighters at 11/11,
El Toro 29/29, Pablo 36/36, dup `bf-bannon` 11/11 (roster Bannon is the
27-move Jeffry file). `ur-charNNN.json` bank files (31) + `ur-native-index.json`
(72 chars: 31 native / 41 proxy) live in `game/assets/movesets/` but are NOT
index entries — bank held, not index-wired. `street-reign` guest file 5/5,
Kronos carries Golem label on King bank (900/88, attire2 2600/88) — no UR
Golem motion bound. Cain Elias 46/46 King donor; Glen Kluger UR char still
unidentified among the 72.

| Fighter | UR donor / bank | Motions | motdat-proven | Inputs wired | Unmapped motions |
|---|---|---:|---:|---:|---:|
| AARON RUBEN `bf-aaron-ruben` | ur-char002 / pmot002.ppk | 56 | 27 | 11 | 45 |
| BANNON `bf-bannon` | ur-char042 / pmot042.ppk | 51 | 41 | 11 | 40 |
| BRUTUS `bf-brutus` | ur-char032 / pmot032.ppk | 39 | 27 | 11 | 28 |
| CIPHER `bf-cipher` | ur-char045 / pmot045.ppk | 21 | 7 | 11 | 10 |
| CODY `bf-cody` | ur-char022 / pmot022.ppk | 31 | 21 | 11 | 20 |
| ECHO `bf-echo` | ur-char046 / pmot046.ppk | 21 | 8 | 11 | 10 |
| EDWIN KENNEDY `bf-edwin-kennedy` | ur-char061 / pmot061.ppk | 55 | 4 | 11 | 44 |
| EL TORO DE ORO `bf-el-toro-de-oro` | ur-char030 / pmot030.ppk | 43 | 25 | 29 | 32 |
| FINXSSE `bf-finxsse` | ur-char060 / pmot060.ppk | 34 | 4 | 11 | 23 |
| HALL NIGHTER `bf-hall-nighter` | ur-char058 / pmot058.ppk | 35 | 25 | 11 | 24 |
| HOLLOW `bf-hollow` | ur-char063 / pmot063.ppk | 34 | 4 | 11 | 23 |
| JAGER `bf-jager` | ur-char044 / pmot044.ppk | 31 | 5 | 11 | 20 |
| KOBRA `bf-kobra` | ur-char043 / pmot043.ppk | 35 | 11 | 11 | 24 |
| MAIME `bf-maime` | ur-char020 / pmot020.ppk | 31 | 21 | 11 | 20 |
| MASTER SENSEI `bf-master-sensei` | ur-char016 / pmot016.ppk | 47 | 33 | 11 | 36 |
| ONYX `bf-onyx` | ur-char056 / pmot056.ppk | 23 | 11 | 11 | 12 |
| PABLO `bf-pablo` | ur-char003 / pmot003.ppk | 56 | 27 | 36 | 45 |
| STAN COMBS `bf-stan-combs` | ur-char055 / pmot055.ppk | 39 | 15 | 11 | 28 |
| STATIC `bf-static` | ur-char054 / pmot054.ppk | 40 | 8 | 11 | 29 |
| STICK-UP `bf-stick-up` | ur-char059 / pmot059.ppk | 35 | 5 | 11 | 24 |
| TARZANIAN DEVIL `bf-tarzanian-devil` | ur-char041 / pmot041.ppk | 44 | 38 | 11 | 33 |
| TITAN `bf-titan` | ur-char001 / pmot001.ppk | 56 | 27 | 11 | 45 |
| TRIPLE XXX `bf-triple-xxx` | ur-char062 / pmot062.ppk | 23 | 5 | 11 | 12 |
| TYNESHIA `bf-tyneshia` | ur-char057 / pmot057.ppk | 34 | 20 | 11 | 23 |
| VIPER `bf-viper` | ur-char021 / pmot021.ppk | 38 | 31 | 11 | 27 |
| WRECK PATTERSON `bf-wreck-patterson` | ur-char031 / pmot031.ppk | 43 | 25 | 11 | 32 |

Roster totals: 25 fighters, 944 donor motions, 434 name-proven (46.0%),
318 inputs wired, 669 motions unmapped. Mapping unproven clips to inputs
would invent moves — not done, same rule as the stub lane. Unlock order:
motdat name-proof pass (worst: Edwin Kennedy 4/55, Hollow 4/34, Finxsse 4/34,
Jager 5/31, Stick-Up 5/35, Triple XXX 5/23), then input mapping.

## Fire Pro

`teardown-fire-pro`: 6 markdown files (TEARDOWN/TRANSFER-MAP/WIRING-PLAN/
HANDOFF/README/AGENTS), no binary/data. WIRING-PLAN F1–F13: F3 was sole
PR-READY and is landed (1/13); F1 CPU phase tables + F2 sliders + F4 sim are
partial/QUEUED behind lane #953 seam; F5 position slots, F6 family params,
F7 stamina/spirit, F8 special skills, F9 Critical!, F10 layered parts,
F11 Move Forge, F12 one-record file, F13 ring/entrance editing QUEUED.
Internal values BLOCKED-ON-FILES. Percentages in WH are production tuning,
never extracted values.

## DOA4 / DOA

`doa4` repo: 209 files, carved_models 110 (105 GLB: chrthree 40, chrtwo 26,
chrone 22, stg 19, mot 3), heads 6, tools 12. EXTRACTION-REPORT: ISO
7,834,892,288 bytes 30/30 verified, 14 files / 3.0 GB extracted, 961 files
from standard AFS; chrone/chrtwo/chrthree/anm/mot/stg AFS custom-encrypted
(entropy 6.6–7.0) — that is the DOA4 animation blocker. WH teardown copy is
larger (548 files, 378 GLB, Bass model dir). Wired instead: 6 community DOA
kits (ayane 23, bass 22, hayabusa 18, jannlee 21, kasumi 20, tina 26 = 130
moves, no bank bound) and DOA6 GTAinside bank (12,816 clips, 32 bank files,
stance 18/32; Bass/Bayman/BradWong/Christie/Eliot/Hayabusa/Helena/Hitomi/
JannLee/Kokoro/Lisa/Raidou/Rig/Zack unverified). Vain Abel = Bass, 63/61,
stance/walk/light still missing — guessing a numbered clip is substitution.

## Def Jam / No Mercy / WMXIX (wwe-wrestler-models + wrestling-game)

Federation rule stands: realistic wrestler models live in wrestling repos,
WH takes systems/motion only. `wwe-wrestler-models`: 5,554 files — No Mercy
2,700 OBJ + 2,700 vertex-color sidecars (2,431 attire / 220 body / 48 face),
WMXIX 126 OBJs. `wrestling-game`: 10,926 files — Def Jam teardown 10,734
(models 9,952, motion 759, data XMLs incl. FIGHTER/COMBS/ENTITY), WMXIX
118 docs/tools, No Mercy 17 docs/tools, models 13 GLB, moves 6 FBX + 6 JSON.
WH-side wired: mat-kings + mat-legends as tabled above; `game-reverse-
engineering` holds the study copies (urban-reign 8 files listings/tools only,
wwf-no-mercy 19 incl. ROM zip, wwe-wrestlemania-xix 78, dead-or-alive 2).
Def Jam is the only source with deep held extraction and zero WH wiring.

## Wired this lane (stub roster where it exists)

Fire Pro F3 Priority Attacks extended in `game/js/ai/cpu-personality.js`
from 5 fighters / 12 chains to 28 fighters / 58 chains:
all 22 remaining roster `bf-*` fighters (trigger `1` → own verified string,
`f+2` → `1+3` grapple entry) + Cain Elias (`2`→`2,1`, `d/f+4`→`d/f+4,2`).
Every trigger/follow-up verified present in that fighter's moveset file on
main before wiring; percentages are WH tuning. Test added in
`test/wiring.test.mjs`. No moves invented, no bank substituted, gate-clean
unchanged (bf 0/25 per showcase audit; move/CPU wiring is not rig proof).
Machine registry: `docs/data-sweep/lane-b-registry.json`.

## Gaps / owner owed

1. UR motdat name-proof for 510 unproven roster motions, then input-map 669.
2. Finxsse ← Lei-Fei (812/415 held) and El Toro/Pablo VF-row verdicts (prior lane).
3. Cain Elias Glen Kluger identification; Kronos Golem bank.
4. Fire Pro F1/F2/F4–F13 + DLL/saves for real values.
5. DOA4 AFS decryption (Ghidra/Xenia route in EXTRACTION-REPORT) or Bass stance ID in DOA6 pack.
6. Def Jam motion converter + assignment; No Mercy 42 identities + stage names; WMXIX slot assignment + clip semantics (all owner).

— Muse Cape (data sweep lane B)
