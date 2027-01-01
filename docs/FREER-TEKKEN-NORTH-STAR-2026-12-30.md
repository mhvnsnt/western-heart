# Western Heart — freer Tekken north star — 2026-12-30

Owner, Dec 30 14:01–14:04 CST: this is **Western Heart, not Bannon**.
It should feel like a **freer Tekken**: everything from Tekken, base
play still Tekken, not taking away how it plays — plus freedom and
longevity from WWE 2K26, AEW Fight Forever, Wrestling Empire,
Def Jam Fight for NY, and Urban Reign. WWE 2K is playable for years /
hundreds of hours; Tekken gets old in 20–30h. **God Within** mode
carries the beat-em-up/brawler/Urban Reign feel. Wrestling rings and
specialty arenas carry relevant WWE systems in certain spots.
Weapons are core but stage-based; inputs stay free until pickup.
**Nothing overrides anything else until owner says personally.**
Signed Muse Fringe.

## Why Tekken stops at 20–30h and WWE/Def Jam don't
Tekken longevity = mastery (lab, beat better humans); authored
single-player ≈10–17h, then same 1v1. Def Jam/WWE longevity =
authorship + variety + progression: new build, stipulation, venue,
unlock, self-booked story every session. Def Jam: 5 styles pick 3 =
25 builds × ~6h career reruns. WWE 2K: Universe/MyGM seasons, 200
CAS slots, 33 match types = content generator. Western Heart answer:
don't make it longer, make it re-runnable and bookable, Tekken core
untouched.

## Architecture: three rulesets, one roster, one wallet
1. **Core Tekken 1v1** — pure. Limb buttons, high/mid/low,
   sidestep-vs-linear, juggle/wall, Heat once/round, Rage, KO/time.
   No crowd, pins, stamina, mash-outs, stat boosts, random props.
2. **Specialty Ring** — wrestling rings, cage, Inferno (fire baked/
   approved Dec 28), ladder/table, stage-based weapons core,
   top-rope/springboard/taunt setups, relevant WWE lighting/rope/
   camera/cage handling. Tekken inputs/properties throughout.
3. **God Within** — beat-em-up/brawler (existing Devil Within/
   Heartmind brawler.js + devil-within-mode.js is the skeleton):
   Urban Reign free-roam/lock-on, Def Jam crowd/environment KOs/
   hybrid styles/Heart finishers, multi-enemy, partner, weapons.
   Mode flag changes movement/camera/targeting/defense; full Tekken
   moveset when locked on; 1v1 frame data/inputs never rewritten.

## Freedom systems: verdicts
Core/stage-gated: contextual arena interaction as Tekken wall/floor/
balcony variants; momentum mapped onto Heat/Rage/gray-health (taunt
earns Heat time/gray recovery, no second meter); delayed get-up/
kip-up/springboard as character skills, launch-punishable; freer run
(facing=velocity, sidestep stays discrete, run attacks linear);
stage-placed breakable weapons, known spawn, drop on hit/throw-break.
Specialty/God Within only: ring entry/exit/apron freedom, tag/multi-
man/run-ins, falls-count-anywhere/backstage roaming, pins/submissions,
exploding wire/thumbtacks/flaming tables spectacle, crowd interaction,
hybrid styles, Blazin-style Heart finishers, active crowd.
Rejected everywhere: stamina gate in core, mash-outs replacing
throw-break, emergent NPC chaos, grapple-first controls replacing
limb buttons, random weapon fishing in core.

## God Within build order (Urban Reign inverted)
Urban Reign simplified movesets + crowd systems; we invert: full
Tekken moveset locked-on, crowd rules around it.
Lock-on/free movement → crowd AI attacker tokens (max 2 active) →
crowd dodge/deflect → short arena missions (2–4 min, waves/boss/
protect/survive, instant retry) → contextual grapples (throw into
crowd, air-catch, double-team) → weapons → partner AI (Follow/Hold/
Double Team) → Special Arts/Heart meter → props/wall traversal.
Camera: soft-lock framing player+target+nearest attacker, dynamic
pullback, off-screen indicators; fix Urban Reign's off-screen hits.

## Longevity build order (cheapest generator first)
1. Ruleset flags + match variety on existing arenas (Inferno/cage in hand).
2. Unlock wallet paid by every mode (cosmetic/layer-2-3 only, no grind wall).
3. Western Circuit-lite: calendar, titles, rivalry heat, book/watch/sim.
4. Create-a-fighter from existing Tekken move families (barred/fixed-template in ranked Core).
5. Career: created/chosen fighter rises through circuit, branching rivalries feed Circuit.
6. God Within full Def Jam layer on that progression skeleton.

## Situational setups/calls (landed with this doc)
`game/js/situational-setups.js` + test: 7 setups / 27 calls —
top-rope climb, top-rope taunt, springboard, weapons grab, weapon
setup, ladder-top, ground taunt. Multiple calls per situation,
additive context claims only, directional Tekken moves pass through,
**override lock: nothing overrides anything until owner personally**.
Animation status exact: verified-decoded 3 calls (rope climb 154/155,
drag-to-table-lean 843 — drag never setup, rope never ladder),
catalogued 2 (15960 springboard-to-ladder-bridge, 15032 ladder
strike), bank-missing 22 (climb/scripted general-purpose animbanks,
~32MB, decoder in hand, readable PC copy = money word, no purchase).
Interim scrub+IK stays labelled interim, never source, never faked.

## Board movement (numbers, denominators, proof)
- NEW item entered: freer-Tekken north star + situational setups
  7 setups/27 calls registry+test PASS (this PR); fielded-in-match
  proof 0/27 calls owner-eye owed — registry ≠ proven.
- Fight list complete still **0/21**, proof visible 7/partial 3/none 11.
- Weapons source clips 7 landed/wired; system interactions **0/9**.
- Roster dynamic clean **20/84 → 84/84** is next knock-list item:
  re-gate per fighter, number moves 21,22,23… only on proof each.
- Arena clean/T8 **0/51**, individual recapture/eye owed.
- Burn 782 UNMAPPED of 1,794 rows (1,012 wired; corrected Dec 30 board-accuracy pass, was stale 881), left-open seven 0/7 locked.
No percentage moved by this doc alone. Honesty is the board working.

— Muse Fringe
