# God Within — Content Inventory & Translation

Owner order 2026-11-29 ~10:32 CST: the full picture, in the repo. What Tekken 5's
Devil Within brawler mode has, what we actually decoded from it, what is wired
into our God Within mode now, how every piece translates to our stuff, the extra
RPG elements Tekken 5 didn't have, what in our repos feeds this mode — and the
honest gaps.

**How to read the buckets in this doc — they are never mixed:**

| Bucket | Meaning |
|---|---|
| **WIRED** | Built on branch `godwithin/wiring-20261126`, proven playing (tests green, E2E green, frames viewed). |
| **RESKINNED** | WH art/characters/bodies in place on the branch, proven in the running game. |
| **DESIGNED** | Written down as a design only. No code, no build, not playable. |
| **MISSING / GAP** | Not here. Named plainly with the exact reason and the path to close it. |

The owner's framing is right in the main: the T5 files are decoded, the core is
wired, and the work ahead is reskinning + expansions. But "fully decrypted and
decoded" needs one honest correction up front (see §B): the Devil Within design,
the stage files, and the recompiled binary that plays are all real and verified —
but the game's own code overlays are still encrypted, stage geometry was never
extracted, and the enemy/boss/economy tables were never pulled from the code.
The design spec we build from is the published design (Tekken Wiki / Tekkenpedia
/ GameFAQs), confirmed against the extracted files where the files can confirm it.
Nothing in this doc claims more decoding than that.

Status of this doc: **inventory + translation design, on the branch, not merged.**
Branch: `godwithin/wiring-20261126` (mhvnsnt/western-heart). The mode itself is
draft PR #1861, unmerged — the owner's call to merge.

---

## (a) WHAT TEKKEN 5'S DEVIL WITHIN HAS

Source: `tekken5/TEARDOWN-DEVIL-WITHIN.md` (game-reverse-engineering,
branch `feat/tekken5-100-teardown-resume`) + published sources (Tekken Wiki /
Tekkenpedia Devil Within pages, GameFAQs CJ800 v2.30a). Devil Within is the
five-stage 3D beat-'em-up bundled with Tekken 5 (PS2, NTSC-U) — Tekken's
evolution of the Tekken Force modes, but with a real storyline and a fixed
protagonist.

### The story (Jin's, linear, one path)

Just after the King of Iron Fist Tournament 5, Jin hears his mother Jun Kazama
may be alive. He infiltrates a G Corporation laboratory run by subsidiary
"Medicern". Inside: super-soldiers, advanced robots, JACK units, a modified
Gun Jack, and Heihachi clones. Deeper in, Jin starts losing control to his
devil form. The lab is built on ancient ruins — Jin confronts True Ogre there,
then a mystical alien-ship-like location, ending with Monstrous Ogre.

**One protagonist, one line:** Jin Kazama only. No character select. No
branching. Every player plays the same five stages in the same order with the
same story.

### The 5 stages (progression = clear the stage, move to the next)

| # | Stage | Enemies | Boss |
|---|---|---|---|
| 1 | **G Corporation Lab** (Medicern facility) | G Corp soldiers, JACK units | **Modified Gun Jack** — Tekken 3 Gun Jack base, fires powerful projectiles, grabs up close |
| 2 | **Deeper Lab** (incl. child-bedroom room: fluffy sheep props, Heihachi clones) | JACK-5, G Corp super-soldiers | **Clone-Heihachi ×1, then ×3 simultaneously** — uses Heihachi's real moveset; clones coordinate (one attacks while others reposition) |
| 3 | **Ancient Ruins** (beneath the lab) | Ogre's mutants | **True Ogre** — NO snake arm in this version; fire breath, flight, teleportation, selected T3/TTT attacks |
| 4 | **Mystical location / alien ship** | Alien monsters (punch/kick fighters) | **Soul Sphere** — floating ball of energy: contact damage on touch, periodically spawns monsters to fight for it, stays airborne, repositions constantly, never engages directly |
| 5 | **Final arena** (same mystical zone) | (boss only) | **True Ogre, then transforms → Monstrous Ogre** — taller, yellow-tinged, whirlwinds, heavy stomps, powerful sweeps. **Both forms share ONE health bar** — must be beaten on the same bar |

Progression rules: linear 5-stage campaign, one clear = completion. There is
no levelling, no gear, no choices that change the path. What you earn by
playing better is points (see economy).

