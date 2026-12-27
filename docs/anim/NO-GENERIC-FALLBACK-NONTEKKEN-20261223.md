# Western Heart — kill generic fallbacks, non-T7-base lane

Date: 2026-12-23. Basis: `mhvnsnt/western-heart` main `5fb1647`
(gh API tree/text reads only; no repo code run, no PR). Tree: 64,760 paths.
Prior audits reused and re-verified against current index/roster where stated:
`docs/FIGHTER-AUDIT-NONTEKKEN-20261222.md`,
`docs/data-sweep/lane-b-urban-others.md`,
`docs/anim/BATCH1-BF-UR-ARCHITECTURE-2026-12-12.md`,
`docs/anim/VF5-DURAL-ANIM-GAP-20261023.md`.

Owner rule applied: fix ALL generic fallbacks, pulling whatever game each
character needs, decoded/modding-community data first, nothing from scratch
where community/extracted data exists, no invented move mapping.

## Denominators (never blended)

- Roster parsed from `game/js/roster-full.js`: **83 fighters** (+ custom slot;
  Madelyn test rig excluded from fighter denominators per owner 2026-12-22).
- This lane: **36 slots** = 25 `bf-*` + BANNON + 9 named non-Tekken
  (ZEN, CHARGER, KRONOS, DEATHFANG, CORNERSTONE, KORESHI, VAIN ABEL,
  CAIN ELIAS, KEVIN) + 1 custom-fighter slot.
- Adjacent guest-origin (reported, not in lane denominator): DIO, N3GΔTIV0,
  DOROWANI.
- **Own playable anim bank bound: 0/36.** Definition: index `anim_bank`
  naming the fighter's own source AND a matching pack under
  `game/assets/anim/` (dirs held: `t7` 3,092 files, `t3` 2,095, `t8` 13,
  `dw` 13, `oss` 15, `made` 10, `doa6` 4, `ur-general-*` 12 — no `ur-char*`,
  no `vf5/dural`, no `wrestling`, no `defjam` pack).
  - `bf-*` 0/25, BANNON 0/1, VAIN ABEL 0/1: no `anim_bank` at all in index.
  - CHARGER/DEATHFANG/KRONOS/CORNERSTONE/KORESHI/CAIN/KEVIN 0/7: donor
    `t3_source` only (bryan/heihachi/king/hwoarang).
  - ZEN: index says `anim_bank: dural` but no Dural pack exists in tree —
    a label, not a bank. 0/1.
  - Custom: explicit jin fallback in code (below). 0/1.
- Stub movesets (≤60 moves or ≤13 inputs, index): **28/35** lane fighters
  (25 bf + BANNON 27 + VAIN ABEL 63/61 borderline + CAIN 46), KEVIN
  input-starved 207/13. ZEN 644/304, KORESHI 1080/351, KRONOS 900/88 are
  large files on donor motion — size ≠ own source.

## What "generic fallback" means here (the slots to kill)

Per fighter, these slots must resolve to the fighter's OWN source clip, or be
named missing — never silently to CMU guard (`game/data/stances/cmu-guard.json`,
the only stance file held), a T3/T7 proxy bank, the jin bank, or the anonymous
UR general pool:

`stance/idle, walkF, walkB, sidestepL/R, crouch, crouchHold, block,
hit (high/mid/low), launch, KO, getup, grab/throw entry, light, medium,
heavy, grapple/pin/submission poses (wrestling identity), intro/win (SHOW)`.

Current generic paths evidenced:
1. bf-*: T3 proxy bank per fighter (king×8, bryan×5, jin×4, xiaoyu×4,
   yoshimitsu×3, heihachi×2 across 26 bf index files incl. dup `bf-bannon`)
   for stance/locomotion/reactions; attack `anim_ref: ur:ur-charNNN:ur_mNNN`
   named in files (verified in `bf-titan.json`) but no per-donor UR pack in
   `game/assets/anim/` to play it from.
2. Custom fighter: `game/js/custom-fighter.js` — without a custom moveset,
   `moveset: 'jin'`, `movesetFallback: 'jin'`; with one, moveset key is
   `custom:<baseTemplate>` but comment states animation bank still rides the
   jin fallback until assembler wiring lands. Editor default baseTemplate is
   `demonio` (`game/js/moveset-editor.js`) — also a donor, not own.
3. ZEN/VAIN ABEL: missing stance/walkFwd/light clips in both gates
   (showcase audit) — they fall through to generic/procedural.
4. Wrestling systems (8/8 wired) play fighter's own `crouchHold`/`grab`
   slots + IK — correct design, but bf fighters have no own clips in those
   slots, so systems express proxy motion.

