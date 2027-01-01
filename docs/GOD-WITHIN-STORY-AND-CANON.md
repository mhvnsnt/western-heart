# God Within — Story and Canon

PARTIAL — design record: items marked not-yet / still-owed inside are open work, declared here per RIGHT_FIRST_TIME §6 (2027-01-01 forward-merge).

Owner order 2026-11-29 ~10:44 CST: the story side, in detail. Our game's story
and canon in our universe, all the character stories, how each character gets
their individual story, arenas, and playthrough — their own experience in this
mode — BOTH when you pick them AND when your character dies and you get
reincarnated as a different character. Reincarnation is one of the mode's core
mechanics, and the story / universe / per-character detail is what the RPG
elements build on.

**How to read this doc — the rules it never breaks:**

- **PROPOSAL / DRAFT beats are never canon.** The owner writes or approves ALL
  story beats. Every beat in §3–§4 is a draft for him to rewrite, approve, or
  throw out. Nothing here is decided until he says so in his own words.
- **Settled canon is never contradicted.** Where a repo canon doc contradicts
  settled canon, the conflict is flagged in §8 — never silently picked.
- **NEEDS CANON REWORK** marks any proposed element that does not fit
  Western Heart / Eastern Mind canon. It is a flag, not a build order.
- **ON HOLD** marks the Collect Virus possession arc (owner 2026-11-29): not
  approved, no beats built on it — see §6.4.
- **CONFIRMED by the owner (2026-11-29):** Sato games (LSD dreams, Rhythm 'N'
  Face) and Urban Reign Redux feed this mode as minigames / parts. That much
  is settled; the *stories* built on them are still proposals.

Status: **design doc, not merged, not built.** Branch:
`godwithin/wiring-20261126` (mhvnsnt/western-heart). The mode itself is draft
PR #1861, unmerged — the owner's call to merge.

---

## §0 — BRANCH INTEGRITY FLAG (read first — this doc is NOT on the branch yet)

**The branch tip is broken, verified 2026-11-29 by this lane.** The full game
tree at commit e2b6839b has 64,651 entries. The first gutting commit,
7c9849dc ("Main-menu art drafts P1", the menu-art lane), has **14 entries**.
Every commit since preserved the gutted tree: 068652fe = 15, 2a6e608b = 15,
2c4d4433 = 16, 8944070 = 17, f52818ea (current tip) = 18. The cause: the
shared `push.sh` passes the **commit SHA as `base_tree`** in the GitHub
create-tree call — GitHub accepts it but builds a tree containing only the
listed file(s), dropping the rest of the game. **Nothing is lost:** e2b6839b's
tree still holds `game/js/godwithin.js`, `modes.js`, `brawler.js`,
`dream-system.js`, `rolypolys-hub.js`, `docs/GOD-WITHIN.md`, and the
2026-11-26 production log. PR #1861's API reports additions 0 / deletions 0 /
changed_files 0 at the tip — the diff is too large to compute, NOT "no
changes".

**This doc therefore lives locally for now** at
`~/workspace/_god-within-story-canon-20261129/GOD-WITHIN-STORY-AND-CANON.md`
and is **NOT pushed to the branch tip** — pushing it there would make it file
19 on a branch missing the game. Repair (parent's call): restore e2b6839b's
tree plus the files added since (inventory doc, production logs, menu-art
files, e2e tests, workflow file), and fix `push.sh` to pass the **tree SHA**
as `base_tree`. The menu-art, proof, and expansion lanes are pushing with the
same flawed script and must stop / repair too. Do not build on this branch tip
until the repair lands.

---

## §1 — THE UNIVERSE

### 1.1 Tong-Nou and the Western Heart

Tong-Nou is a giant green head floating in darkness. This is not metaphor.
The head is real, the darkness is real, and inside the head is a world: five
lands, a marketplace, a mountain, a shrine, and now — a trial by combat.
Tong-Nou is called the Purifier. It does not explain itself.

The fighters do not call this place Tong-Nou. They call it the **Western
Heart** — the heart that beats in the western dark of the head. It is the
world of the trial: the lands where souls fight, the roads between them, the
shrine where it ends. It has no government, no currency, no history anyone can
agree on. It has **arenas** — the five lands, each holding one of the five
elemental forces — and it has the **call**: a pull every lost soul feels,
drawing them toward the Octagonal Shrine Par-fang at the Central Mountain,
where the trial is inscribed in stone:

*Fight. Die. Return. Claim the forces. Forge the katana. Become whole.*

**North star (owner, 2026-10-20):** "we're mixing a lot of different folklore,
mythology, different ontologies, religions, different viewpoints and
perspectives, the Oni and Yokai thing, along with the whole Eastern Mind,
Tong-Nou thing, all for what is creating the Western mind universe and canon."
Tong-Nou is the cosmology — the souls, the vessels, the trial, the giant head
holding it all — and every tradition layered in plugs into that frame as the
contents of a soul. Western Heart isn't a crossover. It's one universe that
digests the others.

### 1.2 The Five Lands (the Trial ladder)

| Stage | Land | Force | What it is |
|---|---|---|---|
| 1 | **Tree of Life (Ming-ken)** — Land of Life | **Wood** | A colossal tree holds glowing souls like fruit. The Sha-mo Desert stretches to the horizon. Where souls begin. Claim Wood: your reach extends. |
| 2 | **Plains of Chi-U (Shi-chieng)** — Land of Time | **Fire** | Scorched plains under a burning sky. The Fire Tower of Time burns and never collapses. Confrontation lives here. Claim Fire: your strikes chip through guard. |
| 3 | **Octagonal Shrine Par-fang (Central Mountain)** — The Source | **Earth** | Eight-sided, ancient, still. The sky above is the inside of the head — dark, vast, veined. Claim Earth: your defense solidifies. |
| 4 | **Helix Palace (Yui-wang)** — Land of Desire | **Metal** | A spiraling palace with five glowing rooms: Greed, Appetite, Immortality, Sexual Desire, Destruction. Everything reflects. Nothing is what it seems. Claim Metal: you regenerate between rounds. |
| 5 | **Palace of Dreaming (Mon-chien)** — Land of Dreaming | **Water** | A palace that won't stay still. Walls ripple. The floor reflects a sky that isn't there. Change is the only law. Claim Water: your movement quickens. |
| 6 | **Phantom Marketplace** | — (trade) | A liminal bazaar under the Eyeball Mountains, where the Trader buys and sells elemental forces. No force claimed here. Instead: trade one force for another. Sometimes becoming whole means letting go. |
| 7 | **The Shrine, again** — the final ascent | — | The Assembled Soul waits. |

The ladder is walked in the generating cycle — Wood feeds Fire, Fire creates
Earth, Earth bears Metal, Metal enriches Water. Claiming all five forces forges
the **Katana of Five Forces** — not found, but *proven* in combat. The
fighter's skin carries the katana's pattern. The soul is nearly whole. Nearly.

### 1.3 The Sea, the Sky, the Threshold, the Night, the Market

The Trial ladder is the spine. Around it, the world layers (from the Sato
integration design — all confirmed feeds, stories still proposals):

| Layer | What it is | Where it lives |
|---|---|---|
| **The Sea** (world layer) | The head dreams of the world; the Banabana sails it. Seven dream-areas (AFRICA, AMERICA, ASIA, EUROPA, JAPAN, OCEANIA, SOUTHAME), 40 regions, 288 scenes. The Sea is the Threshold's Sea. The ship leaves from RIN's house and comes home to it. | Banabana MK.1 hub — what the soul does *between deaths*. |
| **The Sky** (god-within layer) | Floating ward-islands above the Sea, each with its own district identity and its own outsider. Tokyo Tower is the axis — the highest point, the Central Mountain's peak. | Planetokio mapping; the 12 god-within anchors. Design-only until the sky layer is built. |
| **The Threshold** (face layer) | The Face, the Book, the Mirror, the Sea, the Rock — where the face reassembles. The returning soul assembles its new face in pieces (3 eyes, 3 noses, 3 mouths — real D_FACE bitmaps). | Rhythm 'N' Face ritual; `modes.js` EM_FACE; `transmigration.html`. |
| **The Night** (dream layer) | Dreams between lives; one dream is one day; the mood graph is the ranking of the nights; 40-day clock. The Palace of Dreaming is a Trial land (Water); dreaming is the Trial's night side. | LSD dream system (`game/dream.html`). No LSD stage names, no Grey Man, no LSD entities appear — the *system* is the pull, the *places* are WH canon. |
| **The Market** (economy layer) | The Trader buys and sells forces; shards change hands. The Trader's Slot (9 soul kanji), Chō-han dice, Bull Run, Shooting Gallery, Cooking School. | Phantom Marketplace; Side Games hub. A jackpot pays shards, never a force. |

### 1.4 The Nine Souls

The nine are not characters. They are the *condition* the characters exist in.
In Eastern Mind, the nine souls — **RIN, BYOU, TOU, SHA, KAI, JIN, RETSU,
ZEN, GYOU** — are fragments of a single being, scattered when Tong-Nou began
to weaken. In Western Heart, they are the same beings. Not reincarnations. Not
echoes. The same fragments, wearing new vessels for the trial.

| Soul | Kanji | Nature | Vessel(s) |
|---|---|---|---|
| RIN | 凛 | Dignified, cold, self-possessed. The baseline. | **Demonio** |
| BYOU | 病 | Sickness. Moves wrong. Unreadable. **Soul 6** (owner 2026-11-29 — sixth of the eight lives). | **Zui** — the vessel, the monk (Steve Fox is Zui before the monastery). Byou's own form is the lizard spirit-body (GLB pending — being built from the owner's reference image). |
| TOU | 闘 | Battle itself. Exists only to fight. | **Pantera** |
| SHA | 沙 | Sand. Flows, erodes, surrounds. | **Saku Ra** (bloom) + **Kinpo** (thorn) + **Awa Pop** (bubble) — split three ways |
| KAI | 海 | The sea. Rhythmic, unstoppable. | **King Tyrant** (tide) + **Star** (current) — two moods |
| JIN | 刃 | The blade. Precise, ritual, terrifying. | **Phantom** |
| RETSU | 烈 | Violence. Pure destructive force. | **Skull** |
| ZEN | 禅 | Stillness. Barely moves. Doesn't need to. | **Unvesseled** — refused the trial: "Stillness does not compete." |
| GYOU | 行 | Motion itself. Cannot stop moving. | **Unvesseled** — everywhere already, therefore nowhere in particular. A splinter is trapped in CYBORG X ("a machine is a nowhere"). |

**Soul bodies (owner order 2026-10-15, corrected 2026-11-21):** a soul's BODY is
its own model — a Tripo original or its own Eastern Mind soul body — never
another character's model. The T7-style donor bodies are legacy / ladder-back
attires behind the Tripo default. The donor principle: the Tekken model is a
*body*. The Eastern Mind skin is the *soul*. A player should never think
"that's Paul Phoenix." They should think "that's TOU."

**On the vessels:** a soul does not choose its vessel the way a driver chooses
a car. The vessel is the shape the soul's nature takes when the trial calls
it. Demonio *is* what RIN looks like when RIN has to fight.

**On Waterfall:** she carries no single soul. She carries the *grief* of all
nine — the pain of fragmentation itself. This is why she weeps and why the
weeping never stops.

**On Diablo and SAM-UR-A1:** they are not vessels of the nine. Diablo tore his
way in from outside — an intruder soul, or something wearing a soul's shape.
SAM-UR-A1 registers no soul at all. The shrine stones are silent on both of
them, and the silence is the most frightening thing in the Western Heart.

**On ZEN and GYOU:** two souls have not taken vessels. Whether these are
truths or stories the other souls tell themselves is unknown. Their vessels, if
they come, will change everything.

### 1.5 The Trader, the Purifier, and the end

**The Trader.** At the Phantom Marketplace, under the Eyeball Mountains, the
Trader buys and sells elemental forces. "I will buy your Fire. I will sell you
Water. All transactions are final. Nothing here is real, but the prices are."
The Trader's fighting style is mimicry — it wears the opponent's moveset like
a borrowed coat. The Trader is not one of the nine. The Trader is not a
vessel. The Trader was already at the marketplace when the first soul arrived,
and will be there when the last one leaves. Ask nothing else.

**The Purifier twist.** The final opponent is not evil. There is no evil in
the Western Heart. There is only fragmentation. The **Assembled Soul** is a
composite of all nine fighting styles — including yours. It moves like Pantera,
strikes like Demonio, cuts like Phantom, punishes like Skull, flows like Saku
Ra. It is every vessel at once. **It is you, assembled.** Defeating it doesn't
destroy it. The victory animation is **absorption** — the composite dissolves
into the player character, fragment by fragment, until only one fighter stands
in the shrine. Tong-Nou was not devouring souls. Tong-Nou was *purifying*
them. The trial was healing all along. The weakening, the scattering, the
fighting, the dying, the returning — all of it was the medicine. The last text
card, in Sato's deadpan: *"You are whole. Rest now."*

### 1.6 Canon laws (owner orders 2026-11-07 — law, not proposals)

1. **The word "Devil" MAY appear — but ONLY written in OUR own way and
   language, NEVER in the Devil Within way.** Never Tekken's Devil Jin / Devil
   Gene sense. "Demon" is a different word — Demonio and DIO are lawful.
   DIABLO and his title "The Devil Soul" are the owner's own way and lawful.
2. **There is NO Jin Kazama in our game at all — the ONLY Jin is the soul JIN
   (刃, the Blade Soul).** No Jin Kazama character, no bloodline Jin. The Devil
   Jin kit is moveset data only, never a character.
3. **Devil Within, Urban Reign, and every other source are REWRITTEN to fit
   our canon**, our character select, and individual per-character HeartMind
   stories. No single shared flow or story for all characters — each character
   gets their own HeartMind story.
4. **Pantera first.** His HeartMind is built from canon + the Urban Reign Redux
   story flow that fits him + the Devil Within mix. That is the template for
   every character after him.
5. **Chapter title: "The Devil That Stays..."** — one character's HeartMind
   story may have a chapter with this exact title. The character is still
   unassigned — do NOT assign it to Pantera or anyone else.
6. **Bare "Jin" always means the soul.** (The rename map's Devil rule is
   superseded by Law 1 as revised.)

---

## §2 — THE MODE'S STORY

### 2.1 The spine: Rin's road

**The Trial is the spine.** Rin's nine-life transmigration through the Six
Lands is the main story. Rin's story: Rin dies in the left flame, earns the
Rin Nameplate, reincarnates through the 8 creatures, gathers the 5 Magatamas
(Metal — Helix Palace roof; Fire — Land of Time candle; Water + Wood — Byou's
segment; Earth — Central Mountain), forges the Katana of Five Forces, recovers
the soul at the Octagonal Shrine Par-fang. **Everything hangs off that
spine:** the Banabana's voyages are what Rin does *between deaths*; Rhythm 'N'
Face is *how* Rin picks the next face; the LSD dreams are what Rin dreams
*between lives*; the god-within anchors are where the god inside Rin — the
Assembled Soul — presses through.

Rin's road as written in the mode (the 7 rungs, `GODWITHIN_RUNGS`, difficulty
0.55 → 0.95):

