# Western Heart — portrait-card contact sheets audit

Scope: ALL 83 fighters (84 selectable roster entries minus Madelyn, the test rig). Roster order as in `showcase-audit/roster-parsed.json`. Portrait cards pasted at native 320×320, unretouched — no resize, crop, or recolor; alpha composited over the sheet background only. Bank and stance source from `stance-showcase/portraits/portraits-manifest.json`; gate-fail count (length of `gate_fails`) from `showcase-audit/fighter-table.json`. No repo code was run.

## Denominators

| measure | count |
|---|---|
| portrait present | **83/83** |
| own bank stance (`tekken-bank`) | **29/83** |
| GENERIC FALLBACK (`cmu-14_01`, bank stance failed fit/missing) | **52/83** |
| missing stance (`none`) | **1/83** |
| T7 win pose (separate source, not a bank stance) | **1/83** |
| unframed (`framed: false`) | **1/83** |

Stance-source split sums to 83: 29 tekken-bank + 52 cmu-14_01 + 1 none + 1 t7-win-pose = 83.

## GENERIC FALLBACK — cmu-14_01 (52)

RIN (`rin`), TOU (`tou`), KAI (`kai`), RETSU (`retsu`), ZEN (`zen`), DEMONIO (`demonio`), PHANTOM (`phantom`), DIABLO (`diablo`), SKULL (`skull`), SAM-UR-A1 (`samura1`), SAKU RA (`sakura`), ZUI (`zui`), KINPO (`kinpo`), WATERFALL (`waterfall`), KING TYRANT (`kingtyrant`), BURGER (`burger`), AWA POP (`awapop`), SCIMITAR (`scimitar`), PURPLE RAIN (`purplerain`), NIGHTWOLF (`nightwolf`), DIO (`dio`), CAPE JONES (`cyborgx`), MICHIKO (`michiko`), STAR (`star`), TORCH (`torch`), N3GΔTIV0 (`negativo`), THOR (`thor`), SLICE (`slice`), DOC FRANK (`docfrank`), MARIPOSA (`mariposa-monarch`), DXMMII (`dxmmii-patchwork`), DOROWANI (`dorowani`), CHATUR (`chatur`), POND (`pond`), RYUSAN (`ryusan`), TOBI (`tobi`), MEGAMI (`megami`), MENAJERII (`menajerii`), DEATHFANG (`deathfang`), CORNERSTONE (`ryuji-rock`), RAVE (`rave`), BUFFALO BILL (`buffalo-bill`), VAIN ABEL (`vainabel`), CHORDZ (`chordz`), GASHADOKURO (`gashadokuro`), AOTSUKI (`aotsuki`), SILVERTONGUE (`silvertongue`), EDWIN KENNEDY (`bf-edwin-kennedy`), HOLLOW (`bf-hollow`), MASTER SENSEI (`bf-master-sensei`), TARZANIAN DEVIL (`bf-tarzanian-devil`), TRIPLE XXX (`bf-triple-xxx`)

## Own bank stance — tekken-bank (29)

BYOU (`byou`), GYOU (`gyou`), BRUNO (`bruno`), YUKIHYŌ (`yukihyo`), KEVIN (`baek-master-white`), CHARGER (`charger`), KRONOS (`kronos`), KORESHI (`koreshi`), CAIN ELIAS (`cainelias`), AARON RUBEN (`bf-aaron-ruben`), BRUTUS (`bf-brutus`), CIPHER (`bf-cipher`), CODY (`bf-cody`), ECHO (`bf-echo`), EL TORO DE ORO (`bf-el-toro-de-oro`), FINXSSE (`bf-finxsse`), HALL NIGHTER (`bf-hall-nighter`), JAGER (`bf-jager`), KOBRA (`bf-kobra`), MAIME (`bf-maime`), ONYX (`bf-onyx`), PABLO (`bf-pablo`), STAN COMBS (`bf-stan-combs`), STATIC (`bf-static`), STICK-UP (`bf-stick-up`), TITAN (`bf-titan`), TYNESHIA (`bf-tyneshia`), VIPER (`bf-viper`), WRECK PATTERSON (`bf-wreck-patterson`)

