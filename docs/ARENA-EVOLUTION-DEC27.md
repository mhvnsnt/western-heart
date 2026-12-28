# Western Heart arenas — round evolution runtime + PBR dressing, Dec 27, 2026
— Muse Cape

PARTIAL, honest: denominator 51. Clean 0/51, Tekken-8 quality 0/51,
owner eye owed 51/51, in-engine recapture 51/51 still owed. No arena
claimed finished. This lane makes round evolution actually run and
adds real PBR geometry dressing where held geometry allows it.

## What was dead / flat
- Liminal Chamber door round states (closed/ajar/open-light) were
  registry data only; no light or visual changed by round anywhere.
- Open-air explicit arenas had PBR floors but no perimeter geometry
  catching rim/shadow between fight plane and backdrop.

## Landed
1. `game/js/arena-evolution.js` (pure, node-testable): per-round
   state for all 51 — R1 opening rim x1.00, R2 escalation x1.35,
   R3+ deciding x1.70 (fill x1.00/1.08/1.15). Void Grid practice
   locked x1.00 (identity). Liminal door closed/ajar/open-light
   drives door light 0/14/42, rim gentler (white void, never blown).
2. Runtime wiring: `Game._startRound()` ->
   `arena.setRoundEvolution(round)` -> stage group lerp of the
   EXISTING rim/fill rig lights in `buildBase()` (zero new lights
   except Liminal's one door light; light budget kept). Stage swap
   mid-match re-applies the stored round. Wall/floor/balcony breaks
   still persist whole match via stagebreaks (unchanged).
3. Real PBR perimeter dressing 9/51 open-air explicit arenas
   (shrine, tong-nou, tree-of-life, plains-of-chi-u,
   octagonal-shrine, palace-of-dreaming, phantom-marketplace,
   halloween-beach, sunra): segmented curb blocks outside the fight
   depth wearing each arena's own Poly Haven CC0 PBR floor set
   (diffuse/normal/rough, cast+receive shadow). Interiors, ring/cage
   GLBs, T3/UR shells, helix club, cape house and Void Grid excluded
   — held geometry owns their perimeter, a curb would clip it.
   `pbrMaterial` now sets normalScale 0.9 so normal detail reads.
4. Registry rows carry runtime phases/rimScales + dressing;
   `ARENA_SYSTEMS.withPbrDressing = 9`, evolution gate requires
   runtime. Gate: `test/arena-evolution-dec27.test.mjs`.
5. Proof: `proof/arena-evolution-dec27/manifest.json` (51 rows from
   shipped defs) + `pbr-evolution-contact-sheet.jpg` (clean-source
   CC0 PBR sets, labelled software sheet — NOT an in-engine frame;
   headless Chromium is policy-blocked in this lane, so no fake
   capture is claimed).

## Denominators / limits
- 51 public arenas; collision/spawn/camera/lighting/PBR-floor/
  runtime round evolution 51/51; procedural 0/51; PBR dressing 9/51
  (by design, see exclusions); clean 0/51; T8 quality 0/51.
- Void Grid = practice, no ground circle, evolution locked.
- Liminal Chamber = interim Sketchfab CC-BY (Daisie) china-dragon
  reskin, ground circle allowed; Sparking! ZERO Map006 9/9
  identified, 0/9 held, 0 bytes — owner PC extract still owed.
- Tekken 8 arenas held 0. T3 floor TIM extraction 15 still owed.
- In-engine recapture 51/51 + owner eye per arena still owed;
  curb height/placement and evolution strength are owner-eye calls.

0 deletions. [skip netlify] — Muse Cape
