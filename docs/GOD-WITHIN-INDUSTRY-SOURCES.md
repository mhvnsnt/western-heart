# God Within — Industry Sources

Owner order 2026-11-29 ~10:48 CST: pull MORE from industry-standard and
commercial games — systems, mechanics, minigames, code and files —
reskinned or renamed into God Within mode. Sato's games (LSD dream
emulator, Rhythm 'N' Face) and Urban Reign Redux already feed the mode;
this doc is everything BEYOND the 62-project harvest
(`~/workspace/_decomp-recomp-harvest-20261120/DECOMP-RECOMP-INVENTORY.md`)
and beyond the Sato integration design
(`~/workspace/_sato-wh-minigames-20261120/INTEGRATION-DESIGN.md`).
The expansion-design lane owns the DESIGN side of these systems; this doc
is the SOURCING side — where each thing lives, whether it works, what
licence it carries, and what it becomes in our canon.

**Status of this doc: LOCAL ONLY, 2026-11-29.** Written in the lane workdir
`~/workspace/_god-within-industry-sources-20261129/` under a branch HOLD
(parent order ~11:02 CST): the branch tip `6f71c5b` is gutted (4 top-level
entries vs 42 at `e2b6839b`, `game/js/godwithin.js` 404 at tip) because
`push.sh` passed the COMMIT SHA as `base_tree`, so every commit since
`7c9849dc` built a tree with only its own files. Nothing is lost — the
content lives in `e2b6839b`'s tree and in each commit's tree — and a repair
lane is restoring the full tree. This doc pushes to
`docs/GOD-WITHIN-INDUSTRY-SOURCES.md` on branch `godwithin/wiring-20261126`
only when the parent says the branch is safe again.

**How to read the verdicts — they are never mixed:**

| Verdict | Meaning |
|---|---|
| **VERIFIED WORKING** | Repo exists (checked live via `gh api` 2026-11-29), active, and the project is playable / builds / runs per its own README or a listed release. |
| **VERIFIED EXISTS, NOT PLAYABLE YET** | Repo exists and is real, but no playable build yet (decomp in progress, alpha, no release). |
| **EARLY / SMALL** | Repo exists but is tiny, dormant, or a first attempt — a lead, not a pull. |
| **UNVERIFIED** | Looked for, not found at the expected path, or no working source confirmed. |
| **REJECTED** | Checked and excluded, with the reason. |

**Canon flags (every entry carries one):** FITS CANON / NEEDS CANON REWORK /
DOES NOT FIT — judged against Western Heart + Eastern Mind canon (the
Trial, the Nine Souls, the Five Forces, death → dream → voyage → face-pick
→ new vessel, Banabana and the Sea, the Trader's Marketplace, the lands:
Helix Palace, Central Mountain, Octagonal Shrine, Palace of Dreaming, the
Final Shrine).

**Collect Virus — ON HOLD, not settled.** The owner said 2026-11-29 ~10:48
CST he is not sure he is on board with the Collect Virus possession-arc
idea, and it needs to be made better to fit Western Heart / Eastern Mind
canon. This doc does NOT present it or anything like it as settled. Two
canon-fitting alternatives surfaced in this survey and are offered to the
story lane instead: Dark Cloud's Georama (a hollowed place restored piece
by piece — §D) and Luigi's Mansion's soul-catching (stray souls rounded up
in a haunted shrine — §A). Both are proposals; the owner decides.

**Licences — read honestly.** The licence shown is what the GitHub API
returned on 2026-11-29 (`NONE` = no licence file detected; `NOASSERTION`
= a licence file exists but GitHub could not map it to an SPDX id). Where
the project states a different licence in its own docs, both are shown.
Licence is never a gate (owner law) — it is logged honestly, and the pull
lane re-checks the licence file itself before vendoring anything.

**Archive.org first (owner law).** Every source below is open-source code
or a decomp/recomp that needs the owner's OWN disc/ROM — no game files are
in any of these repos and none were downloaded by this lane. When a disc
is needed for a pull, archive.org is checked FIRST, live, with the item's
actual files inspected. Title-level check done 2026-11-29: "Mario Party 4"
— 88 title hits, "Shenmue" — 382 title hits, NO verified disc item
identified in the top 5 results of either search. A file-level check is
owed at acquisition time for any disc this program pulls.

**Already-held — NOT repeated here.** Urban Reign recomp + Redux,
Def Jam Vendetta/FFNY + modding tools, Tekken 5 / Devil Within, the 62
harvest projects, and all Sato games are in the inventory doc and the
harvest inventory. They are referenced only where a new source connects
to them.

---

## (a) MINIGAMES — arcade / party / rhythm / puzzle / casino / gallery / cooking

The mode already has RNF, the 5 shell games + 2 mazes, the Trader's slot
and Chō-han, the Bull Run, the Shooting Gallery, and the Cooking School
(all Sato-derived, shells + hosts in the Sato design §1.6). Everything
below is ADDITIONAL — a second shelf of shard games for the between-lives
world.

### A1. Mario Party 4 — THE board game + ~50 minigames in one pull

| | |
|---|---|
| Source | `mariopartyrd/marioparty4` — **VERIFIED WORKING**. CC0-1.0, 894 stars, pushed 2026-10-15. **100% matching decomp** (both US revisions build byte-identical, per Recompendium). |
| Ports | `zeranemesis/Marioparty4` (Party Board) — **VERIFIED WORKING**. No licence detected, 94 stars, pushed 2026-11-10, latest release v0.21.1 (2026-11-06): native port, Windows/Linux/macOS/Android/Meta Quest, online play up to 4 players. `mariopartyrd/partyboard` — **VERIFIED WORKING**. CC0-1.0, 61 stars, pushed 2026-11-01, alpha 0.2.0 (2026-05-08). |
| What it gives | A full board game (dice, coins, stars, spaces, items) PLUS ~50 minigames (4-player, 1v3, 2v2, duel, battle) — the complete minigame-party system in readable C. |
| WH reskin | **"The Board of Lives."** The board becomes a between-lives voyage chart: dice = the dice of fate, coins = Soul Shards, stars = Forces. Each board is a sea-route between lives; the minigames become Trial games played at the ports. The four-player board becomes a 4-soul voyage (you + three vessels / rivals). |
| Canon | **FITS CANON.** Board + dice + money + minigames is exactly the Banabana/Trader shape already in the mode — this is the working code for it. |
| Note | Needs the owner's own Mario Party 4 GameCube disc (US GMPE01 rev 0/1). Archive.org file-level check owed at acquisition. |

### A2. Rhythm family — StepMania / Etterna / YARG / OpenTaiko / TJAPlayer3 / Friday Night Funkin'