## Held data inventory (in-repo, verified in tree/index)

| Pool | Held | Wired to lane fighter | Gap |
|---|---|---|---|
| Urban Reign native banks | 31/72 chars `pmotNNN.ppk`, 1,151 motions (`ur-native-index.json`); 41/72 proxy (no per-char bank); 31 `ur-charNNN.json` records; 72 `street-reign/charNNN.glb` models | 26 bf files bound to 26 donors, 944 roster motions, 434 motdat-name-proven (46.0%), 318 inputs wired | **669 roster motions unmapped**; 510 unproven; no per-donor pack in `game/assets/anim/` |
| UR general pools | `ur-general-normal` 342 + `ur-general-30frame` 373 + `ur-general-weapon` ~114 clips, packed | 0 per-fighter (anonymous shared pool) | Must NOT bind by clip name to a bf fighter — wrong-motion shortcut (Batch1 doc). Use only for truly generic system slots (weapon pickup etc.), labelled shared |
| UR unused native donors | char004 (27), char005 (37), char070 (34), char071 (29), char072 (29) = 156 motions | 0 | Candidates for CAIN (Glen Kluger?) / KRONOS (Golem?) identification — identity unproven, do not assign by guess |
| DOA6 bank | 12,816 clips, 32 fighters, stance verified 18/32 (`game/assets/anim/doa6/INDEX.json`); Bass 606 clips, stance **unverified** | 0 (VAIN ABEL has no bank) | Number→move mapping does not exist; only stance clips mapped in pack |
| DOA movelists | 6 files / 130 moves (bass 22) + `banks/doa.json` 146 rows | VAIN ABEL file 63/61 authored, no bank | Rows without motion |
| VF movelists | 9 files / 984 moves; only `vf-leifei` 812/415 real (lei bank); jeffry 25, wolf 21, elblaze 28 stubs; `banks/vf.json` 48, `vf5.json` 96 rows | 0 | VF5 motion never converted; models only |
| Dural (VF5) | `moveset-library/movesets-v2/vf-dural.json` + clip zips (`IA_vf5fs_dural.zip.part00-03`, dural tool zips) | 0 — ZEN bank unmapped | Motion format RE + conversion owed; zips are unconverted source, not a pack |
| No Mercy wrestling | `banks/wrestling.json` 4,409 moves, input_lp converted 4,153 / null 256 | Library only; 0 bf fighters assigned a repertoire | Per-wrestler assignment + semantics; 42 identities unmapped (owner) |
| WMXIX | `banks/wmxix.json` 169 clips on Tekken throw inputs | Library only | Clip names/semantics open; slot→WH assignment pending (owner) |
| King of Colosseum II | `raw/king-of-colosseum-2/` 39,467 paths (JP ISO extracted + EN/hybrid ISO parts) | 0 | Deepest wrestling source held, zero decode/wiring — pull target for bf grapple/pin/sub repertoires |
| Def Jam FFNY | In WH tree: parts only — 3,409 paths under `parts-converted/defjam` (1,218 POINTS GLBs, geometry_pending), catalog 2,624; motion extraction lives in `wrestling-game` teardown (759 motion files, per lane-B sweep) | 0 fighters/moves | Motion converter + assignment entirely open |
| Fire Pro | Docs/spec only in WH (`pull.json`: spec-only, no game files); F3 Priority Attacks landed, extended to 28 fighters | F3 1/13 transfers | F1/F2/F4–F13 queued; formulas BLOCKED-ON-FILES (DLL + saves) |
| SF/KOF/SCVI rows | SF 12 files/406, SCVI 22 files/5,360, iori 196, ryuji 127, blanka 199, zangief 217, hugo 130 | Partial (see named fighters) | Rows > wired sets; no source anim banks |
| Owner motion bank / CMU | `owner-motion-bank` 76 files; CMU BVH 17 fighting clips + `cmu-guard.json` | Generic stance fallback | This IS the generic fallback to retire per-fighter, keep only as last-resort labelled |

## Per-fighter wiring plan

### A. bf-* Urban Reign (25) — own bank exists, unmapped

Every bf fighter already has a named UR donor bank held. The work is
classification + pack bake + input mapping, NOT a new pull. Per fighter:
donor motions / motdat-proven / inputs wired / unmapped (lane-B table,
index-verified inputs):

