# Western Heart — OpenKumite game.js integration — 2026-12-22

**Owner words:** Dec 22 18:40 CST (relayed): get everything wired, all
games into Western Heart, alongside other agents; read AGENT_COMMS/board
fresh, no duplicate/conflict, post status. Prior gates: PR #1983 Tekken
reskin/arena/systems registry (main `64d73d28`), PR #1984 all-games sweep
(`bdd7f04a`), PR #1985 OpenKumite `kumite-core.js` (`9f0bc232`, game.js
integration 0/1). This lane is that named next gate. Open PRs checked
fresh (#1986–#1990 other lanes: MUGEN3D, showcase, stub movesets,
base-assign A/C) — none touches game.js/kumite, no conflict.

## Wired (integration 1/1)

- `game/js/kumite-bridge.js` (new): drives kumite-core at 60 Hz
  side-by-side with the live 120 Hz loop. game.js ticks it every second
  fixed step in the fight branch with live snapshots (position, hp,
  state, attack, block, Soul Urge). Pads derive from the live fighters
  (attack edges, movement, block, Soul Urge rising = Heat, latched
  until the sim fighter is free — a Heat edge eaten by move recovery
  was caught by test and fixed). Position/hp mirror into the sim so
  hit/Heat/Rage/KO timing tracks the real round; the sim never writes
  live state. Pad log + snapshot log + per-tick checksums recorded;
  `verify()` replays the round tick-for-tick.
- `game/js/game.js` (surgical, +81/−0 lines): import, bridge construct
  with consumer adapters, `resetRound` in `_startRound`, 60 Hz tick,
  gpu-particles points attached to arena scene + updated per frame,
  fx-mode KO slow-mo frame-dt scaling + FOV-punch restore,
  `window.__whKumite` for proof harnesses.
- Modes: default `shadow` (checksums/divergence recorded; Heat/Rage
  aura particles + surge flash fire — new presentation; duplicative
  hit-spark/camera/announcer consumers recorded, not re-fired, so
  Pantera approved paths and announcer chain DEFAULT stay untouched);
  `?kumite=fx` live-fires every consumer incl. announcer KO cue
  (priority 100) and slow-mo; `?kumite=off` disables.
- Consumers 4/4 named + slow-mo: hitfx (`spawn` hit/heavy/block/ko/
  surge, flash), camera (scene.js fight-camera `Arena.shake` +
  `Arena.camera` FOV punch — camdirector.js is opt-in cutscene/photo
  and must not take over the fight camera, per its own header),
  gpu-particles (`ParticleSystem.burst` hit-spark/soul-aura, points in
  scene), announcer (`trigger('ko', {priority:100})`, chain DEFAULT),
  slow-mo (90f × 0.25 frame-dt in fx).

## Proof (Pantera vs Tobi, scripted live round)

`tools/proof-harness/kumite-integrate-proof.mjs` +
`test/kumite-bridge.test.mjs` (4/4; kumite-core 9/9 re-run, 13/13):

- 420 ticks, final checksum `3912351465`, replay verify ok 420/420,
  same round twice identical, one-input mutation diverges.
- Events: hit 4, hit-spark 4, camera-shake 4, particles 5, block 1,
  heat 1, lighting-flash 2, rage 1, ko 1, slow-mo 1,
  camera-fov-punch 1, announcer 1, sound 5, ui-juice 4.
- fx consumers fired: hitfx 6, camera 5, gpu-particles 5,
  hitfx+gpu-particles (heat/rage) 2, hitfx-flash 2, announcer 1,
  slow-mo 1. Shadow: announcer/camera/hit-spark recorded (not
  doubled), heat/rage aura fired.
- Divergence honest: sim hits 4 vs live hp-drop ticks 7 (blocked jab +
  heavy/low whiffs in sim timing), max hp gap 18.4% before mirror;
  KO presentation via labelled live-mirror path. Generic move table
  (jab/heavy/low schema rows) until per-fighter T7/T8 frame-data join.
- `proof/kumite-integrate-dec22/` video + contact sheet (schematic sim
  view, labelled not a game render — full checkout/game capture not
  runnable in this lane: no full clone on disk, prior lanes recorded
  the same execution-risk block; CI is the full-suite gate) +
  `replay-summary.json`.

## Not claimed / gaps

- No board % moves: announcer 100% chain DEFAULT, playable match 0%
  owner-judged (owner eye verdict on `?kumite=fx` round owed), Tekken
  moves/roster denominators unchanged, arena 49/49, menus 6/6,
  wrestling 8/8.
- Crush/stretch (39 fighters) + missing-clip banks (12/83) not run:
  checkout not runnable here (see above); they stay with the roster
  lanes / open PRs, no duplicate work taken.
- Per-fighter move tables from held T7/T8 frame data, online rollback
  transport, and Dec 25 FightingEngine pull remain ranked next.
