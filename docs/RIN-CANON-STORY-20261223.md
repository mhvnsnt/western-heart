# RIN — Canon & Story Mode (owner-locked 2026-12-23)

Data: `game/data/rin-story.json` · Gate: `game/tests/rin-story.test.mjs`

## 1. Backstory — Part 1 (Eastern Mind, owner-locked verbatim basis)

Rin is a man whose soul is taken by Tong-Nou, a living island shaped like a
human head. He borrows a temporary soul for **49 days**, goes to recover his
real soul, dies there, and is reborn through **nine lives** — himself plus
Byou, Tou, Sha, Kai, Jin, Retsu, Zen, Gyou — choosing eyes/nose/mouth at the
Tree of Life each time. His soul is split into **five Magatamas** across five
elemental lands; completing each creature's mission earns its Nameplate, then
he breaks Central Mountain's seal with all nine, forges the Katana of Five
Forces, and frees his soul. Tong-Nou doesn't devour souls, it purifies them —
death is a new beginning, each life a part of himself he has to live.

This is Rin's backstory **and his first story-mode experience** (owner
2026-12-23). It matches CANON.md §1/§4/§5: Tong-Nou the Purifier, five
lands, death = reincarnation mechanism, nine souls fragments of one being.

## 2. Part 2 — Western Heart vessels (owner-locked structure)

The nine lives didn't stay inside him. They broke off into vessels:
Rin→Demonio, Byou→Zui, Tou→Pantera, Sha split Saku Ra/Kinpo/Awa Pop,
Kai split King Tyrant (tide) + Star (current), Jin→Phantom, Retsu→Skull,
Zen unvesseled, Gyou unvesseled (splinter in Cyborg X). The white grinning
body is Rin between lives — soul with no proper vessel, black ooze leaking
because his soul is incomplete, locked aura = borrowed soul burning off.
Fighting earns each Nameplate back in this world. Ending choice (owner
verdict still owed): become whole, or stay split because vessels became people.

Rin fights as himself with Kunimitsu's kit/stance (owner lock); Demonio
sole Jin, Phantom sole Yoshimitsu. Idle: Kunimitsu stance + mouth
opens/closes + head tilt. Ooze: biological seep/pulse/overflow, throat
origin, teeth/lip/tongue/skin collision.

## 3. Story-mode structure (Tekken 8 progression study)

Built like Tekken 8 story progression: chapter select, pre-fight cutscene →
fight (best-of rounds, arena evolves between rounds) → post-fight cutscene →
Nameplate/Magatama reward card → next chapter unlock; face-assembly
(eyes/nose/mouth) cutscene at Tree of Life before each rebirth chapter;
loss = death = reincarnation cutscene, not game over (CANON law).
Existing systems reused, not reinvented: `game/js/modes.js` STORY_STAGES
Trial ladder + FORCES, `game/js/cutscenes.js` (story.intro, reincarn.flash),
EM face-assembly art already wired in modes.js, episodes/heartmind campaign.

### Chapters / fight order (owner: Byou, Tou, Sha, then whole Nine Souls)

| # | Chapter | Opponent (soul/vessel) | Arena | Reward |
|---|---------|------------------------|-------|--------|
| 0 | Prologue: 49 Days | — (cutscene, first death) | Tong-Nou / Tree of Life | Nameplate: RIN |
| 1 | Byou 病 | Zui | Liminal chamber | Nameplate BYOU |
| 2 | Tou 闘 | Pantera | Liminal chamber | Nameplate TOU |
| 3 | Sha 沙 | Saku Ra + Kinpo + Awa Pop (3 bouts) | Liminal chamber | Nameplate SHA |
| 4 | Kai 海 | King Tyrant, then Star | Underwater Atlantis | Nameplate KAI + Water Magatama |
| 5 | Jin 刃 | Phantom | Amazon rainforest jungle | Nameplate JIN |
| 6 | Retsu 烈 | Skull | Pirate ship, evolving rounds | Nameplate RETSU + Metal Magatama |
| 7 | Zen 禅 | Zen (unvesseled) | Jellybean Hell × Aqualife | Nameplate ZEN |
| 8 | Gyou 行 | Gyou (unvesseled) | Inferno hellscape | Nameplate GYOU |
| 9 | The Vessel | Demonio | Octagonal Shrine, Central Mountain | Earth Magatama |
| 10 | Final: Assembled Soul | Assembled Soul (all nine styles) | The Shrine | Katana of Five Forces |

Magatama cutscenes: soul-split flashback at each elemental land claiming
Wood (Tree of Life), Fire (Plains of Chi-U), Earth (Octagonal Shrine),
Metal (Helix Palace), Water (Palace of Dreaming) — dedicated arena each,
all five Eastern Mind arenas already in repo (see §5). Chapters 1–3 share
one liminal arena; Magatama lands interleave as cutscene + arena showcases
between soul chapters (exact interleave = implementation detail, data-driven).

### Cutscene script beats (per chapter)
1. Face assembly at Tree of Life roots: choose eyes/nose/mouth (EM art).
2. Arrival: Rin between-lives body, ooze seep, aura; opponent intro.
3. Pre-fight dialogue (soul nature vs vessel personhood).
4. Fight. Round transitions evolve arena where specified.
5. Death/rebirth or Nameplate claim; Magatama insert where specified.
6. Post: one-line Sato-deadpan text card.

