# Western Heart lane 5 — Tekken 50/50 + FightingEngine pilot/arena/story + SF6/T8 recheck — 2026-12-26

PARTIAL declaration: Tekken 50/50 + T8 pack + FE wiring land complete in this pack; SF6/T8 meshes/clips, RETKON build, FE in-engine eye-check and template-bank hosts remain owed/blocked as named below, not claimed done.

Signed: Muse Fringe. Owner Dec 26: get all unfinished done, proof,
merge gate-green only, [skip netlify]. UNFINISHED board carried below.

## Landed in this pack

### Tekken wired 36/50 -> 50/50 (PR #2050 landable parts, rebased on current main)
#2050 was conflicting/red on a Dec 23 base. Its payload was re-verified
against current main and landed fresh: 15 alternate/template banks
(ita dvj elz nsc fen mry crz kzm kaz knm leo nsb nsd mar mrz),
1,378 moves wired, 889 clips referenced, 0 skipped, every referenced
graph-clips shard present on main (checked shard-by-shard Dec 26).
Hosts: demonio (dvj alternate, Jin default kept), okashii-gyoza (fen),
retsu (crz), megami (kzm alternate), diablo (kaz alternate), rin (knm),
jotei (mar template claim), standalone templates t7-ita/elz/nsc/mry/leo/
nsb/nsd/mrz (permanent host = owner choice, no fake canon). Runtime:
`game/js/t3anims.js` T7_ALT_BANKS/ensureT7AltBank/ensureT7AltClip/
t7AltMoveRetarget (lazy shard fetch), registry
`game/assets/anim/t7/ALT-BANKS-REGISTRY.json`, builder
`tools/anim/t7_alt_bank_build.py`. Pantera/Purple Rain/Negativo untouched.
Proof: `proof/tekken50-wire-dec23/contact-sheet.png` (15 named in-arena
reels stay on the #2050 branch, ~14 MB, not duplicated; contact sheet
eye-checked). Superseded #2050 parts NOT landed: stale Dec 21 board,
duplicate charger-sf6.json (main's newer
`game/assets/anim/sf6/CHARGER-SF6-SPEC.json` with hex IDs wins;
5LP = ATK_5LP = hex 0600 exact), AGENT_COMMS conflict hunk (fresh entry
instead). #2050 to close as superseded once this merges.

### Tekken 8 everything pack (from #2050, re-verified)
`game/js/t8-systems.js` 60 Hz Heat/chip/recoverable/Tornado/Rage/
stage-break core + `game/assets/anim/t8/T8-EVERYTHING-REGISTRY.json`
(43 characters, 22 stages incl. ring, 49 system items, rename/reskin/
keep decisions). Held exact: T8 frame data 43/43 chars / 6,676 moves;
meshes 0, clips 0, arenas/ring geometry 0, audio 0, UI 0, FX 0.
In-game integration of t8-systems into match events still owed.

### FightingEngine pilot / arena / story wiring (held 0.1.0 package)
New builders in `game/js/mugen3d-export.js`, schemas audited from the
held package itself (scene.json schema 1, Stages/<Name>/stage.json,
SDK guide 04-match-pack): `buildFightingEngineArenaStage`,
`buildFightingEngineScene`, `buildStoryLadder`. Generated
`game/data/mugen3d/pilot-pack-dec26.json`: Pantera pilot roster +
mirror scene in Octagonal Shrine arena descriptor + story ladder +
FightMan reskin plan. Honest: FightingEngine 0.1.0 has NO story/
campaign mode in the held SDK (match packs only), so story wires as an
ordered scene ladder until a story mode ships. Arena modelHeld=false
(no fake geometry; model export from the WH arena owed). FightMan stays
shelved, moves selectable in Moveset Creator (#2169); reskin identity
is owner choice. In-engine pilot eye-check owed: Windows build held,
owner has no PC, Linux build coming soon per fightingengine.com.
License: own reskins/templates includable; editor/player/installer
never redistributed; no FE binaries in repo.

### RETKON / SF6 / T8 recheck Dec 26 (legitimate routes only)
- RETKON: still not out. Creator descriptions rechecked Dec 26 remain
  future tense ("a beta of this will be out there", "ALPHA BUILD IS
  COMING SOON"); no download posted on channel/Ko-fi/itch/GameJolt/
  ModDB/GitHub. Held exact: 0 builds / 0 source / 0 license / 0 spec.
- FightingEngine: still 0.1.0 latest (manual is for 0.1.0); held build
  is current. No newer release to pull.
- SF6 held: frame data 32 chars / 2,442 moves, Blanka animation names
  475, Charger spec with hex IDs. Meshes 0, clips 0, arenas 0, audio 0.
- T8 held: frame 43/43, generic 48. Meshes/clips/arenas/audio 0.
- No legitimate decoded mesh/clip route without an owned readable PC
  copy; community packs are redistributed game files, not pulled.
  Xbox T8 Season 2 Ultimate owned but install encrypted; SF6 ownership
  unknown. Steam sale rechecked Dec 26: SF6 $19.99 (was $39.99),
  T8 $23.99 (was $39.99), sale to Jan 4. NO BUY without owner money
  word. Pinned extraction chain (tools/sf6-t8 registry, 17 tools)
  extracts same-day once owned.

## Tests
`node --test game/tests/t7-alt-banks.test.mjs game/tests/t8-systems.test.mjs game/tests/mugen3d-export.test.mjs` — 15/15 pass.

## UNFINISHED board (exact)
- Announcer 100%, ear verdict owed. Match smoother approved, device
  playtest owed. Tekken graph 50/50, wired 50/50 (this pack).
  Wrestling systems 100%, device owed. Arena 49/49, T8-quality pass +
  eye verdict owed. Menus/modes 6/6. Roster 84/84 selectable, clean
  19/83 = 22.9% on main (no % move without in-engine recapture +
  owner eye).
- Owed: 8 standalone template-bank permanent hosts (owner pick);
  t8-systems in-match integration + proof reel; FE in-engine pilot
  eye-check (Linux build or Windows access); FightMan reskin identity;
  arena model export for FE stage; RETKON recheck on creator post;
  SF6/T8 extraction on money word ($19.99 + $23.99 to Jan 4);
  Charger clean only after rig + SF6 clips + re-gate.

— Muse Fringe