Rhythm is already the mode's second language (Rhythm 'N' Face). This
family is the working rhythm-engine shelf — charts from Mars FMMG tracks,
played as Trial games.

| Source | Licence (API) | Stars / pushed | Status | WH reskin | Canon |
|---|---|---|---|---|---|
| `stepmania/stepmania` — advanced rhythm game, home + arcade | NONE (no licence file detected; project README describes MIT — re-check the LICENSE file before pulling) | 2,133 / 2026-11-08 | **VERIFIED WORKING** | **"The Rhythm Trial"** — the keyboard-rhythm engine; charts are Mars FMMG songs, scored for shards | FITS CANON |
| `etternagame/etterna` — StepMania fork, keyboard-focused | MIT | 659 / 2026-11-13 | **VERIFIED WORKING** | Same family, harder charts; the expert table | FITS CANON |
| `YARC-Official/YARG` — Yet Another Rhythm Game (guitar/drums/vocals/pro-keys) | LGPL-3.0 | 1,169 / 2026-11-29 | **VERIFIED WORKING** | **"The Five-String Soul"** — the band game. The guitar IS Kutz Chordz's instrument; band play = crew play (Kutz + Chordz halves) | FITS CANON — Kutz's guitar is already canon |
| `0auBSQ/OpenTaiko` — Taiko drum simulator, most active TJAPlayer3 fork | MIT | 571 / 2026-11-29 | **VERIFIED WORKING** | **"The Thunder Drum"** — drum battles at the shrine festival; Dan/Exam ranks become Trial ranks | FITS CANON — drums, thunder, shrine festivals |
| `twopointzero/TJAPlayer3` — the original Taiko simulator | MIT | 175 / 2022-12-08 | **VERIFIED WORKING** (crash-fixes only since 2021; superseded by OpenTaiko) | Same family; keep OpenTaiko as the pull, TJAPlayer3 as the reference | FITS CANON |
| `FunkinCrew/funkin` — Friday Night Funkin', HaxeFlixel rhythm battles | NOASSERTION (project states Apache-2.0) | 3,863 / 2026-11-29 | **VERIFIED WORKING** | **"Verse Battles"** — rap battles against rivals; Mars FMMG diss tracks as the charts. The "girlfriend on the speakers" framing drops. | FITS CANON with rework — rap battles are his music world |

### A3. Puzzle — NullpoMino

| | |
|---|---|
| Source | `nullpomino/nullpomino` — **VERIFIED WORKING**. BSD-3-Clause, 570 stars, pushed 2021-10-06 (stale — 5 years, but the game is complete). "An action puzzle game" — falling-block (Tetris-style) with many modes. |
| WH reskin | **"Soul Stack."** Falling soul-blocks in a puzzle shrine; clearing lines frees trapped souls for shards. |
| Canon | **NEEDS CANON REWORK.** The block-falling is abstract; it works as a shrine puzzle game, not as a Trial fight. |
| Note | Stale upstream — pull as-is, do not wait on updates. |

### A4. Casino — PokerTH

| | |
|---|---|
| Source | `pokerth/pokerth` — **VERIFIED WORKING**. AGPL-3.0, 711 stars, pushed 2026-11-29. Texas Hold'em poker, C++/Qt, online play. |
| WH reskin | **"The Trader's Table."** Poker at the Phantom Marketplace — play the Trader and the other merchants for shards. High-stakes tables unlock by rung. |
| Canon | **FITS CANON.** The Trader, gambling with shards, the Marketplace — all already in the mode. |
| Gap | No verified standalone SLOT-machine source was found in this survey (small projects exist, none verified working + licensed). The Trader's slot stays WH-built. See §E. |

### A5. Pinball — Visual Pinball + 3D Pinball: Space Cadet

| Source | Licence (API) | Stars / pushed | Status | WH reskin | Canon |
|---|---|---|---|---|---|
| `vpinball/vpinball` — Visual Pinball, table editor + simulator | NOASSERTION (project states GPL-3.0) | 1,084 / 2026-11-29 | **VERIFIED WORKING** | **"The Shrine Pinball"** — build WH tables (Helix Palace table, Shrine table) as shard games in the arcade hall | FITS CANON with rework — a pinball table in the Marketplace arcade hall |
| `k4zmu2a/SpaceCadetPinball` — decomp of 3D Pinball for Windows – Space Cadet | MIT | 4,812 / 2024-08-21 | **VERIFIED WORKING** (complete; stale since 2024) | The classic table, reskinned — the Space Cadet becomes the Star Sailor | FITS CANON with rework |

### A6. Arcade cabinets — MAME / FBNeo / Supermodel / Flycast

These four are emulators, not game source — but they are the working
route to EVERY arcade minigame: the cabinets in the Marketplace arcade
hall. Each cabinet's game still needs its own canon verdict, and each
needs the owner's own ROM.

| Source | Licence (API) | Stars / pushed | Status | What it gives | Canon |
|---|---|---|---|---|---|
| `mamedev/mame` | NOASSERTION (project states GPL-2.0) | 10,761 / 2026-11-29 | **VERIFIED WORKING** | The arcade emulator — thousands of games: Final Fight, Double Dragon, Golden Axe, Cadillacs and Dinosaurs, The Punisher, Alien vs Predator, Knights of the Round, D&D: Shadow over Mystara, Point Blank, Time Crisis | **NEEDS CANON REWORK** — the hall fits the Marketplace; each cabinet's theme gets its own verdict |
| `finalburnneo/FBNeo` | NOASSERTION (project licence is non-commercial) | 1,589 / 2026-11-29 | **VERIFIED WORKING** | Arcade emulator, CPS/Neo Geo focus — same cabinet library, lighter | NEEDS CANON REWORK — and the non-commercial licence is flagged for the pull lane |
| `trzy/Supermodel` | NONE (project states GPL-3.0) | 707 / 2026-11-28 | **VERIFIED WORKING** | Sega Model 3 emulator — Virtua Cop (light-gun), House of the Dead, Daytona USA, Fighting Vipers, Last Bronx | NEEDS CANON REWORK — light-gun + racing cabinets; the shooting gallery is TOU's already |
| `flyinghead/flycast` | GPL-2.0 | 2,687 / 2026-11-29 | **VERIFIED WORKING** | Dreamcast / Naomi / Atomiswave emulator — Power Stone, Marvel vs Capcom 2, Capcom vs SNK 2, Project Justice | NEEDS CANON REWORK — the games are other IPs' games; the hall framing is what fits |

### A7. Shenmue — the town-minigame system

