# Western Heart lane E — universal moveset missing/broken inventory (Dec 31)

Main `b785d4b7` · 84 fighters · 30,994 moveset rows · signed Muse Fringe

## Verified denominator (fresh from files, not board copy)
- Distinct-base 12 picks: **1,012 wired / 782 UNMAPPED of 1,794** — 782 CONFIRMED current.
- Per-fighter UNMAPPED: bf-edwin-kennedy 63, bf-titan 18, bf-brutus 86, bf-hollow 16, bf-aaron-ruben 129, bf-maime 90, bf-tyneshia 102, bf-kobra 98, bf-cipher 81, bf-stick-up 0, bf-viper 45, bf-triple-xxx 54
- All 84 fighters: class rows {'exact': 20745, 'missing': 8565, 'broken': 59, 'generic': 1625}; best-class input slots {'exact': 16427, 'missing': 5897, 'broken': 57, 'generic': 1006}.
- Reasons (rows, overlaps allowed): {'throw-pair-missing': 1851, 'receiver-missing': 1851, 'no-clip': 5551, 'canon-unauthored': 806, 'string-terminal': 2245, 'broken-rig': 1, 'no-bank': 1548}.
- Rows include merged source-history duplicates (T3+T7+T8 rows per input); slots = unique inputs, best row wins.

## Burn order (one universal fix, many rows)

