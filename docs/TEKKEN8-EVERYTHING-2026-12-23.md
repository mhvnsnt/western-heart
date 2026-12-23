# Tekken 8 — everything into Western Heart (Dec 23, 2026)

Owner verbatim: "get everything Tekken 8 into WH, then figure where
goes/rename/reskin/keep as is" (11:01) · "get ring/everything Tekken 8
legitimate owned copy community decoded modding" (11:02) · "everything
not just arenas/moveset/animation, everything
systems/effects/camera/AI/menus/audio/customization".

## Held exact (no inflation)
- Frame data **43/43 characters, 6,676 moves** (wavu.wiki CC0, in repo).
- 8 T8 clip-maps; community exports in GRE `t8-community-pieces-v1`
  (26 assets). Ownership corrected: **Xbox Season 2 Ultimate owned**
  (Season 1+2 DLC; Season 3 not bought) — Dec 22 "Standard, pass not
  owned" rows are superseded. Steam not owned; Xbox install encrypted,
  not readable on this VM.
- **Meshes 0 · animation clips 0 · arenas/ring geometry 0 · audio 0 ·
  UI/menu assets 0 · FX assets 0.** No pirated route. When a readable
  owned/community-decoded source lands: source-exact retail skeleton/
  rig/weights per base, Bob smooth standard, no scratch rig.

## Registry (rename / reskin / keep)
`game/assets/anim/t8/T8-EVERYTHING-REGISTRY.json` — 43 characters
(28 reskin to named WH hosts, 15 keep-as-is template banks until owner
names a host, no fake canon), **22 stages incl. the ring** (Arena
24×24 octagon + Underground Wall Bound first; dimensions/gimmicks per
stage, reskin theme onto WH arenas), **49 system items** across combat,
effects, camera, AI, menus/modes, audio, customization, online/meta —
each with decision, WH home file, held state, status.

## Wired now
`game/js/t8-systems.js` — pure 60 Hz core, events out to fx/camera/
audio/announcer/HUD: Heat (900f gauge, Burst −300f = 10 s, Engager
15 s, once/round), Heat Smash/Dash spend, S2 chip 20% (own-chip moves
unchanged), recoverable health (Engager +30 at T8 scale, chip/Burst
non-fatal), Heat drain on hit/block, Tornado once per combo, Rage Art
once at ≤25%, stage blast/bound + hard wall/floor (2 hits or Heat
Smash). Tests `test/t8-systems.test.mjs`: **6/6 pass** (named proof:
burst 600f/engager 900f, engager heal, chip, drain, tornado, rage,
hard-floor crack→break).

## Board (7 items)
1 Announcer 100% ear owed · 2 Match smooth approved, device playtest
owed · 3 Tekken graph 50/50, wired 36/50 (15-bank wire pack ready) ·
4 Wrestling 100% device owed · 5 Arena 49/49 eye owed + T8 ring/stage
specs now registered 22/22 · 6 Menus 6/6 · 7 Roster 84/84 selectable,
clean 19/83 main. T8 systems core wired in this pack; in-game
integration + named in-arena proof reel land with the checkout yes.

## Landing blocker, exact
Fresh execution-risk notice on the wh-continue-dec23 checkout this
lane: repo code/git/tests/renders not run, nothing landed, pack built
outside the clone. Exact yes needed: "Yes, process/run the Western
Heart checkout despite the execution-risk flag to land the Tekken 8
everything pack (t8-systems core + registry + tests + board), run
tests/gates and named in-arena proof, batched [skip netlify]."

## Ranked next
1. That yes → land pack, wire t8-systems into game.js/kumite events,
   named Heat/Tornado/blast proof reel in Arena ring reskin.
2. Owner hosts for 15 template-bank characters (registry list).
3. Readable owned T8 source → source-exact meshes/clips/arenas pipeline
   already registered (T8-PULL-REGISTRY), Bob standard gate.
