# Western Heart — weapons surface/setup correction — 2026-12-27

PARTIAL: correction landed + test + in-engine proof in this PR;
owner eye + device playtest still owed. Signed Muse Fringe.

## Owner correction (Dec 27 23:06 CST, verbatim substance)
Ladders/tables must sense the mat/floor, all code relative to them
pulled from WWE 2K26: putting weapons in the ring, climbing
animations, setting-up animations, collision setting them up in
the ring so they are not phasing through the ring; table set up
in the corner, not floating vertically clipped through the ring.
Pull relevant WWE 2K26 everything, wire it up, stop skipping.
Later scope: weapons core Tekken any fight, stage-based
availability (wrestling arenas weapons, some arenas none yet,
Inferno/cage factors, cage exit bring weapons or select weapons
in cage at start), upgrade Tekken not break core
fighters/movesets, anti-spam keep opponent away from weapons,
inputs free unless pickup weapon ground. Other WWE parts certain
spots only (lighting, rope/cage handling); no entrances, crowd
Tekken way.

## What was wrong in #2235
- Table rotated -90° = vertical slab floating/clipping the ring.
- Guessed heights (0.05/0.12/0.45), no surface sensing.
- All source state meshes rendered overlapped (chair folded+open+
  dented+broken at once, table 3 states at once).
- Instant setup/climb teleports, no carry, no under-ring pull,
  no post/rope/cage collision, opt-in-only availability.

## What landed
- **Surface sensing**: mat (±3.64 m, y 0.012) / apron (±4.35,
  y 0.006) / ringside floor (y 0) / arena floor, from stages.js
  ring kit. Props ground by measured source bounds + live bbox:
  underside exactly on the sensed surface, footprint clamped
  inside one surface, posts solid, ropes stop thrown props,
  cage walls bound setup.
- **State meshes one at a time**: chair Chair/Chair_o/Chair_b/
  Chair_bb, table M_Table_01/02/03, kendo intact/damaged/broken,
  tacks bag 01/02.
- **Setup actions (timed, interruptible)**: pull table/ladder/
  tacks/sledge from under the ring at the apron edge, carry in
  front, set table up (source leg bones unfold), lean table in
  the corner, stand ladder up, climb rung by rung locked to the
  ladder face, top strike/grapple, f+3/f+4 dive, open chair,
  pour thumbtacks. Solid set props push fighters out; fighter
  can stand on the table top; slam through set/leaning/flaming
  table.
- **Stage-based availability**: ring arenas full set (apron +
  under-ring), backstage rooms floor subsets (bar/boiler/hallway/
  locker/parking/lobby), cage selected weapons inside at start
  (`opts.cageWeapons`, default chair+kendo) + rest outside to
  bring in at the cage edge, Inferno weapons + impact fire +
  flaming-table factor. Other arenas none yet. `?weapons=1` QA
  force, `opts.weapons=false` off.
- **Inputs free**: only neutral 1+2 near a ground/stored prop or
  holding one (1/2/f+1/3/4, held 1+2 set up) is claimed;
  directional Tekken moves always pass through. Core
  fighters/movesets untouched.
- **Anti-spam**: pickup/setup/climb vulnerable startup — a hit
  interrupts; swing recovery; dropped/broken prop re-pickup
  cooldown; weapon hits push the opponent away (spacing).

## Exact held / missing (audit Dec 27)
- Held: 13 weapon prop GLBs in Bannon-game (7 fielded here:
  chair/table/ladder/thumbtacks/kendo/sledgehammer/bat, textured
  source meshes, state meshes, leg/rung bones, 0 embedded anims);
  ring/mat/rope/apron geometry; CAM catalog 14,999 records;
  bf01 catalog proving `weapons.clips`/`climb.clips` paths;
  CakeTools pack in box-storage; 2K19 PAC/YOBJ/YANM extractors.
- Missing: decoded WWE 2K26 interaction clips (pickup, table
  setup/lean bound files, ladder climb, tacks pour, chair swing
  bound files) — catalog/hashes only. Gate: readable PC copy's
  `.cak` archives via CakeTools/Aurora Forge CLIPS editor.
  Owner owns 2K26 on Xbox (encrypted); **no purchase made, money
  word owed before any buy**. Setup/climb motion here is timed
  root motion over real prop state changes, labelled as such;
  source clips slot into the same action states when extracted.
- Missing props: 47 of 59 cataloged (incl. loose thumbtack pile
  9426, 12ft/orange ladders, stackable/dynamic tables).

## Proof
- `test/weapons-inferno-field-dec27.test.mjs` PASS: availability
  modes, surface sensing, pickup/swing/anti-spam, under-ring
  retrieve → carry → setup flat on mat (y = matY exact), solid
  pushout + stand-on-top, table slam, corner lean, ladder
  setup/climb/dive, interrupt, cage bring-in, thrown prop rope
  stop + sensed landing, Inferno impact flame.
- `proof/weapons-surface-setup-dec27.mp4` + panel: in-engine
  real-dimension ring, pull table from under ring, carry, set up
  in ring, slam through, pull ladder, stand up, climb, dive.
  Rendered underside y logged per prop (mat 0.012 / apron 0.006).

## Still owed
Owner eye, device playtest, cage weapon-select UI, Inferno
stage-select/art, source interaction clips (PC-copy gate),
announcer to-record lines, AI weapon use.

— Muse Fringe