| | |
|---|---|
| Source | `LemonHaze420/shenmue` — **VERIFIED EXISTS, NOT PLAYABLE YET**. NOASSERTION, 73 stars, pushed 2026-11-29. Shenmue I & II C++ reimplementation/decompilation, made public October 2026, active (105 commits in 30 days per RecompHub), **no release yet**. |
| What it gives | A living town full of minigames — arcade cabinets, darts, QTE sequences, capsule-toy gacha, forklift work, gambling — plus Virtua Fighter-based fighting and arena fights. The modding SDKs (`ShenmueDKSharp`, `wudecon`, `new-yokosuka`) are the file-format route in the meantime. |
| WH reskin | **"The Town Between."** Not the town itself — the SYSTEMS: darts at the Marketplace, the capsule-toy gacha as a shard machine, QTE sequences as Trial gates, arcade cabinets as the hall. |
| Canon | **NEEDS CANON REWORK.** Modern Japan does not fit Tong-Nou; the minigame systems do. |
| Note | Alpha, no playable release — do not pull as working yet. Re-check for a release before any build lane touches it. |

### A8. Yakuza: Kenzan! — the gambling-den minigames

| | |
|---|---|
| Source | `IvanBarbosaFilho/Yakuza-Kenzan-Recomp` — **VERIFIED WORKING**. NOASSERTION, 59 stars, pushed 2026-11-27, latest release V1.0.3 (2026-11-27). Native PC port of Ryu ga Gotoku Kenzan! (PS3) via ps3recomp, Vulkan, 30/60/120 FPS. "Mostly playable — the whole game boots and plays, minigames included." |
| What it gives | The full Yakuza minigame shelf in one working game — gambling den, darts, fishing, batting, and the brawling + heat-action combat (see §C). |
| WH reskin | **"The Gambler's Den."** The den becomes a Marketplace back room — cards, dice, darts, and wagers in shards. |
| Canon | **FITS CANON** (the den, the wagers, the back room) with the samurai setting reworked to the lands. |
| Note | Needs the owner's own Kenzan PS3 disc (BLJM60064) + the English fan translation. The other Yakuza lead — `canersaka/Yakuza-Dead-Souls-Recompiled` (MIT, per AwesomeREA) — 404s via the API: **UNVERIFIED**, do not pull. Mainline Yakuza otherwise has no verified decomp; Kenzan is the one that works. |

### A9. Pikmin — the little-souls game

| | |
|---|---|
| Source | `projectPiki/pikmin` — **VERIFIED WORKING** (decomp). CC0-1.0, 336 stars, pushed 2026-10-06. **100% matching decomp** per listings. `projectPiki/pikmin2` — **VERIFIED EXISTS**. CC0-1.0, 395 stars, pushed 2026-10-20, decomp in progress. Port: Open-Nectar Pikmin Native PC Port — **playable/beatable** per listings (Pikmin 2 start-to-finish, Pikmin 1 mostly, 60/120 FPS, randomizer, mods). |
| What it gives | Commanding a crowd of small creatures — grow them, throw them, lose them, bring them home; day-cycle time pressure; ship-part collection. |
| WH reskin | **"The Soul Sprouts."** The Pikmin become little souls sprouting in the shrine garden — you grow a crew of them, throw them at tasks and fights, and bring them home before dark. |
| Canon | **NEEDS CANON REWORK.** Plant creatures do not fit as-is; as "soul sprouts" in the garden it works — the owner's call on the rework. |

### A10. Super Mario Sunshine — the water rite

| | |
|---|---|
| Source | `doldecomp/sms` — **VERIFIED EXISTS**. CC0-1.0, 391 stars, pushed 2026-11-27. **71.1% matching decomp** per listings. Port: `sms-pc-port` — **playable** per listings (Windows/Linux/macOS/Deck/Android/iOS). |
| What it gives | Spray-and-clean gameplay, Shine hunting (120 collectibles), hub + level structure, water physics. |
| WH reskin | **"The Water Rite."** Shine-hunting becomes shard-hunting in the Water land / Palace of Dreaming — cleanse the corrupted shrines with the sacred spray, collect the lights. |
| Canon | **NEEDS CANON REWORK.** The plumber framing drops entirely; the water-spray + collectible-hunt mechanics fit the Water land. |

### A11. Luigi's Mansion — the soul catcher

| | |
|---|---|
| Source | `sage-of-mirrors/zmansion` — **VERIFIED EXISTS**. CC0-1.0, 37 stars, pushed 2023-11-09 — **dormant 3 years**, decomp in progress. Playable route: `luigis-mansion-recompiled` — **playable** v1.1.6 per listings (371 stars, any resolution, up to 320 FPS, EU Hidden Mansion, restored cut content). |
| What it gives | Ghost-catching with a vacuum — suck up, slam, collect; a haunted mansion as one explorable space; portrait ghosts as bosses. |
| WH reskin | **"The Soul Catcher."** Catching stray souls in a haunted shrine — the vacuum becomes the Soul Vessel, the portrait ghosts become guardian portraits on the shrine wall. This is the canon-fitting replacement for the on-hold Virus idea's "clear the stage" shape: the stage is haunted, not infected. |
| Canon | **FITS CANON** with rework — stray souls, shrines, catching them is literally the Trial's business. |

### A12. Sonic special stages — the shard hunts

| Source | Licence (API) | Stars / pushed | Status | WH reskin | Canon |
|---|---|---|---|---|---|
| `RSDKModding/Sonic-Mania-Decompilation` — complete decomp of Sonic Mania (2017) | NOASSERTION | 846 / 2026-11-27 | **VERIFIED WORKING** | **"The Special Stages"** — the blue-sphere / special-stage hunts become shard hunts between lives | NEEDS CANON REWORK — the hunts fit; the hedgehog framing drops |
| `RSDKModding/RSDKv4-Decompilation` — complete decomp of Sonic 1 & 2 (2013) + Retro Engine v4 | NOASSERTION | 1,169 / 2026-11-28 | **VERIFIED WORKING** | Same family — special stages + time attack as Trial games | NEEDS CANON REWORK |
| `RSDKModding/RSDKv3-Decompilation` — full decomp of Sonic CD (2011) + Retro Engine v3 | NOASSERTION | 726 / 2026-10-26 | **VERIFIED WORKING** | Time-travel stages as dream/voyage variants | NEEDS CANON REWORK |
| `Eukaryot/sonic3air` — Sonic 3 A.I.R. (Angel Island Revisited) | GPL-3.0 | 696 / 2026-11-21 | **VERIFIED WORKING** | Same family — the Chaos Emerald hunts become Force hunts | NEEDS CANON REWORK |

### A13. OpenLara — the ruin delve