| Fighter | Donor | Motions | Proven | Wired | Unmapped |
|---|---|---:|---:|---:|---:|
| AARON RUBEN | ur-char002 | 56 | 27 | 11 | 45 |
| BRUTUS | ur-char032 | 39 | 27 | 11 | 28 |
| CIPHER | ur-char045 | 21 | 7 | 11 | 10 |
| CODY | ur-char022 | 31 | 21 | 11 | 20 |
| ECHO | ur-char046 | 21 | 8 | 11 | 10 |
| EDWIN KENNEDY | ur-char061 | 55 | 4 | 11 | 44 |
| EL TORO DE ORO | ur-char030 | 43 | 25 | 29 | 32 |
| FINXSSE | ur-char060 | 34 | 4 | 11 | 23 |
| HALL NIGHTER | ur-char058 | 35 | 25 | 11 | 24 |
| HOLLOW | ur-char063 | 34 | 4 | 11 | 23 |
| JAGER | ur-char044 | 31 | 5 | 11 | 20 |
| KOBRA | ur-char043 | 35 | 11 | 11 | 24 |
| MAIME | ur-char020 | 31 | 21 | 11 | 20 |
| MASTER SENSEI | ur-char016 | 47 | 33 | 11 | 36 |
| ONYX | ur-char056 | 23 | 11 | 11 | 12 |
| PABLO | ur-char003 | 56 | 27 | 36 | 45 |
| STAN COMBS | ur-char055 | 39 | 15 | 11 | 28 |
| STATIC | ur-char054 | 40 | 8 | 11 | 29 |
| STICK-UP | ur-char059 | 35 | 5 | 11 | 24 |
| TARZANIAN DEVIL | ur-char041 | 44 | 38 | 11 | 33 |
| TITAN | ur-char001 | 56 | 27 | 11 | 45 |
| TRIPLE XXX | ur-char062 | 23 | 5 | 11 | 12 |
| TYNESHIA | ur-char057 | 34 | 20 | 11 | 23 |
| VIPER | ur-char021 | 38 | 31 | 11 | 27 |
| WRECK PATTERSON | ur-char031 | 43 | 25 | 11 | 32 |

Totals: 944 motions, 434 proven, 318 inputs, **669 unmapped**.
(BANNON dup `bf-bannon` ur-char042: 51/41/11/40, counted separately.)

Concrete sequence (one shared pipeline, 25 fighters):
1. **Bake per-donor packs**: convert each `pmotNNN.ppk` donor bank to
   `game/assets/anim/ur-charNNN/{skeleton.json,rows.pack.json,clips.json}`
   with existing UR tools (general pools prove the converter path). Pin pack
   identity by `bank: pmotNNN.ppk`, never clip name alone.
2. **Bind own bank**: index `anim_bank: ur-charNNN` per bf fighter; retire
   T3 proxy (`tekken_base` king/bryan/jin/xiaoyu/yoshimitsu/heihachi) from
   stance/locomotion/reaction slots. Donor `Idle` clip (embedded in
   street-reign GLBs per Batch1 doc) → stance slot first — kills CMU/proxy
   stance for 25/25 in one step if Idle verifies per donor.
3. **motdat name-proof pass** on 510 unproven roster motions, worst first:
   EDWIN KENNEDY 4/55, HOLLOW 4/34, FINXSSE 4/34, JAGER 5/31, STICK-UP 5/35,
   TRIPLE XXX 5/23, CIPHER 7/21, ECHO 8/21, STATIC 8/40. Classify by motdat
   name prefix (strike/throw/weapon/ground/reaction) — proven names only;
   unproven clips stay unmapped, never guessed.
4. **Input-map 669** proven motions onto full notation set (standing/crouch/
   WS/BT/ground/grapple positions from moveset-editor resolver list), each
   move carrying `anim_ref: ur:ur-charNNN:ur_mNNN` + donor_move name.
   Target: every bf fighter ≥ donor motion count inputs, 0 proxy slots.
5. **Wrestling identity layer** (UR is brawler, not grapple/pin/sub):
   assign per-fighter grapple/pin/submission repertoire from held wrestling
   pools by archetype — No Mercy 4,409 (named moves, slot eligibility in
   bank rows) + WMXIX 169 + KOC2 decode (below). Luchadors (EL TORO, PABLO,
   TARZANIAN DEVIL, TRIPLE XXX) ← aerial/lucha slots; power (TITAN, BRUTUS,
   HALL NIGHTER, WRECK PATTERSON, ONYX) ← power grapple; technical
   (AARON RUBEN, MAIME, MASTER SENSEI) ← chain/submission; speed (CIPHER,
   ECHO, STICK-UP, VIPER, FINXSSE) ← strike/aerial. Assignment is owner
   canon call per fighter — plan proposes, owner approves, then wire.