## 4. Arenas (owner specs; existing checked 2026-12-23)

- **Liminal chamber (fights 1–3):** hyperbolic-time-chamber-like white void,
  endless horizon, one door. NEW arena needed.
- **Kai — Underwater Atlantis:** submerged city, god rays, marine life,
  fighting on temple floor under water. NEW.
- **Jin — Amazon rainforest jungle:** dense canopy, rain, river edge. NEW.
- **Retsu — Pirate ship (evolves past rounds):** R1 old Caribbean pirate
  ship, day. R2 storm, darker/cloudier/greyer, hazardous deck. R3 really
  dark, hazardous black water, kraken taking the ship down. NEW, 3 states.
- **Zen — Jellybean Hell × Aqualife:** DBZ Janemba-style jellybean world of
  Hell mixed with marine/sea life. NEW.
- **Gyou — Inferno hellscape:** fire, motion, cannot stop. NEW.
- **Tree of Life / five lands / shrine:** EXIST in repo —
  `game/assets/stages/eastern-mind/{tree-of-life,plains-of-chi-u,
  octagonal-shrine,helix-palace,palace-of-dreaming,phantom-marketplace,
  shrine,tong-nou}` + stages.json + thumbs. Magatama dedicated arenas =
  these five lands, no new build needed for the lands themselves.

Arena evolution is data (`roundStates`) so engine work is one system:
lighting/weather/hazard/background-actor state per round, Tekken-style
stage transition between rounds.

## 5. Modes audit (repo, `game/js/modes.js` MODE_LIST = 12)

arcade, versus, wrestling, story, training, survival, timeattack, treasure,
team, qombat (不死クォンバット), surge (Soul Surge Gauntlet), trader
(Trader's Mimic). Fight Lab/Gungaku exists in modes.js header/training
lineage but is not in MODE_LIST — labelled not-registered, not invented.
No other modes claimed. Proposed modes: none in this package.

## 6. Rin per-mode story variants

- **Story:** full Part 1 prologue + Part 2 chapters above.
- **Arcade:** 6-fight ladder (existing), Diablo sub-boss, Assembled Soul
  final; Rin ending card: grin, ooze stops for one breath.
- **Versus:** no reincarnation (canon); Rin vs Demonio = soul vs vessel.
- **Wrestling:** one fall pin/submission; Rin ooze = ring hazard flavour,
  no rule change.
- **Training/Fight Lab:** dummy = Demonio vessel; ooze/idle showcase.
- **Survival/Time Attack/Treasure/Team:** ladder skins of the nine lives;
  Team = Rin + vessel + soul-sibling trios (Sha sisters, Kai moods).
- **Qombat:** Sun Rā pocket realm; Rin borrowed-soul timer flavour.
- **Soul Surge Gauntlet:** 9 fights channeling each soul — Rin is the
  baseline the other eight deviate from (CANON Demonio entry).
- **Trader's Mimic:** Trader wears Kunimitsu kit; offers to buy the ooze.

## 7. Honest gaps
Cutscene production, new arenas (6), story wiring into ModeController,
voice, and ending choice are not built by this package — canon/data/spec
only, ready to build. In-engine proof owed per lane.

— Muse Cape

## 8. Intertwined soul stories (owner 2026-12-23)
Borrowed temporary soul (49 days) → Rin dies → reborn through nine lives →
reborn as himself, then the others break into vessels. Playing **each
soul's story mode is Rin reborn as them**: the player lives that soul's
chapter from inside the vessel, and mid-story the vessel realizes Rin
lived as them — memories bleed across chapters (Zui tastes Rin's grin,
Pantera remembers being the baseline, Sha sisters feel one grain, Kai
tide/current remember one sea, Phantom hears Rin in the blade, Skull
counts a number Rin wrote, Zen/Gyou recognize the pause/motion, Demonio
learns who he carried). Cutscenes interleave: same Tree of Life
face-assembly, same Magatama lands, shared scenes replayed from the other
soul's camera (Tekken 8 multi-perspective story structure). Completing a
soul chapter unlocks its memory fragment in Rin's chapter and vice versa;
all nine fragments = Assembled Soul finale. No soul story is standalone.

## 9. Expanded structure (owner 2026-12-23, supersedes chapter order where conflict)
**Arenas:** five elemental lands arenas built/upgraded Tekken 8 quality
however possible (lighting, PBR, crowd/ambient life, stage transitions,
round evolution); Tree of Life exists — flesh out/upgrade to same bar.
Central Mountain / Octagonal Shrine arena is part of ALL story modes
(shared hub/finale arena, every soul story passes through it).

**First half:** nine lives, five Magatamas, Nameplates, Katana of Five
Forces forged → frees his soul → soul purified, white light fade →
visions of all nine lives → drops back, surprised: NOT fully purified,
not Nirvana. Purification was incomplete because vessels became people.

**Second part (stronger than first, earn Nameplate back each):**
Demonio (vessel) → Zui → Pantera → King Tyrant → Star → Phantom → Skull
→ Zen → Gyou → Demonio again, stronger → Diablo → Dio. Story/cutscenes/
arenas between every fight; each win earns that Nameplate back for real.
Intertwine/realization beats (§8) fire in second part.

**Ending:** top of Central Mountain, king tournament throne, Rin purified
and relaxed, side face in hand, looking at camera, head tilt, zoom out.