| | |
|---|---|
| Source | `XProger/OpenLara` — **VERIFIED WORKING**. BSD-2-Clause, 5,161 stars, pushed 2026-07-26. Classic Tomb Raider open-source engine. |
| What it gives | Tomb exploration — puzzles, traps, climbing, secrets, relic hunting in one explorable ruin. |
| WH reskin | **"The Ruin Delve."** Tombs become shrine ruins under the Octagonal Shrine — traps, puzzles, and relic shards as the delve game between fights. |
| Canon | **NEEDS CANON REWORK.** The archaeologist framing drops; ruins + traps + relics fit the Shrine undercroft. |

### Minigame gaps (checked, no verified pull — see §E)

Cooking (no verified Overcooked-style pull — early leads only), slot
machines (no verified standalone pull), Bomberman-style maze-bomb
(weak forks only), Duck Hunt-style shooting (1-star WIP disassembly
only), Katamari (no decomp found), WarioWare (no decomp found —
Wario Land 4's decomp exists instead, early), Rock Band 3 recomp (no
repo found — YARG covers the band space).

---

## (b) PROGRESSION + UNLOCK SYSTEMS — earn money → buy characters/arenas → usable everywhere

The owner's unlock model (2026-11-29 ~10:45 CST): two character classes —
canon selectables (83) + God Within-only enemies/bosses — unlocked like
the old WWE GameCube games (WrestleMania XIX / Day of Reckoning): beat or
defeat them, do certain things, earn money (in combination) → buy with
in-game money → they join character select, pickable in other modes. The
shard economy is already wired (shared WHIdentity shard wallet, 100,000
shards per character payout, dream +20, Trader rung). This section is the
working systems that give that economy its SHOP, its missions, and its
progression spine.

### B1. The WWE GameCube shop, in working code (already held — named here for the unlock lane)

The wrestling-arcade harvest already holds the WWE titles; this is the
unlock-system read of them, not a new pull. `SvR2009` recomp (v2.2,
"unlock everything" mode + 3-part textures) and `SvR2011` (Mod Maker +
"edit mode" + `bpe` + `arc`) are the two with working unlock/shop code
to study. `SvR2006` (v1.0.3, "very playable" per listings) is the GM-mode
season system. `SvR2007` (v1.0, "very playable") is the road-to-WM story
structure. `WWE-DOR` / `WWE-Day-of-Reckoning-2` (v0.6) is the shop model
itself — beat the game, earn the money, buy the wrestlers and arenas.
The unlock lane's job is to read the shop logic out of these, not to
re-derive it. **FITS CANON** — this IS the owner's stated model.

### B2. Mario Party 4's economy (cross-ref §A1)

Coins → stars on a board, minigame payouts, item shops on the board
itself. The board IS the shop: you walk the board, you spend shards on
items, you buy stars. **FITS CANON** — shards, stars, Forces, the board
of lives.

### B3. Bloodborne — the death-penalty currency system (the closest commercial cousin to the shard economy)

| | |
|---|---|
| Sources | `droogie/bbhost` — **VERIFIED WORKING**. GPL-3.0, 884 stars, pushed 2026-11-17. Translation layer (game data + PS4 libs → Windows/D3D11+). `Awakenchan/LanternEngine` — **VERIFIED WORKING**. GPL-3.0, 2,018 stars, pushed 2026-11-17. Launcher + native recompiler + modding, 120+ FPS, 40+ mods, 4K. |
| What it gives | Blood Echoes: kill enemies, earn currency, DIE and lose it, fight back to the corpse to recover it. Chalice Dungeons: procedurally generated depths with their own bosses and loot. Weapon upgrades: upgrade paths, gems, runes. |
| WH reskin | **The shard economy's risk layer.** Lose your shards on death, recover them from your own corpse-ghost — the Trial's "death is not the end" made mechanical. Chalice dungeons become the **Shrine Depths** — generated floors below the shrine, each with a guardian. |
| Canon | **NEEDS CANON REWORK.** Gothic horror → shrine horror; the death-penalty mechanic itself fits the reincarnation loop perfectly. |
| Note | Needs the owner's own PS4 dump. 5,731-star "BloodBorne for Windows" was NOT verified by this lane — bbhost + LanternEngine are the verified pull. |

### B4. Dark Cloud — the town-restoration progression (Georama)

| | |
|---|---|
| Source | `TheMoonPeople/Chronicle` — **VERIFIED EXISTS, NOT PLAYABLE YET**. NONE, 138 stars, pushed 2026-10-28. Dark Cloud decomp, WIP. Modding tools exist (`chronicle-mod-tools`, `Dark Cloud Mod Loader` — see the inventory doc). |
| What it gives | Georama: a town destroyed, rebuilt piece by piece from parts you find in dungeons — houses, shops, rivers, people — each piece placed correctly changes the town and unlocks things. Dungeon floors as the parts source. |
| WH reskin | **"The Rebuilt Shrine."** The hollowed lands are restored piece by piece: you pull shrine pieces out of the depths and place them, and the shrine grows — new vendors, new Trial games, new routes open. This is the canon-fitting version of "cure the stage" — restore it, don't cure it. |
| Canon | **FITS CANON** with rework — restoration, not possession. The story lane's call. |
| Note | Decomp is WIP, not playable — the Georama DESIGN is the pull; the code is a watch-list item. |

### B5. The RPG progression textbook — OpenMW / Daggerfall Unity / OpenTESArena / GemRB

These four are the full progression systems, working, in one shelf —
skills, levels, gear, quests, factions, reputation, economy, procedural
dungeons. Details in §D; the progression read is:

| Source | Licence (API) | Stars / pushed | Status | What it gives the unlock/shop layer |
|---|---|---|---|---|
| `OpenMW/openmw` | GPL-3.0 | 6,798 / 2026-11-29 | **VERIFIED WORKING** | Guilds + factions + ranks + quests + training + enchanted gear + economy — the full shop/faction system |
| `Interkarma/daggerfall-unity` | MIT | 3,596 / 2026-11-13 | **VERIFIED WORKING** | Guild ranks, reputation, procedural dungeons, banks, loans, property — the money layer |
| `afritz1/OpenTESArena` | MIT | 1,464 / 2026-11-24 | **VERIFIED WORKING** | First-person dungeon crawl + shops + quests, the earliest Elder Scrolls loop |
| `gemrb/gemrb` | GPL-2.0 | 1,275 / 2026-11-28 | **VERIFIED WORKING** | Party-based quests + reputation + stores — the reputation-shop system |

All four **NEEDS CANON REWORK** in theme (Tamriel/Faerûn → the lands),
**FITS CANON** in mechanics (earn, rank up, buy, unlock).

### B6. Mission structures — OpenXcom / Jagged Alliance 2 / DevilutionX