### Enemy types (6)

| Enemy | Behaviour (published) |
|---|---|
| G Corp soldiers | Human grunts. Approach, punch/kick strings, flank in pairs. Low HP. |
| Super-soldiers | Tougher soldiers, later stages. More HP, faster strings. |
| JACK units | Slow heavy robots. Big swings, high damage, armoured (don't flinch on light hits). |
| Jack-5 | Upgraded JACK, faster, projectile-capable variants. |
| Ogre's mutants | Stages 3–5. Punch/kick fighters, aggressive rushdown. |
| Alien monsters | Stages 4–5. Similar brawler AI, varied sizes. |

### Attacks / animations (the beat-'em-up kit — 13 inputs)

| Input (PS2) | Action |
|---|---|
| Square | Punch |
| X | Kick |
| Triangle | Block |
| Circle | Jump |
| Square + X | Throw |
| Square, Square, X | Combo: punch, punch, kick |
| X + Circle | Combo kick |
| Square + Circle | Uppercut |
| Square + Circle, X | Launcher (pop enemy up) followed by kick |
| L1 + Square | 5-hit combo ending in rising punch |
| L1 + X | Jump kicks |
| R1 + Circle | Forward roll (dodge) |
| R1 + Down, Circle | Back flip (dodge) |

Feel: Tekken-derived strikes (same animation family as versus mode), retuned
for crowd fighting — wide hitboxes, juggle launchers, ground hits on downed
enemies. Camera: third-person follow, auto-frames the player + nearest
enemies, pulls back in arenas/boss rooms. Devil Jin is the second playable:
transform by pressing **L1 + Triangle** while the **Devil Gauge** is full;
press again to transform back. The gauge fills as Jin fights / takes damage
deeper in the lab — the story reason is Jin losing control.

### Items & economy

- **Blue gems** — pickup: health restore.
- **Red gems** — pickup: Devil Gauge charge (feeds the transform meter).
- **Points** — earned per kill, per combo hit, per stage clear.
- **Rank S conditions** (multiplies total points — can reach the 100,000s):
  50-hit combo, beat the level fast, take minimal damage, take NO hits during
  the boss battle, maximize KOs.
- Points convert to **G (in-game money)** spent on customization parts.

### Completion rewards

- Devil Jin becomes playable in the main game.
- Devil Within is an alternate way to earn specific customize items.
- **100,000 G per character** for completing the mode (documented as
  "Complete the Devil Within mini-game (earns 100,000 G per character)").

### What Tekken 5's mode does NOT have (the gaps our RPG elements fill — §E)

No character select. No per-character stories. No levelling or gear
progression. No economy beyond points → G → customization. No between-lives
system — death is a restart, not a mechanic. No side games, no voyages, no
dreams, no trader, no face-pick, no co-op in the campaign. All of §E is ours.

---

## (b) WHAT WE HAVE DECODED (honest coverage, not "fully decoded")

### The disc and the files — verified

- **ISO:** Tekken 5 PS2 NTSC-U, 4,483,547,136 B, from archive.org
  (`ps-2-2004-tekken-5`). Held in-repo on releases `tekken5-iso-v1` /
  `tekken5-disc-v1`.
- **ISO9660 layout (verified):** SLUS_210.59 (689,304 B main ELF),
  TK5DATA0.BIN (2.07 GB), TK5DATA1.BIN (1.30 GB, high-entropy header),
  **TK5DATA2.BIN (244,426,640 B, `romD` named archive)**,
  **TK5DATA3.BIN (422,901,760 B, 10-entry table — the main ELF opens this
  directly)**, TK5DATA4.BIN (179,368 B raw ELF), TK5DATA5.BIN (423 MB, same
  table as TK5DATA3), IRXARC.BIN (305,024 B), IOPRP300.IMG (278,305 B).

### The Devil Within code — decoded and playing (Phase 2, Nov 21–23)

Verified by the Phase 2 lane, not trusted from notes:

- **devil.elf** — TK5DATA3 entry 4, LZ-decompressed to a valid MIPS ELF,
  **3,277,600 B** (sha1 `21fc158e…`). This confirms the coop project's
  claim "entry 4 = Devil Within". `make_elfs.py` built devil.elf
  (entry 0x0010069C, gp 0x00422C70, sha1 `c32d5df9…`).
- **DW data archive** — `dw_extract.py` pulled **325 files / 234 MB** from
  TK5DATA2 (directory 0x146 entries, 1 empty name skipped). Stage areas
  on disk, re-verified for this doc (2026-11-29): `lab_A`, `lab_B`,
  `egy_A`, `blu_A`, `blu_B`, `chr`, `makino`, `mpl` (+ `common/`,
  `script/`, `list/`, `stream/`, `test/`). `mpl.txt` gives the stage
  order **1 = lab_A, 2 = lab_B, 3 = egy_A, 4 = blu_A, 5 = blu_B**
  (each N-1 … N-6 rooms, boss room = N-5, save point = N-6). `chr/` is a
  character-test area and `makino/` a quest/test area — **not campaign
  stages**.
- **Ghidra exports** — devil.elf analysed with Ghidra 12.1.4 +
  ghidra-emotionengine-reloaded 2.1.38 + Temurin JDK 21:
  **388,835 instructions, 10,182 functions** (EE); IOP modules:
  **24,093 instructions, 656 functions** (4 modules: Sound Device
  Library, NU File Manager, NU SOUND, NU-Stream).
- **build_sheets** — Devil variant 10,182 functions / 388,835
  instructions; libraries libdev 148, libdma 5, libkernl 74, libpad 6,
  libmc 1.
- **gen chain** — `gen_rust` produced **11,477 functions** (9,079 stray
  instructions merged), 37,600 block leaders; `gen_vu` collected 14,006
  pairs, 3,994 new microcode pairs, 790 new blocks. **74 generated
  crates in a 77-member workspace** (the "66 crates" count in early
  notes was pre-split).
- **It plays** — `t5-headless` binary: **135,499,048 B, sha256
  `978c782d…`, standalone ELF, ldd clean.** Six headless playtests, 555
  device-seconds, ~40,000 frames, **0 unknown targets in every run**.
  Full chain proven: boot → memory card → title → menu → NEW GAME →
  controls → story intro → **in-engine 3D gameplay** (playtest-06
  frame_180: Jin in the game world — shirtless Jin in a gray industrial
  room, HUD health bar + devil-wing icon, minimap — own-eyes verified).
  The upstream source is MrPrinceYL/devilwithin-coop @791cf8a7 (Rust +
  Bevy static recomp, WIP, no licence) — the *pipeline run* is verified
  playing; the upstream repo itself is still WIP with no demo or release.

### What is NOT decoded — the honest limit

| Item | State |
|---|---|
| TK5DATA3 entries E0–E4 (code overlays) | **Header corrupt past magic — encrypted/obfuscated, not single-byte XOR.** The overlay deobfuscation routine was never found in the main ELF. The Devil Within module was identified by the coop pipeline's entry-4 claim (confirmed by the valid ELF), not by decrypting the overlays. |
| Stage geometry (stage 1–5 maps) | **Never extracted.** The 325 DW files are `.pak` / `.evd` / `.txt` / `_tex.pak` packs — geometry use by any lane is unproven until a stage renders from them. |
| Enemy placement tables | **Never extracted.** Enemy counts and spawn points come from the published design spec, not from the code. |
| Boss AI params | **Never extracted.** Boss behaviours in §A come from the published spec + GameFAQs, not from decompiled boss code. |
| Gem / point / rank tables | **Never extracted.** Blue/red gem values, point values, and Rank S thresholds are the published spec's, not the code's. |
| Devil Gauge mechanics | **Not confirmed in code.** The gauge-fill rule is the published spec's. |
| Audio / music | **Never extracted.** |
| `boss.txt` files | Present in `chr/` (boss1), `lab_B/` (boss2), `egy_A/` (boss3), `blu_B/` (boss5). **Missing in `lab_A` and `blu_A`** — the DW1 and DW4 boss-file mapping rests on the design spec, not on files. |
| Sparse ISO + disc part_00 files | **Gone from local disk** (were present Nov 23; lane-B verified the loss Nov 26). Rebuild needs the disc parts re-fetched from release `tekken5-disc-v1` (they are still staged there). |
| The compiled recomp (binary, sheets, exports) | **Live in the Phase 2 workdir only** (`~/workspace/_god-within-wireup-20261120/verify/`) — NOT staged in any repo. That is a staging gap (see §F): the manifest is on branch `godwithin/urban-reign-redux` (commit `29e394f3`, byte-verified), but the binary + sheets + exports themselves are local-disk-only until someone stages them. |

So the owner's sentence needs one edit: **the Devil Within design is fully
recovered, the stage files are extracted, and the recompiled mode plays —
but the game code itself is not fully decrypted.** The translation in §D is
built on the design spec + the extracted files + the playing recomp, which
is the right foundation — it is not built on a complete decompilation, and
this doc does not claim one.

---

## (c) WHAT IS WIRED NOW (God Within mode on the branch)

Status: **WIRED** — built on branch `godwithin/wiring-20261126`, draft PR
#1861 (open, draft, mergeable, head e2b6839b as of Nov 27). Proven: 17/17
unit tests (`test/godwithin.test.mjs`), Roly-Polys hub test (7 areas, 40
regions, 288 scenes), CI runs 45872206702 (wiring) and 45905599585 (art
pass) all green on GitHub-hosted runners, E2E tap-path played end to end,
frames own-eyes viewed (live 3D Pantera vs Tou fight, reincarnate screen,
working Banabana hub, reborn intro). **Not merged — the owner's call.**

### The loop that plays end to end

Menu → STORY submenu → GOD WITHIN card → pick any GLB-backed fighter (83 of
85) → 7 rungs → fight → death → dream → voyage → face-pick → new vessel,
same rung → final Shrine vs the Assembled Soul → 100,000-shard payout.

### The 7 rungs (wired, in `GODWITHIN_RUNGS`)

| Rung | Title | Force | Difficulty | Pool (first fighters) |
|---|---|---|---|---|
| 1 | CHAPTER 1 — HELIX PALACE | Wood | 0.55 | pantera, demonio, skull, zui, sakura, michiko |
| 2 | CHAPTER 2 — CENTRAL MOUNTAIN | Fire | 0.62 | tou, retsu, bruno, thor, kingtyrant, slice |
| 3 | CHAPTER 3 — OCTAGONAL SHRINE | Earth | 0.68 | zen, demonio, yukihyo, docfrank, purplerain |
| 4 | CHAPTER 4 — PALACE OF DREAMING | Metal | 0.74 | samura1, cyborgx, burger, scimitar, negativo |
| 5 | CHAPTER 5 — THE FINAL SHRINE | Water | 0.80 | phantom, dio, nightwolf, star, awapop, kinpo |
| 6 | THE TRADER — PHANTOM MARKETPLACE | — | 0.85 | scimitar, burger, awapop, slice |
| 7 | FINAL — THE SHRINE (Assembled Soul) | — | 0.95 | (boss only) |

### What is in, piece by piece

| Piece | State | Evidence |
|---|---|---|
| 5 DW chapters → WH stages (Helix Palace, Central Mountain, Octagonal Shrine, Palace of Dreaming, Final Shrine) | **WIRED + RESKINNED** | `GODWITHIN_CHAPTERS` in `game/js/godwithin.js`; stage art on the intro screens (repo thumbs) |
| 12 anchors → guardians | **WIRED + RESKINNED** | `GODWITHIN_ANCHORS` (verified in the file): PYRAMSTP→TOU, TAJI→SAKU RA (SHA's vessel), STPAUL→SKULL, PYRAMID→RETSU, SHRINE→ZEN, GODDESS→SAKU RA, PRAYER→RAVE (stand-in — BYOU has no GLB), NASKA→PHANTOM, TENG→GYOU, DEVIL→DEMONIO, BIGHEAD→DIABLO, PYRAMSUN→PANTERA |
| 5 DW bosses → WH bodies | **RESKINNED** (behaviour = DW, body = WH) | Modified Gun Jack → SAM-UR-A1; Clone-Heihachi ×3 → three GYOU; True Ogre → DIABLO; Soul Sphere → PHANTOM; True→Monstrous Ogre → DEMONIO (shared-health-bar transform — matches WH canon: default unwinged demon, winged Devil only on transform with a full meter) |
| Pick ANY fighter (not Jin-only) | **WIRED** | 83 of 85 roster fighters selectable as the starting fighter AND as vessels. `byou` + `ryuji` are never offered — no GLB exists anywhere (GW-1, GW-2). Never invented. |
| DW base kit (punch/kick/block/jump/throw, launcher, uppercut, L1 5-hit combo, jump kicks, rolls) | **WIRED as data** | `GODWITHIN_COMBAT.dwBaseKit` — 11 inputs from the T5 input table. The kit is the mode's contract on the WH fight engine, not a second engine. The "Heart and Mind Within" brawler (`game/js/brawler.js`, 5 stages, any WH fighter) stays the free-roam companion. |
| Devil Gauge → Soul Surge | **WIRED** | Gauge fills as you fight / take damage. Full gauge = transform: DEMONIO unwinged → winged Devil; every other playable = 10-second Soul Surge. |
| Blue/red gems → Soul Shards | **WIRED** | Blue shards heal; red shards charge Surge. One wallet (**WHIdentity**) shared across God Within, Dream, Banabana, and the Trader. |
| Points / Rank S → shards | **WIRED** | Points → Soul Shards; Rank S (50-hit combo, fast clear, minimal damage, no hits in boss fight, max KOs) → shard multiplier. |
| 100,000 completion payout | **WIRED** | `completion: 100000` in the economy table — owner-adjustable, per the T5 per-character payout. |
| Death → dream (LSD) | **WIRED** | One LSD dream night on every death (`DreamSys.startDay()`); day-end minimum **+20 shards** (the `dream.html` rule). Skipped, never blocking, if its data/module fails. |
| Death → voyage (Banabana) | **WIRED** | SAIL button on the reincarnation screen mounts the Banabana hub overlay — area → region → scene, one item per scene, **288 scenes**, winnings pay Soul Shards. Ported byte-identical from the Sato phase-2 slice. |
| Death → face-pick (RNF) | **WIRED** | Interactive face strip on the reincarnation screen: pick eyes/nose/mouth; scored against the chosen vessel's TRUE face. **Art 50 = TRUE face** (mission briefing + 500-shard bonus); **Art 40 = offered**; **Art 30 = wearable copy** (no briefing); below 30 = not offered. (The full RNF minigame slice itself is still gated — see §F. The face-pick here is the ritual, not the full 12-stage game.) |
| Reincarnate → new vessel, same rung | **WIRED** | Vessel cards from the FULL 83-fighter pool (`chooseGodwithinVessels` — explicit affinities score; the other 49 fighters get the documented neutral fallback of all .3, not invented per-fighter stats). Diablo gated at 3+ deaths. Forces carried over; cleared guardians/bosses persist across deaths. |
| Trader rung + economy | **WIRED** | Trader buys/sells forces with shards; the slot (9 soul kanji, 3 of a kind 10×, 2 pays 2×) + Chō-han dice. Jackpot pays shards, **never a force** — that line keeps the Trial honest. |
| Camera + blocking door | **WIRED as rules** | Third-person follow, auto-frames player + nearest enemies, pulls back in arenas (WH-original implementation of the DW rule). The door **DOES block until the room is cleared** — the Redux 0.5 bug ("the first door doesn't block you while enemies are still alive") is the anti-spec and the regression test. |
| Screen art pass | **RESKINNED** | Nov 26 art pass (CI green): shrine/Helix/octagonal/palace banners from repo stage thumbs, solid hub overlay, VS splash, new sea key art (`game/assets/godwithin/banabana-sea.png` — generated, no sea art exists in the repo). Draft copy is the owner's to rewrite ("DEATH IS NOT THE END"). |
| Per-character stories | **DESIGNED only — NOT wired** | The 7 rungs are the same for every fighter today. Same chapters, same guardians, same story beats. The per-fighter story structure is §D — a proposal, not a build. |
| Rank-and-file mob brawling (waves of mobs → room clear → door) | **DESIGNED only — NOT wired** | The mode as wired is Trial fights (1v1 vs guardian/boss) + between-lives systems. The DW crowd-brawl loop with mobs is data + rules, not a tested loop. See §F — this is the biggest remaining build after reskinning. |
| DW 2-player co-op | **MISSING** | devilwithin-coop's headline feature is unverified; Phase 2 proved single-player headless only (GW-12). DW chapters ship single-player until co-op verifies. |

### What feeds the mode from THIS repo (mhvnsnt/western-heart)

| In-repo piece | What it gives God Within |
|---|---|
| `game/js/modes.js` — STORY (Trial) spine | 7 stages, 5 Forces with stat effects, VESSEL_AFFINITY (36 vessels), `chooseReincarnation` (Diablo gated 3+ deaths), `buildAssembledSoul` final boss, EM_FACE piece-pick. The Trial ladder God Within climbs. |
| `game/js/brawler.js` — "Heart and Mind Within" | The free-roam brawler companion: 5 stages, any WH fighter. Offered from the God Within clear screen ("descend again, free-roam, same soul"). |
| `game/js/dream-system.js` + `game/dream.html` + `game/data/dream-stages.json` | The LSD dream system: one dream = one day, mood graph = ranking, 40-day clock. Places are WH canon (Palace of Dreaming = Water land). No LSD stage names, Grey Man, or LSD entities appear. |
| `game/js/rolypolys-hub.js` + `game/data/rolypolys-world.js` | The Banabana hub: 7 areas, 40 regions, 288 scenes, one item per scene, per-area endings, the Trader's Slot, Bull Run, Shooting Gallery, Cooking School. Ported byte-identical from the Sato slice (one real bug found + fixed in the port: `el()` dropped every sibling after the first — the only divergence). |
| `game/transmigration.html` | The transmigration face-pick flow (die → face-pick → mission → Nameplate → die again; 8 creature lives, ninth life Rin returns). The RNF ritual plugs into this. |
| `game/js/stages.js` + `game/js/mainmenu.js` + `game/js/main.js` | Stage definitions (`GODWITHIN_GUARDIAN_ROOMS`), the GOD WITHIN card (STORY submenu), and the data-action router (`mode-godwithin` → `startMode('godwithin')`). |
| `game/js/asset-config.js` + `MODEL_URLS` / `ROSTER.md` | The roster: 85 entries, 83 GLB-backed. Roster GLBs live in the private B2 bucket behind the Cloudflare Worker remote base (owner 2026-10-31 no-card route); `assets/models/*.glb` are in-tree blobs. There is NO `roster/` GLB directory in the git tree (0 paths). |
| `teardown/eastern-mind/` (5,707 files) + `CANON.md` | Eastern Mind canon + bitmap palettes ("Colour Is Law"), the Trial's lands, the Nine Souls, the Face/Book/Mirror/Sea/Rock Threshold. |
| `teardown/customization/parts-converted/defjam/CATALOG.json` | 1,201 converted Def Jam parts entries — **NOT re-verified** (GW-13). The CAW-structure pull for WH customs rests on this catalog until someone re-reads it. |

### What feeds the mode from OTHER repos and games

| Source | What it gives | State |
|---|---|---|
| **mhvnsnt/game-reverse-engineering** — `harvest/brawlers` @fe4eed4 | Urban Reign recomp v1.4.1 (GPL-3.0, thiagordsfx — playable, 9,878 PS2 functions, 60 FPS, up to 8 players, mod SDK + Blender plugin); Def Jam Vendetta recomp v0.7.3 (GPL-3.0, jcsix694); Def Jam: Fight for NY recomp v1.2.0 (MIT, vyanhursky — "all game functionality working"); Def Jam modding tools (MIT — Create-a-Fighter fitting room, texture restoration) | Pulled whole, working. FFNY GA v1.2.0 refresh owed (GW-10); Vendetta 782-vs-783 blob gap not re-verified (GW-11). |
| **game-reverse-engineering** — branch `godwithin/urban-reign-redux` (commit `29e394f3`) | Urban Reign Redux v0.5 manifest: Mod Manager 1,176,180,939 B + Editor 54,476,021 B, whole-file sha256 `ad222bad…` (24-part streaming-verify PASS). Redux content: updated fighters incl. Tekken guests, grounded idles, skeleton repairs, moveset/sound fixes, HD texture packs, story stages opened to multiplayer, Mod Manager pack system, creator Editor, DW stage-1 content. | Pulled whole, verified. **Shape is the owner's call** (GW-9): 24-part release vs single-asset re-upload. No licence declared. |
| **game-reverse-engineering** — branch `godwithin/defjam-sources` (commit `b71cb53`) | Def Jam manifest (`decomp-recomp/DEF-JAM-GODWITHIN.md`): Vendetta + FFNY + tools, in-hand, NOT re-pulled. Icon + Takeover gaps recorded there. | In-hand. |
| **game-reverse-engineering** — branch `godwithin/devil-within-sources` | Devil Within sources manifest + gap report (docs only, no code pulled). Closest source: devilwithin-coop @791cf8a7. | Docs only. |
| **game-reverse-engineering** — `tekken5/TEARDOWN-DEVIL-WITHIN.md` (branch `feat/tekken5-100-teardown-resume`) | The DW design spec: 5-stage flow, bosses, combat table, gems/economy. | The spec §A is built from. |
| **game-reverse-engineering** — releases `tekken5-iso-v1` / `tekken5-disc-v1` | The T5 ISO + disc parts (TK5DATA2.BIN.part_00 244,426,640 B + TK5DATA3.BIN.part_00 422,901,760 B + IRXARC.BIN + TK5DATA4.BIN + SHA256SUMS). | Staged. The sparse ISO rebuilt from them is gone from disk (GW-15) — re-fetchable from the release. |
| **game-reverse-engineering** — `decomp-recomp/` harvest (62 projects) | The wider pool this mode draws from: TekkenTagDecomp, Tekken3Recompiled, tekken5-recomp (embryonic), TKMovesets, plus the brawlers above. Also `wrestling-game/teardown/def-jam-fight-for-ny/` (FFNY teardown: FIGHTER.XML 142 fighters, VENUE.XML 48 venues, 7,948 CAW files — counts NOT re-verified, gap G14). | Pulled whole where working; gaps named in the harvest inventory. |
| **Sato games — releases** `sato-eastern-mind-20261120` (9 assets, ~3.42 GB, sha256-verified) + Chu-Teng 2020 fan translation | Eastern Mind + Chu-Teng discs + translation. Engine path: ScummVM Director (GPL). Tong-Nou canon, the Trial spine, transmigration, the 5 Magatamas, the Katana of Five Forces. | Pulled whole. |
| **Sato games — release** `sato-lsd-20261120` | LSD disc, byte-identical. Dream system source: klnuno/lsd-decomp (MATCHING 1,447/1,447 fns) as truth; LSDRevamped + TheShovel `lsd-web` as working bases. | Pulled whole. |
| **Sato games — release** `sato-rolypolys-20261120` | Roly-Polys World Tour disc: 7 areas, 40 regions, 288 scenes, endings, ITEM system, anchors, vignettes. The Banabana hub + 4 minigames are built WH-native from the verified catalog (no complete working implementation exists anywhere found). | Pulled whole as catalog; hub built WH-native. |
| **Sato games — release** `sato-planetokio-rhythm-20261120` | RNF BIN **complete 29/29** (119 assets). Planetokio Discs 1–3 **complete** (26+27+28 parts + CUEs + manifest, landed Nov 22). | BIN + discs in-hand. **Still missing:** scans RAR parts 004–010 (7 parts), RNF manual PDF, scan PNGs, art book, OST (GW-16). The lane-3 upload worker died 2026-11-20 on a GitHub failure uploading scans RAR part-004 and is not running. |
| **Sato games — Planetokio sky layer** | Floating ward-islands, Collect Virus possession arcs, Tokyo Tower axis, Intergalactic Collect Exhibition ascension ending, hub POIs (clinic / save / store / stamp post). | **Design-only in WH** (GW-6). The discs are in-hand in the other repo now; the sky layer is data + entry points in `GODWITHIN_SKY`, not built content. |
| **NOT included — Bannon** | Bannon is a separate repo and program (Claude Code's repo). It does not feed God Within mode and nothing from it is in this doc's scope. | Excluded by design. |

### The 16 featured playables (verified GLBs only — from the branch doc)

RIN, TOU, SAKU RA, KAI, PHANTOM (Jin's blade), RETSU, ZEN, GYOU,
PANTERA, DEMONIO (+winged/human forms), SKULL, SAM-UR-A1, DIABLO,
NIGHTWOLF, DXMMII, MEGAMI — all verified live Nov 26 (R2-200, in-tree
blob, or documented fallback: GYOU via spirit-form alt; NIGHTWOLF/DXMMII
via base keys; MEGAMI via non-cdn R2 filename). TRADER is economy host /
NPC only, not rostered (GW-17). KUTZ / REALIZZT are not rostered yet
(GW-18). The full pool is 83 fighters; the 16 above are the featured
cast with verified models.
