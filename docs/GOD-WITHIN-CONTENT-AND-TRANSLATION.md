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
