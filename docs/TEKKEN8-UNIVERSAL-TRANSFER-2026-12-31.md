# Western Heart — UNIVERSAL Tekken 8 decoded/extracted transfer — 2026-12-31 [skip netlify]

Signed **Muse Fringe**. Lane D. Owner Dec 31: universal Tekken 8 decoded/
extracted/decomp transfer, wired correctly, fill ALL movesets missing/broken
universally — not one-move pieces.

## Plain result

One pipeline now maps **every WH fighter (84/84) -> T8/T7/T6/TTT2/other-game
base -> every moveset row** to an exact held clip, a labelled GENERIC-INTERIM
same-fighter donor, or a named missing class, with frame properties
(startup / active-derived / recovery, on block / hit / counter-hit),
tracking/homing, crush windows, juggle/wall/floor/balcony flags, reaction
class and receiver pairing per row:

- `game/js/t8-universal-transfer.js` — pure pipeline + validation gate
  (fails on unmapped-without-reason, generic without donor, exact without
  clip, or a `t8:` frame-only ref counted exact).
- `game/data/t8-universal-transfer.json` — generated per-fighter/per-row map
  with before -> after counts and source-file SHA-256 per fighter.
- `game/data/t8-frame-properties.json` — fresh frame/property table,
  **43 characters + generic, 6,681 moves**, hash-pinned per character.
- `test/t8-universal-transfer.test.mjs` — standalone gate, 8/8.

## Fresh pre-done pull (Dec 31, hash-pinned, no scratch decomp)

- **Frame/property refresh pulled today**: pbruvoll/tekkendocs
  `data/wavuConvertedCsv` @ `5044abc80dc64f13bd4095c007b789ec89033f5a`
  (pushed 2026-12-31; data usable with credit to tekkendocs.com /
  rbnorway.org / wavu.wiki). 44 CSVs, 1,485,759 bytes, SHA-256 per file in
  the properties registry.
- **Correction to the held count**: the repo table
  `game/data/t8_frame_tables.json` is **41 characters / 6,411 rows**
  (its own loader says 41), not 43/6,676. The refresh adds **miary-zo (122)**
  and **roger-jr (131)** plus fahkumram +12, leo +2, steve +2, law +1 =
  **43 characters / 6,681 moves**, and adds the fields the old table lacked:
  damage, recovery, total frames, transitions, and property tags
  (homing 347, heat engager 221, heat smash 48, power crush 181,
  tornado 487, balcony break 1,528, floor break 284, wall crush 30,
  spike 344, low-crush js 1,080, high-crush cs 671, chip 890).
  Active frames are derived (total-startup-recovery+1) and labelled derived.