| Source | Licence (API) | Stars / pushed | Status | What it gives |
|---|---|---|---|---|
| `OpenXcom/OpenXcom` | GPL-3.0 | 2,258 / 2026-09-28 | **VERIFIED WORKING** | Base building + research tree + mission roster — the research/unlock tree as a progression spine |
| `ja2-stracciatella/ja2-stracciatella` | NONE (project states SFL — the Stracciatella Free Licence) | 551 / 2026-11-19 | **VERIFIED WORKING** | Mercenary hiring + sector control + money + equipment — the hire-and-pay roster system |
| `diasurgical/DevilutionX` | NOASSERTION (project states custom BSD-like) | 10,063 / 2026-11-29 | **VERIFIED WORKING** | Diablo's dungeon + quest + item + shrine system — the dungeon-delving progression spine |

**Canon:** NEEDS CANON REWORK in theme, FITS CANON in mechanics.
Research tree → the Shrine's knowledge tree; mercenary hire → vessel
hire; Diablo's shrines → the shrine blessings.

### B7. Season / event systems — GAP

No verified open-source season-pass or live-event system was found in
this survey. The mode's own Trader + voyages + Banabana already carry
the live-service shape; a borrowed season system is a gap, not a pull.
See §E.

### B8. Collection unlocks — Sonic emeralds, Wario Land 4 treasure