| # | Fix | Rows | Fighters |
|---|---|---:|---:|
| 1 | Broken-rig re-gate/fix (roster clean 20/84, failed 64 at Dec28 gate; candidates since) | 19,927 | 64 |
| 2 | T8 clip extract/intake (owned PC copy, money word owed; content bytes 0/7) | 5,052 | 35 |
| 3 | Canon/stub authoring beyond left-open (proxy + 11-move stubs) | 1,992 | 11 |
| 4 | Throw-pair table wiring per held bank (51 pairs.json held, only pantera+ryusan wired) | 1,851 | 31 |
| 5 | Receiver universal wiring (counter>side/back, air/down/wall routes; module merged #2263) | 1,851 | 72 |
| 6 | Alt-bank graph walk join: multi-terminal + no-terminal + walk-dies (one walker, all banks) | 582 | 10 |
| 7 | Input/damage table intake Jinpachi + Unknown (clips held, inputs unmapped) | 497 | 2 |
| 8 | MVLT display-name -> motbin clip join (Michelle/Bruce) | 200 | 2 |
| 9 | Left-open seven intake (owner lock 0/7 first: Jacky/Azucena/Bayman/Vanessa/Victor/Reina/Clive) | 77 | 7 |
| 10 | UNRESOLVED dash/WR-entry evaluation (Okashii) | 58 | 1 |

## Per-fighter table

| Fighter | Rows | Slots | Exact | Generic | Missing | Broken | Rig |
|---|---:|---:|---:|---:|---:|---:|---|
| rin | 741 | 558 | 531 | 0 | 210 | 0 | failed |
| byou | 157 | 154 | 157 | 0 | 0 | 0 | failed |
| tou | 578 | 428 | 383 | 0 | 195 | 0 | failed |
| kai | 941 | 709 | 579 | 0 | 362 | 0 | failed |
| retsu | 739 | 486 | 517 | 0 | 222 | 0 | clean |
| zen | 644 | 466 | 644 | 0 | 0 | 0 | failed |
| gyou | 617 | 438 | 462 | 0 | 155 | 0 | failed |
| pantera | 901 | 719 | 767 | 0 | 134 | 0 | clean |
| demonio | 718 | 559 | 543 | 0 | 175 | 0 | failed |
| phantom | 1019 | 771 | 721 | 0 | 298 | 0 | clean |
| diablo | 661 | 514 | 530 | 0 | 131 | 0 | failed |
| skull | 688 | 466 | 541 | 0 | 147 | 0 | clean |
| samura1 | 914 | 677 | 660 | 0 | 253 | 1 | failed |
| sakura | 764 | 565 | 589 | 0 | 175 | 0 | clean |
| zui | 495 | 428 | 291 | 0 | 204 | 0 | failed |
| okashii-gyoza | 166 | 161 | 105 | 0 | 3 | 58 | clean |
| kinpo | 445 | 301 | 240 | 0 | 205 | 0 | failed |
| waterfall | 257 | 190 | 227 | 0 | 30 | 0 | failed |
| kingtyrant | 920 | 725 | 563 | 0 | 357 | 0 | failed |
| burger | 481 | 310 | 373 | 0 | 108 | 0 | failed |
| awapop | 826 | 592 | 571 | 0 | 255 | 0 | failed |
| scimitar | 247 | 178 | 133 | 0 | 114 | 0 | failed |
| purplerain | 429 | 286 | 273 | 0 | 156 | 0 | clean |
| nightwolf | 440 | 330 | 440 | 0 | 0 | 0 | clean |
| dio | 159 | 158 | 140 | 0 | 19 | 0 | failed |
| cyborgx | 514 | 355 | 292 | 0 | 222 | 0 | failed |
| michiko | 247 | 243 | 197 | 0 | 50 | 0 | failed |
| star | 917 | 693 | 559 | 0 | 358 | 0 | failed |
| torch | 803 | 578 | 586 | 0 | 217 | 0 | failed |
| bruno | 254 | 247 | 227 | 0 | 27 | 0 | failed |
| negativo | 191 | 186 | 191 | 0 | 0 | 0 | clean |
| thor | 330 | 296 | 252 | 0 | 78 | 0 | failed |
| yukihyo | 585 | 474 | 384 | 0 | 201 | 0 | clean |
| slice | 411 | 319 | 242 | 0 | 169 | 0 | failed |
| docfrank | 380 | 352 | 375 | 0 | 5 | 0 | failed |
| baek-master-white | 207 | 180 | 75 | 0 | 132 | 0 | failed |
| mariposa-monarch | 405 | 334 | 240 | 0 | 165 | 0 | clean |
| dxmmii-patchwork | 170 | 147 | 170 | 0 | 0 | 0 | failed |
| charger | 203 | 202 | 203 | 0 | 0 | 0 | failed |
| dorowani | 175 | 165 | 175 | 0 | 0 | 0 | failed |
| chatur | 284 | 273 | 284 | 0 | 0 | 0 | failed |
| pond | 672 | 390 | 292 | 0 | 380 | 0 | clean |
| ryusan | 306 | 301 | 216 | 0 | 90 | 0 | failed |
| tobi | 729 | 450 | 520 | 0 | 209 | 0 | clean |
| megami | 304 | 217 | 19 | 0 | 285 | 0 | failed |
| menajerii | 193 | 190 | 26 | 0 | 167 | 0 | failed |
| kronos | 900 | 263 | 890 | 10 | 0 | 0 | clean |
| deathfang | 98 | 98 | 0 | 98 | 0 | 0 | clean |
| ryuji-rock | 129 | 129 | 0 | 129 | 0 | 0 | clean |
| koreshi | 1080 | 522 | 0 | 768 | 312 | 0 | failed |
| rave | 835 | 800 | 796 | 0 | 39 | 0 | failed |
| buffalo-bill | 824 | 512 | 634 | 0 | 190 | 0 | clean |
| vainabel | 63 | 61 | 57 | 0 | 6 | 0 | failed |
| cainelias | 46 | 45 | 0 | 46 | 0 | 0 | failed |
| chordz | 328 | 196 | 205 | 0 | 123 | 0 | clean |
| gashadokuro | 530 | 355 | 388 | 0 | 142 | 0 | clean |
| aotsuki | 530 | 355 | 0 | 388 | 142 | 0 | clean |
| silvertongue | 397 | 322 | 231 | 0 | 166 | 0 | failed |
| bf-aaron-ruben | 210 | 207 | 81 | 0 | 129 | 0 | failed |
| bannon | 27 | 27 | 27 | 0 | 0 | 0 | failed |
| bf-brutus | 137 | 137 | 51 | 0 | 86 | 0 | failed |
| bf-cipher | 167 | 155 | 86 | 0 | 81 | 0 | failed |
| bf-cody | 11 | 11 | 0 | 11 | 0 | 0 | failed |
| bf-echo | 11 | 11 | 0 | 11 | 0 | 0 | failed |
| bf-edwin-kennedy | 125 | 121 | 62 | 0 | 63 | 0 | failed |
| bf-el-toro-de-oro | 29 | 29 | 0 | 29 | 0 | 0 | failed |
| bf-finxsse | 11 | 11 | 0 | 11 | 0 | 0 | failed |
| bf-hall-nighter | 11 | 11 | 0 | 11 | 0 | 0 | failed |
| bf-hollow | 175 | 175 | 159 | 0 | 16 | 0 | failed |
| bf-jager | 11 | 11 | 0 | 11 | 0 | 0 | failed |
| bf-kobra | 98 | 94 | 0 | 0 | 98 | 0 | failed |
| bf-maime | 157 | 157 | 67 | 0 | 90 | 0 | failed |
| bf-master-sensei | 11 | 11 | 0 | 11 | 0 | 0 | failed |
| bf-onyx | 11 | 11 | 0 | 11 | 0 | 0 | failed |
| bf-pablo | 36 | 36 | 0 | 36 | 0 | 0 | failed |
| bf-stan-combs | 11 | 11 | 0 | 11 | 0 | 0 | failed |
| bf-static | 11 | 11 | 0 | 11 | 0 | 0 | failed |
| bf-stick-up | 102 | 102 | 102 | 0 | 0 | 0 | failed |
| bf-tarzanian-devil | 11 | 11 | 0 | 11 | 0 | 0 | failed |
| bf-titan | 322 | 322 | 304 | 0 | 18 | 0 | failed |
| bf-triple-xxx | 98 | 94 | 44 | 0 | 54 | 0 | failed |
| bf-tyneshia | 102 | 92 | 0 | 0 | 102 | 0 | failed |
| bf-viper | 101 | 99 | 56 | 0 | 45 | 0 | failed |
| bf-wreck-patterson | 11 | 11 | 0 | 11 | 0 | 0 | failed |

Patch candidate (data only, not pushed): `throw-pair-registry.json` + `test_throw_pair_registry.py`.
No game code changed; runtime throw-pair wiring + in-engine proof still owed before any count moves. — Muse Fringe

Rebuild: sparse blob:none clone main into ./repo (paths in build_inventory.py), save recursive tree list to /tmp/wh-tree.txt, run build_inventory.py. Sparse clone deleted after build for storage law.