- **Toolchain pins re-checked today**: TKDataModLoader latest is still
  **v0.802** (2026-06-01); TekkenMovesetExtractor latest is **v1.0.35**
  (2026-08-03, newer than previously noted); CDDTreborn mapping repo
  unchanged since 2026-02-16. Pre-done systems stay **13/13 pinned**
  (PR #2257). No new legal complete extracted T8 pack exists to pull:
  moveset exports remain per-character community mods needing a readable
  owned PC install. **T8 content bytes stay 0/7 classes** (meshes, clips,
  arenas, audio, joint limits, IK, Niagara). Xbox copy encrypted; readable
  PC copy is the owner money-word door; nothing bought, no piracy, no
  credentials, no AES keys.

## Fill law (what "filled" means, honestly)

- **Exact** = held-bank clip ref only (t3/t7/t7throw/ur/doa/vf/...).
  A `t8:` ref is frame-only and counts **broken**, never exact.
- **GENERIC-INTERIM** = missing/broken row borrows an existing exact clip
  from the **same fighter** (matched by move class + terminal hit level),
  labelled, donor named. It never moves the exact count. Borrowing another
  fighter's clip as the attack is banned (wrong-move regression).
- **Missing with reason** = no same-fighter donor (e.g. a fighter with zero
  exact rows) or proposal base not owner-locked. Every such row carries a
  named class: `t8-clip-bytes-not-held`, `no-exact-clip-join`,
  `input-table-not-held` (Titan/Hollow), `canon-placeholder-not-authored`,
  `stub-shared-bank`, `proposal-base-not-owner-locked`.
- Receiver pairing per row: hit-reaction slots
  block/front/back/left/right/counter + crouch twins, air-juggle / down /
  wall-splat / floor-break situations where the frame data says so, order
  guard>air>down>wall>counter>back>side>front; throws paired
  attacker+receiver same frame with break input.

## Denominators

All-84 census recounts the board denominator exactly: 12 distinct-base picks
1,794 rows = 1,012 exact + 782 missing before fill. After fill: 582 of the
782 borrow a labelled same-fighter GENERIC-INTERIM donor; 200 stay missing
with reason (bf-kobra 98 + bf-tyneshia 102 — zero exact rows, MVLT row
locators held but no exact motbin clip join on main, so no donor exists and
borrowing another fighter's clip is banned). Exact never inflates.

| Fighter | Base | T8 slug | Rows | Exact b->a | Generic b->a | Missing b->a | Broken b->a | Frame-joined |
|---|---|---|---:|---:|---:|---:|---:|---:|
| rin | Jin Kazama | jin | 741 | 527->527 | 0->214 | 31->0 | 183->0 | 310 |
| byou | Wang Jinrei | - | 157 | 153->153 | 0->4 | 0->0 | 4->0 | 0 |
| tou | Paul Phoenix | paul | 578 | 379->379 | 0->199 | 36->0 | 163->0 | 266 |
| kai | Eddy Gordo | eddy | 941 | 575->575 | 0->366 | 206->0 | 160->0 | 300 |
| retsu | Bryan Fury | bryan | 739 | 513->513 | 0->226 | 0->0 | 226->0 | 424 |
| zen | Dural (VF5) — 3D base of Eleven/Twelve | - | 644 | 644->644 | 0->0 | 0->0 | 0->0 | 0 |
| gyou | Paul Phoenix | paul | 617 | 458->458 | 0->159 | 0->0 | 159->0 | 282 |
| pantera | King | king | 901 | 761->761 | 0->140 | 30->0 | 110->0 | 385 |
| demonio | Jin Kazama | jin | 718 | 537->537 | 0->181 | 115->0 | 66->0 | 275 |
| phantom | Yoshimitsu | yoshimitsu | 1019 | 715->715 | 0->304 | 113->0 | 191->0 | 547 |
| diablo | Heihachi | heihachi | 661 | 524->524 | 0->137 | 65->0 | 72->0 | 258 |
| skull | Bryan Fury | bryan | 688 | 535->535 | 0->153 | 93->0 | 60->0 | 376 |
| samura1 | Gun Jack | - | 914 | 654->654 | 0->260 | 54->0 | 206->0 | 0 |
| sakura | Xiaoyu | xiaoyu | 764 | 583->583 | 0->181 | 0->0 | 181->0 | 372 |
| zui | Steve Fox | steve | 495 | 287->287 | 0->208 | 33->0 | 175->0 | 222 |
| okashii-gyoza | Feng Wei | feng | 166 | 105->105 | 0->61 | 61->0 | 0->0 | 77 |
| kinpo | Asuka | asuka | 445 | 232->232 | 0->213 | 162->0 | 51->0 | 292 |
| waterfall | Josie | - | 257 | 219->219 | 0->38 | 30->0 | 8->0 | 0 |
| kingtyrant | Eddy Gordo | eddy | 920 | 555->555 | 0->365 | 205->0 | 160->0 | 297 |
| burger | Bob | bob | 481 | 365->365 | 0->116 | 58->0 | 58->0 | 316 |
| awapop | Nina | nina | 826 | 563->563 | 0->263 | 64->0 | 199->0 | 365 |
| scimitar | Shaheen | shaheen | 247 | 125->125 | 0->122 | 81->0 | 41->0 | 161 |
| purplerain | Lee | lee | 429 | 265->265 | 0->164 | 0->0 | 164->0 | 283 |
| nightwolf | Julia | - | 440 | 432->432 | 0->8 | 0->0 | 8->0 | 0 |
| dio | Akuma | - | 159 | 136->136 | 0->23 | 19->0 | 4->0 | 0 |
| cyborgx | Alisa | - | 514 | 284->284 | 0->230 | 34->0 | 196->0 | 0 |
| michiko | Katarina | - | 247 | 189->189 | 0->58 | 50->0 | 8->0 | 0 |
| star | Christie | eddy | 917 | 555->555 | 0->362 | 206->0 | 156->0 | 294 |
| torch | Anna | anna | 803 | 578->578 | 0->225 | 52->0 | 173->0 | 315 |
| bruno | Miguel | - | 254 | 219->219 | 0->35 | 27->0 | 8->0 | 0 |
| negativo | Negan | - | 191 | 183->183 | 0->8 | 0->0 | 8->0 | 0 |
| thor | Ganryu | - | 330 | 248->248 | 0->82 | 78->0 | 4->0 | 0 |
| yukihyo | Armor King | armor-king | 585 | 380->380 | 0->205 | 25->0 | 180->0 | 263 |
| slice | Dragunov | dragunov | 411 | 234->234 | 0->177 | 20->0 | 157->0 | 224 |
| docfrank | Bosconovitch | - | 380 | 368->368 | 0->12 | 5->0 | 7->0 | 0 |
| baek-master-white | Baek | - | 207 | 51->51 | 0->156 | 130->0 | 26->0 | 0 |
| mariposa-monarch | Zafina | zafina | 405 | 236->236 | 0->169 | 19->0 | 150->0 | 209 |
| dxmmii-patchwork | Mokujin | - | 170 | 146->146 | 0->24 | 0->0 | 24->0 | 0 |
| charger | Blanka (SF) — fighter replaced by CHARGER (owner 2026-10-20) | - | 203 | 201->201 | 0->2 | 0->0 | 2->0 | 0 |
| dorowani | Gon (Tekken 3) | - | 175 | 175->175 | 0->0 | 0->0 | 0->0 | 0 |
| chatur | True Ogre (Tekken 3) | - | 284 | 284->284 | 0->0 | 0->0 | 0->0 | 0 |
| pond | Raven (Tekken 7) | raven | 672 | 292->292 | 0->380 | 203->0 | 177->0 | 359 |
| ryusan | Lucky Chloe (Tekken 7) | - | 306 | 210->210 | 0->96 | 90->0 | 6->0 | 0 |
| tobi | Hwoarang (Tekken 3) | hwoarang | 729 | 514->514 | 0->215 | 0->0 | 215->0 | 442 |
| megami | Jun Kazama (Tekken Tag Tournament 2) | jun | 304 | 15->15 | 0->289 | 136->0 | 153->0 | 228 |
| menajerii | Roger Jr. (Tekken Tag Tournament 2) | roger-jr | 193 | 22->22 | 0->171 | 167->0 | 4->0 | 58 |
| kronos | Zangief + Golem (Urban Reign) | - | 900 | 887->887 | 0->13 | 0->0 | 13->0 | 0 |
| deathfang | Iori Yagami (KOF) | - | 98 | 98->98 | 0->0 | 0->0 | 0->0 | 0 |
| ryuji-rock | Ryuji Yamazaki (KOF) x The Rock | - | 129 | 122->122 | 0->7 | 0->0 | 7->0 | 0 |
| koreshi | Kakashi (Naruto) + Super Saiyan 4/5 + ninja | - | 1080 | 764->764 | 0->316 | 0->0 | 316->0 | 0 |
| rave | Lei Wulong | - | 835 | 792->792 | 0->43 | 39->0 | 4->0 | 0 |
| buffalo-bill | Law | - | 824 | 634->634 | 0->190 | 28->0 | 162->0 | 0 |
| vainabel | Bass Armstrong | - | 63 | 53->53 | 0->10 | 6->0 | 4->0 | 0 |
| cainelias | Undertaker | - | 46 | 36->36 | 0->10 | 5->0 | 5->0 | 0 |
| chordz | Lars | lars | 328 | 201->201 | 0->127 | 0->0 | 127->0 | 220 |
| gashadokuro | Kuma | kuma | 530 | 388->388 | 0->142 | 0->0 | 142->0 | 275 |
| aotsuki | Panda | panda | 530 | 388->388 | 0->142 | 0->0 | 142->0 | 258 |
| silvertongue | Lili | lili | 397 | 223->223 | 0->174 | 18->0 | 156->0 | 211 |
| bf-aaron-ruben | Craig Marduk | - | 210 | 81->81 | 0->129 | 129->0 | 0->0 | 0 |
| bannon | Jeffry McWild (Virtua Fighter 5) | - | 27 | 27->27 | 0->0 | 0->0 | 0->0 | 0 |
| bf-brutus | Fahkumram | fahkumram | 137 | 51->51 | 0->86 | 86->0 | 0->0 | 77 |
| bf-cipher | Leo Kliesen | leo | 167 | 86->86 | 0->81 | 81->0 | 0->0 | 80 |
| bf-cody | jin | - | 11 | 0->0 | 11->11 | 0->0 | 0->0 | 0 |
| bf-echo | xiaoyu | - | 11 | 0->0 | 11->11 | 0->0 | 0->0 | 0 |
| bf-edwin-kennedy | Kazuya Mishima | kazuya | 125 | 62->62 | 0->63 | 63->0 | 0->0 | 58 |
| bf-el-toro-de-oro | king | - | 29 | 29->29 | 0->0 | 0->0 | 0->0 | 0 |
| bf-finxsse | xiaoyu | - | 11 | 0->0 | 11->11 | 0->0 | 0->0 | 0 |
| bf-hall-nighter | king | - | 11 | 0->0 | 11->11 | 0->0 | 0->0 | 0 |
| bf-hollow | Unknown | - | 175 | 159->159 | 0->16 | 16->0 | 0->0 | 0 |
| bf-jager | bryan | - | 11 | 0->0 | 11->11 | 0->0 | 0->0 | 0 |
| bf-kobra | Bruce Irvin | - | 98 | 0->0 | 0->0 | 98->98 | 0->0 | 0 |
| bf-maime | Lidia Sobieska | lidia | 157 | 67->67 | 0->90 | 90->0 | 0->0 | 54 |
| bf-master-sensei | heihachi | - | 11 | 0->0 | 11->11 | 0->0 | 0->0 | 0 |
| bf-onyx | bryan | - | 11 | 0->0 | 11->11 | 0->0 | 0->0 | 0 |
| bf-pablo | king | - | 36 | 36->36 | 0->0 | 0->0 | 0->0 | 0 |
| bf-stan-combs | jin | - | 11 | 0->0 | 11->11 | 0->0 | 0->0 | 0 |
| bf-static | bryan | - | 11 | 0->0 | 11->11 | 0->0 | 0->0 | 0 |
| bf-stick-up | Forest Law | law | 102 | 102->102 | 0->0 | 0->0 | 0->0 | 27 |
| bf-tarzanian-devil | yoshimitsu | - | 11 | 0->0 | 11->11 | 0->0 | 0->0 | 0 |
| bf-titan | Jinpachi Mishima | - | 322 | 304->304 | 0->18 | 18->0 | 0->0 | 0 |
| bf-triple-xxx | Claudio Serafino | claudio | 98 | 44->44 | 0->54 | 54->0 | 0->0 | 51 |
| bf-tyneshia | Michelle Chang | - | 102 | 0->0 | 0->0 | 102->102 | 0->0 | 0 |
| bf-viper | Kazumi Mishima | - | 101 | 56->56 | 0->45 | 45->0 | 0->0 | 0 |
| bf-wreck-patterson | king | - | 11 | 0->0 | 11->11 | 0->0 | 0->0 | 0 |
| **TOTAL 84** | | | **30994** | **21916->21916** | **121->8878** | **3576->200** | **5381->0** | **9511** |
| **12 distinct-base picks (board denominator)** | | | **1794** | **1012->1012** | **0->582** | **782->200** | **0->0** | |


Board honesty: roster clean **20/84**, fully done **0/84**, fight list
**0/21**, arenas **0/51**, Ryusan exact **132/301** — none move on data
alone; in-engine every-input proof + owner eye still owed per fighter.

## Ranked next

1. Owner money word on readable PC T8 -> same-session extraction wave
   (AnimSequence clips for all 43 with the pinned 13/13 toolchain);
   `t8-clip-bytes-not-held` rows then join exact by command, gate recounts.
2. Wire `t8-universal-transfer.js` into fighter.js move resolution so
   GENERIC-INTERIM donors + receiver pairing drive play, with in-engine
   proof per fighter (needs checkout-run yes).
3. Owner locks left-open-seven bases (Echo=Azucena, Stan=Victor,
   Static=Reina, Wreck=Clive proposals already row-mapped separately);
   Onyx=Eliza wiring lands from its open PR.
4. Titan/Hollow input+name tables from TTT2 community movelists
   (pre-done), converting `input-table-not-held` rows to joinable rows.

— Muse Fringe
