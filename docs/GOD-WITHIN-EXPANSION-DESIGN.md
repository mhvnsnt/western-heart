# God Within — Expansion Design

PARTIAL — design record: items marked not-yet / still-owed inside are open work, declared here per RIGHT_FIRST_TIME §6 (2027-01-01 forward-merge).

Owner order 2026-11-29 ~10:42 CST (+ correction ~10:48 CST): the T5 base
(5 stages, 6 enemy types, 5 bosses, 13 inputs, gauge, gems, 100,000 G per
character, Jin-only, one straight story) is what we expand on. This doc
designs the expansion in four parts: (1) way more enemy types, (2) more
bosses, (3) more stages, (4) a deep-dive on combat inputs + gauge + gems +
economy, expanded in detail.

Companion doc: `docs/GOD-WITHIN-CONTENT-AND-TRANSLATION.md` (the inventory —
what T5 has, what we decoded, what is wired now). This doc does not repeat
it; it builds on it. Status: **expansion design, on the branch, not merged.**
Branch: `godwithin/wiring-20261126` (mhvnsnt/western-heart). Nothing here is
built. Nothing here is canon until the owner says so.

**How to read the buckets — they are never mixed:**

| Bucket | Meaning |
|---|---|
| **WIRED** | Built on the branch, proven playing. |
| **DESIGNED** | Written down as a design only. No code, no build, not playable. |
| **PROPOSAL** | This doc's new proposal. The owner's call. Never presented as decided. |
| **MISSING / GAP** | Not here. Named plainly with the exact reason and the path to close it. |

**Canon verdicts — every proposed element carries one (owner correction
~10:48 CST):**

| Verdict | Meaning |
|---|---|
| **FITS** | Fits Western Heart + Eastern Mind canon as proposed. |
| **NEEDS CANON REWORK** | The idea does not fit WH/Eastern Mind canon as framed. It needs a rework (or a drop) before it can be built. Never presented as decided. |
| **ON HOLD** | The owner has not approved the idea. It stays parked until he calls it. |

**Confirmed YES by the owner (~10:48 CST):** Sato games — the LSD dream
emulator and Rhythm 'N' Face — feeding the mode as minigames / parts of the
playthrough. Urban Reign Redux feeding the mode as minigames / parts of the
playthrough (missions, co-op arenas, Mod Pack + Editor patterns). Those are
settled. Everything else proposed here is a proposal.

**ON HOLD — Collect Virus possession arcs (owner correction ~10:48 CST):**
the inventory doc (§E2) had the Collect Virus possessing an anchor stage,
cured by a quest/vaccine, with the Intergalactic Collect Exhibition as the
ascension ending. The owner is NOT sure he is on board with that idea. The
arcs are **ON HOLD** — not settled design, not built, and this doc does not
rest the sky layer or any other section on the Virus framing. §D reworks the
sky layer to WH/Eastern Mind canon instead, and the Virus version is kept
in §I as a drop-or-rework question. His call.

**Industry-sources lane — referenced, not duplicated:** a separate lane
(`~/workspace/_god-within-industry-sources-20261129/`, deliverable
`docs/GOD-WITHIN-INDUSTRY-SOURCES.md`) is surveying MORE commercial /
industry-standard games for systems, mechanics, and minigames to reskin in
— minigames, progression/unlock, brawler combat/crowd, RPG systems. Its
checkpoint was STARTED 2026-11-29 ~10:49 CST; its doc had NOT landed when
this doc was written. This doc covers models, enemies, bosses, stages, and
the T5-base deep-dives (inputs/gauge/gems/economy). Where the two overlap
(combat systems, RPG systems), the industry lane's doc is the source for
outside systems; this doc is the source for the WH-native expansions of the
T5 base. Read both together.

---

## (a) THE QUALITY BAR — measured, not guessed

Owner law (2026-11-29): enemy and boss models must meet or exceed the
quality of the models already in the game — measured by polygon/triangle
counts, judged against the current roster. **KoC2 (King of Colosseum 2)
and VPW2 (Virtual Pro Wrestling 2) models are EXCLUDED** — the owner says
their models were not good enough to be in his game. They are never
proposed as enemy or boss models. (Their animation data is a separate
matter; this lane is about models.)

### Method

Triangle counts were measured 2026-11-29 with a pure-stdlib GLB parser
(`glb_count.py` in the lane workdir): per primitive, indexed-triangle
count = index count / 3, non-indexed = position count / 3. OBJ files were
counted by faces. Every file below was measured from real bytes — no
count in this table is guessed, estimated, or taken from a README. Where
a source could not be measured, the table says so and names the blocker.

### The bar

The roster does not have one triangle count — it has a range. The bar is
set from the **featured playable fighters** (the bodies the player
actually fights as and against):

- **FULL HUMANOID BAR: 16,000 triangles.** The lowest featured fighter
  measured is Pantera's shell fight model at 16,683. Any full-size
  humanoid enemy or boss must clear 16,000 to stand next to the roster
  without looking cheap. (Demonio 17,875; King Tyrant 19,304.)
- **SMALL / CREATURE FLOOR: 5,000 triangles.** The smallest in-game
  models measured are Baek (5,361) and Awa-Pop (8,121). Small enemies,
  creatures, and props clear 5,000.
- **THE CEILING IS NOT THE BAR.** The dense sculpted models — Megami
  (2,186,137), Burger attire 1 (1,911,939), Cyborg-X attire 1
  (1,915,208) — sit near 2M triangles. That is the high end of what
  the game already carries, not the minimum. A candidate does not need
  2M triangles. It needs 16,000 (or 5,000 small).
- **Attire builds vary.** The same fighter measures differently per
  build: Pantera's shell fight model is 16,683; her leomon attire is
  48,000 with 42 animations. The bar is judged per model file, not
  per fighter name.

### Measurement table — the roster (the bar itself)

| Model | File measured | Triangles | Vertices | Notes |
|---|---|---|---|---|
| Pantera (shell fight model) | `game/assets/models/pantera.glb` (jsDelivr, 7,625,912 B) | **16,683** | 11,376 | 18 meshes, 4 anims. Lowest featured fighter = the bar. |
| Demonio (shell fight model) | `game/assets/models/demonio.glb` (jsDelivr, 8,808,768 B) | **17,875** | 11,143 | 18 meshes, 4 anims. |
| King Tyrant | `game/assets/models/king-tyrant.glb` (Worker, 25,643,940 B) | **19,304** | 11,410 | 24 meshes. Worker copy is the OLDER build; repo file is 26,682,804 B — re-measure the repo file before using it as a boss body. |
| Pantera, leomon attire | `roster/pantera/attires/leomon/model.glb` (jsDelivr, 4,414,284 B) | **48,000** | 34,211 | 1 mesh, 42 anims. Same fighter, 3x the shell build. |
| Awa-Pop | `game/assets/models/awa-pop.glb` (jsDelivr, 405,888 B) | **8,121** | 4,758 | 31 meshes. Small-model reference. |
| Baek | `game/assets/models/baek.glb` (jsDelivr, 385,844 B) | **5,361** | 3,990 | 35 meshes. Custom-character material, not a main fighter — the small floor. |
| Burger, attire 1 (demon form) | `roster/burger/attires/attire1/model-rigged.glb` (jsDelivr, 19,830,600 B) | **1,911,939** | 1,003,047 | 1 mesh. Dense sculpt. |
| Cyborg-X, attire 1 | `roster/cyborg-x/attires/attire1/model-rigged.glb` (Worker, 86,192,130 B) | **1,915,208** | 991,082 | 1 mesh. Dense sculpt. |
| Megami, final combine v2 | `megami-final-combine-v2.glb` (on disk, 143,584,388 B) | **2,186,137** | 1,501,516 | 13 meshes / 31 prims; 6,678 primitive morph-target entries = 474 named morphs. The ceiling. |