6. **VF-base conflicts** (canon ≠ UR donor): FINXSSE canon Lei-Fei —
   `vf-leifei` 812/415 held is the one real VF set; owner call: UR char060
   vs Lei-Fei rows on lei bank. EL TORO canon Wolf (21-move stub), PABLO
   canon El Blaze (28 stub): UR donor is deeper; keep UR, VF rows as
   signature reference only. MASTER SENSEI: owner already assigned some
   Leroy moves (Tekken lane) — reconcile with ur-char016, do not double-wire.

### B. BANNON (1)
Roster moveset `bannon` 27/27 (Jeffry list), model `bf-bannon`, no bank.
Held: `vf-jeffry` 25/25 rows, dup `bf-bannon` UR ur-char042 51 motions/41
proven. Plan: owner call Jeffry-VF vs UR-char042 as base (UR is deeper and
already donor-bound in dup file); wire winner as own bank, other as signature
reference; add katana/weapon slots from UR weapon pool labelled shared or
own-bank weapon motions if proven in pmot042; grapple/pin/sub from wrestling
pools (power wrestler). Fix null-bank either way — BANNON must never resolve
to generic.

### C. ZEN / Dural (1)
Held: `zen` 644/304 rows (Heihachi-derived interim kit, tagged), Dural
source zips unconverted, VF5 models only. Missing stance/walkFwd/light.
Plan (pull required): VF5 motion format RE from modding community tools
(Dural zip tools held: MikuMikuLibrary/Noesis/PyFArc references in
`moveset-library/clips/dural/`) → convert Dural set to
`game/assets/anim/vf5/dural/` pack → bind `bankIdFor('zen')=dural` for
stance/locomotion/reactions first, then strikes. Twelve moves
(N.D.L./A.X.E./D.R.A./X.FLAT + X.COPY super) are separate 2D→3D conversion,
never blended into Dural base. Interim: label Heihachi kit interim in index
(`anim_bank: dural` is false advertising until pack lands — change to
`dural-pending` or bind actual interim bank name honestly).

### D. VAIN ABEL / DOA Bass (1)
Held: 63/61 authored rows, `doa-bass` 22 rows, DOA6 Bass 606 numbered clips
(stance unverified), DOA4 models (motion encrypted). Plan: identify Bass
stance/idle in DOA6 pack by loop/root-motion verification (same method that
verified 18/32) → bind stance/walk/light own slots; then number→move
mapping pass for Bass 606 clips against DOA movelist names (community DOA6
move data) → map holds/counters/grapples. If Bass stance cannot verify,
pull DOA5LR Bass motion from modding community (decoded) rather than guess
a numbered clip. DOA4 AFS decryption is the long route, not first.

### E. Named donor-riding fighters (7)
- CHARGER (Blanka): 203/203 rows on bryan. Held `blanka` 199, `sf-blanka`
  37. Pull: SF6/SFV Blanka decoded motion (modding community) → own pack;
  electric/roll signatures first. Rig twist is model fix, separate.
- DEATHFANG (Iori): 98/101 ×2 forms on heihachi; held `iori` 196/196.
  Wire full iori rows both forms; pull KOF XV Iori motion (community
  extract) → own bank; werewolf beast set must be distinct (lunge/maul/
  bite) — source from held wrestling/creature pools or KOC2, owner-approved,
  not same-count clone.
- CORNERSTONE (Yamazaki+Rock): 129/129 on king; held `ryuji` 127. Pull
  KOF XV Yamazaki motion + WWE game Rock motion (2K community extract;
  teardown Rock anims referenced in canon but not in index) → split bank:
  Yamazaki stance/strikes, Rock grapple/finishers (Rock Bottom, People's
  Elbow, Sharpshooter as own slots).
- KRONOS (Zangief+Golem): 900/88 inflated on king; held `zangief` 217,
  `sf-zangief` 36, `hugo` 130. Identify Golem among UR 72 (unused native
  donors char004/005/070/071/072 first) → UR Golem bank; pull SF6 Zangief
  motion for SPD/lariat identity; de-duplicate 900/88 to real inputs.
- KORESHI (Kakashi): 1080/351 on heihachi, no source file. Pull: Naruto
  Ultimate Ninja Storm Kakashi decoded motion (community) → own bank;
  shadow-clone/Chidori as signature slots. Largest count, least source —
  do not present as complete until source lands.
- CAIN ELIAS (Undertaker/Kluger): 46/46 on king. Identify Glen Kluger in
  UR 72 (unused donors first); pull WWE 2K Undertaker motion for Tombstone/
  Last Ride signatures. Owner canon call which is base.
