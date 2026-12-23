PARTIAL — assignments recorded, 0 wired; wiring and frame-data gaps named below.

# Western Heart — Best-fit assignment reasoning, 2026-12-22

Owner ask: rig/set named bases to characters without movesets, best fit by
canon/bios, and say which. This doc answers that for the 15 baked-but-unwired
T7 graph bases, then gives a **secondary shared-bank donor** for every
stub/no-code fighter, without stealing any primary assignment.

**Registry landed in `game/data/bestfit-assign-20261222.json` + additive roster module `game/js/roster-bestfit-originals.js` (not selectable until model replacement + rig gate + moves wiring per fighter).**
Source-base names are internal provenance labels only, never shipped names,
faces, costumes or canon (transfer-map rule; CANON Laws 1–2).

Basis: `showcase-audit/lane-a-tekken.md`, `lane-b-nontk.md`,
`base-assign/lane-b/shipped/` (7 originals), `base-assign/lane-c/DESIGN.md` +
`characters.json` (6 originals), `base-assign/lane-a/push/docs/` (dvj/nsb),
plus CANON/ROSTER bios in the showcase snapshot for the no-code fighters.

## Honest denominators — read first, do not blend

| Denominator | Count | Meaning |
|---|---|---|
| T7 graph codes | 51 | 36/51 wired to 41 WH fighters; 15/51 baked, unassigned before Dec 22 |
| Primary assignment (design) | **15/15** | 2 existing fighters (Demonio form, Master Sensei) + 13 new originals |
| Primary T7_MOVES wired | **0/15** | Assignment ≠ wiring. Wired stays 36/51 until a gated pack lands — never report 38/51 or 51/51 |
| New-original models replaced / roster-selectable / gate-clean | **0/13 · 0/13 · 0/13** | Concepts/designs only; promotion would move roster 84 → 97, an owner/board call |
| Frame data held for the 15 | **11/15** | Missing: `nsc`, `knm`, `nsb`, `nsd` (join 0/0/0 — graph alone does not name moves) |
| Baked clips | 9,272/9,274 | 2 quarantined: `kzm rotsm_534`, `knm motbin_429` (FK 1.4e-05) — stay quarantined |
| Secondary donor recommendations below | **32** | 8 no-code + 24 of 25 `bf-*` (Master Sensei already holds primary `nsb`) |
| Secondary donor wired / gate-clean | **0/32 · 0/32** | Recommendations only. `bf-*` dynamic gate is 0/25 clean today; a donor bank does not fix a rig |

Method: fit = (1) fighting style the bio/archetype already calls for,
(2) body/rig proportions the silhouette needs, (3) signature mechanic the
graph can actually express (stance, summon, warp, tackle, dive, counter),
(4) canon adjacency (land, soul, role) — in that order. A name pun never
outranks style (see Tarzanian Devil, §3).

---

## 1. Primary assignment — the 15 bases, and why each is the best fit