### Measurement table — candidate sources

| Source | Model measured | Triangles | Verdict | Notes |
|---|---|---|---|---|
| **WWE 2K26** | Bannon (2K26) `bannon_2k26_flipped.glb` (on disk, 951,252 B) | **17,984** | **PASS** (full humanoid bar) | 1 mesh. Clears 16,000. |
| **WWE 2K26** | Viper (2K26) `viper_2k26_flipped.glb` (on disk, 997,848 B) | **17,997** | **PASS** | 1 mesh. Clears 16,000. |
| **WWE 2K26** | Neville (2K26) `neville_2k26_flipped.glb` (on disk, 4,221,468 B) | **60,954** | **PASS** | 14 meshes. Comfortably above the bar. |
| **WWE 2K26** | Ronye (2K26) `ronye_2k26_flipped.glb` (on disk, 26,886,828 B) | **99,837** | **PASS** | 6 meshes. Highest 2K26 body measured. |
| **Urban Reign** | char001–char072 OBJs (`teardown/urban-reign/models/`) | **UNMEASURED** | **CANNOT PASS YET** | The 72 extracted OBJs are bone-local vertex soup: positions/normals/UVs only, **zero triangle faces**, every chunk in an unknown bone's local frame. Bone bind matrices were never found (`tools/ur_bone_hunt.py` is a documented negative result; repo `TEARDOWN.md` lists "Character model decode" as blocked; `README-urban-reign.md` 2026-10-19). 242,569 verts total. No triangle count exists to judge. Unblocks: (a) binary RE finds face indices + bind matrices in the char PPKs (`.gyu` motion files are the documented lead), or (b) mesh capture from the running Urban Reign recomp (playable v1.4.1 — the models render in-game). Until one lands, UR models cannot be proposed as enemy/boss bodies on quality — the geometry is not a mesh yet. UR *systems* (missions, co-op, brawl loop) are unaffected and already confirmed. |
| **Def Jam Vendetta + FFNY** | (no model files on disk) | **NOT MEASURED** | **CANNOT PASS YET** | No Def Jam model files exist on this disk (defjam-work holds build `.o`/`.bin`/XML only). The FFNY teardown (FIGHTER.XML 142 fighters, 7,948 CAW files) lives in game-reverse-engineering, not on disk. Unblocks: extract via DefJam-Modding-Tools (static model authoring) or mesh capture from the running FFNY/Vendetta recomps, then measure the same way. Until measured, Def Jam models cannot be proposed as enemy/boss bodies on quality. Def Jam *systems* (grapple, crowd, weapons, CAW structure) are already wired as data rows and unaffected. |
| **WWE SvR 2007–2011 / 2K13–2K16** (recomps) | (no model files on disk) | **NOT MEASURED** | **CANNOT PASS YET** | `wwe2k-teardown/` on disk is docs only (124K). No SvR/2K model files on disk. Unblocks: mesh capture from the running recomps (SvR 2007–2011, 2K13–2K16 all playable), or PS-POLY export for PSP SvR models. The paid X-Rey tool ($15) covers SvR PS2 models + 2K24/25 — **not to be bought without the owner's say-so** (NO-SPEND law). Until measured, SvR/2K models cannot be proposed on quality. |
| **Tekken 7 (native)** | (no T7 files on disk) | **NOT MEASURED natively** | **N/A — already in the game** | The `_t7-gamefiles` scratch dir is gone from disk. But the roster's T7-based fighters ARE measured above via their WH GLBs (Demonio, Pantera, King Tyrant, leomon, Burger, Cyborg-X) — the T7 pipeline's output already passes the bar. Additional T7 fighters as enemies go through the same pipeline (TKMovesets + UEViewer `.uasset` extraction); their count is the WH GLB count once built. No separate native measurement is owed. |
| **KoC2 / VPW2** | (no model files on disk) | **UNMEASURED** | **EXCLUDED — owner law** | No KoC2/VPW2 model files were found on disk at all — the holdings are animation data (988 VPW2 / 5,090 KoC2 converted clip files, pair-grapple JSONs, videos), not models. Counts are unmeasured and, per the owner's law, irrelevant: **their models are excluded as enemy/boss bodies regardless of count.** Their animation data stays usable as a separate matter (pair-system source), which this lane does not touch. |

### What the table means for the expansion

- **Usable as enemy/boss bodies TODAY (measured + passing):** WWE 2K26 models (18k–100k) and every WH roster GLB (16k–2.2M). That is the whole measured pool.
- **Gated on a measurement lane:** Urban Reign (decode lane), Def Jam (extraction lane), WWE SvR/2K13–16 (capture lane). Each needs one lane to produce real meshes with triangle counts before a single body is proposed. The lanes are named in §I.
- **Never:** KoC2/VPW2 models, regardless of anything a future measurement might say.
- **The rule that governs every body below:** behaviour is pulled, the body is WH-original *unless* the body is a measured-passing source model used as itself — and even then, a real person's likeness (WWE stars, Def Jam artists) as a random enemy mob is a canon question, flagged NEEDS CANON REWORK wherever it appears. The standing pattern from the inventory doc is the JACK → automaton rule: pulled AI, WH-original shell. Direct imports of named characters as mobs need the owner's explicit yes.

---

## (b) EXPANDED ENEMY ROSTER — 6 → 18 types

**PROPOSAL — not built.** The mode as wired fights guardians/bosses 1v1;
there is no mob loop yet (inventory §F, gap X1 — the biggest remaining
build). The roster below is what that loop fights. Every type carries:
source, role, home stage, behaviour, triangle verdict (from §A), and canon
verdict. Behaviour is the pulled T5 / UR / Def Jam part where it exists;
where it does not, it is marked design.

### How WH fighters are introduced as enemies — the design question

The T5 precedent is Clone-Heihachi: the SAME character appears as an
enemy — first one, then three at once, using Heihachi's real moveset.
Western Heart therefore has two honest patterns, and the owner decides
which (or where each) applies. **This is flagged, not decided (see §I,
Q1):**

