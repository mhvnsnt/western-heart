# God Within — Expansion Design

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