| # | Bank | Primary assignee | Bio/style reasoning (why this base, why this character) | Frame data |
|---|---|---|---|---|
| 1 | `dvj` devil-jin | **DEMONIO — devil transformation form** (existing) | Only soul whose bio is a disciplined karate saint named Demon, bowing to atone for an unnamed sin, vessel of RIN. Base form already plays the `jin` graph (76-move pack); `dvj` is that same frame transformed — winged, predatory, same inputs turned monstrous. No other character can take it without inventing a devil-bloodline, which CANON Law 1/2 forbids in the source sense: this is Demonio's own WH devil form, kit as data only. Trigger/cost/revert still owner-owed; devil model/attire missing. | Held (141 overlay) |
| 2 | `nsb` leroy | **MASTER SENSEI** `bf-master-sensei` (existing, owner-locked blend) | Archetype is literally Martial Arts Master / Precision, currently an 11-move stub on a Heihachi donor label. Leroy's kit is the elderly master's kit: chain punches, Hermit stance, parry/counter family — patience as a weapon, exactly Sensei's bio, and the only master-style bank among the 15 that is not already Diablo's. Blend rule stands: the 11 stub moves (Mars Counter, Iron Palm, Five Point Palm…) are the identity core, never overwritten; `nsb` fills empty inputs/stance only. | **MISSING** — source first |
| 3 | `elz` eliza | **VESPERA** — Blood-Moon Soul (new) | Eliza is the vampire: dive-kick rushdown fed by a blood meter. Vespera drinks recollection, not blood, kept her face through every death, conducts heel heat like an orchestra — the meter, the dives and the coffin-drop are her bio made mechanical. Ruda lucha springboards ride the same aerial graph. No other stub/no-code bio is a meter-fed aerial predator. | Held (87) |
| 4 | `nsc` fahkumram | **TAWAN** — Solar Ram Soul (new) | Fahkumram is the towering Muay Thai clinch/knee heavyweight. Tawan is written as a 2.1 m temple-fair Muay Thai champion, soul splintered off TOU, patience learned from the sun — collar-tie knees, plum throws, armored Dawn Guard advance map 1:1 onto the clinch graph and its proportions. | **MISSING** — derive from bake, never invent |
| 5 | `fen` feng | **TIESHAN** — Unmoving Mountain Soul (new) | Feng is kenpo stance-work: shoulder-check, palm wall, shifting stances that bank advantage. Tieshan is the elder who never left the shrine steps, "not a fighter, only a door" — Mountain Stance/poise is Feng's stance economy renamed to his canon. Broad low-built elder silhouette fits the rig. (Pattern-claim conflict: §4.) | Held (166) |
| 6 | `mry` geese | **AUGUST VANE** — Counterfeit King Soul (new) | Geese is the promoter-tyrant boss: parry into throw, ground wave, counters that punish you for attacking the man who owns the building. August Vane bought a soul splinter at the Phantom Marketplace, owns three arenas on paper, fights only when a contract he wrote forces him — Ledger Wave, Signet Parry Throw, Hostile Takeover. The most exact bio-to-kit match of the 13. | Held (106) |
| 7 | `crz` gigas | **GORAN** — Furnace Soul (new) | Gigas is the massive armored grappler who walks through hits. Goran is the gentle furnace-tender giant who volunteered to stoke the Destruction room's heart, apologizes before every throw — Furnace Heat (absorb → armor → throw) is Gigas's armor identity with a WH soul inside it. Catch-wrestling bearhug/slam fits the throw pairs. | Held (103) |
| 8 | `kzm` kazumi | **MADAME TORA** — Tiger-Mother Soul (new) | Kazumi is the matriarch karateka with a spirit-tiger summon. Madame Tora: every soul that dies young wakes once in her lap, children she never bore call her mother, tiger at her heel remembers what she doesn't. Summon + crisp karate entries + scolding throw is her bio verbatim. | Held (101); 1 clip quarantined |
| 9 | `ita` claudio | **CELESTIN** — Star-Oath Soul (new) | Claudio is the exorcist: starburst-charged fist, hop-kicks, polite menace. Celestin swore an oath to a star that is a hole where a soul escaped; each clean hit charges the gloved hand until he can punch the hole shut. Charge mechanic + hop-kick graph = the oath, mechanically. | Held (98) |
| 10 | `knm` kunimitsu | **MOTH VEIL** — Lantern Thief Soul (new) | Kunimitsu is the veiled short-blade trickster: stance, phantom-step, teleport rushdown, largest clip bank of the 15 (730/731). Moth Veil steals lit soul-lanterns so the dead can't find their face, misfiles souls, bows before she cuts — stealth/stance/teleport is her trade. Reskin explicitly strips fox/mask imagery. | **MISSING**; 1 clip quarantined |
| 11 | `leo` leo | **SOLENNE BRAM** — Rooted Sun Soul (new) | Leo is Bajiquan: rooted stance, elbow/shoulder power, Eight Extremes advance. Solenne is the bell-founder's apprentice who casts a bell for every ripened soul — "root first, then the bell." Root-and-Bell Bajiquan names the style her canon already implies; broad grounded silhouette fits. | Held (167) |
| 12 | `mar` marduk | **BRONCO HALE** — Dust-Tackle Soul (new) | Marduk is vale-tudo tackle-and-mount, the deepest throw bank of the 15 (15 pairs). Bronco is the pit-fighter from the scorched plains who believes every argument ends on the ground where the dust decides, tackled a Fire Tower priest mid-sermon. Dust Tackle/Mount Verdict/Forehead Sermon is that bio. (jotei conflict: §4 — the one real fight in this table.) | Held (210 vs INDEX 170) |
| 13 | `kaz` kazuya | **KADE VORNE** — Iron Verdict Soul (new) | Kazuya is Mishima karate as execution: electric uppercut punisher, cold procedural cruelty. Kade is the shrine court's headsman who has executed his own past faces and keeps their names in an iron ledger — Storm Verdict is the uppercut as sentence. Canon guard: no bloodline/devil-gene sense, spark recoloured iron-white/red, kit is data only. Diablo already holds Heihachi; this is the other Mishima chair, filled by a WH original, not a relative. | Held (125) |
| 14 | `mrz` noctis | **ELIO FENN** — Borrowed Crown Soul (new) | Noctis is warp + summoned arsenal, the prince who carries dead kings' weapons. Elio refused his ferry-throne crown and borrows dead fighters' weapons, returning each with a memory of his own; every warp costs a year. Borrowed Arsenal is the warp-blade graph with WH relics (oar-blade, bell-spear) instead of franchise shapes. | Held (106) |
| 15 | `nsd` lidia | **ZOFIA RENN** — Standing Law Soul (new) | Lidia is stance karate: disciplined, upright, pressure through form. Zofia is magistrate of the shrine's outer court who hears and decides every case standing — "sitting is how law becomes furniture." Standing-Law Karate is Lidia's stance system as jurisprudence. No national/political insignia carried over. | **MISSING** + throw-mask verify (§4) |