- **Pattern A — the fighter as themselves (T5 precedent).** A roster
  fighter appears mid-stage as a rival: same body, same moveset, same
  name, guarding a room or blocking a door. The player fights TOU, or
  fights three GYOU at once — the same way T5 fights three Heihachis.
  The fighter is also playable elsewhere in the game. Nothing about
  the fighter changes; the context (rival, guardian, toll) does.
- **Pattern B — a distinct variant.** The enemy wears a WH-original
  identity built on the fighter's body and moveset: a guard variant, a
  corrupted echo, a Threshold shade. The player never fights "TOU" the
  playable — they fight a shade that moves like TOU. This keeps the
  playable roster clean and gives the mob loop bodies without spending
  canon.
- **The question:** can a fighter appear as an enemy while also being
  playable in the same run — and if so, as themselves (A) or only as a
  variant (B)? The inventory doc's reskin rule already leans B for
  mobs (JACK → automaton: pulled AI, WH-original shell). But the
  guardian fights already do A (the 12 anchors ARE the fighters). The
  owner calls where the line sits for rank-and-file.

### The 18 types

**The T5 six (reskinned per the inventory doc — DESIGNED, not wired):**

| # | Enemy type | Source / behaviour | Home stage | Triangle verdict | Canon |
|---|---|---|---|---|---|
| 1 | **Palace guard** | T5 G Corp soldier: approach, punch/kick strings, flank in pairs, low HP | Ch. 1 Helix Palace | WH fighter-variant body: **PASS** (roster-measured) | **FITS** |
| 2 | **Mountain super-soldier** | T5 super-soldier: tougher, more HP, faster strings | Ch. 2 Central Mountain | WH fighter-variant body: **PASS** | **FITS** |
| 3 | **Helix automaton** | T5 JACK: slow heavy robot, big swings, high damage, armoured — does not flinch on light hits | Ch. 1–2 | WH-original shell on JACK AI: **PASS** (shell built to the bar; the shell itself is unmeasured until built — measure on first build) | **FITS** |
| 4 | **Upgraded automaton** | T5 Jack-5: faster JACK, projectile-capable variants | Ch. 2–3 | Same as 3: **PASS on build** | **FITS** |
| 5 | **Shrine-corrupted** | T5 Ogre mutant: aggressive rushdown punch/kick | Ch. 3 Octagonal Shrine | WH fighter-variant body: **PASS** | **FITS** |
| 6 | **Dream-entity** | T5 alien monster: brawler AI, varied sizes | Ch. 4 Palace of Dreaming | WH-original body: **PASS on build** | **NEEDS CANON REWORK** — the inventory doc framed these as Collect-Virus possessed forms. The Virus framing is ON HOLD (§I, Q2). Rework: a Threshold dream-entity — something the dreaming Sea washes up, or a soul that will not move on. The behaviour (varied-size brawler AI) survives the rework; the identity does not. |

**The 12 new types (PROPOSAL):**

| # | Enemy type | Source / behaviour | Home stage | Triangle verdict | Canon |
|---|---|---|---|---|---|
| 7 | **Market brawler** | UR street-brawl role: multi-enemy crowd fighter, wide swings, uses the crowd as cover | Phantom Marketplace | WH fighter-variant body: **PASS**. UR model body: **CANNOT PASS YET** (unmeasured — §A) | **FITS** as a role (WH body). UR *model* use is gated on the decode lane. |
| 8 | **Pit fighter** | UR crowd fighter: aggressive, feeds off the pit crowd, taunts between strings | Plains of Chi-U | Same as 7 | **FITS** as a role. |
| 9 | **Grappler** | Def Jam Vendetta grapple chain (pulled): grapple → hold/throw chain, limb targeting | Phantom Marketplace | WH fighter-variant body: **PASS**. Def Jam model body: **CANNOT PASS YET** | **FITS** (grapple system already a data row; TOU / PANTERA / RETSU lead). |
| 10 | **Crowd shover** | Def Jam crowd-as-hazard (pulled): the crowd reacts, shoves, pressures the ring edge | Marketplace / Plains | Not a fighter body — a stage hazard with a crowd rig. Measure the crowd rig on build (small floor 5,000). | **FITS** — the crowd is a hazard, not a fighter. |
| 11 | **Weapon thug** | Def Jam weapons (pulled): picks up stage weapons — Marketplace stalls, Plains debris, Palace props | Marketplace / Plains | WH fighter-variant body: **PASS**. Weapon meshes: measure on build. | **FITS** (WH-original weapons only — no Def Jam branded weapons). |
| 12 | **Kickboxer specialist** | FFNY Kickboxing style (pulled structure): long strings, leg kicks, pressure | Ch. 2 Central Mountain | WH fighter-variant body: **PASS** | **FITS** |
| 13 | **Submission specialist** | FFNY Submission style (pulled structure): clinch entries, joint attacks, ground control | Ch. 3 Octagonal Shrine | WH fighter-variant body: **PASS** | **FITS** |
| 14 | **Wrestler specialist** | FFNY Wrestling style (pulled structure): slams, suplexes, power game | Ch. 2 / Plains | WH fighter-variant body: **PASS** | **FITS** |
| 15 | **Nightmare shade** | WH fighter echo: a roster fighter's moveset on a shade body, in the dreaming | Ch. 4 Palace of Dreaming | WH fighter body (shade shader): **PASS** (same mesh as the roster fighter) | **NEEDS OWNER CALL** — this IS question Q1 (Pattern A vs B). A shade is Pattern B made flesh. If the owner picks A-only, type 15 is dropped and its rooms use rival encounters instead. |
| 16 | **Soul hound** | Beast enemy: fast quadruped rushdown, pack hunter, low HP, high speed | Ch. 5 Final Shrine | Small/creature floor 5,000. **No beast body measured yet** — no beast model exists in the measured pool. Needs a new build (or a measured source). | **FITS** as a role (beasts fit the Final Shrine); the body is MISSING until built/measured. |
| 17 | **Stone watcher** | BIGHEAD-adjacent: slow heavy watcher, armoured, sweeping attacks, does not flinch | Ch. 5 Final Shrine | WH-original shell on JACK-like AI: **PASS on build** | **FITS** |
| 18 | **Assembled fragment** | A piece of the Assembled Soul: mini-boss mob, one of the Soul's styles, fights like a fragment of a whole | Final Shrine | WH-original body: **PASS on build** | **FITS** — the Assembled Soul is WH canon ("it is you, assembled"); its fragments are its pieces. |

**What the roster needs from the mob loop (the build, §I):** mobs spawn
per room → room clear → door opens → next room. The blocking-door rule is
already wired; the spawn tables, the per-room mixes above, and the
per-fighter crowd retune (inventory gap R5) are the work. Spawn mixes are
proposed per stage in §D.

---

## (c) EXPANDED BOSSES — 5 → 11

**PROPOSAL — not built.** The wired 5 (SAM-UR-A1, three GYOU, DIABLO,
PHANTOM, DEMONIO) stay exactly as inventoried. The 6 below are new. Each
carries a kit sketch: attacks, phases, and what makes the fight
different from the other ten. All PROPOSAL, all canon-flagged.