## Missing / special / unframed

- MISSING: BANNON (`bannon`) — manifest `stance: false`, no `stanceSource` (shown as `none` on the sheet), bank (manifest): king, framed: true, gate fails: 1.
- T7 WIN POSE: PANTERA (`pantera`) — `stanceSource: t7-win-pose kg_w00 (King T7 kinrotsm 1136, last frame)`, bank (manifest): t7_king, framed: true, gate fails: 0. Counted separately above, not folded into tekken-bank or fallback.
- UNFRAMED: MARIPOSA (`mariposa-monarch`) — `framed: false`, stanceSource: cmu-14_01, bank (manifest): xiaoyu, gate fails: 0.

## Sheets

- `contact-sheet-01.png` — 12 cells, fighters 1–12: rin, byou, tou, kai, retsu, zen, gyou, pantera, demonio, phantom, diablo, skull
- `contact-sheet-02.png` — 12 cells, fighters 13–24: samura1, sakura, zui, kinpo, waterfall, kingtyrant, burger, awapop, scimitar, purplerain, nightwolf, dio
- `contact-sheet-03.png` — 12 cells, fighters 25–36: cyborgx, michiko, star, torch, bruno, negativo, thor, yukihyo, slice, docfrank, baek-master-white, mariposa-monarch
- `contact-sheet-04.png` — 12 cells, fighters 37–48: dxmmii-patchwork, charger, dorowani, chatur, pond, ryusan, tobi, megami, menajerii, kronos, deathfang, ryuji-rock
- `contact-sheet-05.png` — 12 cells, fighters 49–60: koreshi, rave, buffalo-bill, vainabel, cainelias, chordz, gashadokuro, aotsuki, silvertongue, bf-aaron-ruben, bannon, bf-brutus
- `contact-sheet-06.png` — 12 cells, fighters 61–72: bf-cipher, bf-cody, bf-echo, bf-edwin-kennedy, bf-el-toro-de-oro, bf-finxsse, bf-hall-nighter, bf-hollow, bf-jager, bf-kobra, bf-maime, bf-master-sensei
- `contact-sheet-07.png` — 11 cells, fighters 73–83: bf-onyx, bf-pablo, bf-stan-combs, bf-static, bf-stick-up, bf-tarzanian-devil, bf-titan, bf-triple-xxx, bf-tyneshia, bf-viper, bf-wreck-patterson

## Full table (83)