Sonic's Chaos Emerald hunts (§A12) are collection-unlocks: gather all
seven, transform. Wario Land 4 (`TsilaAllaoui/warioland4` — **EARLY**.
NONE, 22 stars, pushed 2026-11-27, "matching decomp; C equivalents for
all functions" per the README; code + docs only, no demo observed) is a
treasure-hunt loop — collect the treasure, escape the level. Both are
**NEEDS CANON REWORK** (emeralds → Forces; treasure → relic shards).
The Wario Land 4 decomp is early — a lead, not a pull.

---

## (c) BRAWLER COMBAT + CROWD SYSTEMS — beyond T5 / Urban Reign / Def Jam

The mode's biggest remaining build is the MOB LOOP (inventory §F): it
fights guardians/bosses 1v1; there are no mob waves or room-clear yet.
This section is the working combat-and-crowd shelf — the engines and
games that already do mobs, grapples, weapons, co-op, and arena combat.

### C1. OpenBOR — THE beat-'em-up engine

| | |
|---|---|
| Source | `DCurrent/openbor` — **VERIFIED WORKING**. BSD-3-Clause, 1,296 stars, pushed 2026-11-29. The complete open-source beat-'em-up engine — Streets of Rage / Final Fight style, with mod support, weapons, grapples, co-op. |
| What it gives | The whole mob loop, working: enemy waves, room-clear, grapples, throws, weapons, pickups, co-op, boss fights, moddable stages. This is the reference implementation for the mob loop. |
| WH reskin | **The Mob Loop engine.** The mode's guardian fights stay T5-based; the mob waves, the room-clear, the weapons and the grapples come from OpenBOR's systems, reskinned to the Trial's enemies. |
| Canon | **FITS CANON.** Mobs, waves, weapons, co-op — the Trial is a fight through a crowd. |

### C2. Ikemen-GO — the 2D fighter engine

| | |
|---|---|
| Source | `ikemen-engine/Ikemen-GO` — **VERIFIED WORKING**. NONE (project states MIT), 1,712 stars, pushed 2026-11-29. Open-source M.U.G.E.N.-compatible 2D fighting engine — characters, stages, lifebars, AI, netplay. |
| What it gives | A working 2D fighter shell with thousands of community characters and stages — the fastest route to "a fight, now, with any roster". |
| WH reskin | **The 2D Trial.** The 2D bouts and the roster-as-characters model; the God Within roster as Ikemen characters for quick fights between lives. |
| Canon | **FITS CANON** — the roster fighting each other is the game. |
| Note | The original `ikemen-go/Ikemen-GO` path 404s — the engine lives at `ikemen-engine/Ikemen-GO`. |

### C3. Streets of Rage — the recomp + the collection

| Source | Licence (API) | Stars / pushed | Status | What it gives |
|---|---|---|---|---|
| `RuiNelson/StreetsOfRageProject` — SoR1 static recomp, v0.3.1 | NONE | 45 / 2026-11-19 | **VERIFIED WORKING** | The original SoR1, running natively — the cleanest, smallest brawler codebase to study |
| SoR Collection Recomp (OriginalSwayze, v2.9.8, MIT) | — | — | **VERIFIED WORKING** (already in the harvest, §8) | SoR 1 + 2 + 3 + Bare Knuckle III + Streets of Rage 4, with the SoR2 New Era mod |

**Canon:** FITS CANON. SoR is the template for the mode's street-level
fights. **Rejected:** Streets of Rage 2 New Era is CLOSED source — the
code is not public. Not a pull.

### C4. Arcade brawlers, via the emulators (§A6)

MAME / FBNeo give the mode the arcade brawler library, working today:
Final Fight, Double Dragon, Golden Axe, Cadillacs and Dinosaurs, The
Punisher, Alien vs Predator, Knights of the Round, Dungeons & Dragons:
Shadow over Mystara, The Simpsons, X-Men. No decomp of any of these
exists — emulation is the route. **FITS CANON** as arcade-hall cabinets;
each game's theme gets its own verdict at the cabinet level.

### C5. Dreamcast / Naomi arena fighters, via Flycast (§A6)

Power Stone (arena brawling with weapons and items — the closest arcade
cousin to the mode's arena fights), Marvel vs Capcom 2, Capcom vs SNK 2,
Project Justice (school brawler with team fights). **NEEDS CANON REWORK**
— the games are other IPs; the arena-combat systems are the pull.

### C6. Shenmue's fighting — Virtua Fighter-based (cross-ref §A7)

Shenmue's fighting is Virtua Fighter-based, with arena fights and QTE
sequences. When the Shenmue reimplementation reaches a release, its
fighting system is a second brawler reference next to T5 and Urban
Reign. **VERIFIED EXISTS, NOT PLAYABLE YET** — do not pull as working.

### C7. Kenzan's brawling + heat actions (cross-ref §A8)

Yakuza brawling with heat actions — grab a weapon, use the environment,
finish with a heat move. **VERIFIED WORKING.** **FITS CANON** with the
samurai setting reworked — the heat-action finishers fit the Trial's
finisher moments.

### C8. Tenkaichi 3 — 3D arena combat with flight and transformations

| | |
|---|---|
| Source | `z3xox/Tenkaichi3Decomp` — **VERIFIED WORKING**. NONE, 797 stars, pushed 2026-11-29. Static recomp of Dragon Ball Z: Budokai Tenkaichi 3 (PS2), playable per listings. |
| What it gives | 3D arena fighting with flight, energy blasts, transformations, and a huge roster — the arena-combat + transformation reference. |
| WH reskin | **The Arena of Souls.** Flight and blasts become Force powers; transformations become the vessel/soul transformations (Demonio's Devil form is the template). |
| Canon | **NEEDS CANON REWORK.** Anime framing drops; arena combat + transformations fit the Trial's big fights. |

### C9. Brawler gaps (checked, no verified pull — see §E)

- **Dynasty Warriors / Musou crowd systems:** NO decomp found. The
  crowd-of-hundreds system is a gap — OpenBOR's waves are the working
  substitute, not the same thing.
- **Final Fight / Double Dragon decomps:** none exist — MAME only.
- **Yakuza mainline:** Dead Souls 404s; Kenzan (§A8) is the only
  verified Yakuza.
- **Sleeping Dogs:** listed as a decomp (GitHub 47 stars, evidence class
  C2) — not verified by this lane; a lead, not a pull.
- **Shenmue:** alpha, no release — watch-list.

---

## (d) RPG SYSTEMS — levels, gear, quests, skill trees, New Game+, difficulty ladders

The mode has a shard wallet and a rung ladder (7 rungs, difficulty
0.55→0.95) and the owner has asked about fighter XP/levels + gear +
New Game+ as proposals. This section is the working RPG shelf — the
systems that give a fighter a build, a quest line, and a reason to run
the Trial again.

### D1. The Elder Scrolls shelf — OpenMW / Daggerfall Unity / OpenTESArena

| Source | Licence (API) | Stars / pushed | Status | What it gives |
|---|---|---|---|---|
| `OpenMW/openmw` | GPL-3.0 | 6,798 / 2026-11-29 | **VERIFIED WORKING** | Skills that level by use, attributes, factions with ranks, quests, enchanted gear, alchemy, economy — the full RPG textbook |
| `Interkarma/daggerfall-unity` | MIT | 3,596 / 2026-11-13 | **VERIFIED WORKING** | Procedural dungeons, guilds, reputation, banks, loans, property, fast travel — the world-systems textbook |
| `afritz1/OpenTESArena` | MIT | 1,464 / 2026-11-24 | **VERIFIED WORKING** | First-person dungeon crawl, shops, quests, spellcraft — the earliest loop |

**WH reskin:** Skills level by use (fight more → fight better); the
factions become the Nine Souls' orders; the guilds become the shrine
orders; the procedural dungeons become the Shrine Depths; the banks
become the Trader's vault. **Canon:** NEEDS CANON REWORK in theme,
FITS CANON in mechanics.

### D2. GemRB — the party-and-reputation RPG

| | |
|---|---|
| Source | `gemrb/gemrb` — **VERIFIED WORKING**. GPL-2.0, 1,275 stars, pushed 2026-11-28. Infinity Engine reimplementation (Baldur's Gate, Icewind Dale, Planescape: Torment). |
| What it gives | Party-based quests, reputation that changes prices and reactions, companion banter, stronghold progression. |
| WH reskin | **The Vessel Party.** The party becomes your vessel crew — the souls you carry between lives; reputation becomes your standing with each shrine order; the stronghold becomes your shrine. |
| Canon | **NEEDS CANON REWORK** in theme, FITS CANON in mechanics. |

### D3. Xoreos — the BioWare shelf (early)

| | |
|---|---|
| Source | `xoreos/xoreos` — **VERIFIED EXISTS, NOT PLAYABLE YET**. GPL-3.0, 1,200 stars, pushed 2026-09-04. Pre-pre-alpha reimplementation of BioWare's Aurora/Hero engines (Neverwinter Nights, KOTOR, Dragon Age: Origins). |
| What it gives | The Aurora toolset shape — quests, dialog trees, party AI, crafting. The engine is not playable yet. |
| WH reskin | The dialog-tree + party system, when it lands. Watch-list, not a pull. |
| Canon | NEEDS CANON REWORK. |

### D4. Diablo shelf — DevilutionX / OpenDiablo2

| Source | Licence (API) | Stars / pushed | Status | What it gives |
|---|---|---|---|---|
| `diasurgical/DevilutionX` | NOASSERTION (project states custom BSD-like) | 10,063 / 2026-11-29 | **VERIFIED WORKING** | Diablo's dungeon + quest + item + shrine system, cross-platform, moddable — the dungeon-delving spine |
| `OpenDiablo2/OpenDiablo2` | GPL-3.0 | 11,110 / 2021-10-21 | **VERIFIED WORKING** (ARCHIVED — no longer developed) | Diablo II's skill trees, item affixes, runewords, stash — the gear-and-build textbook, frozen in place |

**WH reskin:** Diablo's shrines become the Trial's shrine blessings;
the skill trees become the Force trees (five Forces, each with a tree);
item affixes become vessel affixes; runewords become soul-words.
**Canon:** NEEDS CANON REWORK — hell framing drops; the dungeon +
loot + shrine mechanics fit the depths.

### D5. Fallout 2 — the skill-and-perk RPG

| | |
|---|---|
| Source | `alexbatalov/fallout2-ce` — **VERIFIED WORKING**. NOASSERTION (project states custom licence), 2,533 stars, pushed 2025-02-17. Fallout 2 Community Edition. |
| What it gives | SPECIAL stats, skills, perks, traits, reputation, quests with multiple solutions, a big open map. |
| WH reskin | **The Perks of the Trial.** Perks become soul traits — each vessel carries traits that change how the Trial plays. |
| Canon | NEEDS CANON REWORK — wasteland framing drops; perks + traits + reputation fit. |

### D6. OpenXcom / Jagged Alliance 2 — the strategy-progression spine

Cross-ref §B6. OpenXcom's research tree is the unlock-tree model;
JA2's mercenary hiring + sector control is the roster-and-territory
model. Both **VERIFIED WORKING**. NEEDS CANON REWORK in theme, FITS
CANON in mechanics.

### D7. OpenGothic — the guild-and-camp RPG

| | |
|---|---|
| Source | `Try/OpenGothic` — **VERIFIED WORKING**. MIT, 1,684 stars, pushed 2026-11-29. Gothic I & II open-source engine. |
| What it gives | Guilds with ranks and camps, a living world with schedules, melee combat with skill levels, a story that opens the world in chapters. |
| WH reskin | **The Camps of the Lands.** The guild camps become the shrine camps — join a camp, rise in its ranks, unlock its Trial games and its fighters. |
| Canon | NEEDS CANON REWORK in theme, FITS CANON in mechanics. |

### D8. The JRPG shelf — SOTN / FFVII / Chrono Cross / Dark Cloud / EarthBound / Mother 3 / Chain of Memories

| Source | Licence (API) | Stars / pushed | Status | What it gives |
|---|---|---|---|---|
| `Xeeynamo/sotn-decomp` — Castlevania: Symphony of the Night | NONE | 1,257 / 2026-11-29 | **VERIFIED EXISTS, NOT PLAYABLE YET** | Relics that gate the map (double jump, mist form) — gear-gating as progression; the castle as one explorable space |
| `Xeeynamo/ff7-decomp` — Final Fantasy VII | AGPL-3.0 | 190 / 2026-11-15 | **VERIFIED EXISTS, NOT PLAYABLE YET** (68% matching, per listings) | Materia — socketable abilities that level up; the materia system is the gear-ability textbook |
| `jdperos/chrono-cross-decomp` — Chrono Cross | NONE | 85 / 2026-04-14 | **VERIFIED EXISTS** (repo claims 100% matching; playability not verified by this lane) | Elements — socketable spells on a grid; the element-grid system |
| `TheMoonPeople/Chronicle` — Dark Cloud | NONE | 138 / 2026-10-28 | **VERIFIED EXISTS, NOT PLAYABLE YET** (WIP) | Georama town restoration (§B4) + weapon synthesis (level weapons up by feeding them) |
| `rages4calm/earthbound-companion` — EarthBound native port | NOASSERTION | 59 / 2026-11-29 | **VERIFIED WORKING** (native port v1.0.18) | The EarthBound loop — money, items, phone calls, PSI, the ATM-and-hotel economy; the most humane RPG economy in the shelf |
| `josiahg2502-glitch/Mother3Recomp` — Mother 3 | NONE | 137 / 2026-11-29 | **VERIFIED WORKING** (playable per listings) | The combo system — rhythmic button presses in battle; the closest JRPG cousin to the RNF rhythm combat idea |
| `MatyMeatBoy/ReKHCoM` — Kingdom Hearts: Chain of Memories | NONE | 94 / 2026-11-28 | **VERIFIED WORKING** (playable per listings) | Card-based combat — your deck is your moveset; the card system as a moveset-builder |

**WH reskins:** SOTN relics → **Force relics** (a relic unlocks a new
power, a new route through the shrine). Materia → **soul materia**
(socket a soul's ability into a vessel). Elements → the **element grid**
on each vessel. Dark Cloud weapon synthesis → **vessel feeding**
(feed a vessel shards to level it). EarthBound's economy → the
**Trader's economy** with a phone-call system for Banabana. Mother 3
combos → **rhythm combos** in combat. ReKHCoM cards → **the moveset
deck** (build your fighter's moves from cards). **Canon:** all NEEDS
CANON REWORK in theme; the mechanics fit the Trial.

### D9. The roguelike shelf — Cataclysm-DDA / DCSS

| Source | Licence (API) | Stars / pushed | Status | What it gives | Canon |
|---|---|---|---|---|---|
| `CleverRaven/Cataclysm-DDA` | NOASSERTION (project states CC BY-SA 3.0) | 13,597 / 2026-11-29 | **VERIFIED WORKING** | The deepest survival-crafting sim — skills, crafting, mutations, bionics, vehicles, procedural world | **DOES NOT FIT** — post-apocalyptic survival crafting is not the Trial; the SKILL and CRAFTING systems are the only usable piece, and they need a full rework |
| `crawl/crawl` — Dungeon Crawl Stone Soup | NOASSERTION (project states GPL-2.0+) | 3,090 / 2026-11-29 | **VERIFIED WORKING** | Gods, piety, mutations, dungeon branches, permadeath runs — the run-based progression textbook | **NEEDS CANON REWORK** — gods + piety fit the shrine orders; permadeath fits the reincarnation loop |

**Canon note on DCSS:** the run-based structure — enter the dungeon,
die, start again stronger — IS the God Within loop. The god-and-piety
system maps directly onto the shrine orders. This is one of the best
progression references in the doc.

### D10. Bloodborne's progression (cross-ref §B3)

Echoes + weapon upgrades + gems + runes + Chalice Dungeons. **VERIFIED
WORKING.** NEEDS CANON REWORK (gothic → shrine). The death-penalty
currency is the shard economy's risk layer.

### D11. New Game+ / difficulty ladders — the shelf is thin

No verified standalone New Game+ system source was found in this
survey. The ladder the mode already has (7 rungs, 0.55→0.95) is the
difficulty spine; the New Game+ shape — finish the Trial, start again
with your vessels, gear and shards kept, harder enemies — is a DESIGN
job for the expansion lane, using the RPG shelf above as its systems.
The closest working references are DCSS's run structure (§D9),
OpenMW's difficulty slider, and the Mario Party 4 board's star economy
(§A1). **Gap, not a pull.**

---

## (e) NOT-FITTING / GAPS — sources checked and rejected, and pieces with no verified source

### E1. Rejected

| Source | Why rejected |
|---|---|
| `CleverRaven/Cataclysm-DDA` (13,597 stars, **VERIFIED WORKING**) | Theme DOES NOT FIT — post-apocalyptic survival crafting. The skill/crafting systems are usable only with a full rework; the game itself is not a pull. |
| Streets of Rage 2 New Era | CLOSED source — the code is not public. The SoR Collection Recomp (§C3) is the pull instead. |
| Grand-V (Wasm) | Murky provenance — carried from the harvest exclusions. Never pull. |
| `finalburnneo/FBNeo` (non-commercial licence) | Not rejected outright — flagged. The licence is non-commercial; the pull lane must check whether our use fits before vendoring. MAME is the safer arcade route. |
| `naclander/tome` | A ToME clone with unlocked donator features (10 stars) — NOT the upstream ToME. The real ToME upstream was not locatable by this lane. Not a pull. |

### E2. Gaps — checked, no verified working source found

| Piece | What was checked | Result |
|---|---|---|
| **Cooking games** | "undercooked" (Gitea, Experimental, in-browser Overcooked-style, phases 01–07 complete, 1–4 players) and `patrickdeanfox/local_overcooked` (TypeScript deterministic sim) are leads only — neither verified working + licensed by this lane. Horror-Kitchen-Project is a student project. GRMC-cooking-game is meme-coin gated — rejected. | The Cooking School stays Sato-built. Re-check the two leads before any pull. |
| **Slot machines** | No verified standalone slot-machine source found. | The Trader's slot stays WH-built. |
| **Bomberman-style maze-bomb** | `bombermaaan/bombermaaan` 404s. Only weak forks exist (vimr 0 stars, 2018; talregev 4 stars, 2025). | No pull. |
| **Duck Hunt-style shooting** | `jpeisach/DuckHuntDisassembly` — 1 star, WIP 2024. | No pull. |
| **Katamari** | No decomp found (searches returned nothing). | Gap stands. |
| **WarioWare** | No decomp found. Wario Land 4's decomp exists (§B8) — a platformer, not a minigame collection. | Gap stands. |
| **Rock Band 3 recomp** | No repo found. | YARG (§A2) covers the band space. |
| **Metroid Prime** | `PrimeDecomp/metroidprime` 404s; searches returned nothing. | Gap stands. |
| **Animal Crossing** | `zeldaret/ac` 404s. `fraser125/Animal-Crossing-Decomp` — 3 stars, pushed 2026-02-27, early only. | No pull. |
| **Dynasty Warriors / Musou** | No decomp found. | The crowd-of-hundreds system is a gap; OpenBOR's waves (§C1) are the working substitute. |
| **Yakuza mainline** | Dead Souls 404s. Kenzan (§A8) is the only verified Yakuza. | Kenzan is the pull. |
| **ToME upstream** | Not locatable; only a clone with unlocked donator features. | No pull. |
| **Chrono Trigger** | "egg-of-time" — 147 stars, Beta Recomp, AI-built per listings. | UNVERIFIED — do not pull until verified. |
| **Final Fantasy VI** | Disassembly active (last commit 2026-09-14 per retroreversing); repo URL not verified by this lane. | Lead only. |
| **Final Fantasy VII "Braver" PC port** | Exists per ResetEra list; not verified by this lane. | Lead only. |
| **Crash Bandicoot** | `khasinski/crash-bandicoot-decomp` — 3 stars, pushed 2026-11-29, early. | Too small to pull. |
| **.hack** | `dothacktranslate/dothack-decompilation` — 11 stars, pushed 2026-11-20, WIP, early. | Lead only. |
| **Shenmue** | Alpha, no release yet (§A7). | Watch-list; re-check for a release. |
| **Season / event systems** | No verified open-source season-pass or live-event system found. | The Trader + voyages + Banabana already carry the live-service shape. |
| **New Game+** | No verified standalone New Game+ source found (§D11). | Design job for the expansion lane. |
| **Final Fight / Double Dragon decomps** | None exist. | MAME/FBNeo emulation (§A6) is the route. |

---

## COUNTS (verified 2026-11-29 via `gh api` unless noted)

| Category | VERIFIED WORKING | VERIFIED EXISTS, NOT PLAYABLE YET | EARLY / LEAD ONLY | REJECTED | GAPS (no source) |
|---|---|---|---|---|---|
| (a) Minigames | 23 families | 1 (Shenmue alpha) | 1 (Wario Land 4) | 0 | 7 (cooking, slots, Bomberman, Duck Hunt, Katamari, WarioWare, Rock Band 3 recomp) |
| (b) Progression / unlock | 19 systems | 1 (Dark Cloud Georama) | 1 (Wario Land 4 treasure) | 0 | 2 (season/event systems, —) |
| (c) Brawler combat / crowd | 10 families | 1 (Shenmue fighting) | 1 (Sleeping Dogs, unverified) | 1 (SoR2 New Era, closed) | 3 (Musou, Final Fight/Double Dragon decomp, Yakuza mainline) |
| (d) RPG systems | 21 systems | 4 (SOTN, FFVII, Chrono Cross, xoreos) | 1 (.hack) | 1 (CDDA theme) | 1 (New Game+ standalone) |
| **Unique sources in this doc** | **~41 families** (some appear in more than one category) | **8** | **~6** | **4** | **~18** |

Counts count FAMILIES (e.g. the Mario Party 4 decomp + its two ports =
1 family; the rhythm family = 6 repos). Emulators (MAME, FBNeo,
Supermodel, Flycast) count as VERIFIED WORKING — they run; each game's
ROM still needs its own acquisition.

## THE 5 BEST FINDS (plain words)

1. **Mario Party 4** — a 100%-matching decomp PLUS two playable native
   ports (one with online 4-player). The board game + ~50 minigames in
   one pull = the between-lives board game AND the shard-game library,
   in working code.
2. **OpenBOR** — the complete beat-'em-up engine, BSD-3-Clause, active.
   The mob loop the mode is missing (waves, room-clear, grapples,
   weapons, co-op) exists here, working, ready to be reskinned.
3. **Bloodborne (bbhost + LanternEngine)** — the death-penalty currency
   system is the closest commercial cousin to the shard economy (lose
   your echoes on death, fight back to recover them), and the chalice
   dungeons are the Shrine Depths. The systems, not the horror.
4. **The rhythm family (YARG + OpenTaiko + StepMania/Etterna)** — the
   engine shelf for the RNF expansion and for Mars FMMG tracks as Trial
   games. YARG is the band game; Kutz Chordz's guitar is already canon.
5. **OpenMW / Daggerfall Unity** — the full RPG textbook, working:
   skills that level by use, factions and ranks, quests, gear, economy,
   procedural dungeons. The progression spine for XP/levels/gear/New
   Game+.

## THINGS THAT NEED THE OWNER'S CANON CALL

1. **The Collect Virus possession arc stays ON HOLD.** Offered instead:
   Dark Cloud's Georama (restore the hollowed shrine piece by piece)
   and Luigi's Mansion's soul-catching (catch stray souls in a haunted
   shrine). Which one, if either, does he want the story lane to take
   up — or does the Virus idea get dropped entirely?
2. **The arcade hall:** MAME/FBNeo give the mode an arcade hall full of
   other IPs' games (Final Fight, Double Dragon, Golden Axe, D&D).
   Does he want a hall of other games' cabinets in the Marketplace, or
   only WH-original minigames?
3. **Bloodborne systems:** needs his own PS4 dump, and a
   gothic-horror→shrine canon rework. Pull the systems or not?
4. **Pikmin's "Soul Sprouts":** plant creatures reworked as little souls
   in the shrine garden — does he want that rework, or does it stay a
   no?
5. **FBNeo's non-commercial licence:** the pull lane needs to know
   whether our use fits before vendoring it — MAME is the safer arcade
   route, but FBNeo is lighter.

## SOURCES

All repos were checked live 2026-11-29 via `gh api repos/<owner>/<repo>`
(stars, pushed date, licence as returned, archived flag). Search-verified
items (not `gh api`) are marked in the text: Shenmue's public release
date and activity (RecompHub), Pikmin's port playability (Open-Nectar),
SMS's port playability, Luigi's Mansion recomp playability, Kenzan's
"mostly playable" status (decompbuddy), SoR2 New Era's closed source,
the cooking leads, FFVI's disassembly activity (retroreversing), the
FFVII "Braver" port (ResetEra list), "BloodBorne for Windows" (not
verified by this lane). Archive.org title-level check 2026-11-29:
"Mario Party 4" — 88 hits; "Shenmue" — 382 hits; no verified disc item
in the top 5 of either search — file-level check owed at acquisition.

## PRODUCTION LOG

`docs/production-log/2026-11-29-god-within-industry-sources.md` — one-line
dated entry (LOCAL ONLY until the branch HOLD lifts, same as this doc).