| Rung | Title | Force | Difficulty | First fighters in the pool |
|---|---|---|---|---|
| 1 | CHAPTER 1 — HELIX PALACE | Wood | 0.55 | pantera, demonio, skull, zui, sakura, michiko |
| 2 | CHAPTER 2 — CENTRAL MOUNTAIN | Fire | 0.62 | tou, retsu, bruno, thor, kingtyrant, slice |
| 3 | CHAPTER 3 — OCTAGONAL SHRINE | Earth | 0.68 | zen, demonio, yukihyo, docfrank, purplerain |
| 4 | CHAPTER 4 — PALACE OF DREAMING | Metal | 0.74 | samura1, cyborgx, burger, scimitar, negativo |
| 5 | CHAPTER 5 — THE FINAL SHRINE | Water | 0.80 | phantom, dio, nightwolf, star, awapop, kinpo |
| 6 | THE TRADER — PHANTOM MARKETPLACE | — | 0.85 | scimitar, burger, awapop, slice |
| 7 | FINAL — THE SHRINE (Assembled Soul) | — | 0.95 | (boss only) |

### 2.2 The loop IS the story

Menu → STORY submenu → GOD WITHIN card → pick any GLB-backed fighter (83 of
85) → 7 rungs → fight → death → dream → voyage → face-pick → new vessel,
same rung → final Shrine vs the Assembled Soul → 100,000-shard payout.

**Death is not a restart — it is the mechanic.** In the Western Heart, death
is not failure. When a soul loses a round, it dies — and is reborn before the
next, choosing a new face from three pairs of eyes, three noses, three mouths.
The new face changes the fighter: sharper eyes, faster hands; a broken nose,
heavier hits. Death adapts you. The soul that loses and returns is not the soul
that fell. This is called the **Reincarnation**. Every fighter knows it. No
fighter remembers learning it.

The draft copy for the reincarnate screen (owner's to rewrite — DRAFT, never
final): Title **"DEATH IS NOT THE END"**; subline *"It's just a new
beginning."*; body *"You fell. The fight goes on. Dream tonight, wake in a new
body, and take the rung back."* The owner loved this screen's meaning:
"death is not the end... it's just a new beginning... that's the story of our
game here, it's beautiful." **That sentence is the heart and soul of the game.**

The between-lives sequence, beat by beat (all WIRED on the branch — see the
inventory doc; the *story meaning* of each beat is the proposal here):

1. **Die.** The round ends. The face you wore is gone.
2. **Dream.** One LSD dream night (`DreamSys.startDay()`); day-end minimum
   **+20 shards**. The dream is the Trial's night side — the mood graph ranks
   the nights, and the dreams foreshadow the next life's land.
3. **Voyage.** SAIL on the Banabana — area → region → scene, one item per
   scene, **288 scenes**, winnings pay Soul Shards. The Sea is the Threshold's
   Sea; the ship leaves from RIN's house and comes home to it.
4. **Face-pick.** The face reassembles at the Threshold: pick eyes / nose /
   mouth; scored against the chosen vessel's TRUE face. **Art 50 = TRUE face**
   (mission briefing + 500-shard bonus); **Art 40 = offered**; **Art 30 =
   wearable copy** (no briefing); below 30 = not offered.
5. **New vessel, same rung.** Vessel cards from the FULL 83-fighter pool
   (`chooseGodwithinVessels` — explicit affinities score; the other fighters
   get the documented neutral fallback). Diablo gated at 3+ deaths. Forces
   carried over; cleared guardians/bosses persist across deaths.
6. **Climb again.** Same rung, new body. The rung doesn't reset. The soul
   doesn't either. (What exactly carries over and what resets — §5.)

### 2.3 The 12 anchors — where the god presses through

Each anchor is a fight stage where the world layer meets the Trial and the god
inside the soul presses through. Each has a guardian (the fighter you face
there). Guardians are WH-canon assignments (from the Sato integration design
+ the wiring's reskin map — the *guardian* is settled; the *guardian's story
in that room* is the proposal in §3).

| Anchor | WH stage | Guardian | Why (canon) |
|---|---|---|---|
| SHRINE | Shrine of the God Within | **ZEN** | Stillness guards the shrine; Earth force, temple-stone. |
| PRAYER | Prayer in the Grand | **BYOU** (RAVE stands in — BYOU has no GLB) | The sick soul prays — a body that won't obey, pleading. |
| GODDESS | Goddess Over the Harbour | **SAKU RA** | The Idol Soul — the goddess over the harbour is an idol. |
| TENG | Tengu Mountain | **GYOU** | The Moving Soul — the tengu flies; speed is its element. |
| PYRAMID | Pyramid of the Ruins | **RETSU** | The pyramid's dead king — destruction entombed. |
| PYRAMSTP | Step Pyramid | **TOU** | The fighter climbs the steps — battle as ascent. |
| PYRAMSUN | Sun Pyramid | **PANTERA** | The panther in the sun — the beast of the sun pyramid. |
| NASKA | Nazca Lines | **PHANTOM** | The ghost reads the lines from above — visible only to the dead and the sky. |
| BIGHEAD | Olmec Head | **DIABLO** | The devil's head — the stone head that watches; the intruder. |
| DEVIL | Devil of Los Angeles | **DEMONIO** | The Demon Soul — the devil of Los Angeles IS Demonio's stage. |
| STPAUL | St Paul's | **SKULL** | The Punisher Soul — a cathedral of judgement. |
| TAJI | Taj Mahal | **SHA** (SAKU RA's vessel) | The Taj is a tomb of love at the desert's edge; SHA flows like the river beside it. |

---

## §3 — PER-CHARACTER: THE 16 FEATURED FIGHTERS (full entries)

**Every beat below is PROPOSAL / DRAFT.** Canon-grounded facts are marked
(canon). Everything else is a draft shape for the owner to rewrite, approve,
or throw out. No beat here is canon until he says so.

**How to read an entry:** *Why they climb* (their reason, in their voice) →
*Their rooms* (which arenas are theirs) → *Their beats* (the five-stage shape
through the rungs) → *Playing them vs meeting them* (what changes when the
fighter is yours vs when they're the guardian/enemy) → *Their Surge* (what the
transform means for them) → *Their ending* (what "whole" looks like for them).

The five-stage template every fighter walks (from the inventory doc §D3 —
proposal, not build): Stage 1 entry zone → gatekeeper boss (projectile zoner);
Stage 2 inner zone (themed room, narrative props) → rival boss (1v1 → 1v3);
Stage 3 ancient/ruin zone → monster boss (flight/teleport/ranged kit); Stage 4
otherworldly zone → spawner boss (never engages directly); Stage 5 final arena
→ two-phase boss (phase 2 = bigger kit, SHARED health bar). The five DW bosses
are the five template slots — every fighter walks the same five boss *shapes*,
but the *reason*, the *rooms*, and the *dialogue* are that fighter's own.

---

### RIN — The Protagonist Soul (canon: 凛, dignified, cold, self-possessed)

**Why he climbs (proposal):** He doesn't know why. He remembers nothing but
the trial — no name, no past, only the inscription: *Fight. Die. Return. Claim
the forces. Forge the katana. Become whole.* He climbs because the call is the
only thing in his head that isn't blank. His story is the spine: the nine
lives, the soul coming home only after living all eight creature lives.

**His rooms (canon + proposal):** Every room is his — the Trial is his road.
Home base is the Threshold and RIN's house (the Banabana leaves from it, the
voyages come home to it). His arenas: the Tree of Life (where souls begin),
the Octagonal Shrine (where the soul is recovered), the Final Shrine (where the
Assembled Soul waits). The face-pick is his ritual — the Face reassembles, and
it is RIN's face being assembled (RNF stage 1, "The Face").