| # | name | id | bank (manifest) | stance label | stanceSource | framed | gate fails |
|---|---|---|---|---|---|---|---|
| 1 | RIN | `rin` | jin | GENERIC FALLBACK | cmu-14_01 | yes | 2 |
| 2 | BYOU | `byou` | jin | OWN BANK STANCE | tekken-bank | yes | 2 |
| 3 | TOU | `tou` | paul | GENERIC FALLBACK | cmu-14_01 | yes | 1 |
| 4 | KAI | `kai` | eddy | GENERIC FALLBACK | cmu-14_01 | yes | 1 |
| 5 | RETSU | `retsu` | bryan | GENERIC FALLBACK | cmu-14_01 | yes | 4 |
| 6 | ZEN | `zen` | julia | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 7 | GYOU | `gyou` | paul | OWN BANK STANCE | tekken-bank | yes | 1 |
| 8 | PANTERA | `pantera` | t7_king | T7 WIN POSE | t7-win-pose kg_w00 (King T7 kinrotsm 1136, last frame) | yes | 0 |
| 9 | DEMONIO | `demonio` | jin | GENERIC FALLBACK | cmu-14_01 | yes | 2 |
| 10 | PHANTOM | `phantom` | yoshimitsu | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 11 | DIABLO | `diablo` | heihachi | GENERIC FALLBACK | cmu-14_01 | yes | 15 |
| 12 | SKULL | `skull` | bryan | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 13 | SAM-UR-A1 | `samura1` | gunjack | GENERIC FALLBACK | cmu-14_01 | yes | 3 |
| 14 | SAKU RA | `sakura` | xiaoyu | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 15 | ZUI | `zui` | jin | GENERIC FALLBACK | cmu-14_01 | yes | 2 |
| 16 | KINPO | `kinpo` | jin | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 17 | WATERFALL | `waterfall` | jin | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 18 | KING TYRANT | `kingtyrant` | eddy | GENERIC FALLBACK | cmu-14_01 | yes | 1 |
| 19 | BURGER | `burger` | bryan | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 20 | AWA POP | `awapop` | nina | GENERIC FALLBACK | cmu-14_01 | yes | 3 |
| 21 | SCIMITAR | `scimitar` | jin | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 22 | PURPLE RAIN | `purplerain` | jin | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 23 | NIGHTWOLF | `nightwolf` | julia | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 24 | DIO | `dio` | heihachi | GENERIC FALLBACK | cmu-14_01 | yes | 3 |
| 25 | CAPE JONES | `cyborgx` | gunjack | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 26 | MICHIKO | `michiko` | jin | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 27 | STAR | `star` | xiaoyu | GENERIC FALLBACK | cmu-14_01 | yes | 1 |
| 28 | TORCH | `torch` | anna | GENERIC FALLBACK | cmu-14_01 | yes | 2 |
| 29 | BRUNO | `bruno` | bryan | OWN BANK STANCE | tekken-bank | yes | 0 |
| 30 | N3GΔTIV0 | `negativo` | bryan | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 31 | THOR | `thor` | bryan | GENERIC FALLBACK | cmu-14_01 | yes | 4 |
| 32 | YUKIHYŌ | `yukihyo` | armorking | OWN BANK STANCE | tekken-bank | yes | 0 |
| 33 | SLICE | `slice` | bryan | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 34 | DOC FRANK | `docfrank` | bosconovitch | GENERIC FALLBACK | cmu-14_01 | yes | 7 |
| 35 | KEVIN | `baek-master-white` | bryan | OWN BANK STANCE | tekken-bank | yes | 1 |
| 36 | MARIPOSA | `mariposa-monarch` | xiaoyu | GENERIC FALLBACK | cmu-14_01 | NO | 0 |
| 37 | DXMMII | `dxmmii-patchwork` | jin | GENERIC FALLBACK | cmu-14_01 | yes | 4 |
| 38 | CHARGER | `charger` | bryan | OWN BANK STANCE | tekken-bank | yes | 13 |
| 39 | DOROWANI | `dorowani` | gon | GENERIC FALLBACK | cmu-14_01 | yes | 3 |
| 40 | CHATUR | `chatur` | ogre | GENERIC FALLBACK | cmu-14_01 | yes | 1 |
| 41 | POND | `pond` | raven | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 42 | RYUSAN | `ryusan` | luckychloe | GENERIC FALLBACK | cmu-14_01 | yes | 4 |
| 43 | TOBI | `tobi` | hwoarang | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 44 | MEGAMI | `megami` | jun | GENERIC FALLBACK | cmu-14_01 | yes | 9 |
| 45 | MENAJERII | `menajerii` | roger | GENERIC FALLBACK | cmu-14_01 | yes | 6 |
| 46 | KRONOS | `kronos` | king | OWN BANK STANCE | tekken-bank | yes | 0 |
| 47 | DEATHFANG | `deathfang` | heihachi | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 48 | CORNERSTONE | `ryuji-rock` | king | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 49 | KORESHI | `koreshi` | heihachi | OWN BANK STANCE | tekken-bank | yes | 3 |
| 50 | RAVE | `rave` | lei | GENERIC FALLBACK | cmu-14_01 | yes | 11 |
| 51 | BUFFALO BILL | `buffalo-bill` | law | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 52 | VAIN ABEL | `vainabel` | none | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 53 | CAIN ELIAS | `cainelias` | king | OWN BANK STANCE | tekken-bank | yes | 3 |
| 54 | CHORDZ | `chordz` | none | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 55 | GASHADOKURO | `gashadokuro` | kuma | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 56 | AOTSUKI | `aotsuki` | kuma | GENERIC FALLBACK | cmu-14_01 | yes | 0 |
| 57 | SILVERTONGUE | `silvertongue` | xiaoyu | GENERIC FALLBACK | cmu-14_01 | yes | 2 |
| 58 | AARON RUBEN | `bf-aaron-ruben` | king | OWN BANK STANCE | tekken-bank | yes | 14 |
| 59 | BANNON | `bannon` | king | MISSING STANCE | none | yes | 1 |
| 60 | BRUTUS | `bf-brutus` | king | OWN BANK STANCE | tekken-bank | yes | 8 |
| 61 | CIPHER | `bf-cipher` | xiaoyu | OWN BANK STANCE | tekken-bank | yes | 5 |
| 62 | CODY | `bf-cody` | jin | OWN BANK STANCE | tekken-bank | yes | 15 |
| 63 | ECHO | `bf-echo` | xiaoyu | OWN BANK STANCE | tekken-bank | yes | 18 |
| 64 | EDWIN KENNEDY | `bf-edwin-kennedy` | heihachi | GENERIC FALLBACK | cmu-14_01 | yes | 5 |
| 65 | EL TORO DE ORO | `bf-el-toro-de-oro` | king | OWN BANK STANCE | tekken-bank | yes | 15 |
| 66 | FINXSSE | `bf-finxsse` | xiaoyu | OWN BANK STANCE | tekken-bank | yes | 14 |
| 67 | HALL NIGHTER | `bf-hall-nighter` | king | OWN BANK STANCE | tekken-bank | yes | 10 |
| 68 | HOLLOW | `bf-hollow` | yoshimitsu | GENERIC FALLBACK | cmu-14_01 | yes | 13 |
| 69 | JAGER | `bf-jager` | bryan | OWN BANK STANCE | tekken-bank | yes | 4 |
| 70 | KOBRA | `bf-kobra` | bryan | OWN BANK STANCE | tekken-bank | yes | 2 |
| 71 | MAIME | `bf-maime` | jin | OWN BANK STANCE | tekken-bank | yes | 6 |
| 72 | MASTER SENSEI | `bf-master-sensei` | heihachi | GENERIC FALLBACK | cmu-14_01 | yes | 12 |
| 73 | ONYX | `bf-onyx` | bryan | OWN BANK STANCE | tekken-bank | yes | 13 |
| 74 | PABLO | `bf-pablo` | king | OWN BANK STANCE | tekken-bank | yes | 6 |
| 75 | STAN COMBS | `bf-stan-combs` | jin | OWN BANK STANCE | tekken-bank | yes | 15 |
| 76 | STATIC | `bf-static` | bryan | OWN BANK STANCE | tekken-bank | yes | 6 |
| 77 | STICK-UP | `bf-stick-up` | xiaoyu | OWN BANK STANCE | tekken-bank | yes | 13 |
| 78 | TARZANIAN DEVIL | `bf-tarzanian-devil` | yoshimitsu | GENERIC FALLBACK | cmu-14_01 | yes | 10 |
| 79 | TITAN | `bf-titan` | king | OWN BANK STANCE | tekken-bank | yes | 14 |
| 80 | TRIPLE XXX | `bf-triple-xxx` | yoshimitsu | GENERIC FALLBACK | cmu-14_01 | yes | 16 |
| 81 | TYNESHIA | `bf-tyneshia` | jin | OWN BANK STANCE | tekken-bank | yes | 7 |
| 82 | VIPER | `bf-viper` | bryan | OWN BANK STANCE | tekken-bank | yes | 2 |
| 83 | WRECK PATTERSON | `bf-wreck-patterson` | king | OWN BANK STANCE | tekken-bank | yes | 11 |

Notes: cell bank is the manifest bank as tasked; `fighter-table.json` bank values differ for some fighters and were used only for the gate-fail count. Extra portrait files outside the 83 (e.g. attire variants, Madelyn) are not on these sheets.

— Muse Cape (stance-showcase portraits lane)