| # | Boss | Home | Kit sketch | What makes it different | Canon |
|---|---|---|---|---|---|
| 6 | **THE TOLLKEEPER** (the Trader's toll fight) | Phantom Marketplace (rung 6) | Phase 1: 1v1 — the Tollkeeper fights with a ledger and a scale: every hit you land is "charged" (damage you take is converted to a shard debt shown on screen). Phase 2 (at half health): the market brawlers join (types 7 + 9) — the toll is collected by the crowd. Win condition: beat the Keeper OR pay the toll in shards (the economy already has `tollWin: 100` — a Trader toll fight is in the wired numbers; this boss is its body). | The only boss you can buy your way past. The fight IS the economy: pay, or fight the debt. | **FITS** — the Trader is WH canon (NPC economy host); the toll fight is already in the wired economy table. |
| 7 | **THE BULL** (Bull Run made flesh) | Plains of Chi-U / Central Mountain | Phase 1: telegraphed charges across the arena — the Bull lines up, paws, charges; the player must sidestep, not block (charges break guard). Phase 2: enrage — charges chain, the arena's fences become ring-outs. The Ox Dodge (TOU's road game) is the counter-teaching: dodge the charge, punish the recovery. | A boss that is pure movement: the fight is about where you stand, not what you throw. No other boss is a charge. | **FITS** — Bull Run is a wired hub game; TOU's road game is the Bull. |
| 8 | **TIDE-KAI** (KAI as Palace of Dreaming boss) | Ch. 4 Palace of Dreaming | Phase 1: tide pulls — the arena floor tilts toward KAI; the player fights the pull as much as the boss. Phase 2: wave slams — timed waves crash the arena, the player must be on high ground when they hit. Surge = the tide (KAI's transform meaning, inventory §D3). | The arena itself is the weapon: positioning matters more than combos. The only water boss. | **FITS** — KAI is the RNF Sea dancer and Cooking School host; the dreaming Sea is WH canon. |
| 9 | **NIGHTWOLF, GUIDE OF THE DEAD** | Final Shrine (after N deaths) | Phase 1: she does not attack — she *judges*: the player must land clean hits while she walks the arena, and every whiff is counted against them (the stumble/whiff rules from the fighting engine, turned into a mechanic). Phase 2: she answers — one clean, telegraphed strike at a time, each one a lesson (block it right, or lose a force). Only fightable after 3+ deaths (the Diablo gate's sister rule). | The only boss that grades you instead of trying to kill you. A skill check, not a DPS check. | **NEEDS CANON REWORK** — Nightwolf guides the newly dead (CANON Two Laws of Death). Fighting her may break canon: a guide who fights the dead she guides is a contradiction unless the owner reframes it (a test, not a fight — or she refuses and the fight never happens). Flagged plainly: this boss is a proposal that may need to be dropped. |
| 10 | **KUTZ + REALIZZT** (duo boss — two bodies, one soul) | Ch. 3 Octagonal Shrine | Two bodies, one health bar (the shared-bar rule from the Ogre transform, applied to a duo): KUTZ (guitarist side — ranged rhythm attacks, chord shockwaves) and REALIZZT (moshpit side — rushdown, crowd throws). They swap the lead on a beat — when the guitar plays, KUTZ leads; when it stops, REALIZZT charges. The player must track which half is live. | The only duo boss, and the only boss on a beat. Two bodies, one bar, one soul. | **FITS as fighters** (KUTZ/REALIZZT are WH characters) — but **NEEDS OWNER CALL** on debut order: they are not rostered yet (gap GW-18). Do they debut as bosses first, or join the roster first and boss later? His call. |
| 11 | **THE HERALD** (Assembled fragments, mini-boss set) | Final Shrine (before rung 7) | A trio of fragments (types 18), fought one at a time, each carrying one of the Soul's styles (one grapples, one strikes, one surges). Each fragment drops a shard cache; beating all three opens the final Shrine. The Herald is the set's name, not a fourth body — the fragments ARE the boss. | The only boss that is a set: three mini-bosses, one gate. The warm-up for the Assembled Soul. | **FITS** — fragments of the Assembled Soul, WH canon. |

**Boss count after expansion:** 5 wired + 6 proposed = 11. The 5 wired
bosses keep their pulled kits exactly (inventory §D2); the 6 proposed
bosses reuse pulled *shapes* (zoner / trio / monster / spawner /
two-phase / charge) with WH-original kits. No proposed boss copies a
boss kit from another game wholesale — the shape is the pull, the kit is
WH-original.

---

## (d) EXPANDED STAGES — 5 chapters (+Trader +Final = 7 rungs) → 12

**PROPOSAL — not built.** The wired 7 rungs stay exactly as inventoried
(5 chapters + Trader rung + Final Shrine). The 5 below are new stages.
Each carries theme, enemy mix (from §B), and boss. The Banabana hub's 7
areas / 40 regions already exist as voyage content (wired, not combat
stages) — ports can host market brawls in expansion, but they are not
new stages; they are the hub doing double duty.

| # | Stage | Theme | Enemy mix (§B types) | Boss | Canon |
|---|---|---|---|---|---|
| 6 | **PHANTOM MARKETPLACE** (full stage) | The Trader's market as a combat stage: stalls, crowds, alleys, the force market at its heart. Currently rung 6 is the Trader area only — this makes the market a place you fight through, not just shop in. | 7 Market brawler, 9 Grappler, 10 Crowd shover, 11 Weapon thug | **The Tollkeeper** (§C, B6) — pay or fight the debt. | **FITS** — the Marketplace and the Trader are WH canon; market brawls are the UR street-brawl translation. |
| 7 | **PLAINS OF CHI-U** (street pits) | Open-air fighting pits on the Plains: dust, fences, a crowd that never leaves. The UR street-brawl stage, WH-native. | 8 Pit fighter, 11 Weapon thug, 14 Wrestler specialist | **The Bull** (§C, B7) — the charge boss. | **FITS** — the Plains of Chi-U are WH canon (Pantera's pits, inventory §D3). |
| 8 | **PALACE OF DREAMING — THE DREAMING SEA** (depths) | Below the Palace: the dreaming Sea itself — the water the dream-vessel floats on. The "alien ship" read as a dream-vessel on the Threshold's Sea (wired rung-4 sub). | 6 Dream-entity (reworked), 15 Nightmare shade | **Tide-Kai** (§C, B8) — the tide is the arena. | **FITS** — the dreaming Sea is WH canon. The Virus framing is NOT used here (ON HOLD). |
| 9 | **CENTRAL MOUNTAIN PEAK — THE SKY GATE** | The climb above Central Mountain: the sky layer's entry. Tokyo Tower = Central Mountain peak (wired `GODWITHIN_SKY` entry). A crossing stage, not a fight stage — the challenge is the ascent itself: storms, thin air, falling. | 17 Stone watcher (peak sentries); no mobs — the mountain is the enemy. | **No boss** — the crossing is the test. Clearing it opens the sky islands. | **NEEDS CANON REWORK** — the sky layer was framed around Virus possession arcs + the Exhibition ending (both ON HOLD / rework). Reworked: the sky is the Trial's lands above the mountain — the Nine Souls' heights, the Threshold's upper reaches. What lives up there, and what the ending is, are the owner's to set. The stage shape (a crossing, not a fight) survives the rework; the content above the gate does not exist yet. |
| 10 | **THE OCTAGONAL SHRINE — PAR-FANG** | The true final gate (wired rung-5 sub: "the final gate before the Octagonal Shrine Par-fang"). The final Shrine fight happens AT Par-fang: the arena of the Assembled Soul, with the Herald set as its gate. | 16 Soul hound, 17 Stone watcher, 18 Assembled fragment | **The Herald** (§C, B11) as the gate, then **the Assembled Soul** (wired final boss, rung 7). | **FITS** — Par-fang is named in the wired rung text; the Assembled Soul is WH canon. |

**Stage count after expansion:** 7 wired rungs + 5 proposed stages = 12
(10 combat stages + the Sky Gate crossing + the Trader rung, which is
both market and stage). The 5 DW chapters map onto the 5 new stages as
well as the wired ones: the new stages are WH lands the DW campaign
never had — the expansion is WH geography, not more Tekken geography.
Stage geometry note (carried from the inventory doc, gap R6): no DW
stage has ever been rendered from the extracted packs — WH stages are
WH stages. New stages are built WH-native; the packs stay reference.

---

## (e) DEEP-DIVE — COMBAT INPUTS

### What T5 has (13) → what is wired now (12)

T5's input table (inventory §A) has 13 rows. The wired kit
(`GODWITHIN_COMBAT.dwBaseKit`) names 12. The mapping, verified against
the staged `godwithin.js`:

| T5 row | T5 input | Wired WH input | Status |
|---|---|---|---|
| 1 | Square — Punch | Punch | WIRED |
| 2 | X — Kick | Kick | WIRED |
| 3 | Triangle — Block | Block | WIRED |
| 4 | Circle — Jump | Jump | WIRED |
| 5 | Square + X — Throw | Throw | WIRED |
| 6 | Square, Square, X — punch, punch, kick | punch-punch-kick string | WIRED |
| 7 | X + Circle — combo kick | *(no separate wired name)* | **OPEN MAPPING QUESTION** — the wired kit has 'jump kicks' (L1+X) but no standalone X+Circle combo kick. Either it folds into a fighter's signature slots (§E, proposal below) or it is restored as a 13th base input. Flagged for the owner (§I, Q5). |
| 8 | Square + Circle — uppercut | uppercut | WIRED |
| 9 | Square + Circle, X — launcher followed by kick | launcher | WIRED |
| 10 | L1 + Square — 5-hit combo ending in rising punch | L1 5-hit combo | WIRED |
| 11 | L1 + X — jump kicks | jump kicks | WIRED |
| 12 | R1 + Circle — forward roll | forward roll | WIRED |
| 13 | R1 + Down, Circle — back flip | back flip | WIRED |

Feel (pulled): Tekken-derived strikes, retuned for crowd fighting —
wide hitboxes, juggle launchers, ground hits on downed enemies.
Third-person follow camera, auto-frames player + nearest enemies,
pulls back in arenas.

### The expanded WH input set — PROPOSAL (20 inputs)

The expansion keeps the wired 12 as the shared base kit and adds two
layers on top. **PROPOSAL — the owner decides the shape (§I, Q5).**

**Layer 1 — system inputs (4, PROPOSAL).** New inputs the DW kit never
had, one per pulled system:

| Input | What it does | Pulled from |
|---|---|---|
| **Grapple open** | Opens the Def Jam grapple chain: grapple → hold/throw chain, limb targeting. The entry to every throw. | Def Jam Vendetta grapple system (data row, godwithin.js). TOU / PANTERA / RETSU lead. |
| **Crowd shove** | Shoves an enemy into the crowd — the crowd reacts, shoves back, can be used as a stage hazard. | Def Jam crowd-as-hazard + UR crowd fights (data rows). |
| **Weapon pick-up / weapon attack** | Context-sensitive: pick up a stage weapon (Marketplace stall, Plains debris, Palace prop), then attack with it. One input, two jobs. | Def Jam FFNY weapons (data row). WH-original weapons only. |
| **Surge / transform** (L1+Triangle) | Full gauge = transform (DEMONIO) or 10-second Soul Surge (everyone else). Already the wired surge rule — counted here as the set's 16th input so the map is complete. | DW Devil Gauge → L1+Triangle transform (pulled). See §F for the full gauge design. |

**Layer 2 — fighter-signature slots (4, PROPOSAL).** Every fighter
fills the same 4 slots from their OWN moveset — same slots, different
content per fighter:

| Slot | What the fighter puts in it |
|---|---|
| Signature throw | The fighter's own throw. The live proof case: Pantera's paired throws — Winding Nut + Suplex, real T7 pair data, proven at the live 1.45 m connect. Every fighter's throw slot works the same way (their pair data, their throw). |
| Signature launcher | The fighter's own launcher (their pop-up move, retuned for crowd juggling). |
| Signature string | The fighter's own string (their punch/kick sequence, widened for crowd combat). |
| Signature special | The fighter's own special — their transform-adjacent move, their style-school technique, or their boss-kit piece. |

**Total expanded set: 12 base + 4 system + 4 signature = 20 inputs.**

### Per-fighter variation — the rule (PROPOSAL)

- **Same base kit, same slots, different content.** Every fighter gets
  the 12 base inputs and the 4 signature slots. What goes in the slots
  is that fighter's own moveset (Tekken kit + style schools + the
  fighter's pair data). A TOU plays differently from a PANTERA because
  their slots hold different moves — not because the input map changes.
- **Style schools shape the slots.** The 9 wired style mappings
  (TOU Streetfighting+Kickboxing, RETSU Kickboxing+Martial Arts,
  PHANTOM Martial Arts+Submission, GYOU Martial Arts+Streetfighting,
  RAVE Submission+Martial Arts, KAI Wrestling+Streetfighting, ZEN
  Submission+Martial Arts, SAKU RA Martial Arts+Submission, RIN
  Streetfighting+Martial Arts) decide what each fighter's slots can
  hold. A Wrestler's throw slot holds slams; a Submission fighter's
  holds joint attacks.
- **The crowd retune is the work.** The per-fighter crowd-combat retune
  (each fighter's versus moveset widened for mob fighting — hitbox
  widening, launcher additions) is a design rule, not a verified pass
  (inventory gap R5). The retune runs per fighter, starting with the
  featured 16. Pantera's paired throws are the proof case to copy.
- **Block rule (settled canon, carried — not a proposal):** back-turned
  guard is Tekken-strict, except multi-armed fighters get a data-driven
  guard with a 30% bleed chip handicap (built from Tekken armor and
  Power Crush plus SoulCalibur guard economics), with lows and throws
  hitting clean and no soul meter earned. That rule governs the Block
  input for every fighter in this mode.
- **Open question (§I, Q5):** one shared input map for all fighters
  (the DW way — one kit, skinned per fighter), or per-fighter maps
  (the Tekken way — each fighter's own movelist)? The proposal above
  is the shared-map shape with signature slots. If the owner wants
  per-fighter maps, the 4 signature slots become 4 per-fighter
  movelists instead. His call.

---

## (f) DEEP-DIVE — THE GAUGE (Devil Gauge → Soul Surge)

### What T5 has (pulled)

The Devil Gauge fills as Jin fights / takes damage deeper in the lab —
the story reason is Jin losing control. Full gauge + L1+Triangle =
transform into Devil Jin; press again to transform back. The gauge-fill
rule itself was never confirmed in code (inventory §B) — it is the
published spec's rule, not a decompiled number.

### What is wired now

`GODWITHIN_COMBAT.surge`: "Gauge fills as you fight / take damage. Full
gauge = transform. DEMONIO: unwinged → winged Devil. Every other
playable: 10-second Soul Surge." No numbers are wired — the fill rate,
the drain, and the per-fighter differences are all design, not code.

### The expanded gauge — PROPOSAL (all numbers are proposals, §I Q6)

**Fill rules (gauge max 100, PROPOSAL):**

| Action | Gauge gained |
|---|---|
| Landing a hit | +2 |
| Taking a hit | +3 (you fill faster when you are hurt — the devil answers pain) |
| KO on a mob | +10 |
| Room clear | +5 |
| Boss phase break | +20 |
| Rank S moment (50-hit combo landed) | +15 |
| Landing a paired throw (Pantera-style pair data) | +8 (throws are the surge's shape — the pair system feeds the gauge) |

**Drain rules (PROPOSAL):** Surge lasts 10 seconds, then the gauge
empties to 0. DEMONIO's transform drains over time while winged (about
20/second — roughly 5 seconds of Devil form from a full gauge, unless
he toggles back early) and empties on toggle-off. Taking a heavy hit
during Surge drains an extra 10 — a surge is not armour; it can be
broken. Blocking does not drain the gauge; whiffing does not fill it
(the gauge rewards contact, not flailing).

**Per-fighter surge flavors (PROPOSAL — the transform meaning is each
fighter's own, inventory §D3):**

| Fighter | What their Surge is | What it does (proposal) |
|---|---|---|
| DEMONIO | The transform IS the story | Unwinged → winged Devil on a full meter. The winged form plays the Devil kit: only 60 of 80 Devil inputs currently play a Devil move — **20 inputs have no move wired yet** (carried gap from the Demonio fix state; the gauge design assumes the 80 are completed first). |
| RIN | The tide | Surge heals over time (the sea rising) and the tide carries the player — movement speed up, knockback resistance up. |
| TOU | The bull charge | Surge adds charge attacks: every forward input becomes a charging strike; the Ox Dodge becomes a surge-cancel. |
| PANTERA | The beast unchained | Surge boosts throws: paired throws deal bonus damage and open a boss's guard (the Winding Nut / Suplex pair data, live). |
| PHANTOM | The blade drawn | Surge sharpens the blade: every strike gains range (the Ghost Blade's reach). |
| ZEN | Stillness | Surge slows the world: the player's inputs stay full-speed while enemies slow (the Still Soul's answer to a crowd). |
| GYOU | The moving soul | Surge adds afterimages: the player leaves a moving echo that draws enemy attacks. |
| SAKU RA | The bloom | Surge blooms: area damage around the player on every third hit. |
| All other fighters | (their transform meaning) | **TBD by the owner / fighter canon.** The table extends the same way: one line per fighter, their reason, their effect. No lane invents a fighter's transform meaning. |

**What a full gauge unlocks (PROPOSAL):**

| Unlock | Rule |
|---|---|
| Transform / Surge | As wired (DEMONIO winged Devil; everyone else 10-second Surge). |
| Surge-cancel | During Surge, cancel any move into any other move (the surge breaks the normal cancel rules). |
| Surge-throw | During Surge, a paired throw opens a boss's guard for a punish window. |
| Devil mastery (DEMONIO only) | Completing the mode as DEMONIO unlocks transform mastery: the winged form's drain slows (proposal — the T5 Devil Jin unlock, translated: completing the mode with a fighter unlocks that fighter's transform mastery). |

**Gauge and death (PROPOSAL, owner call — §I, Q6):** death is
progression, so the gauge question is whether momentum survives death.
Proposed: the gauge resets to 0 on death — a death costs momentum, and
the new vessel starts cold. Alternative (his call): the gauge carries
half across a death (the soul remembers the surge). Either way, the
gauge never carries across a *completion* — a new climb starts at 0.

---

## (g) DEEP-DIVE — GEMS (blue/red → shards)

### What T5 has (pulled)

Blue gems heal Jin. Red gems charge the Devil Gauge. The gems drop from
enemies and from breakables in the stages. Two details were never
confirmed in code (inventory §B): the exact drop rates, and whether blue
gems revive a partner in co-op (co-op itself is unverified in T5).

### What is wired now

Shards, one shared WHIdentity wallet: blue heals, red charges Surge.
That is the whole gem system as wired — two types, one wallet, no drop
rates in code.

### The expanded gem set — PROPOSAL (all numbers are proposals, §I Q7)

The expansion keeps blue/red and adds four shard types. Every type has
one job — a gem that does two jobs is a design smell.

| Shard | Colour | What it does | Where it appears | Drop rate (PROPOSAL) |
|---|---|---|---|---|
| **Heal shard** | Blue | Heals (as wired). | Mobs, breakables, room caches. | 10% per mob KO; 1–2 per breakable. |
| **Surge shard** | Red | Charges the Surge gauge (as wired). | Mobs, breakables, boss caches. | 8% per mob KO. |
| **Surge crystal** | Purple (NEW) | Instant +25 gauge — a surge shard in bulk. Rare, because it breaks the fill curve. | Boss caches only, and the Trader (rare stock). | 0% from mobs; 1 per boss cache. |
| **Gold shard** | Gold (NEW) | The economy's coin — the shard the Trader takes. Every shard type converts to gold at the Trader (the wallet is shared, so gold is a *role*, not a second currency). | Everything: mobs, breakables, room clears, bosses, the slot machine. | 5% per mob KO (1–3 shards); boss cache 50–100. |
| **Force fragment** | Green (NEW) | An ingredient, not a force: 3 fragments = 1 force, assembled by the Trader. The wired rule stands — forces are bought from the Trader, never won on a machine — fragments are how you *pay* for one without shards. | Boss caches, the Tollkeeper fight, rare mob drops. | 2% per mob KO; 1 per boss cache. |
| **Dream shard** | White (NEW) | Dream-night currency: earned in LSD dreams, spent in the dreaming (dream supplies, dream-vessel choices, the RNF face-pick's copy fee). | LSD dream nights (payout), dream-entities (Ch. 4). | 1 per dream night (payout); 3% per dream-entity KO. |
| **Threshold shard** | Black (NEW) | The Threshold's token: earned from nightmare shades and the Final Shrine; spent at the Threshold layer (the sky-gate crossing, Par-fang's gate). | Nightmare shades, Assembled fragments, the Final Shrine. | 3% per shade KO; 1 per fragment KO. |

**Drop-rate rules (PROPOSAL):** a mob drops at most one shard. A
boss drops a cache (gold + one purple + one green, every time — the
boss cache is guaranteed, not random; the randomness is in which
*mobs* drop). Breakables (crates, stalls, Palace props) drop 1–2 blue
or red. The slot machine pays gold shards only — jackpot pays shards,
never a force (wired rule, kept). The Trader's rare stock (purple
crystals, green fragments) rotates per rung — the Trader's stock is
part of the rung's design, not random.

**What the gems are NOT:** there is no "revive a partner" gem in the
proposal, because co-op is unverified in T5 and unbuilt in WH. If co-op
lands (inventory gap R10), the blue gem's revive role is the first
thing to revisit — and it needs the owner's call then, not now.

---

## (h) DEEP-DIVE — ECONOMY (100,000 G per character → the shard economy)

### What T5 has (pulled)

G is Tekken's money. Jin earns G from fights through the mode; the
per-character completion payout is **100,000 G**. G is spent on
customization (Tekken's customization mode — outfits, items, effects
for the character). The 100,000 G is the mode's big prize, once per
character. The T5 economy is simple: fight → earn G → spend G on
customization → complete the mode → 100,000 G.

### What is wired now

`GODWITHIN_ECONOMY` (wired numbers — **OWNER-ADJUSTABLE**, per the
code's own comment): `dreamNight: 20, guardianWin: 250, bossWin: 1000,
tollWin: 100, trueFace: 500, completion: 100000`. Slot machine: three
of a kind pays 10x, two pays 2x. Forces are bought from the Trader,
never won on a machine. Jackpot pays shards, never a force. One shared
WHIdentity shard wallet. The wired numbers are the starting point; the
expansion below proposes the rest. **Every number in this section is a
proposal — the owner sets the final numbers (§I, Q8).**

### The expanded shard economy — PROPOSAL

**Per-character payouts (PROPOSAL):**

| Event | Shards (PROPOSAL) |
|---|---|
| Dream night (LSD dream between lives) | 20 (WIRED) |
| Guardian win (one of the 12 anchors) | 250 (WIRED) |
| Boss win | 1,000 (WIRED) |
| Trader toll fight win | 100 (WIRED) |
| True face (RNF Art 50) | 500 (WIRED) |
| **Completion — first time with a fighter** | **100,000 (WIRED — the T5 number, kept)** |
| Completion — repeat with the same fighter | 25,000 (PROPOSAL — the anti-inflation rule: the big prize is once per fighter; a repeat climb pays a quarter) |
| Room clear (mob loop) | 50 (PROPOSAL — the mob loop's steady income) |
| Boss cache (guaranteed, §G) | 50–100 gold + 1 purple + 1 green (PROPOSAL) |

**What shards buy (PROPOSAL):**

| Purchase | Price (PROPOSAL) | Where |
|---|---|---|
| Forces (common tier) | 500 shards | Trader |
| Forces (rare tier) | 2,000 shards | Trader |
| Forces (epic tier) | 10,000 shards | Trader |
| Force fragments → force assembly | 3 green fragments (no shards) | Trader |
| Vessel card (new vessel, rung 1–2) | 100 shards | Vessel pick (reincarnate) |
| Vessel card (new vessel, rung 3–5) | 500 shards | Vessel pick |
| Vessel card (new vessel, rung 6–7) | 2,000 shards | Vessel pick |
| Face copy (RNF Art 30 — wearable copy without briefing) | 500 shards (WIRED `trueFace` is the true-face price; the copy fee is the proposal) | RNF face-pick |
| True face (RNF Art 50) | 500 shards (WIRED) | RNF face-pick |
| Extra dream night (beyond the one per death) | 50 shards | LSD dream (between lives) |
| Slot machine pull | 10 shards per pull | Trader / hub |
| Tollkeeper toll (pay instead of fighting) | The toll amount shown (scales with rung) | Phantom Marketplace |

**Rank S multipliers (PROPOSAL — the wired code has the Rank S rule
but no multiplier number; this fills it):**

| Rank | Conditions (wired, `pointsRank`) | Shard multiplier (PROPOSAL) |
|---|---|---|
| S | 50-hit combo, fast clear, minimal damage, no hits taken in a boss fight, max KOs | ×2.0 |
| A | Most of the above, some damage taken | ×1.5 |
| B | Clear, standard play | ×1.0 |
| C | Clear, slow / heavy damage | ×0.75 |

The multiplier applies to the event payout (guardian/boss/room-clear),
not to the 100,000 completion prize — the completion prize is fixed,
never multiplied. (A ×2.0 completion prize would be 200,000 shards for
one climb; the economy does not need that.)

**Sinks — what drains shards so the economy does not inflate
(PROPOSAL):**

| Sink | How it drains |
|---|---|
| Trader forces | The main sink. Forces are the thing every player wants; the Trader's prices are the drain. |
| Vessel cards | Every reincarnation past the first costs shards (100 → 500 → 2,000 by rung). Death is progression, but a new vessel is not free forever. |
| Face copies | The RNF copy fee (500) is a repeatable sink for collectors. |
| Dream nights | Extra dream nights cost 50 each. |
| The Tollkeeper | Paying the toll instead of fighting drains shards at the rung's toll amount. |
| The slot machine | A 10-shard pull that sometimes pays back (10x/2x) — a sink that feels like a game. |
| Reincarnation fee (first vessel free) | The first vessel after a death is free (death is the game's heart — the first new body costs nothing). Every *extra* vessel choice in the same reincarnate (re-rolling the vessel pick) costs 100 shards. |

**Inflation control (PROPOSAL):**

- The 100,000 completion prize is **once per fighter** (83 fighters ×
  100,000 = 8.3M shards maximum from completions — a finite pool, not
  an infinite one). After a fighter's first completion, repeats pay
  25,000.
- Trader prices are **flat, not scaling** (the owner sets them once;
  they do not rise with the player's shard count — a scaling Trader
  punishes the player for playing well).
- The Rank S multiplier never applies to the completion prize.
- The economy's steady state is the mob loop (50 per room clear) +
  Trader forces (500–10,000) — the loop earns, the Trader drains, and
  the balance is the owner's to tune from the live numbers once the
  loop plays.

**The 100,000 number — kept, and why (PROPOSAL, owner call):** the
wired code already has `completion: 100000` marked OWNER-ADJUSTABLE,
and it is the T5 number (100,000 G per character). Keeping it preserves
the translation (G → shards, 1:1) and the T5 prize structure. If the
owner wants a different prize, the one number to change is
`completion` — everything else in the table scales off the
per-event payouts, not off the completion prize.

---

## (i) THE DECISIONS THE OWNER HAS TO MAKE

Nothing in this section is decided. Each question names the choice,
the options, and what is blocked until he calls it.

| # | Question | Options | What is blocked until he calls it |
|---|---|---|---|
| **Q1** | **Playable vs enemy.** Can a fighter appear as an enemy while also being playable in the same run — and if so, as themselves (Pattern A, the T5 Clone-Heihachi way) or only as a distinct variant (Pattern B — guard variant, corrupted echo, Threshold shade)? | A: as themselves. B: variants only. C: both — guardians/rivals as themselves, rank-and-file as variants. | The mob loop's casting (§B, type 15 Nightmare shade, and every WH-fighter-variant enemy). The guardian fights already do A; the question is the mobs. |
| **Q2** | **Collect Virus possession arcs — rework or drop?** The owner is not sure he is on board. Rework the arcs to WH + Eastern Mind canon (e.g. Threshold-corruption arcs — a stage corrupted by the Threshold, cured by a quest), or drop them entirely? | Rework to WH/Eastern Mind canon. Drop. | The sky layer's content (§D, stage 9), the Ch. 4 dream-entity identity (§B, type 6), and the ascension ending (the Exhibition ending was Virus-framed). |
| **Q3** | **The sky layer — what lives above the Sky Gate, and what is the ending?** The Virus framing is ON HOLD; the Exhibition ending is ON HOLD with it. What is the sky, and what does the player reach there? | (His to set — the reworked sky is his design, not a lane's.) | Stage 9's content above the gate; the mode's ending. |
| **Q4** | **Enemy/boss body sources.** (a) Use the measured WWE 2K26 bodies (18k–100k, all PASS) as enemy/boss bodies — knowing they are real people's likenesses (a canon question: a real wrestler as a random mob needs his explicit yes)? Or WH-original bodies only? (b) Which measurement lanes run, and in what order: UR decode (face indices + bind matrices, or recomp capture), Def Jam extraction (DefJam-Modding-Tools / recomp capture), SvR capture (recomp capture / PS-POLY)? | (a) 2K26 bodies as enemies: yes / no / bosses-only. (b) Lane order: his call. | Every teardown-sourced enemy/boss body (§B, §C). WH-fighter bodies are unaffected — they are already measured and passing. |
| **Q5** | **Inputs.** (a) The X+Circle combo kick (T5 row 7) — restore it as a 13th base input, or fold it into the fighter-signature slots? (b) One shared input map for all fighters (the DW way, with signature slots) or per-fighter maps (the Tekken way)? | (a) Restore / fold into slots. (b) Shared map / per-fighter maps. | The expanded input set (§E). The wired 12 are unaffected. |
| **Q6** | **Gauge numbers.** The fill/drain numbers in §F (hit +2, hurt +3, KO +10, room +5, phase +20, 50-hit +15; Surge 10s; Devil drain ~20/s; heavy hit during Surge −10). And: the per-fighter surge flavors — the TBD rows (every fighter past the named 8). And: does the gauge reset to 0 on death, or carry half? | Numbers: approve / adjust. Surge flavors: his per-fighter calls. Death: reset / carry half. | The gauge build. The wired surge rule is unaffected. |
| **Q7** | **Gems.** The four new shard types (purple surge crystal, gold shard, green force fragment, white dream shard, black Threshold shard) — yes/no per type? And the drop rates in §G? | Per type: yes / no. Drop rates: approve / adjust. | The gem expansion (§G). Blue/red as wired are unaffected. |
| **Q8** | **Economy numbers.** Keep the 100,000 completion prize? The repeat-completion 25,000? Trader force prices (500 / 2,000 / 10,000)? Vessel card prices (100 / 500 / 2,000)? Rank S multipliers (×2.0 / ×1.5 / ×1.0 / ×0.75)? Which sinks, and how much? | Numbers: approve / adjust per line. | The economy build (§H). The wired payouts (20 / 250 / 1,000 / 100 / 500 / 100,000) are the starting point. |
| **Q9** | **Boss debut order.** (a) KUTZ + REALIZZT — debut as bosses first, or join the roster first and boss later? (b) NIGHTWOLF as a boss — reframe her as a test (she grades, she does not fight), or drop the boss? | (a) Boss-first / roster-first. (b) Test / drop. | Bosses B9 + B10 (§C). |
| **Q10** | **Beast bodies.** The Soul hound (type 16) has no measured body — no beast model exists in the measured pool. Build a new beast model (WH-original), or drop the type? | Build / drop. | Enemy type 16 (§B). |

**Also carried (from the inventory doc, not re-decided here):** the
owner calls already sitting with him — PR #1861 merge, Def Jam Icon,
Redux shape, STORY fix, NEW badge position, per-fighter stories
(template exists, beats his to write), the mob loop build itself
(inventory gap X1 — the biggest remaining build), and the 194 Megami
twerk source frames (unstaged, offered, unanswered).

---

## Sources

- `docs/GOD-WITHIN-CONTENT-AND-TRANSLATION.md` (inventory doc, branch
  `godwithin/wiring-20261126`, blob 7b3f492f) — the T5 base, the wired
  mode, the translation tables, the gap list. This doc's §B gaps are
  its §F gaps, renumbered.
- `game/js/godwithin.js` (staged copy,
  `~/workspace/_god-within-build-20261126/stage/game/js/godwithin.js`)
  — the wired kit, surge rule, economy table, anchors, rungs, style
  schools. The branch itself is slim and does not carry this file.
- `~/workspace/_decomp-recomp-harvest-20261120/DECOMP-RECOMP-INVENTORY.md`
  (62 projects) — Urban Reign, Def Jam, WWE teardown holdings.
- `~/workspace/_god-within-wireup-20261120/CHECKPOINT.md` (Phase 2) —
  the compiled recomp, the playtests, the staging gap (the recomp
  lives in the Phase 2 workdir only).
- `~/workspace/_sato-wh-minigames-20261120/INTEGRATION-DESIGN.md` —
  the Sato design (Trial spine, RNF face-pick, LSD dreams, Trader
  economy, Collect Virus arcs — the Virus arcs are ON HOLD per the
  owner correction ~10:48 CST).
- `~/workspace/_god-within-industry-sources-20261129/CHECKPOINT.md` —
  the industry-sources lane (started ~10:49 CST; doc not yet landed
  when this doc was written). Referenced, not duplicated.
- Measurements: lane workdir
  `~/workspace/_god-within-expansion-design-20261129/` — `glb_count.py`
  (pure-stdlib GLB triangle counter), `measure/` (9 fetched GLBs,
  working copies — re-fetchable from jsDelivr/Worker, clearable per
  the ONE-STORE RULE), `CHECKPOINT.md`.

*Doc written 2026-11-29. Expansion design only — nothing here is built,
nothing here is canon until the owner says so.*