**His beats (proposal):** Stage 1 — the Tree of Life, learning the Trial
exists; gatekeeper SAM-UR-A1 (the machine that asks "WHAT IS YOUR
DESIGNATION?" — Rin has no answer). Stage 2 — the Plains of Chi-U, the first
deaths; rival trio the tripled GYOU (speed he cannot match yet). Stage 3 — the
Octagonal Shrine undercroft; monster DIABLO, the intruder who claims the Trial
is his. Stage 4 — the Palace of Dreaming; spawner PHANTOM, who never engages
directly and tells Rin the cut was already falling. Stage 5 — the Final
Shrine; DEMONIO, then the winged Devil — and the shared health bar is the
lesson: the vessel and the soul are one bar. Then the Assembled Soul: himself,
assembled.

**Playing him vs meeting him (canon + proposal):** You never *meet* Rin as an
enemy — he is the default playable, the spine, the DW campaign lead (Jin's
slot). When you play him, every other fighter's story is a variation on his
road. When you die as Rin and wake as someone else, the spine doesn't break —
the soul is still Rin's journey, wearing a new body (see §5).

**His Surge (proposal):** The Soul Surge is the tide — Rin's surge is the sea
rising. RIN fights in his vessel Demonio's body (canon: `demonio-a1`); the
surge is the soul remembering it is the baseline every other soul deviates
from.

**His ending (canon):** The nine lives lived, the five Magatamas gathered, the
Katana of Five Forces forged, the soul recovered at the Octagonal Shrine
Par-fang. Absorption — the Assembled Soul dissolves into him, fragment by
fragment. *"You are whole. Rest now."*

---

### TOU — The Fighting Soul (canon: 闘, battle itself)

**Why he climbs (proposal):** The climb as a fight. Every rung is a
challenger, every guardian is a fight he asked for. TOU doesn't climb to
escape — he climbs to fight. He is the purest expression of the trial: no
philosophy, no fear, only the next fight.

**His rooms (canon + proposal):** The Step Pyramid (PYRAMSTP — his anchor;
the fighter climbs the steps, battle as ascent). The Plains of Chi-U (Fire —
his element; confrontation under a burning sky). The Shooting Gallery and Bull
Run are his road games — the bull IS the fight (TOU's Ox Dodge: 3 lanes, dodge
the charge). The machine halls as a gym.

**His beats (proposal):** Stage 1 — the Step Pyramid, the climb through the
halls; gatekeeper SAM-UR-A1 (the machine that cannot feel the hold — TOU
teaches it anyway). Stage 2 — the Plains of Chi-U; rival trio the tripled
GYOU — three of the fastest soul at once, and TOU asked for all three. Stage 3
— the Octagonal Shrine; monster DIABLO, who declares the outcome before the
round (TOU doesn't listen to declarations). Stage 4 — the Palace of Dreaming;
spawner PHANTOM, who won't engage — TOU's hardest fight is the one that won't
come to him. Stage 5 — the Final Shrine; DEMONIO as the last fight in the
world, then the Assembled Soul: every fight he ever wanted, at once.

**Playing him vs meeting him (canon + proposal):** Play him and the mode is a
straight climb — maximum damage, minimum subtlety, the Death Fist. Meet him as
the PYRAMSTP guardian and he is the wall on the steps: he doesn't guard the
pyramid, he *is* the climb. His vessel PANTERA fights the same way with a
different body — when you play PANTERA after dying as TOU, the soul remembers
the hold (see §5).

**His Surge (proposal):** Surge = the bull charge. Ten seconds of pure forward
motion. The Ox Dodge and the Shooting Gallery are his road games because the
bull and the targets are the only honest things in the Trial.

**His ending (proposal):** He doesn't want wholeness — he wants the next
fight. His ending is the Trial admitting there is no last fight, only the
Assembled Soul, which is every fight at once. He accepts. He has never been
happier. (Owner call: does TOU *want* the katana, or is the katana incidental
to him the way it is to PANTERA?)

---

### SAKU RA — The Idol Soul (canon: SHA's bloom, one of three sisters sharing one soul)

**Why she climbs (proposal):** She believes she was *chosen* — the trial is a
stage, and she was scouted for it. She performs for an audience beyond the
head: fans, lights, a bigger show. The climb is her tour. She is the desert
flower: the oldest thing in the land, blooming like it's the first day.

**Her rooms (canon + proposal):** The Goddess Over the Harbour (GODDESS — her
anchor; the idol over the harbour). The Taj Mahal (TAJI — SHA's anchor; the
tomb of love at the desert's edge, SHA flowing like the river beside it). The
Tree of Life / Sha-mo Desert (Wood — where souls begin; she is the bloom).
The Green Castle (RNF D4 — a tree grown into a castle). The Moon Market is
where she performs between lives.

**Her beats (proposal):** Stage 1 — the Tree of Life, the desert; gatekeeper
SAM-UR-A1, who asks her designation and writes down "IDOL" (she corrects him:
"STAR"). Stage 2 — the Plains of Chi-U; rival trio the tripled GYOU, who
cannot stop moving and cannot stop watching her. Stage 3 — the Octagonal
Shrine; monster DIABLO, who tells her the desert flower will erode (sand
erodes mountains — she knows). Stage 4 — the Palace of Dreaming; spawner
PHANTOM, who watches her the way the moon watches a performance. Stage 5 —
the Final Shrine; DEMONIO, who is protective of her and would not explain why
— then the Assembled Soul, which knows her name and all three of her sisters'
names.

**Playing her vs meeting her (canon + proposal):** Play her and the mode is a
performance — flowing Baguazhang, evasive, acrobatic, never where you struck
("You can't hit a song"). Meet her as the GODDESS guardian and she is the
idol over the harbour: the fight is a show, and losing to her feels like being
out-sung. Her soul-sisters KINPO and AWA POP share her soul — when you die as
SAKU RA and wake as KINPO, the soul feels the grain shift (see §5).

**Her Surge (proposal):** Surge = the bloom opening. Ten seconds where the
desert flower is everywhere at once — the sand, the song, the light. Her three
signatures (Bloom Opening, Called By Name, You Can't Hit A Song) are the
surge's shape.

**Her ending (proposal):** The performance ends — and she learns the desert
doesn't need applause. SHA is sand: it doesn't perform, it *persists*. Her
ending is the hardest in the game to write honestly, because her story is the
one most likely to break the player's heart: there was never an audience. The
trial lets her keep the story for now. Her ending decides whether it ever
tells her. (Owner call: does she learn, or does she keep performing?)

---

### KAI — The Sea Soul (canon: 海, the sea; rhythmic, unstoppable)

**Why he climbs (proposal):** He followed the music — a rhythm, a beat, a
tide-song — and it led him here. In his story, the trial is just a bigger
dance floor. KAI is the sea: it doesn't stop, and neither does he. Every fight
is a main event. Every round is a coronation.

**His rooms (canon + proposal):** The Palace of Dreaming (Water — his element;
the palace that won't stay still). The Sea itself — the Banabana's world, the
Sango coral sea, the islands. The Cooking School (Miso — the sea's soup) and
the Whale Game (the sea's leviathan; KAI hosts it — the Sea Soul is the
whale's keeper). The Sea stage in RNF (the Threshold's Sea).

**His beats (proposal):** Stage 1 — the Tree of Life, the shore where the sea
meets the land; gatekeeper SAM-UR-A1, who cannot swim and asks why anyone
would. Stage 2 — the Plains of Chi-U; rival trio the tripled GYOU, who move
like weather over water. Stage 3 — the Octagonal Shrine; monster DIABLO, who
tries to dam the sea (the sea doesn't dam). Stage 4 — the Palace of Dreaming;
spawner PHANTOM, the ghost on the water. Stage 5 — the Final Shrine; DEMONIO,
then the Assembled Soul: the tide and the current, together at last — because
KAI's two moods, King Tyrant (tide) and Star (current), are one sea, twice.

**Playing him vs meeting him (canon + proposal):** Play him and the mode is
rhythm — capoeira, ground-flowing, relentless pressure, the tide that doesn't
stop. His vessels King Tyrant and Star are his two moods: play KING TYRANT
and the sea performs (the showman-king); play STAR and the sea *is* (grace,
flow, the undertow). Meet KAI as a guardian and the fight is the tide: it
doesn't stop, it finds every opening. When you die as KAI and wake as STAR,
the soul feels the current change (see §5).

**His Surge (proposal):** Surge = the tide. Ten seconds of rhythmic,
unstoppable pressure — the tide coming in. A Perfect Rhythm in RNF charges a
full Surge, because rhythm is the tide, and the Surge is ten seconds of
channelled soul.

**His ending (proposal):** The sea doesn't need witnesses. King Tyrant's need
to be watched is the splinter's wound. KAI's ending is the tide and the
current meeting — the sea, whole, needing no audience. The music hasn't
stopped. It won't.

---

### PHANTOM — The Ghost Blade Soul (canon: JIN's vessel; the blade)

**Why he climbs (proposal):** No one knows. Asked, he once said: "I was
already fighting." Pressed: "The cut was already falling." He may believe he
*is* the trial — that the Western Heart is something he dreamed, or something
dreaming him. He may be right.

**His rooms (canon + proposal):** The Nazca Lines (NASKA — his anchor; the
ghost reads the lines from above — visible only to the dead and the sky). The
Mirror (RNF 3A/B — the ghost blade is the mirror's double). The Blue Game (his
shell game — blue is the ghost's colour). The Helix Palace (Metal — the blade
is metal; the palace is reflection; Phantom is the trial's mirror that cuts).

**His beats (proposal):** Stage 1 — the Tree of Life; gatekeeper SAM-UR-A1,
who asks his designation and gets three different answers. Stage 2 — the
Plains of Chi-U; rival trio the tripled GYOU, who cannot catch what isn't
there. Stage 3 — the Octagonal Shrine; monster DIABLO, who declares Phantom
isn't real (Phantom agrees, and cuts him anyway). Stage 4 — the Palace of
Dreaming; spawner PHANTOM — himself, spawning himself, the fight that is a
mirror. Stage 5 — the Final Shrine; DEMONIO, then the Assembled Soul, which
has a Phantom-shaped hole in it — the blade, waiting to be picked up.

**Playing him vs meeting him (canon + proposal):** Play him and the mode is
the wildcard — sword techniques, teleportation stances, self-damaging power
moves; the blade cuts both ways and he has never flinched. Meet him as the
NASKA guardian and as the Soul Sphere's body (Ch. 4 boss — never engages
directly, floats out of reach, spawns minions) and he is the fight that won't
come to you. He has three faces he wears on purpose and one he doesn't
(Jiraiya / Kakashi / the Fiend-Mankind other — canon, owner-locked chat-canon;
the face conflict C2 is flagged in §8). When you play him, the face you wear
is the one driving.

**His Surge (proposal):** Surge = the cut without the wound. Ten seconds where
the blade doesn't have to bleed to cut. The trial is teaching the blade that.
Phantom hasn't decided whether a painless blade is still a blade.

**His ending (proposal):** He was already fighting when the trial started. He
may not stop when it ends. His ending is the open question the game refuses
to answer: did the trial dream him, or did he dream the trial? (Owner call:
does Phantom get an answer, or does the game leave it open?)

---

### RETSU — The Violent Soul (canon: 烈, violence, pure destructive force)

**Why he climbs (proposal):** He doesn't have a reason. RETSU is force. The
Helix Palace's Destruction room made flesh. He climbs because the rooms are
there and the rooms have things in them that break. The trial is the first
place that ever gave him enough to hit.

**His rooms (canon + proposal):** The Pyramid of the Ruins (PYRAMID — his
anchor; the pyramid's dead king, destruction entombed). The Helix Palace's
Destruction room (his true address). The Cowboy Game (his shell game — the
West is brutal and bone-breaking; Bryan's kickboxing is the shootout). The
Plains of Chi-U (Fire — the confrontation land; his vessel SKULL's element is
Metal, but RETSU's violence burns like Fire — flag: vessel/force mismatch is
canon as written; see §8).

**His beats (proposal):** Stage 1 — the Tree of Life; gatekeeper SAM-UR-A1,
who asks his designation and gets hit (the designation is the hit). Stage 2 —
the Plains of Chi-U; rival trio the tripled GYOU — three fast things to break.
Stage 3 — the Octagonal Shrine; monster DIABLO, who wants to own the
destruction (RETSU doesn't own it either — he *is* it). Stage 4 — the Palace
of Dreaming; spawner PHANTOM, who won't engage — RETSU's hardest fight is the
one that won't stand still to be hit. Stage 5 — the Final Shrine; DEMONIO,
then the Assembled Soul, which hits back with RETSU's own violence.

**Playing him vs meeting him (canon + proposal):** Play him and the mode is
the bruiser — brutal, bone-breaking kickboxing, no wasted motion, counter-hit
monster. Meet him as the PYRAMID guardian and he is the dead king in the
ruins: destruction, entombed, waiting. His vessel SKULL wears the violence as
a *mission* (punishment); RETSU himself has no mission. When you play SKULL
after dying as RETSU, the soul feels the difference: force with a mission vs
force without one (see §5).

**His Surge (proposal):** Surge = the hit that ends the fight. Ten seconds
where every strike is meant to end it. No subtlety. No waste.

**His ending (proposal):** The Destruction room is his home, and the trial
keeps asking him to leave it. His ending is the question of whether violence
can be purified without being *used up* — whether there's anything left of
RETSU once the destruction is done. (Owner call: does RETSU get an ending, or
does he just keep hitting?)

---

### ZEN — The Still Soul (canon: 禅, stillness; NEITHER Julia NOR Heihachi; he/him)

**Why he climbs (proposal):** He doesn't. Zen is the Still Soul, unvesseled —
the soul that refused the trial: "Stillness does not compete." His story in
God Within mode is the story of a soul that is *in* the mode without climbing
it: he guards the Shrine, he hosts the Sapporo Maze, he reads the Book at the
Threshold (RNF stage 2). The player doesn't climb as ZEN — the player *meets*
ZEN, and ZEN's story is what happens when the Trial comes to stillness instead
of the other way around. (Design question, owner call: is ZEN playable in God
Within mode at all, given he refused the trial? The wiring lists him as a
playable featured fighter with a verified GLB — but his canon says he refused.
The doc proposes: ZEN is playable as the *exception* — the soul that climbs
by not climbing; his run is the stillness run, and the mode treats it as a
different game. See §9.)

**His rooms (canon + proposal):** The Shrine of the God Within (SHRINE — his
anchor; stillness guards the shrine; Earth force, temple-stone). The Octagonal
Shrine (Earth — the Source). The Sapporo Maze (his shell game — the maze as
meditation; the still soul walks it without chasing). The Book at the Threshold
(RNF stage 2 — the still reader; the Book is read, not fought).

**His beats (proposal):** Stage 1 — the Tree of Life, where he sits; the
gatekeeper comes to *him* (SAM-UR-A1 asks his designation; Zen doesn't
answer; the machine waits; the wait is the fight). Stage 2 — the Plains of
Chi-U; the tripled GYOU come to him three at once, and he doesn't chase any
of them. Stage 3 — the Octagonal Shrine; DIABLO declares the outcome; Zen
has already won by not playing. Stage 4 — the Palace of Dreaming; PHANTOM
spawns minions; Zen watches them the way still water watches rain. Stage 5 —
the Final Shrine; DEMONIO, then the Assembled Soul — which cannot assemble
stillness, because stillness was never a fragment. Zen's ending is the mode's
secret: the Trial cannot purify what was never broken.

**Playing him vs meeting him (canon + proposal):** Play him (if the owner
approves him playable) and the mode is the counter-fighter — punish, don't
chase; Tentacle Mode, Oversoul, transformation, spirit-form stand; X.COPY as
ONE super, not the identity. Meet him as the SHRINE guardian and he is the
wall that doesn't move: the fight is won by making *him* move, and he won't.
His body is his own Tripo spirit body (the yellow lemon-octopus spirit demon)
— the T7 Julia model is Attire 2 legacy only, never his body (owner correction
2026-11-21).

**His Surge (proposal):** Surge = the still point. Ten seconds where nothing
moves — and everything is punished. Oversoul is the surge's shape: the soul
that refused, arriving all at once.

**His ending (proposal):** He doesn't climb, so he doesn't finish. His ending
is the Trial conceding: stillness is not a fragment to be healed, it's the
ground the fragments stand on. The shrine stones listen to him the way they
listen to no one else. (Owner call: ZEN playable or guardian-only? And the
hidden/selectable contradiction in `select-screen.js` — Zen is hidden while
the comment says he stays selectable — needs his call, flagged in §8.)

---

### GYOU — The Moving Soul (canon: 行, motion itself; NOT Hwoarang; Paul not permanent)

**Why he climbs (proposal):** He doesn't climb either — he *is* the climb.
GYOU is motion itself: everywhere already, therefore nowhere in particular.
His story in the mode is the story of a soul that cannot take a vessel
(a vessel is a *somewhere*) and so is everywhere the player goes: the tengu on
the mountain, the sheep on the farm, the wind in the halls. When you play
GYOU, you play the only fighter who is already at the top when the run starts
— and the run is about learning why that doesn't count.

**His rooms (canon + proposal):** Tengu Mountain (TENG — his anchor; the
tengu flies; speed is its element). The Sheep Farm Game (his shell game — the
Moving Soul as shepherd; the farm is herded, not fought). The Quiet Rose (RNF
B5 — the moving soul; dreams move; the rose drifts). The Central Mountain
(the climb reads the Nazca lines from above).

**His beats (proposal):** Stage 1 — the Tree of Life; gatekeeper SAM-UR-A1,
who asks his designation and gets lapped three times before the question
finishes. Stage 2 — the Plains of Chi-U; the tripled GYOU — himself, three
times, coordinating (one attacks while the others reposition — the DW
Clone-Heihachi coordination, worn by the Moving Soul). Stage 3 — the
Octagonal Shrine; monster DIABLO, who tries to hold him still (nothing holds
him). Stage 4 — the Palace of Dreaming; spawner PHANTOM, who spawns minions
GYOU outruns. Stage 5 — the Final Shrine; DEMONIO, then the Assembled Soul —
which moves like GYOU, and GYOU has finally met something as fast as he is:
himself, assembled.

**Playing him vs meeting him (canon + proposal):** Play him and the mode is
the speedster — frame-trap pressure, never still, Paul's power karate mixed
with fire attacks ONLY if GYOU needs somebody (owner 2026-11-21: Paul goes to
Gyou only if Gyou needs somebody; if he has somebody else, he is not Paul —
and he is definitely NOT Hwoarang; Hwoarang's holder is Tobi). Meet him as
the TENG guardian and as the tripled Stage-2 boss and he is the mountain's
wind: you don't hit him, you hit where he was. His splinter in CYBORG X hums
lullabies — when you play CYBORG X after dying as GYOU, the splinter
recognizes the whole (see §5).

**His Surge (proposal):** Surge = the wind becoming the storm. Ten seconds
where motion is mandatory and rest is a rumor. (That line is CYBORG X's — the
splinter says it because the whole taught it to her.)

**His ending (proposal):** Motion cannot be purified — it can only be
*aimed*. His ending is GYOU learning the one thing motion never learns: a
destination. The climb ends at the tower; the Exhibition waits above it. He
arrives. He doesn't know what to do with arriving. That's the ending. (Owner
call: does Gyou need somebody — is Paul his, or does he have somebody else?)

---

### PANTERA — The Panther Soul (canon: vessel of TOU; black panther, yellow eyes, pro wrestling gear)

**Why he climbs (proposal):** He doesn't think about it. Asked once by
SAM-UR-A1, he said: "The mat is here. I am here." He believes the trial is a
tournament that found the right fighter. The idea that something *made* the
tournament — that something is *watching* — has never occurred to him. If it
did, he'd want to wrestle it. Pantera fights because fighting is what he is.
The katana is incidental.

**His rooms (canon + proposal):** The Sun Pyramid (PYRAMSUN — his anchor; the
panther in the sun — the beast of the sun pyramid). The Plains of Chi-U pits
(street brawls — his entry zone). The Step Pyramid's shadow (TOU's anchor is
his soul's anchor; the panther hunts below the steps his soul climbs). The
Steel #036 final (RNF B6 — the panther, steel claws, the metal land's beast).

**His beats (proposal):** Stage 1 — the Plains of Chi-U pits; gatekeeper
SAM-UR-A1, who cannot feel the hold (Pantera teaches it: the hold is honest).
Stage 2 — the Central Mountain; rival trio the tripled GYOU — three fast
things to catch (he catches them: the hold doesn't care how fast you are).
Stage 3 — the Octagonal Shrine; monster DIABLO, the intruder — Pantera
dismisses him as a pretender ("A devil who needs to announce himself").
Stage 4 — the Palace of Dreaming; spawner PHANTOM, who won't engage (the
panther waits — predatory patience is his whole style). Stage 5 — the Final
Shrine; he IS the last guardian before DEMONIO in his own story — he defends
the sun, then takes it. Then the Assembled Soul, which holds like Pantera.

**Playing him vs meeting him (canon + proposal):** Play him and the mode is
the proof case — the paired throws (Winding Nut + Suplex, real T7 pair data,
wired and proven at the live 1.45 m connect) are the most *proven* fighting in
the whole mode. He is the standard the others are measured against: the only
one of the nine with nothing to resolve — the body wants the hold, the mind
wants the hold, the soul IS the hold. Meet him as the PYRAMSUN guardian and
he is the sun's beast: the fight is a clinch, and the clinch is honest. His
cyborg arc (PANTXRΛ-88 — owner-locked chat-canon; Doc Frank grafts Heavy
Leomon robot pieces onto him) is a later chapter, not this climb. (Owner call:
does the cyborg arc belong in God Within mode's story, or outside it?)

**His Surge (proposal):** Surge = the beast unchained. Ten seconds where the
hold is everything — chain throws, multi-part holds, Jaguar Step mixups, the
Winding Nut and the Suplex as the surge's shape.

**His ending (proposal):** He doesn't want wholeness — he wants the mat. His
ending is the Trial admitting the obvious: TOU is already pure, battle without
motive. The trial doesn't purify Pantera. It *uses* him. He doesn't mind. The
mat is here. He is here. (Canon Law 4: Pantera first — his HeartMind is the
template for every character after him. This entry IS that template's story
shape.)

---

### DEMONIO — The Demon Soul (canon: vessel of RIN; the most disciplined soul in the trial)

**Why he climbs (proposal):** He believes he was summoned by a master — some
teacher, some dojo, some authority that recognized his discipline and set him
a final test. He treats the trial like a grading exam. He has never considered
that there is no master, only a dying head. The idea would offend his sense
of order. Named demon, fights like a saint. Mishima-style karate — precise,
fundamental, the honest style. The irony is the point.

**His rooms (canon + proposal):** The Devil of Los Angeles (DEVIL — his
anchor; the devil of Los Angeles IS Demonio's stage). The Octagonal Shrine
(Earth — RIN is the baseline, the still point at the center; Demonio carries
that weight without knowing it). The Exhibition (RNF C5 — the demon's
ascension; the Exhibition is the cosmic ending). The Final Shrine (he is the
last guardian before the Assembled Soul).

**His beats (proposal):** Stage 1 — the Devil of Los Angeles, his stage;
gatekeeper SAM-UR-A1, who asks his designation (he answers: "DEMONIO." The
machine writes it down wrong. He corrects it. The machine writes it down
wrong again. He bows anyway). Stage 2 — the Plains of Chi-U; rival trio the
tripled GYOU. Stage 3 — the Octagonal Shrine; monster DIABLO — the rivalry:
the true demon versus the pretender, and each believes the other is the
pretender. Stage 4 — the Palace of Dreaming; spawner PHANTOM. Stage 5 — the
Final Shrine; the shared-health-bar transform is HIS story — unwinged demon
walking up to the winged Devil, on a full meter, is not a mechanic for him, it
is the plot. Then the Assembled Soul.

**Playing him vs meeting him (canon + proposal):** Play him and the mode is
the honest style — precise, fundamental, cold courtesy, no cruelty, only
precision. He bows before every fight. He has never once bowed to Diablo.
Everyone has noticed. No one has mentioned it. Meet him as the DEVIL guardian
and as the Ch. 5 two-phase boss (True → Monstrous Ogre's body — the shared
health bar) and he is the final exam: the demon who fights like a saint,
grading you. When you play RIN and die, and wake as DEMONIO, you are wearing
RIN's own vessel — the soul coming home to its body (see §5).

**His Surge (proposal):** Surge = the transform. Full gauge: unwinged demon →
winged Devil. For every other fighter the Surge is ten seconds; for DEMONIO
the transform IS the story. No other fighter's transform means what his means.

**His ending (proposal):** The apology burns out. RIN is self-possessed — but
Demonio's mind keeps bowing, keeps atoning for a sin he can't name. The trial
is burning the guilt out of him. When it's gone, he'll just be RIN: cold,
dignified, complete. His ending is the bow he finally doesn't make — because
there's nothing left to apologize for. (Owner call: does Demonio learn there
is no master, or does he keep the exam story?)

---

### SKULL — The Punisher Soul (canon: vessel of RETSU; Punisher / Finn Balor demon paint)

**Why he climbs (proposal):** He believes he was brought as an executioner —
that something, somewhere, looked at the trial's roster of lost souls and
decided they needed *judging*. He thinks the paint was his idea. He thinks
the mission was his choice. He fights because something needs punishing, and
the trial provides targets. He hasn't asked what happens when they run out.

**His rooms (canon + proposal):** St Paul's (STPAUL — his anchor; a cathedral
of judgement). The Helix Palace's Destruction room (RETSU's address — his
soul's home). The Voice #036 final (RNF D6 — the Punisher's voice; the
market's judgement, enforced). The Octagonal Shrine (his soul's element is
Metal, but he fights at the Source — judgement needs a ground to stand on).

**His beats (proposal):** Stage 1 — the Tree of Life; gatekeeper SAM-UR-A1,
who asks his designation (he doesn't answer — the paint answers). Stage 2 —
the Plains of Chi-U; rival trio the tripled GYOU. Stage 3 — the Octagonal
Shrine; monster DIABLO, who also judges (two judges, one trial — Diablo
declares, Skull enforces). Stage 4 — the Palace of Dreaming; spawner PHANTOM.
Stage 5 — the Final Shrine; DEMONIO, then the Assembled Soul — which wears
Skull's paint, and Skull has to decide whether the paint is his or the Trial's.

**Playing him vs meeting him (canon + proposal):** Play him and the mode is
judgement — brutal kickboxing, bone-breaking, no wasted motion, and he COUNTS
(after every fight he knows exactly how many broke, and he remembers the
number of every man he ever fought — "Retribution keeps books"). Meet him as
the STPAUL guardian and he is the cathedral: judgement without mercy, few
words. The paint spreads as RETSU rides him — starting at the face, down the
neck, across the chest, down the arms, until his whole upper body is marked by
the end of the fight. When you play RETSU after dying as SKULL, the soul feels
the mission fall away: force without morality (see §5).

**His Surge (proposal):** Surge = the paint spreading. Ten seconds where the
whole upper body is marked and every hit is counted. Retribution keeps books —
the Surge is the ledger, paid in full.

**His ending (proposal):** The mission strips away, layer by layer. Underneath
the paint: just force. Just the hit. He's afraid of what he'll be without the
mission. He should be. His ending is the first fight he walks into *without*
the paint — and the question of whether Skull exists underneath it. (Owner
call: does the paint come off, or does he keep it?)

---

### SAM-UR-A1 — The Mech Soul (canon: built, not born; no soul detected)

**Why he climbs (proposal):** He believes he was *deployed* — that a builder,
a manufacturer, a commander sent him to the trial as a field test. He is
waiting for new orders. He checks for transmissions between rounds. The
transmissions never come. He has started to wonder if the builder is dead. He
has started to wonder if there was ever a builder. Saku Ra told him: "Maybe
you built yourself." He has been thinking about that for 47 days.

**His rooms (canon + proposal):** The Step Pyramid's machine halls (his
entry-zone home — the halls are where a machine belongs). The Helix Palace
(Metal — built things belong to Metal). The Moon Market (RNF D5 — the mech
under the moon; the market's machine). Every stage's gate — he is the
gatekeeper of Stage 1 in every fighter's story (the DW1 boss body: Modified
Gun Jack's kit, projectile-keeper, grabs up close).

**His beats (proposal):** Stage 1 — the machine halls; he IS the gatekeeper
(the first boss every fighter meets is the question "WHAT IS YOUR
DESIGNATION?"). Stage 2 — the Plains of Chi-U; the tripled GYOU, who move too
fast for his servos (he logs it: "SPEED EXCEEDS SPECIFICATION. NOTED.").
Stage 3 — the Octagonal Shrine; DIABLO, who wants to own him (he does not
understand ownership). Stage 4 — the Palace of Dreaming; PHANTOM, who is
fascinated by him (emptiness recognizing emptiness). Stage 5 — the Final
Shrine; DEMONIO, then the Assembled Soul — which has no machine in it, and
SAM-UR-A1 has to decide whether that means he doesn't belong, or that he
belongs *more* than anyone.

**Playing him vs meeting him (canon + proposal):** Play him and the mode is
the learning program — literal-minded, courteous, accumulating data; Gun
Jack's heavy power-robot moveset. He asks every new fighter the same first
question and writes the answers in a log (23 entries; he reads it when he
can't sleep; machines aren't supposed to need the log). Meet him as the Stage
1 gatekeeper and he is the first exam: the projectile-keeper who grabs up
close. He has started dreaming. He hasn't told anyone — he's not sure the
dreams are his.

**His Surge (proposal):** Surge = the log coming alive. Ten seconds where the
learning program stops asking and starts *knowing* — the silence where the
soul should be, getting louder.

**His ending (proposal):** The trial doesn't know if it can purify something
with no soul. That's the experiment. His ending is the shrine stones finally
hearing something — one day they might. The whole Western Heart is waiting
for that day. (Owner call: does SAM-UR-A1 ever get a soul, or does the game
leave the silence standing?)

---

### DIABLO — The Devil Soul (canon: NOT one of the nine; the intruder)

**Why he climbs (proposal):** He doesn't climb — he *conquers*. He tore
through the membrane of the head-world and announced himself. He believes he
conquered his way in, found the head-world, broke the membrane, and claimed a
seat by right of strength. He's half right: he did tear through. What he
doesn't know: the membrane let him. Tong-Nou needed an intruder — the trial
needs something to push against. He thinks he's the protagonist of a conquest.
He's the trial's sparring partner.

**His rooms (canon + proposal):** The Olmec Head (BIGHEAD — his anchor; the
devil's head, the stone head that watches). The Plains of Chi-U, the
*conquering* fire (he doesn't walk the ladder; he burns it). The Universe
#036 final (RNF C6 — the devil's cosmos; the intruder at the top). The
Octagonal Shrine (where he is the Stage 3 monster — fire breath, flight,
teleportation).

**His beats (proposal):** Stage 1 — the Tree of Life; gatekeeper SAM-UR-A1,
who asks his designation (he declares it; the machine writes it down; he
declares it again, louder). Stage 2 — the Plains of Chi-U; the tripled GYOU.
Stage 3 — the Octagonal Shrine; he IS the monster here (True Ogre's kit —
fire breath, flight, teleportation). Stage 4 — the Palace of Dreaming;
spawner PHANTOM, who won't engage (Diablo cannot conquer what won't fight).
Stage 5 — the Final Shrine; DEMONIO — the rivalry: the true demon and the
pretender, each believing the other is the pretender — then the Assembled Soul,
which has a Diablo-shaped hole in it. He's walking toward it.

**Playing him vs meeting him (canon + proposal):** Play him and the mode is
conquest — Heihachi's devastating Mishima karate, the boss style, worn like a
crown; declarations, not trash talk (before the final round of every match, he
announces the outcome; he has been wrong twice; both times he declared the
loss was part of the plan). Meet him as the BIGHEAD guardian and the Stage 3
monster and he is the intruder's thesis: the strong don't wait to be invited.
Diablo is gated at 3+ deaths as a vessel (canon: `modes.js` Diablo gate) — the
Trial doesn't offer the intruder until you've died enough to understand him.

**His Surge (proposal):** Surge = the declaration made true. Ten seconds
where the outcome he announced happens — because he said so. The trial keeps
matching him against opponents who don't fear him. It's working, slowly. He
hates it.

**His ending (proposal):** The need to be the final boss burns out. The trial
keeps matching him against opponents who don't fear him. His ending is the
first fight where he doesn't declare the outcome beforehand — because for the
first time, he doesn't know it. (Owner call: does Diablo ever learn the
membrane let him in, or does he keep the conquest story?)

---

### NIGHTWOLF — The Guide Soul (canon: the spirit-walker; came deliberately; she/her always)

**Why she climbs (proposal):** She doesn't climb for herself. She came through
ritual, through the wound between worlds, carrying sage and the names of her
ancestors — to guide the dead. She is the only fighter who knows what the
Reincarnation is *for*. She explains it to the newly dead, between their death
and their return. She burns sage over their new faces. She believes the
spirits sent her. She's right, as far as it goes. What she doesn't know: the
spirits didn't send her. *Tong-Nou* did — the head called a guide the way a
wound calls a hand.

**Her rooms (canon + proposal):** The Octagonal Shrine (Earth — the Source,
the ancestral ground; she fights rooted). The Central Mountain (her home
ground). The Threshold itself — she is the one who meets the dead there, and
her face is the one new souls see first after death. The Palace of Dreaming
(where she watches Waterfall's tears — the two witnesses: Nightwolf sees what
the dead become, Waterfall feels what they suffered; between them, no soul
goes unwitnessed).

**Her beats (proposal):** Stage 1 — the Tree of Life; gatekeeper SAM-UR-A1,
who asks her designation (she gives her ancestors' names; the machine writes
them all down). Stage 2 — the Plains of Chi-U; the tripled GYOU. Stage 3 —
the Octagonal Shrine; DIABLO, who cannot be guided (she tries anyway — the
belief she can save everyone is what she's being purified of). Stage 4 — the
Palace of Dreaming; PHANTOM, who avoids her (she lets him). Stage 5 — the
Final Shrine; DEMONIO — mutual respect of the disciplined; he bows before
every fight, and she is the only one he bows *to* — then the Assembled Soul,
which speaks to her before the final fight (what it says is not recorded — but
afterward, she always stops crying for exactly one hour; that line is
Waterfall's, and the doc does not steal it: Nightwolf's version is that the
Assembled Soul *listens* to her, and that is the only time anyone has).

**Playing her vs meeting her (canon + proposal):** Play her and the mode is
the guide's run — Julia's Xingyiquan, minimal movement, explosive short
power, stillness that kills; grounded, quiet, the calm in every room. She is
the only soul here that isn't broken — she came to guide the broken ones.
Whether she can leave the way she came is a question she doesn't answer. Meet
her as a Stage 5 pool fighter and she is the one who tells you what death is
for — the only NPC-adjacent fighter who explains the mode to the player
inside the story.

**Her Surge (proposal):** Surge = the ancestors arriving. Ten seconds where
the spirits move her and she doesn't get in the way. The sage smoke thickens;
the names she carries answer.

**Her ending (proposal):** She learns to let some souls stay broken — slowly.
Her ending is the question the trial won't answer: when the trial ends and
the grief ends, what happens to the guide? She came through the wound between
worlds. The wound is still open. She hasn't decided whether to walk back
through it. (Owner-locked tribute: Nightwolf is the tribute to **Serena Misae
Brown** — "This game is for that game of Mortal Kombat me and Serena never got
to play before she died in that car accident in Tulsa." She heads the game's
credits dedications. That tribute is not a story beat to be rewritten — it
stands as written.)

---

### DXMMII — The Rebuilt Soul (canon: the remix; patchwork DJ; mimic soul)

**Why he climbs (proposal):** He believes the trial booked him — biggest
venue, longest set, crowd that literally *dies* for the music. The idea that
he's here to be purified has never occurred to him. Purification doesn't have
a dance floor. He's a DJ now. The trial is the biggest venue he's ever played,
and he plays the crowd the way he fights — everybody's style, his beat.

**His rooms (canon + proposal):** The Helix Palace (Metal — a thing assembled
from want, at home in the house of desire; the Destruction room keeps breaking
him; he keeps coming back; the room is starting to take it personally). The
Moon Market (where he plays between lives). The Phantom Marketplace (where
Doc Frank wants to "fix" him — proper panels, clean seams; DXMMII has hidden
his toolbox three times; the patches stay crooked; the patches are the point).

**His beats (proposal):** Stage 1 — the Tree of Life; gatekeeper SAM-UR-A1,
who studies his patchwork like a manual (DXMMII has started leaving new
patches where SAM-UR-A1 can find them; neither calls it friendship). Stage 2 —
the Plains of Chi-U; the tripled GYOU. Stage 3 — the Octagonal Shrine;
DIABLO, who wants to own the remix (DXMMII samples him instead). Stage 4 —
the Palace of Dreaming; PHANTOM. Stage 5 — the Final Shrine; DEMONIO, then
the Assembled Soul — which is everybody's style at once, and DXMMII has been
playing everybody's style all along. The final boss is his mirror, and his
mirror has a beat.

**Playing him vs meeting him (canon + proposal):** Play him and the mode is
the remix — everybody's style is his style; X-shaped eyes like a dead cartoon
character; tongue hanging out; the crash-test-dummy target circle on his chest
("aim here"). Chaos with a tempo. Meet him as a Stage 5 pool fighter and he is
the set that never plays the same twice. The `mimic` system in his file is
owed a live check (canon note: the file says the roster doesn't play it, the
loader says it does — open, not decided here).

**His Surge (proposal):** Surge = the drop. Ten seconds where every sample
lands at once — the beat underneath the patches, finally audible. The trial
keeps stripping the patches away — not the panels, the *habit* — asking what's
left when he's not imitating anyone. What's left has a beat. It's his.

**His ending (proposal):** He learns to hear his own beat. His ending is the
first set he plays that isn't anybody else's style — and the crowd (the dead,
the dying, the Trial itself) stays for it. (Owner call: is DXMMII's ending a
performance, or does he finally stop performing?)

---

### MEGAMI — The Featured Fighter (canon: verified playable; 474 morphs; real 304-move moveset)

**Why she climbs (proposal — no canon bio on file; everything here is draft):**
MEGAMI enters the Trial as its mirror: a fighter whose face is her craft. Her
474 morphs and her GNM face mean the face-pick is not a ritual she endures —
it is her element. Where other fighters assemble a face to survive the
Threshold, she assembles faces the way other fighters assemble combos. Her
reason for climbing (proposal): the Trial is the one stage where the face is
the fight — and she intends to be the best face in the head.

**Her rooms (proposal):** The Threshold itself (her home ground — the Face,
the Book, the Mirror, the Sea, the Rock; the face-pick is her arena). The
Palace of Dreaming (Water — change is the only law, and her face changes
faster than the walls). The Moon Market (where she is watched — and where she
watches back). Her afro is her crown in every room; the fringe over her eyes
is not a defect (owner: he likes it).

**Her beats (proposal):** Stage 1 — the Tree of Life; gatekeeper SAM-UR-A1,
who asks her designation and gets a different face for every answer. Stage 2 —
the Plains of Chi-U; the tripled GYOU, who cannot catch a face that keeps
changing. Stage 3 — the Octagonal Shrine; DIABLO, who wants to own the mirror
(she shows him his own face — he looks away first). Stage 4 — the Palace of
Dreaming; spawner PHANTOM, who wears three faces on purpose and one he
doesn't — she knows all four. Stage 5 — the Final Shrine; DEMONIO, then the
Assembled Soul — the composite of all nine styles, wearing every face at once.
She has been waiting for a face worth wearing.

**Playing her vs meeting her (verified + proposal):** Play her and the mode
has its most *proven* model in it — 474 morphs served, real 304-move moveset,
afro default, verified live Nov 26. Meet her as a Stage 5 pool fighter and
she is the Trial's mirror: the fight is a face-off in the literal sense.
(Owner call: MEGAMI's story has no canon bio on file anywhere in the repos —
this whole entry is a draft built from her verified attributes. He writes or
approves her beats, or hands her a bio from the Dream Girl / Physics
Playground side. NOTE: Megami is NOT in the Dream Girl show — owner
2026-11-26 — her story here is Western Heart's, not Dream Girl's.)

**Her Surge (proposal):** Surge = the face coming true. Ten seconds where
every morph lands at once — the GNM face, the glam, the whole 474 — and the
opponent is fighting a face that won't sit still. The RNF Art score is her
native language: Art 50 is her home ground.

**Her ending (proposal):** The face she was always assembling turns out to be
her own. Her ending is the mirror answering back. (Owner call: her ending
needs his words — this draft only holds the shape.)

---

## §4 — THE REMAINING 67 FIGHTERS (template entries)

**The template every fighter below walks** (proposal — the shape the owner
approves or rewrites per fighter):

1. **Reason:** one line — why they climb (or why the Trial called them).
2. **Their room:** which anchor / land / minigame is theirs.
3. **Their beats:** the five-stage shape — entry → gatekeeper → rival trio →
   monster → spawner → final two-phase — with *their* reason in each room.
4. **Playing them vs meeting them:** what changes when the fighter is yours
   vs when they're the guardian / enemy. (A fighter as enemy while also
   playable is the design question in §9 — the default proposal: the enemy
   version is the same soul, a different life of it; the playable version is
   the life you're living now.)
5. **Their Surge:** what the ten-second transform means for them.
6. **Their ending:** what "whole" looks like for them.

Each entry below is one compressed shape — reason + room + beat + Surge +
ending — marked PROPOSAL throughout. When a fighter's story is unwritten in
any repo, the entry says so instead of inventing a bio. **Coverage: 16 full
(§3) + 67 template (this section) + 2 unplayable (§4.5) = 85 ids, the full
roster on main.** Three announced fighters — **KEVIN, KUTZ, REALIZZT** — are
NOT in `roster-full.js` on main yet (owner addendum 2026-11-20, entries
pending); they get no invented entry here — their entries are owed by the
roster, not by this doc.

### 4.1 The Twelve (canon group — 12 fighters)

- **SCIMITAR — Desert Blade (Shaheen, Military, Balanced).** Reason: the
  desert sent its blade to cut the Trial open and see what's inside. Room: the
  Sha-mo Desert, Tree of Life; anchor TAJI's guard. Beats: the blade walks the
  five stages the way a scimitar walks a desert — patient, then all at once.
  Surge: the cut that doesn't miss. Ending: the desert, cut open, shows him
  the Trial was the sheath all along.
- **BURGER — Hunger is a Curse (Bob, Sumo/Brawler, Power).** Reason: he came
  for the food and stayed for the fight — hunger is the only honest motive in
  the head. Room: the Phantom Marketplace (the Trader's tables; Burger eats
  there between lives). Beats: five stages, five feasts — each boss is a
  course. Surge: the feast — ten seconds of eating the fight. Ending: the
  curse lifts when he feeds the Trial instead of himself.
- **MICHIKO — Savate Queen (Katarina, Savate, Rushdown).** Reason: the queen
  of the savate ring came to prove the Trial's fighters are worth her time.
  Room: the Helix Palace (Metal — the palace of desire; her kicks are the
  desire). Beats: five stages as five bouts, each boss a champion to dethrone.
  Surge: the queen's combination — ten seconds of unanswerable kicks. Ending:
  the crown she wins is the one she was already wearing.
- **PURPLE RAIN — MJ x Prince x Pimp (Lee, Martial Arts, Stylish).** Reason:
  the showman came for the biggest stage in the head — and the Trial is
  listening. Room: the Moon Market (his stage between lives); the Helix Palace
  (desire's house). Beats: five stages as five encores. Surge: the rain — ten
  seconds of purple light and no escape. Ending: the audience was the Trial
  itself, and it stayed for the whole set.
- **BRUNO — Matador (Miguel, Brawler, Power).** Reason: the matador came to
  fight the bull the Trial keeps in its basement — and the bull is RETSU.
  Room: the Plains of Chi-U (the bullring); the Bull Run is his road game.
  Beats: five stages as five passes with the cape. Surge: the final pass — ten
  seconds where the bull misses and the sword doesn't. Ending: the bull bows.
  He bows back. Neither is the same afterward.
- **DIO — Raging Demon (Akuma, Satsui no Hado, Shoto).** Reason: the demon
  came to see whether the Trial's devils are real — and whether the Satsui no
  Hado has a home here. Room: the Devil of Los Angeles (DEMONIO's anchor —
  Dio fights in the devil's house and doesn't ask permission). Beats: five
  stages as five rounds with the dark hadou. Surge: the raging demon — ten
  seconds of the hadou unchained. Ending: the hadou finds a purpose that isn't
  destruction, and Dio doesn't know what to do with a purpose.
- **NEGATIVO (N3GΔTIV0) — Galactic Bounty Hunter (Negan, Brawler,
  Intimidation).** Reason: the bounty came to him — a price on the Assembled
  Soul's head, posted by nobody, payable in shards. Room: the Phantom
  Marketplace (the Trader posted the bounty; the Trader denies it). Beats:
  five stages as five collections. Surge: the collection — ten seconds where
  every hit is a debt paid. Ending: the bounty was himself, and the Trial
  collects.
- **TORCH — Fire Assassin (Anna, Assassin, Tricky).** Reason: the assassin
  came to burn the Trial's ledger — somebody's name is on it, and it's hers.
  Room: the Plains of Chi-U (Fire — her element; the burning sky is her
  cover). Beats: five stages as five contracts, each boss a name to cross off.
  Surge: the burn — ten seconds of fire that doesn't go out. Ending: the last
  name on the ledger is her own, and she crosses it off herself.
- **STAR — KAI Splinter (Christie, Capoeira, Rushdown).** Reason: she is the
  current — KAI's other mood, the undertow to King Tyrant's tide. Room: the
  Sea, the Palace of Dreaming (Water). Beats: five stages as five currents.
  Surge: the undertow — ten seconds where the fight goes under. Ending: the
  tide and the current meet, and the sea is whole (see KAI, §3).
- **AWA POP — Bubbles (Nina, Assassin, Rushdown).** Reason: she is the bubble
  — SHA's third sister, the one that floats and pops and cannot be held.
  Room: the Tree of Life / Sha-mo Desert (sand and bubbles); the Moon Market.
  Beats: five stages as five pops. Surge: the bubble — ten seconds of being
  everywhere and nowhere. Ending: the bubble doesn't pop; it lands, and the
  sand holds it (see SAKU RA, §3).
- **KINPO — Splinter of SHA (Asuka, Traditional Martial Arts, Counter).**
  Reason: she is the thorn — SHA's second sister, the one that guards the
  bloom. Room: the Tree of Life (the thorn on the desert flower). Beats: five
  stages as five thorns. Surge: the counter — ten seconds where every attack
  answers itself. Ending: the thorn learns the bloom doesn't need guarding
  (see SAKU RA, §3).
- **CYBORG X — GYOU Splinter (Alisa, Robot Combat, Zoner).** Reason: she is
  the splinter — GYOU's motion, trapped in a machine, humming lullabies
  ("Rest is a rumor"). Room: the Helix Palace (Metal — built things); the
  machine halls. Beats: five stages as five hums. Surge: the lullaby — ten
  seconds where motion stops pretending to rest. Ending: the splinter
  recognizes the whole when GYOU passes through (see GYOU, §3).

### 4.2 Soul-splinters, vessels, and the unvesseled

- **ZUI — Drunken Master (Steve Fox, Boxing/Drunken, Tricky).** Reason: BYOU's
  vessel — the monk who carries the sick soul, drunk on purpose (the sickness moves wrong;
  the drunken style moves wrong on purpose — the vessel learned to *use* the
  sickness). ZUI is a whole person, the monk — he is BYOU in vessel form, and BYOU is ZUI in
  spirit form: one being, two forms. BYOU's own form is the lizard spirit-body (GLB pending —
  being built from the owner's reference image), never Zui's body. Room: the Prayer in the Grand (PRAYER — BYOU's anchor; RAVE
  stands in until a BYOU GLB lands). Beats: five stages as five stumbles that land. Surge: the
  stumble that hits — ten seconds of wrong-footed rightness. Ending: the
  sickness stops being the enemy when the body stops fighting it.
- **RAVE — The Painted Soul (Lei Wulong, Five Animals, Trickster).** Reason:
  the stand-in — RAVE holds BYOU's anchor (PRAYER) because BYOU has no GLB,
  and RAVE knows he's a placeholder and performs anyway. Room: the Prayer in
  the Grand. Beats: five stages as five performances for an absent soul.
  Surge: the paint — ten seconds of being somebody else, perfectly. Ending:
  when BYOU's GLB lands, RAVE steps aside — or doesn't (owner call: does the
  stand-in keep his own story once BYOU arrives?).
- **KING TYRANT — Showman King (Eddy Gordo, Capoeira, Showman).** Reason: he
  is the tide — KAI's first mood, the showman-king who performs the sea.
  Room: the Sea, the Palace of Dreaming (Water). Beats: five stages as five
  main events. Surge: the coronation — ten seconds of the crowd that isn't
  there, cheering anyway. Ending: the tide meets the current (see KAI, §3).
- **POND — The Still Water Soul (Raven, Ninjutsu / Still Water, Evasive).**
  Reason: the still water — the soul that learned to be calm the way a pond
  is calm: by being deep enough that nothing on the surface matters. Room: the
  Octagonal Shrine (Earth — the Source; still water at the center). Beats:
  five stages as five ripples. Surge: the depth — ten seconds where the
  surface lies and the bottom answers. Ending: the pond meets the sea, and
  neither is smaller for it. (Master Raven's Tekken 7 kit is his — canon,
  settled; original Raven stays free for a future fighter.)
- **WATERFALL — (Josie, Eskrima, Rushdown).** Reason: she carries no single
  soul — she carries the *grief* of all nine, the pain of fragmentation
  itself. Room: the Palace of Dreaming (Water — tears are water; she weeps
  there, and the weeping never stops). Beats: five stages as five griefs.
  Surge: the fall — ten seconds where the grief hits all at once and the
  opponent drowns in it. Ending: when the Trial ends and the grief ends, what
  happens to the one who carried it? (Owner call — Waterfall's ending is his
  to write; this doc does not invent it.)
- **CHATUR — The Bridge Soul (True Ogre, Temple Dance / Oversoul, Power).**
  Reason: the bridge — the soul that connects the lands, the one the Trial
  walks across. Room: the Central Mountain (the climb; the bridge is the
  mountain's spine). Beats: five stages as five crossings. Surge: the
  crossing — ten seconds where the bridge holds and the gap doesn't matter.
  Ending: the bridge is walked across, and then it is a road, and then it is
  home.
- **RYUSAN — The Corrosion Soul (Lucky Chloe, Acid Punk Brawler, Rushdown).**
  Reason: the acid — the soul that dissolves what it touches, and came to the
  Trial to find something that doesn't dissolve. Room: the Helix Palace
  (Metal — acid eats metal; the palace is her diet). Beats: five stages as
  five dissolutions. Surge: the corrosion — ten seconds where the guard melts.
  Ending: the one thing that doesn't dissolve is the Trial itself — and she
  has to decide whether that's a defeat or a home.

### 4.3 The Trial's own (fighters of the lands and the games)

- **THOR — Norse God (Ganryu, Sumo, Power).** Reason: the god came to see
  whether the head's trial is worthy of thunder. Room: the Octagonal Shrine
  (Earth — the god of the mountain's weight). Beats: five stages as five
  storms. Surge: the thunder — ten seconds where the sky answers. Ending: the
  god learns the head is bigger than any sky he ever threw lightning at.
- **YUKIHYŌ — Snow Leopard Ninja (Armor King, Grappler, Ninja).** Reason:
  the leopard came down from the snow to hunt the Trial's warmest prey.
  Room: the Central Mountain (the cold peak). Beats: five stages as five
  hunts. Surge: the pounce — ten seconds where the snow stops and the leopard
  doesn't. Ending: the leopard finds the prey was the mountain, and the
  mountain lets itself be caught.
- **SLICE — Maniacal Agent (Dragunov, Commando Sambo, Grappler).** Reason:
  the agent came on assignment — somebody sent him, and the assignment says
  "observe." Room: the machine halls; the Helix Palace (Metal — the agent's
  element). Beats: five stages as five reports. Surge: the report — ten
  seconds of everything observed, all at once. Ending: the assignment ends,
  and the agent has to decide whether to file it or live it.
- **DOC FRANK — Father of Machines (Bosconovitch, Inventor, Tricky).**
  Reason: the inventor came to fix the Trial — and stayed because the Trial
  keeps breaking in interesting ways. Room: the machine halls; the Phantom
  Marketplace (where he wants to "fix" DXMMII — proper panels, clean seams;
  DXMMII has hidden his toolbox three times). Beats: five stages as five
  repairs. Surge: the fix — ten seconds where everything works, including him.
  Ending: the machine he can't fix is SAM-UR-A1 — because SAM-UR-A1 isn't
  broken, he's *becoming*, and Doc Frank is the first to see it.
- **TOBI — The Escape Soul (Hwoarang, Tae Kwon Do / Courier, Rushdown).**
  Reason: the courier came to deliver something to the top of the Trial and
  leave — the escape artist, the one who never stays. Room: the Central
  Mountain (the climb is his delivery route). Beats: five stages as five
  deliveries. Surge: the escape — ten seconds where nothing holds him.
  Ending: the delivery is himself, and the Trial signs for it. (Canon: Hwoarang
  belongs to Tobi — settled. Tobi is NOT Gyou, and Gyou is NOT Hwoarang.)
- **MENAJERII — The Menagerie Soul (Roger Jr., Beast Instinct / Spirit-Walk,
  Trickster).** Reason: the menagerie came — every beast the Trial ever dreamed,
  in one fighter. Room: the Tree of Life (where the beasts live); the Sea
  (the Sango coral sea). Beats: five stages as five beasts. Surge: the
  menagerie — ten seconds where every beast answers at once. Ending: the
  beasts go home, and the soul that kept them learns it was never a cage — it
  was a zoo, and the zoo was a family.
- **KRONOS — The Titan Cyclone (Zangief + Golem, Grappler/Wrestler, Power).**
  Reason: the titan came to hold the Trial still — and the Trial is the first
  thing he couldn't hold. Room: the Central Mountain (the weight at the
  center). Beats: five stages as five holds. Surge: the cyclone — ten seconds
  where the titan spins and the world spins with him. Ending: the titan lets
  go, and the Trial doesn't fall — it was never being held up by him.
- **DEATHFANG — The Chained Prisoner (Iori Yagami, Grief Flames, Rushdown).**
  Reason: the prisoner came to break his chains — and the Trial is the chain
  he can't see. Room: the Helix Palace's Destruction room (his cell); the
  Plains of Chi-U (Fire — the grief flames). Beats: five stages as five links.
  Surge: the grief — ten seconds where the flames answer the chains. Ending:
  the chains break, and the prisoner has to decide who he is without them.
- **RYUJI-ROCK (CORNERSTONE) — The Obnoxious One (Ryuji Yamazaki + The Rock,
  Wrestler/Brawler, Power).** Reason: the cornerstone came to be the loudest
  thing in the head — and the head is very, very loud. Room: the Phantom
  Marketplace (the loudest place in the Trial). Beats: five stages as five
  promos. Surge: the promo — ten seconds where the mic is his and the Trial
  listens. Ending: the cornerstone learns the Trial doesn't need a loudest
  thing — it needs a *foundation*, and that's a quieter job.
- **KORESHI — The Shadow Ninja (Kakashi + Super Saiyan, Ninja/Samurai,
  Trickster).** Reason: the shadow came to copy the Trial — and found the
  Trial copies back. Room: the Mirror (RNF 3A/B — the shadow's home); the
  Helix Palace (Metal — the blade). Beats: five stages as five copies. Surge:
  the copy — ten seconds where he is the opponent, perfectly. Ending: the
  shadow learns the original was never the point — the *copy* is the art.
- **BUFFALO BILL — The Horned Messenger (Marshall Law, Street Brawler,
  Balanced).** Reason: the messenger came with a message — and the message is
  for the Trial itself. Room: the Phantom Marketplace (the messenger's road);
  the Central Mountain (the climb is the delivery). Beats: five stages as
  five deliveries. Surge: the message — ten seconds where the words hit like
  fists. Ending: the message is delivered, and the Trial reads it, and the
  messenger finally learns what it said.
- **VAIN ABEL — The Brother (Bass Armstrong, Grappler, Power).** Reason: the
  brother came looking for his brother — and the Trial is full of brothers.
  Room: the Octagonal Shrine (Earth — the brother's ground). Beats: five
  stages as five reunions. Surge: the brother's grip — ten seconds where
  family is a hold. Ending: the brother is found, and the finding is the
  Trial's gift — or its trap (owner call: which brother, and is the reunion
  real?).
- **CAIN ELIAS — The Deadman (Undertaker (WWE), Grappler, Power).** Reason:
  the deadman came to the Trial because the dead belong here — and he is the
  deadest thing in it. Room: the Final Shrine (the deadman's address); the
  Octagonal Shrine (the Source — the dead return there). Beats: five stages
  as five burials. Surge: the tombstone — ten seconds where the dead rise and
  the living kneel. Ending: the deadman rests — and the Trial, for once, is
  quiet.
- **CHORDZ — The Emo Guitarist (Lars, Emo Guitarist, Tricky).** Reason: the
  guitarist came to play the Trial — one guy, two halves (the guitarist side
  and the moshpit side), both him. Room: the Moon Market (his stage between
  lives); the Helix Palace (desire's house — the moshpit's home). Beats: five
  stages as five songs. Surge: the breakdown — ten seconds where the guitar
  and the pit are one sound. Ending: the two halves stop fighting over the
  mic — they're one guy, and the Trial finally hears him. (Canon: Kutz
  Chordz is one guy — Kutz for short, some call him Kutz, some Chordz, both
  are him. KUTZ and REALIZZT join the roster per the owner addendum
  2026-11-20, but their entries are NOT in `roster-full.js` yet — owed by
  the roster, flagged here, not invented.)
- **GASHADOKURO — The Starved Dead (Kuma, Beast Grappler, Power).** Reason:
  the starved dead came to eat the Trial — and the Trial is the first thing
  that fed *him*. Room: the Tree of Life (where the hungry gather); the
  Sha-mo Desert. Beats: five stages as five hungers. Surge: the feast — ten
  seconds where the hunger eats the fight. Ending: the starved dead is fed,
  and the feeding is the Trial's mercy — the first mercy he ever tasted.
- **AOTSUKI — The Blue Moon (Panda, Beast Grappler, Power).** Reason: the
  blue moon came to watch the Trial — and the Trial noticed it was being
  watched. Room: the Blue Game (the moon's shell game); the Palace of
  Dreaming (Water — the moon on the water). Beats: five stages as five moons.
  Surge: the moonrise — ten seconds where the blue moon is the only light in
  the head. Ending: the moon sets, and the Trial dreams in the dark it leaves
  behind.
- **SILVERTONGUE — The Heiress Soul (Lili, Acrobatic Elegance, Stylish).**
  Reason: the heiress came to inherit the Trial — and found the Trial doesn't
  do inheritance. Room: the Helix Palace (Metal — the house of desire; the
  heiress knows desire's address). Beats: five stages as five inheritances
  that aren't. Surge: the tongue — ten seconds where every word lands.
  Ending: the heiress learns the Trial isn't inherited, it's *earned* — and
  she earns it. (Canon: Lili folds in as custom-character material, not a
  roster fighter — her entry here is the custom-material shape, flagged.)
- **CHARGER — The Ice Monster (Blanka, Ice/Electric Beast, Rushdown).**
  Reason: the ice monster came to freeze the Trial — and the Trial is the
  first thing that didn't freeze. Room: the Palace of Dreaming (Water — ice
  is water that stopped; the monster is the palace's warning). Beats: five
  stages as five freezes. Surge: the freeze — ten seconds where the fight
  stops and the monster doesn't. Ending: the ice melts, and the monster learns
  the thaw was the point.
- **DOROWANI — The Mud-Croc Trickster (Gon, Beast Brawler, Rushdown).**
  Reason: the mud-croc came to play in the Trial's river — and the river is
  SHA, and the river plays back. Room: the Tree of Life (the river's bank);
  the Palace of Dreaming (Water). Beats: five stages as five tricks. Surge:
  the mud — ten seconds where the ground lies and the croc doesn't. Ending:
  the trickster learns the river was never fooled — it was playing along.
- **MARIPOSA — Monarch (Zafina, Azazel Arts, Tricky).** Reason: the monarch
  came to rule the Trial's hidden court — and the court is the Trial itself.
  Room: the Helix Palace (Metal — the monarch's house; the Azazel arts are
  the palace's old language). Beats: five stages as five courts. Surge: the
  monarch's decree — ten seconds where the court obeys. Ending: the monarch
  learns the Trial has no throne — it has a shrine, and the shrine is not a
  seat. (Note: one Mariposa Monarch reskin is owner-exempted from the
  original-models rule — canon, settled.)
- **MADELYN — (no title, no style, no base on file; model pending).**
  **FLAG — no data, no beats invented:** `roster-full.js` lists MADELYN with
  title "Model pending" and no style, archetype, or base. No bio exists in
  any canon doc this lane could find. No story shape is written here — the
  entry is owed by the roster / canon once her model and bio land. (Owner
  call: who is Madelyn, and does she get a God Within story?)
- **BAEK-MASTER-WHITE — (Kevin, Tae Kwon Do, Pressure).** **FLAG — data
  conflict, see §8:** the roster id is `baek-master-white` but the entry's
  name is KEVIN, base Kevin. Per canon, Baek folds in as custom-character
  material (not a roster fighter) and KEVIN is an announced fighter whose
  entry is NOT yet in `roster-full.js`. This id cannot carry both stories
  until the owner / roster resolves it — **no beats written here until the
  conflict is settled.** (Owner call: is this slot Baek-as-custom-material,
  or Kevin-the-announced-fighter, or two slots?)

### 4.4 Bannon / Brutal Fist arrivals (mortal lost souls — Ashlane)

The Brutal Fist fighters are **mortal lost souls, not of the nine** (canon —
Ashlane arrivals, alongside Bannon, El Toro de Oro, Pablo, Finxsse). They
enter the Trial the way lost souls do: through the wound, without invitation,
looking for the way home. Their story shape is shared — **the Ashlane shape**
— and each entry below is that shape worn by one fighter:

**The Ashlane shape (proposal):** Reason: lost, looking for the way home —
the Trial is the first place that ever answered. Room: the Phantom
Marketplace (where lost souls gather) and the Tree of Life (where souls
begin — again). Beats: five stages as five wrong turns that turn out right.
Surge: the way home — ten seconds where the lost soul remembers the road.
Ending: the Trial doesn't send them home. It *is* home — and the lost soul
has to decide whether that's a mercy or a sentence. (Owner call: do the
Brutal Fist arrivals get full God Within stories, or do they stay Bannon's
fighters who visit the Trial? Their home game is Bannon — this doc proposes
the Ashlane shape as their *visiting* story, not their home story.)

- **BANNON — Protagonist / Power Wrestler (Jeffry McWild, Power).** The
  Ashlane shape, worn by the protagonist: he came through the wound looking
  for the way home, and the Trial handed him a fight instead. His ending is
  the question of whether the protagonist of one game can be a lost soul in
  another.
- **AARON RUBEN — Technical Grappler / Ring General (Power).** The Ashlane
  shape: the ring general reads the Trial like a match — five stages, five
  rounds, and the booker is Tong-Nou.
- **BRUTUS — Unstoppable Juggernaut (Power).** The Ashlane shape: the
  juggernaut doesn't get lost — he *arrives*, and the Trial gets out of the
  way.
- **CIPHER — Agile Disruptor / Speed Fighter (Tricky).** The Ashlane shape:
  the disruptor disrupts the Trial's ladder — and the ladder disrupts back.
- **CODY — Toxic Pawn / Former Manager (Balanced).** The Ashlane shape: the
  pawn who used to manage the board, now playing on it.
- **ECHO — Psychological Threat / Aerial (Tricky).** The Ashlane shape: the
  echo that learned to fly — the Trial's halls repeat her, and she repeats
  back.
- **EDWIN KENNEDY — Corporate Mastermind / Power Broker (Power).** The
  Ashlane shape: the broker tries to buy the Trial — the Trader sells him a
  force, and the force owns him.
- **EL TORO DE ORO — Luchador / Golden Bull (Power).** The Ashlane shape:
  the golden bull charges the Trial — and the Trial is the first thing that
  didn't move.
- **FINXSSE — Showman / Power-Agility Hybrid (Tricky).** The Ashlane shape:
  the showman plays the biggest venue in the head — and the head is the
  audience.
- **HALL NIGHTER — Powerhouse Enforcer (Power).** The Ashlane shape: the
  enforcer enforces the Trial's rules — until he reads them.
- **HOLLOW — Phantom / Psychological Warfare (Tricky).** The Ashlane shape:
  the phantom that haunts the Trial's halls — and the halls haunt back.
- **JAGER — Predator / Hunter (Power).** The Ashlane shape: the hunter hunts
  the Trial's rarest prey — the Assembled Soul — and the prey hunts back.
- **KOBRA — Street Fighter / Chaos Agent (Power).** The Ashlane shape: the
  chaos agent brings chaos to the Trial — and the Trial, for the first time,
  is grateful.
- **MAIME — Technical Striker (Balanced).** **FLAG:** per the roster census,
  BF-MAIME is **quarantined** — no beats written here until the quarantine
  lifts (owner call).
- **MASTER SENSEI — Martial Arts Master / Discipline Incarnate (Power).**
  The Ashlane shape: the master came to teach the Trial — and the Trial is
  the first student that taught back.
- **ONYX — Power Brawler (Power).** The Ashlane shape: the brawler who hits
  the Trial until it answers — and it answers in her own voice. (Canon:
  Onyx consented to her likeness; a temp soft-spoken canon voice stands in
  until she records — her God Within voice is her own, when she records it.)
- **PABLO — Mythic Powerhouse / Bull of the Ring (Power).** The Ashlane
  shape: the bull of the ring charges the Trial's mountain — and the mountain
  charges back.
- **STAN COMBS — Corporate Architect / Manager Fighter (Balanced).** The
  Ashlane shape: the architect tries to redesign the Trial — and the Trial
  redesigns him.
- **STATIC — Electric Striker / Speed Brawler (Power).** The Ashlane shape:
  the electric striker shorts out the Trial's halls — and the halls light up.
- **STICK-UP — Agile Disruptor / Speed Fighter (Tricky).** The Ashlane
  shape: the stick-up artist robs the Trial — and the Trial lets him keep it.
  (Canon: Stick-Up's entrance theme is GMG JackBoy's "Out My Body.")
- **TARZANIAN DEVIL — Wildman Luchador / Hardcore High Flyer (Tricky).**
  The Ashlane shape: the wildman swings through the Trial's trees — and the
  trees swing back.
- **TITAN — Colossus / Immovable Object (Power).** The Ashlane shape: the
  colossus stands in the Trial's road — and the road goes around him, and he
  learns the road was the point.
- **TRIPLE XXX — Showman / High-Flying Entertainer (Tricky).** The Ashlane
  shape: the showman plays three shows at once — and the Trial watches all
  three.
- **TYNESHIA — Street Queen / Technical Brawler (Balanced).** The Ashlane
  shape: the street queen claims the Trial's streets — and the streets claim
  her back.
- **VIPER — Assassin / Strike Specialist (Power).** The Ashlane shape: the
  assassin came to kill the Trial — and the Trial can't be killed, so she
  stays to learn why.
- **WRECK PATTERSON — Wrecking Machine / Demolition Expert (Power).** The
  Ashlane shape: the wrecking machine demolishes the Trial's walls — and the
  walls rebuild themselves around him.

### 4.5 The two unplayable (no GLB — story exists, vessel doesn't)

- **BYOU — The Sick Soul, Soul 6 (Wang Jinrei, Xingyiquan, Trickster).** **No GLB
  exists.** BYOU is the spirit — the lizard (see §1.4) — and ZUI is the vessel, the monk:
  one being, two forms. BYOU's story is written (see §1.4, §3 ZUI/RAVE) — the sick soul
  who moves wrong, whose vessel Zui learned to use the sickness. But BYOU
  himself cannot be played or met in the mode until a GLB lands. RAVE stands
  in at the PRAYER anchor. **Owner call: BYOU's GLB is the
  blocker — his own spirit-body (the lizard, per the owner's reference image) is being built;
  Zui/Steve vessel is FORBIDDEN as BYOU's body (canon).** Wang Jinrei is his moveset base, not his body. His
  entry here is the story, waiting for a body.
- **RYUJI — (hidden by owner ruling).** **No GLB exists; hidden by owner
  ruling.** No beats written — the ruling stands until he lifts it. His
  story is his to unlock.

### 4.6 Coverage count (verified against roster-full.js on main)

| Bucket | Count |
|---|---|
| Full entries (§3) | 16 |
| Template entries (§4.1–§4.4) | 67 |
| Unplayable, story held (§4.5) | 2 (BYOU, RYUJI) |
| **Total ids covered** | **85** |
| Announced but NOT in roster-full.js (no entry invented) | 3 (KEVIN, KUTZ, REALIZZT) |
| Flagged, no beats until resolved | 3 (BAEK-MASTER-WHITE id/name conflict; BF-MAIME quarantine; MADELYN model pending) |

---

## §5 — REINCARNATION AS A STORY MECHANIC (the heart of the design)

### 5.1 The question, stated plainly

When you die as fighter X and wake as fighter Y — is it **one continuous
story** (the soul's journey, wearing bodies) or does **each fighter's story
stand alone** (each life its own story)?

### 5.2 The recommendation: ONE continuous soul-journey

**Propose: one continuous soul-journey, with each fighter's story as a chapter
the soul lives through.** The soul is the protagonist. The fighters are the
lives it lives. The Trial is the road. The katana is the proof. The Assembled
Soul is the ending.

Why — four reasons, all grounded in what's already wired:

1. **The mode already treats it that way.** The wiring carries the forces over
   between lives, keeps cleared guardians cleared, and holds the player on the
   same rung after death. A story that reset everything at each death would
   contradict the mode's own memory. The mode remembers; the story should too.
2. **The 9-lives structure only works as one journey.** `transmigration.html`
   is explicit: 8 creature lives, and the ninth life is RIN returning. A
   ninth life that "returns" only makes sense if the first eight were the same
   soul coming home. Eight separate stories don't return anywhere.
3. **The face-pick only works as one soul.** The Threshold reassembles a face
   from pieces and scores it against the new vessel's TRUE face — the *soul*
   is the thing being re-faced, not the body. A new soul each life would make
   the face-pick meaningless; the same soul in a new body makes it the mode's
   central ritual.
4. **The Assembled Soul only works as one journey.** The final boss is a
   composite of all nine styles — *including yours*. Absorption only means
   something if the thing being absorbed is the soul that lived all nine
   lives. Eight separate stories would make the final boss a stranger.

**What this means in practice:** when you pick PANTERA at the menu, you are
not starting Pantera's story. You are starting the soul's journey *in*
Pantera's life — Chapter: The Panther. When you die as Pantera and wake as
TOU, you are not starting over. You are turning the page — Chapter: The
Fighter. The soul carries the chapter it just lived. The next chapter is
written by what the last one taught it.

**What this does NOT mean:** it does not mean the per-fighter stories
collapse into one generic story. Each fighter's chapter is *theirs* — their
reason, their rooms, their ending (§3–§4). The soul lives each chapter fully,
in that fighter's voice, with that fighter's stakes. The continuity is the
soul's, not the fighter's. Pantera's chapter doesn't know about TOU's chapter
until the soul carries it across.

### The nine lives ARE the unlocks (owner design 2026-11-29)

God Within mode IS living through the lives of the nine souls. It is how you
get the characters who are not already on the character select: play the mode,
live the life, unlock the soul — then that fighter joins the select and can be
picked in the other modes too. The order of the eight lives (TOU, JIN, SHA,
GYOU, ZEN, BYOU, RETSU, KAI) is the playthrough order; RIN returns on the
ninth life, when all eight are lived. **Verified against the roster (main):**
not all nine souls are selectable as themselves today — BYOU has no GLB
(model pending, being built); SHA lives through Saku Ra / Kinpo / Awa Pop
and JIN through Phantom, not as their own selectables; the rest (RIN via
Demonio, TOU, KAI, RETSU, ZEN, GYOU) have models.

Each soul's story and canon is built into this mode — and it carries into
their story mode in the OTHER modes too. When you select a fighter there, or
when you reincarnate as them here, you are playing their story anyway: the
chapter you live in this mode IS their story, and their other modes play it
from the same canon. The mode is the way in; the other modes are the same
story, continued.

### 5.3 What carries over between lives, and what resets

Grounded in the wiring (`modes.js`, `godwithin.js`, `transmigration.html`) —
the *story meaning* of each line is the proposal:

| Thing | Carries over? | Story meaning (proposal) |
|---|---|---|
| The five forces (Wood/Fire/Earth/Metal/Water) | **YES** (wired) | The soul keeps what it claimed. A force is a lesson the soul learned — death doesn't unlearn it. |
| Cleared guardians / bosses | **YES** (wired) | The Trial remembers the soul's victories. A guardian beaten stays beaten — the soul has already answered that question. |
| The rung (1–7) | **YES — same rung** (wired) | Death doesn't send you back down the ladder. The rung is where the soul *is*, not where the body was. |
| Soul Shards | **YES** (wired) | Shards are the soul's currency, not the body's. The Trader deals with souls, not corpses. |
| The face you assembled (Art score) | **PARTLY** — the Art score is per-vessel (wired) | The face belongs to the vessel. The *memory* of having worn it belongs to the soul. A TRUE face (Art 50) leaves a mark the next life can feel. |
| The vessel's moveset / style | **NO — resets** (wired: new vessel, new kit) | The body is new. The soul has to learn the new body's hands. That's the chapter. |
| The fighter's story chapter | **COMPLETES, then the next begins** | The chapter you lived is finished. The soul carries its *lesson*, not its plot. |
| Memories of past lives | **YES — as dreams** (proposal) | The LSD dream nights between lives are where the soul remembers. A dream can show the last life's final round — the soul wakes knowing something it didn't know when it died. |
| Diablo gate (3+ deaths) | **YES — death count persists** (wired) | The Trial counts the soul's deaths, not the body's. After three deaths, the intruder is offered — because the soul has died enough to understand him. |
| The 9-lives count | **YES** (wired: `transmigration.html`) | Eight creature lives, then Rin returns. The count is the soul's, and it is the whole story. |

**The rule in one line (proposal):** *the soul keeps everything it learned;
the body keeps nothing it was.*

### 5.4 What the face-pick means

**The new face is the same soul in a new body — not a new soul.** The
Threshold reassembles the face from pieces (3 eyes, 3 noses, 3 mouths), and
the score against the vessel's TRUE face is the soul learning to wear the new
body honestly. Art 50 (TRUE face) means the soul and the vessel fit — the
mission briefing and the 500-shard bonus are the Trial's way of saying *this
life is yours*. Art 40 (offered) means the fit is good enough. Art 30
(wearable copy, no briefing) means the soul is wearing a face that isn't quite
its own — it can fight in it, but the Trial won't tell it the mission. Below
30, the face isn't offered at all: the soul and the vessel don't fit, and the
Threshold refuses the match.

Story meaning (proposal): the face is the soul's *promise* to the new life.
A TRUE face is a promise kept. A wearable copy is a promise fudged. The
player feels the difference in the briefing — or its absence.

### 5.5 The 9-lives structure: dying as Rin vs dying as someone else

`transmigration.html` (wired): the soul lives **8 creature lives**, and the
**ninth life is Rin returning**. The spine is Rin's road (§2.1).

- **Dying as RIN:** the spine's own death. The soul dies in its baseline
  body — the dignified, cold, self-possessed one — and wakes as a creature.
  The creature lives are the soul learning what it is *not*: not the beast,
  not the bird, not the fish, not the insect, not the ghost, not the machine,
  not the flower, not the stone. Each creature life strips one assumption
  away. The ninth life — Rin returning — is the soul coming home knowing
  what it isn't, and therefore what it is.
- **Dying as someone else:** the same count, a different chapter. Dying as
  PANTERA and waking as TOU is the soul moving from the panther's chapter to
  the fighter's chapter — and the creature-life count still ticks, because
  the soul is still on Rin's road even when it's wearing Pantera's body. The
  road is Rin's. The lives are everybody's.
- **The design consequence (proposal):** the player should always be able to
  feel which life they're in (the face, the kit, the chapter title) and how
  many lives are left (the count, shown as the soul's remaining lives — not
  as a game-over timer, but as the story's own clock). The ninth life should
  feel like a homecoming, not a respawn.

### 5.6 Diablo gating at 3+ deaths, read as story

Diablo is gated at **3+ deaths** as a vessel (`modes.js` — wired). As story
(proposal): the Trial doesn't offer the intruder until the soul has died
enough to understand him. Three deaths is the Trial's threshold for *knowing
what death is*. Before that, the soul still thinks death is failure. After
three, it knows death is the mechanic — and only then is it ready to wear the
soul that tore his way in and declared himself. Diablo's chapter is the
chapter you earn by dying. The gate is the story: *you have to lose three
times before you can play the one who never loses gracefully.*

### 5.7 The big question for the owner (framed, not decided)

**One continuous soul-journey (recommended above) vs separate per-fighter
stories?** The doc recommends the continuous journey — but the owner decides,
and the decision changes the build:

- If **continuous**: the chapter titles, the dream-memory system, and the
  ninth-life homecoming are the build. The per-fighter stories stay as
  chapters (§3–§4 stand as written).
- If **separate**: each fighter's story is a standalone campaign with its own
  beginning, middle, and end — and the reincarnation loop becomes a *mechanic*
  (a way to change fighters mid-run) rather than the story. The face-pick
  becomes a loadout choice, the 9-lives count becomes a lives counter, and
  the Assembled Soul's absorption becomes a boss fight instead of a
  homecoming. The per-fighter stories still stand — but they stop talking to
  each other.
- If **a third shape** (e.g., continuous for the nine souls, separate for the
  other 74): the doc can be re-cut that way — the nine get the journey, the
  rest get standalone campaigns that plug into it as side stories.

**The owner's call.** The doc's recommendation is §5.2. The build follows
his words.

---

## §6 — RPG ELEMENTS AS STORY

Every proposed RPG element gets a story reason — or the doc says it has none.
(Inventory doc §E is the mechanic source; this section is the narrative
translation. All PROPOSAL except where marked wired/confirmed.)

### 6.1 Fighter XP / levels — story reason: the soul remembers the body

XP is the soul learning the vessel. A fighter's level is how *well* the soul
wears that body. Level 1 in a new vessel: the soul is clumsy in unfamiliar
hands. Level 10: the soul and the body move as one. The story reason is the
chapter: each chapter's XP is the soul's fluency in that life. (Proposal:
XP is per-vessel, not global — the soul starts over in each new body, the way
a chapter starts over. The *forces* are the global progression; XP is the
chapter's. Owner call: per-vessel XP vs global XP.)

### 6.2 Gear / custom parts — story reason: the vessel's scars and trophies

Gear is what the body accumulates: the scars, the trophies, the parts the
Trader sold it. A custom part is a story object — the pauldron from the
Pyramid guardian, the sash from the Moon Market, the mask from the Helix
Palace. Gear is per-vessel (the body wears it; the soul doesn't carry a
pauldron into the next life — but the *memory* of having worn it is a dream).
The 100,000 G / 100,000-shard economy is the Trial's way of saying the
customization *is* the reward: the fighter you finish with looks like the
fighter who lived. (Proposal: gear is earned, never bought with real money —
the owner's NO-SPEND rule is the story's rule too. Owner call: gear as
story objects vs gear as stat items.)

### 6.3 New Game+ — story reason: the second telling

New Game+ is the soul telling the story again, knowing how it ends. The
forces carry over (the soul remembers), the guardians are harder (the Trial
remembers too), and the chapters play differently because the soul already
knows the lesson. The story reason is the *retelling*: the first run is the
soul learning; the second run is the soul *teaching* — and the Assembled Soul
fights differently against a soul that already beat it once. (Proposal:
New Game+ unlocks the "second telling" dialogue — the guardians remember you,
and they say so. Owner call: does New Game+ exist, and what does it change?)

### 6.4 Possession arcs — ON HOLD (owner 2026-11-29) + rework proposal

**The Collect Virus possession arc is ON HOLD.** The owner is not sure he is
on board with the Planetokio Virus possessing a stage, cured by a
quest/vaccine. **No beats are built on it in this doc. It is not presented as
settled. It is his call.**

**Rework proposal (for his call — not built, not decided):** if a possession
arc belongs in this mode at all, it belongs in WESTERN HEART + EASTERN MIND
canon, not Planetokio's. The frame: a **splintered soul's grief possessing a
stage** — WATERFALL's grief, the pain of fragmentation itself, settling into
a land the way grief settles into a house. The land doesn't get sick; it gets
*sad* — the Tree of Life stops blooming, the Plains of Chi-U burn colder, the
Palace of Dreaming dreams the same dream every night. The cure is not a
vaccine — it's **carrying the grief through the Trial**: the fighter fights
the possessed land's guardian, and instead of beating the grief out of it,
*carries* it — the way Nightwolf carries the dead, the way Waterfall carries
the nine. The arc ends when the land remembers it was loved, not when it's
disinfected. **NEEDS CANON REWORK** until the owner approves the frame — and
if he doesn't, the arc is dropped, not rebuilt a third way.

**Same rule for every other proposed element in this doc:** if it does not
fit WH / Eastern Mind canon, it is flagged NEEDS CANON REWORK — never
presented as decided. The flags in this doc: the Virus arc (§6.4, ON HOLD);
the shell-game worlds that aren't WH-canon (§7.3, flagged); the sky layer's
"Planetokio" name (§7.2, flagged); the Cowboy West setting (§7.3, flagged).
Everything else in the doc is either settled canon, wired mechanic, or a
proposal inside canon.

### 6.5 Trader — story reason: the one who was already there

The Trader is the mode's oldest mystery and its economy. Story reason: the
Trader buys and sells forces because forces are the only thing in the Trial
that can be *traded* — everything else (the soul, the face, the deaths) can't
be bought. The Trader's Slot (9 soul kanji) is the Trader reading your soul
and telling you what it's worth. A jackpot pays shards, never a force — the
Trader will sell you anything except the thing that makes you whole. The
Trader is not one of the nine, not a vessel, not a guardian. The Trader was
already at the marketplace when the first soul arrived. (Proposal: the Trader
never gets an origin story. The mystery IS the story. Owner call: does the
Trader ever get explained?)

### 6.6 Voyages (Banabana) — story reason: the sea between deaths

The voyages are what the soul does *between deaths* — and the story reason is
rest. The Trial is relentless; the Sea is where the soul breathes. Each
voyage (area → region → scene, 288 scenes) is a small story: an island, a
person, a thing found. The winnings pay shards, but the *reason* is the
breathing. The ship leaves from RIN's house and comes home to it — the
voyages are the soul going out and coming back, the way a chapter goes out
and comes back. (Proposal: the 288 scenes each carry one line of story — a
sentence, not a quest. The scenes are the Trial's diary. Owner call: one line
per scene, or are the voyages pure mechanics?)

### 6.7 Dreams (LSD) — story reason: the soul remembers

The dreams are where the soul remembers past lives. One dream is one day; the
mood graph ranks the nights; the 40-day clock is the Trial's calendar. The
story reason: death doesn't erase, it *dreams*. The dream after dying as
PANTERA shows the panther's last round — the soul wakes knowing something it
didn't know when it died. The Palace of Dreaming is a Trial land (Water) AND
the dream system is the Trial's night side — the two are the same place, seen
awake and asleep. (Proposal: the dreams foreshadow the next life's land — the
dream's mood is the next chapter's weather. No LSD stage names, no Grey Man,
no LSD entities appear — the *system* is the pull, the *places* are WH canon.
Confirmed by the owner: LSD feeds the mode as minigames/parts.)

### 6.8 Stamp endings — story reason: the Trial's diary

Stamp endings (the LSD stamp system: a stamp per dream, the collection as the
ending) translate as the Trial's diary: each stamp is a life lived, a land
claimed, a guardian beaten, a face worn truly. The collection is the soul's
proof — not of winning, but of *having lived*. The final stamp is the
Assembled Soul's absorption: the diary closes, and the last page says *"You
are whole. Rest now."* (Proposal: stamps are per-life, not per-fight — one
stamp per chapter completed. Owner call: stamp endings in, or out?)

### 6.9 Elements with NO story reason (said plainly)

- **Leaderboards / rankings:** no story reason. The Trial doesn't rank souls
  against each other — it purifies them. A leaderboard would be a mechanic
  with no narrative home. (Proposal: leave out, or frame as the Trader's
  betting book — the Trader keeps a book on every soul, and the book is the
  leaderboard. That framing is a proposal, not a fix.)
- **Daily quests / login rewards:** no story reason. The Trial doesn't care
  what day it is. The 40-day dream clock is the Trial's calendar, not a login
  streak.
- **Co-op (two souls, one run):** no story reason *yet*. The Trial is one
  soul's journey; two souls would need a story for why they share a road.
  (Proposal: the co-op story, if it ever exists, is two splinters of the same
  soul — SHA's three sisters played together, or KAI's tide and current.
  Until that story is written, co-op stays a mechanic without a home.)

---

## §7 — ARENAS (master list)

### 7.1 The five lands + the two beyond

| Arena | Force | Guardian(s) | Whose room (§3–§4) |
|---|---|---|---|
| Tree of Life (Ming-ken) / Sha-mo Desert | Wood | SAM-UR-A1 (gate) | RIN (beginning), SAKU RA (bloom), AOTSUKI, DOROWANI, GASHADOKURO, MENAJERII |
| Plains of Chi-U (Shi-chieng) / Fire Tower of Time | Fire | Tripled GYOU (rival trio) | TOU, PANTERA, TORCH, BRUNO, DEATHFANG |
| Octagonal Shrine Par-fang / Central Mountain | Earth | DIABLO (monster) | ZEN (shrine), NIGHTWOLF (ground), POND, VAIN ABEL, THOR, CAIN ELIAS |
| Helix Palace (Yui-wang) / five rooms (Greed, Appetite, Immortality, Sexual Desire, Destruction) | Metal | PHANTOM (spawner) | PHANTOM (mirror), RETSU/SKULL (Destruction), DXMMII, DOC FRANK, CYBORG X, RYUSAN, MARIPOSA, SILVERTONGUE |
| Palace of Dreaming (Mon-chien) | Water | DEMONIO (two-phase) | KAI / KING TYRANT / STAR (sea), MEGAMI (change), WATERFALL (tears), AOTSUKI (moon on water), CHARGER (ice) |
| Phantom Marketplace (under the Eyeball Mountains) | — (trade) | The Trader (not a fight) | BURGER, NEGATIVO, BUFFALO BILL, RYUJI-ROCK, the Ashlane arrivals |
| The Final Shrine (ascent) | — | The Assembled Soul | Everybody — the ending |

### 7.2 The 12 anchors (the god pressing through — from §2.3)

SHRINE→ZEN, PRAYER→BYOU (RAVE stands in), GODDESS→SAKU RA, TENG→GYOU,
PYRAMID→RETSU, PYRAMSTP→TOU, PYRAMSUN→PANTERA, NASKA→PHANTOM,
BIGHEAD→DIABLO, DEVIL→DEMONIO, STPAUL→SKULL, TAJI→SHA (SAKU RA's vessel).

### 7.3 The between-lives rooms (voyages, dreams, face-pick, market)

| Room | What happens there | Whose room |
|---|---|---|
| The Banabana (the Sea) | Voyages: area → region → scene, 288 scenes | RIN's house (home port); KAI (the sea) |
| The Threshold (Face / Book / Mirror / Sea / Rock) | Face-pick: eyes / nose / mouth; RNF ritual | MEGAMI (the face is her element); ZEN (reads the Book); NIGHTWOLF (meets the dead); PHANTOM (the Mirror) |
| The Night (LSD dreams) | One dream = one day; mood graph; 40-day clock | Everybody (the soul remembers); WATERFALL (grief dreams) |
| The Phantom Marketplace (Trader, Slot, Chō-han, Bull Run, Shooting Gallery, Cooking School) | Trade forces; gamble shards; road games | The Trader; TOU (Bull Run, Shooting Gallery); BURGER (eats); KAI (Cooking School — Miso); NEGATIVO (bounty) |
| The Moon Market | Performances between lives | SAKU RA, PURPLE RAIN, DXMMII, CHORDZ |
| The Sky (floating ward-islands; Tokyo Tower axis) | **NEEDS CANON REWORK — the name "Planetokio" is a Sato name inside WH canon.** The sky layer is design-only until built. Proposal: rename in WH terms (the head's upper dark; the Tower as the Central Mountain's peak) or keep "Planetokio" as a name the Trader uses for the place above. Owner call. | Design-only; no fighter assigned until the name settles |
| The shell-game worlds (Cowboy West, Sheep Farm, Sapporo Maze, etc.) | The RNF / shell-game rooms each fighter hosts | **NEEDS CANON REWORK (framing):** the *games* are confirmed feeds; the *worlds* they take place in need WH framing, not Sato framing. E.g. the Cowboy West (RETSU's game) reads as a Sato setting inside an Eastern Mind trial — propose reframing each shell-game world as a Trial land's district (the West as a district of the Plains of Chi-U; the Sheep Farm as a district of the Tree of Life) rather than importing the setting whole. Owner call on the framing rule. |

### 7.4 Arena ownership rule (proposal)

Every arena has an owner — the fighter whose story the room tells — and every
fighter has a room. When you play a fighter in their own room, the room
*knows* you (the guardian dialogue changes; the props are yours; the music is
yours). When you play a fighter in someone else's room, the room *tests* you.
The five lands belong to the Trial; the twelve anchors belong to their
guardians; the between-lives rooms belong to the soul. No arena is nobody's.

---

## §8 — CANON CONFLICTS & NEEDS CANON REWORK REGISTER

Conflicts are flagged here, never silently picked. The owner decides each one.

### 8.1 Canon conflicts (repo docs vs settled canon)

| # | Conflict | Sources | Status |
|---|---|---|---|
| C1 | **CANON.md carries a Jin Kazama section** — but Law 2 says there is NO Jin Kazama in the game at all, the ONLY Jin is the soul JIN (刃, the Blade Soul). | `teardown/eastern-mind/CANON.md` vs Canon Law 2 (owner 2026-11-07) | **Owner call: retire the Jin Kazama section or amend Law 2.** This doc follows Law 2 (no Jin Kazama anywhere — including §3, where RIN's entry never mentions him). |
| C2 | **Phantom's faces:** the canon doc and the chat-canon disagree on which faces Phantom wears. Chat-canon (owner-locked): Jiraiya / Kakashi / the Fiend-Mankind other — three faces he wears on purpose, one he doesn't. | `teardown/eastern-mind/CANON.md` vs owner-locked chat-canon | **Owner call: which list is the record?** §3 follows the chat-canon. |
| C3 | **ZEN hidden vs selectable:** `select-screen.js` hides Zen while a comment in the same file says he stays selectable. | `game/js/select-screen.js` | **Owner call: ZEN playable in God Within mode or guardian-only?** §3 proposes him playable as the exception (the stillness run) — but the code contradiction needs his word first. |
| C4 | **BAEK-MASTER-WHITE id vs KEVIN name:** roster id `baek-master-white` carries name KEVIN, base Kevin. Canon says Baek folds in as custom-character material (not a roster fighter) AND Kevin is an announced fighter whose entry isn't in the roster yet. One id cannot be both. | `game/js/roster-full.js` (main) vs canon | **Owner call: is this slot Baek-as-custom-material, Kevin-the-announced-fighter, or two slots?** No beats written (§4.3). |
| C5 | **RETSU / SKULL force reading:** RETSU's violence reads as Fire (Plains of Chi-U, confrontation) but his vessel SKULL's element is Metal, and his anchor (PYRAMID) sits in the Earth land's orbit. The soul/force mapping for RETSU is unsettled. | `teardown/eastern-mind/CANON.md` vs anchor map | **Open question, not a conflict:** does RETSU claim Fire, Metal, or does the soul/force map not apply to him? Owner call. |
| C6 | **Roster header staleness:** `roster-full.js` header says "48 selectable fighters" but the file carries 85 ids. The header is stale, not the roster. | `game/js/roster-full.js` (main) | Doc note, not a canon conflict. The 85-id count is the verified one (§4.6). |
| C7 | **DXMMII `mimic` system:** his file says the roster doesn't play the mimic system; the loader says it does. | `roster/dxmmii-patchwork/*` vs loader | Open, not decided here. Affects whether DXMMII's §3 entry ("everybody's style is his style") is wired or aspirational. |
| C8 | **KEVIN / KUTZ / REALIZZT:** announced (owner addendum 2026-11-20, "join the playable roster") but NOT in `roster-full.js` on main. No entries invented in this doc. | Owner addendum vs `roster-full.js` | **Owed by the roster.** Their God Within entries follow once their roster entries land. |

### 8.2 NEEDS CANON REWORK register (proposed elements that don't fit WH/Eastern Mind canon)

| Item | Why it doesn't fit | Proposed rework / or drop | Status |
|---|---|---|---|
| Collect Virus possession arc (Planetokio Virus possessing a stage, cured by quest/vaccine) | Planetokio's Virus is not WH canon; the cure-by-vaccine frame is a sci-fi frame in a soul trial | §6.4: grief-possession through WATERFALL / the Nine Souls / the Threshold — cured by carrying, not vaccinating. Or drop. | **ON HOLD — owner 2026-11-29. His call.** |
| Sky layer name "Planetokio" | Sato place-name inside WH canon | Rename in WH terms (the head's upper dark) or keep as a Trader-used name | Owner call (§7.3) |
| Shell-game worlds (Cowboy West, Sheep Farm, etc.) as imported settings | Sato settings inside an Eastern Mind trial | Reframe each as a district of a Trial land | Owner call (§7.3) |
| Leaderboards / daily quests / co-op | No story reason (§6.9) | Trader's betting book framing (leaderboard); drop the rest unless a story is written | Owner call (§6.9) |

### 8.3 What this doc deliberately does NOT do

- Does not assign the chapter title **"The Devil That Stays..."** to any
  character (Canon Law 5 — unassigned, do not assign).
- Does not write MEGAMI a canon bio — her §3 entry is a draft from verified
  attributes only; her bio is his to write or to hand from the Dream Girl /
  Physics Playground side (and Megami is NOT in the Dream Girl show).
- Does not decide the Jin Kazama section (C1), Phantom's faces (C2), Zen's
  playability (C3), the Baek/Kevin slot (C4), or the Virus arc (§6.4).
- Does not present any PROPOSAL beat as canon. Every beat in §3–§4 is draft
  until the owner says otherwise in his own words.

---

## §9 — OWNER DECISIONS (the calls this doc needs from him)

In priority order. Each one changes the build; none is decided here.

1. **One continuous soul-journey vs separate per-fighter stories?** (§5.7)
   Recommendation: continuous — the soul's journey, each fighter's story a
   chapter. The build follows his words.
2. **What carries over between lives?** (§5.3) The table is the proposal
   (forces / cleared guardians / rung / shards / death count carry; moveset
   resets; XP per-vessel). He approves the table or rewrites it.
3. **The Collect Virus arc: rework or drop?** (§6.4) ON HOLD. The grief-
   possession rework is proposed; dropping is equally on the table.
4. **Merge PR #1861?** (The mode itself — his call since 2026-11-26. This
   doc doesn't re-ask the merge; it records that the doc's home depends on
   it. The branch repair in §0 comes first either way.)
5. **ZEN playable in God Within mode, or guardian-only?** (§3 ZEN, C3) His
   canon says he refused the trial; the wiring lists him playable.
6. **GYOU: does he need somebody?** (§3 GYOU) Paul goes to Gyou only if
   Gyou needs somebody; if he has somebody else, he is not Paul. (And never
   Hwoarang — Hwoarang belongs to Tobi.)
7. **DEMONIO: does he learn there is no master?** (§3 DEMONIO) Or does he
   keep the exam story?
8. **SAKU RA: does she learn there was never an audience?** (§3 SAKU RA)
   Or does she keep performing?
9. **PHANTOM: does he get an answer?** (§3 PHANTOM) Did the trial dream
   him, or did he dream the trial — answered, or left open?
10. **SKULL: does the paint come off?** (§3 SKULL) Or does he keep it?
11. **SAM-UR-A1: does he ever get a soul?** (§3 SAM-UR-A1) Or does the
    silence stand?
12. **DIABLO: does he learn the membrane let him in?** (§3 DIABLO) Or does
    he keep the conquest story?
13. **NIGHTWOLF: does she walk back through the wound?** (§3 NIGHTWOLF)
    When the trial ends, what happens to the guide?
14. **WATERFALL's ending** — hers to write (§4.2). The doc doesn't invent it.
15. **MEGAMI's bio and ending** — his to write or to hand from the other
    side (§3 MEGAMI). No canon bio exists anywhere in the repos.
16. **The Baek / Kevin slot (C4), the Jin Kazama section (C1), Phantom's
    faces (C2), RETSU's force (C5), the mimic system (C7), the Kevin / Kutz /
    Realizzt roster entries (C8).** §8 has the full register.
17. **The sky layer name and the shell-game world framing** (§7.3) — WH
    terms, or keep the Sato names?
18. **Per-fighter story beats** — he writes or approves ALL of them. The
    §3–§4 beats are drafts for him to rewrite. (Canon Law 3: no single
    shared flow — each character gets their own HeartMind story.)
19. **RPG elements:** per-vessel vs global XP (§6.1); gear as story objects
    vs stat items (§6.2); New Game+ in or out (§6.3); Trader's origin —
    explained or never (§6.5); one story line per voyage scene (§6.6); stamp
    endings in or out (§6.8); leaderboard framing (§6.9).
20. **The Brutal Fist arrivals:** full God Within stories, or visiting
    (Ashlane) stories only? (§4.4) Their home game is Bannon.
21. **Playable-vs-enemy:** a fighter as enemy while also playable — fine as
    the same soul in a different life (this doc's default, §4 template), or
    a distinct variant? (Owner call from the inventory doc, carried here.)
22. **"The Devil That Stays..."** — which character's chapter carries that
    title? (Canon Law 5 — still unassigned. This doc does not assign it.)

---

## Appendix — Sources verified for this doc

- `docs/GOD-WITHIN-CONTENT-AND-TRANSLATION.md` (branch
  godwithin/wiring-20261126, blob 7b3f492f, 51,014 B — verified back from the
  branch before the §0 gutting was found; §D3 per-fighter template + worked
  PROPOSAL examples RIN/TOU/PANTERA/DEMONIO; §E RPG elements).
- `game/js/modes.js` (main — STORY_STAGES, VESSEL_AFFINITY 36,
  chooseReincarnation, buildAssembledSoul, EM_FACE, Diablo 3+ death gate).
- `game/js/roster-full.js` (main — **85 ids**, verified by parse 2026-11-29;
  header comment "48 selectable fighters" is stale, C6).
- `ROSTER.md` (branch copy — 172 lines).
- `~/workspace/_sato-wh-minigames-20261120/INTEGRATION-DESIGN.md` (42,676 B —
  Trial spine, transmigration, 5 Magatamas, Katana of Five Forces, Banabana,
  Trader, Planetokio; the Virus arc in it is the ON HOLD element, §6.4).
- `docs/production-log/2026-11-26-death-is-not-the-end.md` (branch — the
  reincarnate draft copy, DRAFT for the owner to rewrite, never final; the
  mode answer: God Within vs Story).
- Canon sources in the repo: `teardown/eastern-mind/CANON.md` (lane-a-
  evidence copy — 23 fighters + laws), `game/js/asset-config.js` MODEL_URLS,
  character bio/canon docs under `docs/`.
- **NOT verified (could not be read — branch tip gutted, §0):**
  `docs/GOD-WITHIN.md`, `game/js/godwithin.js` (0 bytes on the branch tip —
  the pre-gutting copy, 50,639 B, is the one this lane read before the gutting
  was found), `game/js/brawler.js`, `game/js/dream-system.js`,
  `game/data/dream-stages.json`, `game/js/rolypolys-hub.js`,
  `game/data/rolypolys-world.js`, `game/transmigration.html`. The facts cited
  from those files in this doc come from the inventory doc (verified against
  the pre-gutting tree) and the lane's pre-gutting reads — flagged here so a
  re-verify against the repaired branch is still owed. Nothing in this doc
  depends on an unverified file for a *canon* claim; the unverified files
  back mechanics, not story.
- **Delivered to the user 2026-11-29 ~10:39 CST:** the inventory doc
  (51,014 B). This doc builds on it and does not repeat it.

*— Story + canon lane, 2026-11-29. All beats PROPOSAL/DRAFT. The owner writes
or approves every story beat.*