- KEVIN (Baek): 207/13 on hwoarang — wiring gap, not source gap. Re-notate
  207 rows onto full input set from held `baek` 51 + T7/T8 Baek/Hwoarang
  frame data (Tekken lane overlap); own stance from Baek source, not CMU.

### F. Custom fighter jin fallback (1 slot, every created fighter)
Plan: kill jin default in three steps.
1. No custom moveset → base = player's chosen creation-suite archetype/
   template style mapped to a held source bank by style (wrestling archetypes
   → assigned No Mercy/WMXIX/KOC2 repertoire; striker → UR donor pool
   assignment), never jin. Template bodies: 9 templates held.
2. With custom moveset → assembler must bind per-slot library move clips
   (moveset-library banks: wrestling 4,409 / doa 146 / vf5 96 / wmxix 169 /
   dw 165 rows with anim_refs) into fight, replacing `movesetFallback:'jin'`
   and editor `baseTemplate:'demonio'` default with the fighter's own
   assembled bank manifest.
3. Generic slots for custom (stance/walk/reactions) → chosen style's source
   stance clip, labelled; CMU guard only if player picks nothing, labelled
   generic in UI.
Fire Pro Move Craft pattern (held spec) is the builder model; Fire Pro
F5 position slots + F1 CPU logic are the systems layer — both queued,
DLL-blocked for real values, WH tuning labelled as tuning.

### G. Wrestling / FirePro / DefJam / DOA systems pools
- No Mercy 4,409 + WMXIX 169: assign repertoires per bf/BANNON/CAIN/
  CORNERSTONE (above); finish 42 identity mapping (owner) + WMXIX clip
  semantics so assignment is by named move, not MK-#### number.
- KOC2 raw 39,467 paths: decode lane — deepest grapple/pin/sub source held;
  extract motion + move names, build `banks/koc2.json` in moveset-library
  schema, then assign. This is the pull that makes bf wrestling identity
  real without inventing moves.
- Def Jam: motion converter for wrestling-game teardown 759 motion files +
  fighter assignment (owner); WH parts geometry_pending is creation-suite,
  separate from motion. Until converter lands, Def Jam contributes 0 —
  do not claim it in denominators.
- Fire Pro: F3 done (28 fighters); next F5 position slots (feeds bf/custom
  grapple positions), F1 CPU phase tables; real values blocked on
  `Assembly-CSharp.dll` + saves from owner PC — owner-owed file pull.
- DOA: Bass first (VAIN ABEL), then Tina/Ayane/Kasumi/Hayabusa/JannLee
  movelist fighters if owner wants DOA roster slots; DOA6 stance 18/32
  verified is the method template.

### H. Guest-adjacent (3, for completeness)
DIO: own `dio` 159/122 + `sf-akuma` 168 held, roster wires heihachi —
wire own file, pull SF6 Akuma motion. N3GΔTIV0: own `negativo` 191/131
held, roster wires bryan — wire own file/bank. DOROWANI: gon bank bound,
175/93 — closest to source-true; crush/ankle only.

## Gaps needing pull (owner/community, in priority order)

1. **UR motdat proof + pack bake** (held data, no pull): unlocks 25 bf +
   BANNON. Biggest single unlock, 669 motions.
2. **VF5 Dural motion conversion** (community tools held as zips): ZEN stance.
3. **DOA6 Bass stance ID / DOA5LR Bass pull**: VAIN ABEL basic slots.
4. **KOC2 decode** (raw held in-repo): wrestling repertoires for 26.
5. **SF6 Blanka/Zangief/Akuma, KOF XV Iori/Yamazaki, Naruto Storm Kakashi,
   WWE 2K Undertaker/Rock decoded motion** (modding community): 6 named.
6. **Def Jam motion converter** (extraction held in wrestling-game): new pool.
7. **Fire Pro DLL + saves** (owner PC): real F1/F2/F5 values.
8. **Owner canon calls**: FINXSSE Lei-Fei vs UR; BANNON Jeffry vs UR;
   CAIN Kluger vs Undertaker; bf wrestling repertoire assignments;
   No Mercy 42 identities; WMXIX slot assignment.

## Honest state

Own-bank bound today: **0/36 lane slots**. Held-but-unwired is the story:
944 UR motions (669 unmapped), 606 DOA6 Bass clips, 4,409 No Mercy moves,
169 WMXIX clips, 39,467 KOC2 raw paths, Dural zips — all in repo, none
bound as a lane fighter's own generic slots. No fighter in this lane needs
a from-scratch moveset; every one needs classification, conversion, or a
named community pull above. Generic/CMU/jin/proxy slots remain live until
each bind lands and is gate-proven per fighter.

— Muse Cape
