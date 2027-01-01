# Western Heart showcase/audit — Lane B: non-Tekken fighters + wrestling systems

**Basis:** `mhvnsnt/western-heart` main `bdd7f04` (API/text reads only, no repo code run/checkout; PR #1982 untouched), `roster-parsed.json` (84 fighters), `game/assets/movesets/index.json` extract (192 moveset files), `game/js/roster-full.js` + `attires.js` extracts, roster dynamic gate extract, board/CANON/ROSTER extracts in this dir; API reads of `mhvnsnt/wrestling-game`, `mhvnsnt/game-reverse-engineering`, `mhvnsnt/teardown-fire-pro`. Move counts below are index `moves / inputs` for the roster-wired moveset key unless stated. "Bank" = index `anim_bank`/`t3_source` (donor actually bound), not the canon source called for.

## Denominators (no blended %)

- **Core non-Tekken lane: 36/84 fighters** = 9 named-source fighters (incl. BANNON) + KEVIN + MADELYN test rig + 25 `bf-*` wrestling originals.
- **Guest-origin adjacent: +3/84** (DIO/Akuma, N3GΔTIV0/Negan, DOROWANI/Gon — non-Tekken characters, but delivered through Tekken guest slots/banks). Lane total with guests: **39/84**.
- Moveset denominator excludes MADELYN (owner Dec 22: morph/bone/joint/key test rig, `testRig:true`, no moveset): **35 core / 38 with guests**.
- Selectable: **84/84** roster-wide (board). Dynamic-gate clean in this lane (10 Hz gate extract): **3/35 core** (DEATHFANG, CORNERSTONE, KRONOS); `bf-*` **0/25 clean**. Board 60 Hz update: missing-clip fighters roster-wide 12/83, of which lane members are ZEN + VAIN ABEL (stance/walkFwd/light).
- Stub definition used here: ≤60 index moves, or ≤13 inputs. By that: **28/35 core moveset fighters are stubs** (25 `bf-*` + BANNON + VAIN ABEL + CAIN ELIAS), plus KEVIN input-starved (207 moves / 13 inputs).

## Named non-Tekken fighters (11 incl. test rig)

| Fighter | Source called for (canon) | Held / wired | Moves (wired key) | Model / bank | Missing / stubbed |
|---|---|---|---|---|---|
| ZEN `zen` | Eleven/Twelve (SF, shapeshift mimicry) → Dural (VF5) 3D stand-in → own canon moves; NOT Julia/Heihachi (owner 2026-10-24) | `zen` moveset file held, transform ladder wired in roster (tentacle/oversoul, same `zen` key); own Tripo spirit body attire1 + spirit form + legacy `zen-body` attire2 | 644 / 304, bank `dural` in index | model `zen`; **bank intentionally unmapped** — Dural/VF5 motion not in public repo, no substitution | **Missing stance/walkFwd/light clips** (both gates); mimicry (copy-opponent) system not evidenced — file size ≠ wired Dural bank |
| CHARGER `charger` | Blanka (SF), replaced by CHARGER (owner 2026-10-20), Ice Monster | `charger` + `charger-attire2` (199/199) + held `blanka` 199/199, `sf-blanka` 37/37 | 203 / 203, donor `bryan` | model `charger`, attire ladder 2; no Blanka anim bank | Electric/roll identity rides Bryan donor bank; worst lane rig: shin twist ~97–99°, toes backward, handcuff, crush 4.7–6.1% (model problem per WORKLOG, not retarget) |
| DEATHFANG `deathfang` | Iori Yagami (KOF) moves/stance/anims in BOTH human + werewolf forms | `deathfang` + `deathfang-werewolf` (98/101 each), attires human/werewolf; separate held `iori` 196/196 | 98 / 101, donor `heihachi` | model `deathfang`; no Iori/KOF bank | Wired file is ~half the held Iori file (98 vs 196); werewolf beast moves (lunge/maul/bite/moonclaw) not evidenced as distinct set — same counts both forms. Gate-clean |
| VAIN ABEL `vainabel` | Bass Armstrong (DOA) | `vainabel` file; held `doa-bass` 22/22 + 5 other DOA files (130 moves total) | 60 / 60, no donor/bank in index | model `vainabel`, 3 attires (Tripo default/masked); **no bank bound** | **Stub + missing stance/walkFwd/light**; DOA grapple identity (holds/counters) not wired — 60 authored rows, no source motion |
| BANNON `bannon` | Jeffry McWild (VF5) moveset base; Ashlane/Brutal Fist canon, katana, power wrestler | `bannon` file; held `vf-jeffry` 25/25; duplicate stub `bf-bannon` 11/11 (king donor) also in index | 27 / 27, no bank | model `bf-bannon`, **no attire ladder**; stance captured eye-clean, dynamic FAIL L ankle 53° | **Stub**: 27 moves is a VF move list, not a wrestling moveset (no grapple/pin/submission identity per-fighter); BOARD batch-1 "Bannon bank fix" still the named fix |
| CAIN ELIAS `cainelias` | Undertaker (WWE); moveset called: Glen Kluger (Urban Reign) or un-remade Tekken char; Last Ride + Tombstone signatures | `cainelias` file, Tripo biker/fight-gear attires wired | 46 / 46, donor `king` | model `cain-elias`, attire ladder 2; King bank only | **Stub**: neither Urban Reign Kluger set nor WWE teardown Tombstone/Last Ride evidenced in index; crush 5.2–7.5%. Canon itself says "moveset pick owned by moveset lane" — still open |
| CORNERSTONE `ryuji-rock` | Ryuji Yamazaki (KOF: stance/taunts/tongue/Serpent Slash etc.) + The Rock (Rock Bottom from King + WWE All Stars + WWE teardown Rock anims, People's Elbow, Sharpshooter) | `ryuji-rock` file; held `ryuji` 127/127 separate | 129 / 129, donor `king` | model `ryuji-rock` (owner Tripo, re-keyed ladder); King bank | KOF half present as rows; **WWE All Stars / teardown Rock animations not evidenced** in index (single king donor); People's Elbow/Sharpshooter not separately banked. Gate-clean |
| KRONOS `kronos` | Zangief (SF) + Golem (Urban Reign), Titan Cyclone | `kronos` + `kronos-attire2` 2600/88; held `zangief` 217/217, `sf-zangief` 36/36, `hugo` 130/130 | 900 / 88, donor `king` | model `kronos`, attire ladder; King bank | Count inflated vs inputs (900 rows / 88 inputs = variants/duplication, attire2 2600/88 worse); Urban Reign Golem motion not decoded (`street-reign` index file: 5/5, PPK/.gyu banks not decoded). Gate-clean |
| KORESHI `koreshi` | Kakashi (Naruto) + Super Saiyan + ninja | `koreshi` file only; no Kakashi/Naruto source file in index | 1080 / 351, donor `heihachi` | model `koreshi` + unrigged Tripo source attire; Heihachi bank | Largest lane count, least source: Heihachi donor rows relabelled; no shadow-clone/Chidori source bank evidenced; crush 3.8–4.6% |
| KEVIN `baek-master-white` | Original (fighter IS Kevin; Baek model = A2 attire, Master's White parked) on Baek taekwondo | `kevin` file + `baek-master-white` 207/13 + `baek` 51/51 held | 207 / **13 inputs**, donor `hwoarang` | model `kevin-tripo`, ladder present; Hwoarang bank | Input-starved: 207 rows reachable through 13 inputs; R ankle 72° fail. Not a source gap — a wiring/notation gap |
| MADELYN `madelyn` | None — morph/bone/joint/key **test rig** (owner Dec 22) | model key only, `testRig:true`, no base/moveset/title, no attire ladder | — / — (excluded) | model `madelyn` | Not a blocker by owner ruling; keep out of moveset/clean denominators, keep selectable count honest (84 incl. rig, 83 fighters) |

## Guest-origin adjacent (3)

| Fighter | Source | Wired key vs held own file | Gap |
|---|---|---|---|
| DIO `dio` | Akuma (SF via T7) | roster wires `heihachi` (661-move file shared); own `dio` 159/122 + `sf-akuma` 168/119 held unwired | Akuma identity (hadou/Raging Demon) not the wired set; crush 7.0–8.3% |
| N3GΔTIV0 `negativo` | Negan (TWD via T7) | roster wires `bryan`; own `negativo` 191/131 held; board 60 Hz: now clean via own T7 bank bind | Moveset key still Bryan in roster extract — verify bank bind vs key; attire2 parked awaiting rig |
| DOROWANI `dorowani` | Gon (T3 guest) | `dorowani` 175/93, bank `gon` (divmot19, 369 rows/157 attacks stated) | Closest to source-true in lane; crush + L ankle 52° only |

## `bf-*` wrestling originals (25/25 stubbed)

All 25: **11 moves / 11 inputs, ~7.7 KB each, no `anim_bank`, no attire ladder** (single model key = fighter id), donor-bound only (king ×8, bryan ×5, xiaoyu ×4, jin ×4, yoshimitsu ×3, heihachi ×2 across 26 `bf-*` index files incl. duplicate `bf-bannon`). BOARD 2026-12-12 already names this: "Batch 1 is 25 bf-* donor-bound + Bannon bank fix" — execution blocked then on owner approval to process checkout; no evidence in extracts that batch 1 landed. Dynamic gate: **0/25 clean** — recurring knee-backward/toes-backward/ankle-twist families (donor bank on original rigs), worst ECHO/FINXSSE (knee 144°), HALL NIGHTER (shin −157°/−168°), STICK-UP (shin 143°).

Per-fighter (archetype = source called for; donor = index `tekken_base`):

| Fighter | Archetype / canon source | Donor | Gate headline |
|---|---|---|---|
| AARON RUBEN | Technical Grappler / Ring General | king | knee-back 64°, toes-back |
| BRUTUS | Juggernaut / Pure Power | king | shin 47°, ankle 52° |
| CIPHER | Speed / Agility | xiaoyu | ankle 51–54°, shin −46° |
| CODY | Brawler / Interference | jin | knee-back 50°, crush 4.6% |
| ECHO | Psychological / Aerial | xiaoyu | knee-back 144°, crush 5.8% |
| EDWIN KENNEDY | Corporate Power / Calculated Brutality | heihachi | ankle 51–52° (mildest) |
| EL TORO DE ORO | Luchador/Power; Ashlane canon, VF5 base **Wolf Hawkfield** (technical), Golden Goring | king (canon Wolf ≠ wired donor) | knee-back 64°, toes −1.00 |
| FINXSSE | Power+speed hybrid; Ashlane canon, VF5 base **Lei-Fei**, Chainsnatcher/Getbackk | xiaoyu (canon Lei-Fei ≠ donor; held `vf-leifei` 812/415 is the one real VF bank) | knee-back 144° |
| HALL NIGHTER | Power Brawler / Endurance | king | shin −157°/−168° |
| HOLLOW | Phantom / Psychological | yoshimitsu | knee-back 58°, crush 5.6% |
| JAGER | Predator / Hunter | bryan | ankle 50°, crush 4.2% |
| KOBRA | Street Fighter / Chaos | bryan | crush only (2.6–2.8%) |
| MAIME | Technical Striking / Speed | jin | ankle 51–57° |
| MASTER SENSEI | Martial Arts Master / Precision | heihachi | knee-back 69°, toes −0.99 |
| ONYX | Power Brawler | bryan | crush 6.7%, knee-back 59° |
| PABLO | Mythic Power/Bull Rush; Ashlane canon, VF5 base **El Blaze**, 3 models (Minotaur/Black Reign/Golden Bull) | king (canon El Blaze ≠ donor; held `vf-elblaze` 28/28) | shin 77°, ankle 51–55° |
| STAN COMBS | Corporate Architect / Dirty Fighter | jin | knee-back 50°, toes −1.00 |
| STATIC | Electric Striker / Speed Brawler | bryan | ankle 58°, shin 45–46° |
| STICK-UP | Speed / Agility | xiaoyu | shin 143°/93°, ankle 74° |
| TARZANIAN DEVIL | Lucha libre / hardcore hybrid | yoshimitsu | crush 6.7%, shin −125° |
| TITAN | Colossus / Immovable | king | knee-back 64°, crush 4.1% |
| TRIPLE XXX | Showman / High-Flying | yoshimitsu | shin −104°, knee-back 58° |
| TYNESHIA | Street Queen / Technical Brawler | jin | ankle 54–63° |
| VIPER | Assassin / Precision Striker | bryan | crush only (3.1–3.2%) |
| WRECK PATTERSON | Wrecking Machine / Demolition | king | knee-back 64°, toes −0.97 |

Showcase read: these 25 are **selectable originals with placeholder 11-move donor sets**, not wrestling movesets — no per-fighter grapple classes, signatures/finishers, pin/submission identity, or attire ladders evidenced. The 4 Ashlane-canon fighters (BANNON/EL TORO/PABLO/FINXSSE) additionally have named VF5 technical bases that the wired donors contradict (only BANNON's Jeffry matches, at 27 moves).

## Held source pools not wired to any WH fighter (index)

- VF: 9 files / 984 moves — but 8/9 are stubs (14–28 moves: akira, brad, elblaze, goh, jeffry, kage, sarah, wolf); only `vf-leifei` 812/415 with `lei` bank is a real set. VF5 model extraction also flagged in roster-integrate MAP: 19 fighters, `.farc` needs 3ds Max chrrox, not Linux-feasible.
- DOA: 6 files / 130 moves (18–26 each) — move lists only, no banks. VAIN ABEL is the sole DOA-sourced roster fighter.
- SF: 12 files / 406 moves (cammy/chunli/dhalsim/sagat 10 each = Akuma-pattern translations). SCVI: 22 files / 5,360 moves, zero WH assignment. KOF-adjacent held: `iori` 196, `ryuji` 127, `raiden` 114 — each larger/cleaner than its wired WH counterpart.

## Wrestling systems gaps

Board item 4 claims **8/8 = 100%** (paired grapples, pin 1-2-3 + kickout, submission/tap, rope break, cover/lock poses, WRESTLING menu entry, ring-out 10-count, announcer 8/8 recorded). Honest limits on that denominator:

1. **Proof type:** systems proof is a render (API route), explicitly *not* an in-engine capture; owner device playtest/visual verdict still owed. 8/8 wired ≠ 8/8 fight-proven.
2. **Generic, not per-fighter:** systems ride held paired throw clips + own clip slots (`crouchHold`/`grab`) with IK targets. The 26 wrestling-identity fighters (25 `bf-*` + BANNON) have 11–27-move stubs, so there is no per-wrestler grapple/pin/submission repertoire for the systems to express.
3. **Fire Pro layer 0/13 wired** (`teardown-fire-pro` WIRING-PLAN F1–F13, verified 2026-10-30, nothing ALREADY WIRED): CPU Logic phase tables (`fp-cpu` partial), personality sliders, Priority Attacks (sole PR-READY item), sim mode (`fp-sim` partial), moveset-by-position slots, family parameters, stamina/spirit + part endurance, special-skill traits, Critical!, layered parts, Move Forge (`fp-moveforge` not-wired), one-record fighter file, ring/entrance editing — all QUEUED. Internal formulas BLOCKED-ON-FILES (`Assembly-CSharp.dll` + edit saves from owner's PC; docs-grade teardown only, no binary read).
4. **mat-legends (WMXIX):** 169/170 YANM clips registered as library moves on Tekken throw inputs, 2,690 CAW parts indexed — but per-clip move names/semantics decode open, arena geometry is point clouds (not playable), wrestler-slot → WH assignment PENDING (owner), Revenge/traversal mode unimplemented.
5. **mat-kings (No Mercy):** 4,409 move + 1,353 system clips catalogued (MK-####, Tekken-input wired), 682 CAW parts, 17 stages playable — but 42 wrestler identities unmapped (owner), stage display names still source-game names awaiting owner canon names, no mat-kings-native fighters.
6. **Federation split:** realistic wrestler models live in `mhvnsnt/wrestling-game` (owner 2026-10-13; mechanics federate to WH, models don't). That repo: no code commits since 2026-10-27, HANDOFF 2026-11-22, Def Jam pull plan status unrecorded, docs PRs #22/#23 open, live-vs-parked is an owner call. So the deepest wrestling roster (No Mercy/WMXIX/Def Jam) cannot showcase inside WH by design — only its systems/motion can.
7. **Stale-doc flag:** `game-reverse-engineering/CHIMERA-BUILD.md` still says WMXIX "ISO NOT YET DOWNLOADED," contradicted by CANON mat-legends wired 2026-10-20 — treat GRE chimera doc as historical, CANON/board as current.

## Showcase verdict (lane B)

- Showcase-ready as-is: **DEATHFANG, CORNERSTONE, KRONOS** (gate-clean, real files) with the source caveats above; DOROWANI near.
- Showcase with named caveat: CHARGER/KORESHI/KEVIN/CAIN (model or donor mismatch visible), ZEN/VAIN ABEL (missing basic clips — do not put in a match showcase until bank lands).
- Not showcaseable as fighters yet: **25/25 `bf-*` + BANNON** as wrestling movesets (11–27-move stubs, 0/25 gate-clean) — they showcase as roster/model breadth only. Biggest single unlock: BOARD batch-1 (bf donor-bound fix + Bannon bank) plus wiring held `vf-leifei`/`iori`/`ryuji`/`doa-bass` source sets instead of donor stubs; biggest systems unlock: Fire Pro F3 Priority Attacks (PR-ready) then F1/F5 (phase logic + position slots) so wrestling fighters get identity inside the 8/8 systems.

— Muse Cape (showcase lane B)