**Verdict on primaries:** 15/15 are best-fit, not leftovers. Each new original
was written *from* its bank's style, so bio and kit agree by construction;
the two existing-fighter assignments (Demonio, Sensei) are the only ones
where a pre-existing bio had to match a bank — and both match on style,
role and canon, with Sensei owner-locked. No swap among the 15 improves
any row: the nearest alternative pairs (Tieshan↔Zofia stance karate,
Vespera↔Moth Veil trickster) each break a signature mechanic (poise wall
vs standing pressure; blood meter vs blade stance).

---

## 2. Secondary shared-bank donors — 8 no-code fighters

Rule: secondary = **shared clip donor only** (stance/walk/light/throw and
style-family strings), renamed, gated per fighter. It never transfers the
primary's identity, model, meter or signatures, and never replaces an
own-source bank a fighter already holds. Where a fighter has a true own
source (T3/T6/TTT2/T8 rows), that source stays primary truth and the donor
only fills named gaps.

| Fighter (bio) | Best donor of the 15 | Why it fits the bio | Limits / honesty |
|---|---|---|---|
| **BYOU** — Sick Soul; sickness that moves wrong, unreadable stance-dance trickster, Wang Jinrei Xingyiquan base (owner ruling 2026-11-06), vessel Zui | `fen` (Tieshan) | Feng's stance-shifting kenpo is the closest held graph to Xingyiquan's deceptive stance economy: shift, shoulder, palm, never where the read said. Elder-master proportions suit the drunken-sick master read. | Byou's own Wang kit (T6 PSP rebuild) stays truth; `fen` donates stance/walk/light family only. Alt: `nsb` Hermit stance — rejected as first choice, frame data missing and Sensei's identity core. Bucket-404 blocker is separate. |
| **DOC FRANK** — Builder Soul / Android 9; mad scientist who built Cyborg X + SAM-UR-A1, then himself; theatrical, clipboard mid-fight | `crz` (Goran) | Gigas graph is the built-thing body: massive, armored, walk-through grappler — an android frame that absorbs and throws. Matches `doc-frank-big` model and the Immortality-room builder who chose his own vessel bolt by bolt. | Bank-map conflict unresolved (moveset says Bosconovitch, roster wires `gunjack`) — donor does not settle it; owner/lane call. Alt `mry` for parry/taunt theatre only. His own T3 Bosconovitch bank, where held, outranks donor clips. |
| **KEVIN** `baek-master-white` — Master Soul; taekwondo teacher, "the kick is the question, discipline is the answer," bows to every opponent | `nsd` (Zofia Renn) | Stance karate is the disciplined-teacher graph: upright form, stance pressure, textbook kicks delivered as lessons. Closest of the 15 to a master's kicking curriculum; Sensei's `nsb` is hands/Hermit, wrong limb for Kevin. | **Frame data missing for `nsd`** — donor clips can be bound, moves cannot be named/joined until sourced. Kevin's real problem is notation (207 moves / 13 inputs, Hwoarang donor) — no donor bank fixes input-starvation; wiring lane does. Base conflict (Kevin vs Baek file) stays owner-owed. |
| **DXMMII** — Rebuilt Soul; patchwork crash-test DJ, mimic who kept everyone's copies and mixes them, four-arm stance-switch system | `knm` (Moth Veil) | Largest, most stance-rich bank of the 15 (730 clips): stance entries, phantom steps, trickster strings = raw material for a remix fighter whose canon is literally stance-switching between copied styles. | **Frame data missing + `motbin_429` quarantined.** Mimicry system itself is still owed — donor gives him *a* deep stance bank, not copy-opponent. Four-arm states need their own gate; do not claim arms-out/floating from a two-arm bank. |
| **DOROWANI** — Mud-Croc Trickster; small, fast, goofy, fire breath, kappa-yokai croc, PURE T3 Gon pattern | `elz` (Vespera) | Dive-kick aerial rushdown is the only graph with his tempo: small predator, springboard entries, coffin-drop as croc slam. | **Gap-fill only, weakest fit of the 8.** His own `gon` bank is wired and source-true (175/93, closest to source in its lane) — donor must never replace it. Humanoid proportions on a bipedal croc will fail rig gate if forced; use only clips that pass, expect few. |
| **CHATUR** — Bridge Soul; True Ogre base, four-arm monster, PURE pattern, own `ogre` bank verified in arcade fight | `dvj` (Demonio devil form) | The only supernatural-monster graph of the 15: winged predatory stance/throws for a bridge-monster soul. Style-family match no human bank gives. | Own T3 ogre bank stays truth (284/202); `dvj` donates monster stance/throw family only, under CANON Law 1 — WH devil sense, never source devil-gene presentation, and never Demonio's transformation identity. Alt `crz` if owner wants zero devil adjacency. |
| **MEGAMI** — Shrine Soul; Jun Kazama base, gentle purifier, dynamic gate missing `walkFwd`, severe ankle/knee rig fails | `kzm` (Madame Tora) | Matriarch karate is Jun's family: shrine-mother, crisp entries into throws, spirit companion at heel. The single most natural donor pairing in this section — and it directly supplies the missing walk/stance family. | Quarantined `rotsm_534` excluded from any donation. Rig fails (ankles 77–107°, knee-back) are model/rig problems — donor clips bound to that rig manufacture bad proof until fixed and re-gated, same rule as Sensei. Her T8/TTT2 Jun rows stay move truth. |
| **MENAJERII** — Menagerie Soul; Roger Jr. base, animal fighter, missing `light`, ankle/knee rig fails | `mar` (Bronco Hale) | Tackle/mount/ground game is the animal graph: 15 throw pairs, pit grappling, forehead-first entries — closest held motion to a kangaroo-boxer's ground scramble. Supplies the missing light family from the deepest throw bank. | **Proportion mismatch is real** — human vale-tudo on an animal rig; expect partial clip pass at best, gate per clip. Inherits the Bronco/jotei conflict (§4): if `mar` primary changes, this donor must be re-decided. TTT2 Roger rows stay move truth. |

---

## 3. Secondary shared-bank donors — 25 `bf-*` 11-move stubs

All 25 are selectable originals with placeholder 11-move donor sets, no
`anim_bank`, no attire ladder, **0/25 dynamic-gate clean**. A shared bank
gives each a real stance/walk/light/throw family and a style string set
under WH names; it does **not** give grapple classes, signatures/finishers
or pin/submission identity — that is still the wrestling-systems lane.
Donor choice below is by archetype in the lane-B table. Multiple fighters
sharing one donor is intended (shared bank), but each needs distinct
renamed subsets/taunts or the roster reads as clones — subset selection is
a wiring-lane decision, flagged here, not made here.

| Fighter (archetype) | Donor | Fit |
|---|---|---|
| AARON RUBEN — Technical Grappler / Ring General | `mar` | Deepest throw/mount bank; ring-general control = tackle, mount, ground verdicts. |
| BRUTUS — Juggernaut / Pure Power | `crz` | Armored walk-through grappler; pure power with armor identity. |
| CIPHER — Speed / Agility | `knm` | Phantom-step stance trickster; speed as misdirection. Frame data missing — clips only until sourced. |
| CODY — Brawler / Interference | `kaz` | Punisher karate brawling; interference = arrive, uppercut, leave. |
| ECHO — Psychological / Aerial | `elz` | Dive-kick aerial predator; mind games from above. |
| EDWIN KENNEDY — Corporate Power / Calculated Brutality | `mry` | Promoter-tyrant counter kit; corporate power that parries and forecloses. Shares theme with August Vane — differentiate by subset (no wave/taunt overlap). |
| EL TORO DE ORO — Luchador/Power, canon VF5 Wolf | `mar` | Bull-rush tackle/mount for the Golden Bull. Canon Wolf bank is a 28-move stub; `mar` is the held depth. |
| FINXSSE — Power+speed, canon VF5 Lei-Fei | `leo` | Bajiquan stance power-speed. **Note:** held `vf-leifei` 812/415 is a real bank and outranks any donor here — wire that first; `leo` is fallback/gap-fill only. |
| HALL NIGHTER — Power Brawler / Endurance | `nsc` | Muay Thai clinch endurance: knees, plum, armored advance, still standing at noon. Frame data missing. |
| HOLLOW — Phantom / Psychological | `knm` | Veiled phantom-step; the name is the style. Frame data missing. |
| JAGER — Predator / Hunter | `kaz` | Cold punisher who waits, then executes; hunter patience, one uppercut. |
| KOBRA — Street Fighter / Chaos | `nsc` | Street clinch chaos: elbows, knees, long guard. Frame data missing. |
| MAIME — Technical Striking / Speed | `leo` | Rooted technical striking with stance entries; precision over chaos. |
| MASTER SENSEI — Martial Arts Master / Precision | — primary `nsb` | **No secondary.** Owner-locked blend (§1 #2). Listing him here only to keep the 25 denominator honest: 24 secondary + 1 primary = 25. |
| ONYX — Power Brawler | `crz` | Armored grappler bulk; brawler who walks through. |
| PABLO — Mythic Power / Bull Rush, canon VF5 El Blaze | `mar` | Dust-tackle bull rush; three-model mythic bull gets the tackle bank. Held `vf-elblaze` is 28 moves — donor is the depth. |
| STAN COMBS — Corporate Architect / Dirty Fighter | `mry` | Counter/dirty promoter kit; architect who wrote the contract and the low blow. Differentiate subset from Edwin/August. |
| STATIC — Electric Striker / Speed Brawler | `kaz` | The electric uppercut bank for the electric striker — most literal fit in the 25. Spark recoloured per WH canon, not source purple. |
| STICK-UP — Speed / Agility | `ita` | Hop-kick exorcist agility; stick-up = bounce in, charged strike, gone. |
| TARZANIAN DEVIL — Lucha libre / hardcore hybrid | `elz` | Aerial lucha dives. **Not `dvj`** despite the name: name-pun assignment would break CANON Law 1 adjacency and steal Demonio's transformation identity. Style outranks pun. |
| TITAN — Colossus / Immovable | `fen` | Mountain-stance wall: immovable is a stance economy, not just size. (If owner prefers bulk over stance, alt `crz`.) |
| TRIPLE XXX — Showman / High-Flying | `mrz` | Warp-arsenal showmanship: appear, flourish, borrowed weapon, bow. High-flying as theatre. |
| TYNESHIA — Street Queen / Technical Brawler | `nsd` | Standing-law stance karate: a queen who never sits, technical pressure. Frame data missing. |
| VIPER — Assassin / Precision Striker | `knm` | Short-blade assassin stance/teleport; precision from concealment. Frame data missing. |
| WRECK PATTERSON — Wrecking Machine / Demolition | `mar` | Mount-and-demolish ground game; wrecking as tackle, mount, burial. |

Donor load (secondary, 32 fighters): `mar` ×5 (Aaron, El Toro, Pablo,
Wreck, Menajerii), `knm` ×4 (Cipher, Hollow, Viper, DXMMII), `crz` ×3,
`kaz` ×3, `elz` ×3, `mry` ×2, `leo` ×2, `nsc` ×2, `nsd` ×2, `fen` ×2,
`ita` ×1, `mrz` ×1, `dvj` ×1, `kzm` ×1, `nsb` ×0 (Sensei primary only —
deliberately not donated further until frame data lands and his identity
core is safe). Load is a clone-risk flag, not a blocker: `mar`/`knm`
subsets must be partitioned by input family per fighter at wiring time.

---

## 4. Conflicts and blockers — flagged, not smoothed over

1. **BRONCO HALE vs `jotei` (the one primary fight).** Audit records a
   no-file pattern claim `marduk→jotei` (INDEX `no_file_characters` + GRE
   converter field). It is a pattern claim, not an assignment — no
   `jotei.json` exists — but Bronco Hale cannot become selectable until the
   owner explicitly retires or confirms it. Cascade: Menajerii + 4 `bf-*`
   secondary donations ride on `mar`; if jotei wins the bank, Bronco needs
   a new bank (none of the 15 remains) and 5 donor rows re-decide.
   Overlay denominator also conflicts: 210 (audit) vs 170 (INDEX).
2. **TIESHAN vs `birodo` (same shape, quieter).** Pattern claim
   `feng→birodo`, no file. Same owner retirement needed before Tieshan is
   selectable; Byou + Titan donor rows ride on `fen`.
3. **Frame data missing 4/15: `nsc` (Tawan), `knm` (Moth Veil), `nsb`
   (Master Sensei), `nsd` (Zofia Renn)** — join 0/0/0. Graph clips are
   baked/gated, but moves cannot be named, notated or T7_MOVES-wired until
   frame data is sourced and the join regenerated. Every secondary row
   donating from these banks (Kevin, DXMMII, Cipher, Hollow, Viper,
   Hall Nighter, Kobra, Tyneshia) inherits clip-only status. No frames
   invented anywhere in this doc.
4. **Quarantined clips 2/9,274:** `kzm rotsm_534` (Madame Tora; also
   Megami's donor) and `knm motbin_429` (Moth Veil; also DXMMII/Cipher/
   Hollow/Viper donor). Exclude or repair before wiring those throws;
   counts above already exclude them (584/585, 730/731).
5. **Throw-mask provenance:** `nsb`/`nsc`/`nsd` `rotsm.arc` are
   byte-identical in GRE. Throw contacts for Sensei/Tawan/Zofia (and their
   secondary donees) must be verified per bank, not assumed from the bake.
6. **Rig gates block proof, not assignment.** Sensei knee-back FAIL,
   Megami/Menajerii ankle-knee fails, `bf-*` 0/25 clean: binding donor
   clips to failing rigs manufactures bad proof. Fix rig → re-gate → bind,
   in that order, per fighter.
7. **Own-source outranks donor.** Dorowani (`gon`), Chatur (`ogre`),
   Doc Frank (Bosconovitch/gunjack conflict), Byou (Wang T6), Kevin
   (Baek/Hwoarang notation), Megami/Menajerii (TTT2/T8 rows), Finxsse
   (`vf-leifei` held bank): secondary donation fills gaps only. Any lane
   that replaces an own bank with a donor bank is a regression, however
   clean the donor clips are.
8. **Denominator traps:** wired 36/51 codes (not 36/50, not 38/51 after
   assignment); roster 84 selectable / 83 fighters (Madelyn test rig
   excluded); 13 originals selectable would be 97 — owner call; overlay
   INDEX sums 8,215 vs 8,660 claimed with a 16-move unexplained gap
   (upstream, not this lane's to fix, but do not cite 8,660 beside these
   assignments).

## 5. Answer in one paragraph

Primary: `dvj`→Demonio devil form, `nsb`→Master Sensei (owner-locked),
and the 13 originals exactly as designed — Vespera `elz`, Tawan `nsc`,
Tieshan `fen`, August Vane `mry`, Goran `crz`, Madame Tora `kzm`,
Celestin `ita`, Moth Veil `knm`, Solenne Bram `leo`, Bronco Hale `mar`,
Kade Vorne `kaz`, Elio Fenn `mrz`, Zofia Renn `nsd` — each best-fit by
style, silhouette, mechanic and canon, 15/15 assigned, 0/15 wired.
Secondary shared donors for all 32 remaining stub/no-code fighters are
tabled above (§2–§3), strongest Megami←`kzm`, Byou←`fen`, Static←`kaz`,
weakest Dorowani←`elz` and Menajerii←`mar` (proportion mismatch, gap-fill
only). Owner calls owed: retire/confirm `jotei` (Bronco) and `birodo`
(Tieshan) pattern claims, Demonio trigger/cost, frame-data sourcing for
`nsc`/`knm`/`nsb`/`nsd`, and roster promotion 84→97 if/when models gate.

— Muse Cape
