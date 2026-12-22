# Playable match proof — REJECTED + root cause + new capture route (2026-12-21)

Owner verdict 12:51–12:52 CST on `proof/playable-match-20261221.mp4`
(4:45): lagging, slow, sound cutting in/out, cannot hear announcer,
doesn't know what it showcases; fight laggy, fighters chosen unrigged
no animations, everything low quality/broken, only Pantera throws
promising. **Proof INVALID. Board item 2 revised down: 0%
fight-proven (stages wired 8/9 does not count).** Pantera throws
later APPROVED PERFECT — locked quality floor for every fighter.

## Diagnosis (measured on the rejected file)

- 960x540, 24 fps CFR, **video bitrate 74 kbps** (starved encode),
  audio AAC 44.1 kHz 84 kbps, **integrated loudness −26.8 LUFS**
  (announcer inaudible), silence gaps of 10.7 s / 13.7 s / 12.5 s /
  14.7 s at −40 dB (sound cutting in/out).
- Eye-checked frames: loading stuck at 6% for ~a minute of video;
  fight frame shows Pantera alone in a dark arena, opponent missing.
- The proof doc itself named the method: headless software rendering,
  boot sped x20, frozen loading gaps capped at 4 s/frame, audio
  "sliced proportionally to the capped timeline (sync approximate)".
  Lag/slow/cutting were baked in by the capture method, not the encode.
- Fight load ~283 s headless (throw-pairs phase); Demonio attire1
  model 404 on pages.dev; both rounds DOUBLE K.O. on the wall timer.

## Root cause: unrigged fighters could be chosen

Fighter selection gated only on *a model file exists* + material
audit. Nothing checked rigged/animated. Attires literally labelled
UNRIGGED stayed selectable: `bruno-attire1`, `skull-tripo`,
`koreshi-attire1`, `waterfall-attire1`, `armor-king-attire1`,
`zangief-attire1`. Several core fighters also have **no decoded anim
bank** (bruno, cyborgx/Cape Jones: "embedded/procedural fallback" in
console) — rigged model, procedural motion, reads as broken.

## Permanent rig gate (landed with this doc)

- `game/js/attires.js`: `isRiggedAttire()` — UNRIGGED-labelled or
  pending attires are never selectable, never the default, never
  fielded. `selectableAttires()` filters on it.
- `game/js/characters.js`: roster selectable only with a rigged attire.
- `game/js/main.js`: random enemy + first-ready fallback require a
  rigged attire.
- `test/rig-gate.test.mjs`: 157 selectable attires checked, 0 unrigged
  selectable/default, 6 known unrigged slots gated out, Pantera
  selectable, Bruno default = rigged attire2. All ok.

## New proof pairing (rigged + real anim bank both sides)

Pantera (25 real T3 actions, bank `king`, throws 267/267, owner
approved) vs Yukihyō (22 real T3 actions, bank `armorking`) —
verified in console during capture runs 2026-12-21. Mirror match
Pantera vs Pantera crashes (`suit` undefined in Fighter._build) —
named defect, not used. Shrine of the Blade arena.

## Capture route (why real-time headless cannot work here)

Measured 2026-12-21 on the shared VM (1.5 CPU, load 12–40 from
parallel lanes): swiftshader + bloom composer + PCF-soft shadows =
~33–50 s per rendered fight frame; game timer runs real-time while
fighters freeze (round timed out at spawn positions, x −3.5/+3.5).
Real-time screencast therefore always bakes in lag — that is exactly
how the rejected proof was made.

Route landed in `tools/proof-harness/`:
- `mirror.cjs` — localhost mirror of the live build + asset hosts
  (headless Chrome has no direct egress; node fetch via proxy does),
  disk-cached so repeat loads are warm.
- `vtime.js` — virtual clock: performance.now/Date.now/timers/rAF
  advance only via `__step(ms)`; announcer plays logged with virtual
  timestamps (`__voiceLog`) for exact offline audio mix.
- `stepped-capture.cjs` — deterministic stepped capture: menu →
  versus → select → stage → VS → round/fight/KO → result → rematch,
  fixed-step frames assembled CFR, labeled segments, announcer WAVs
  mixed at logged trigger times, loudnorm to −16 LUFS, 720p.
  Capture-only render patch: direct renderer (no bloom composer),
  shadows off — named in the proof, game code untouched.

## State

New smooth proof video NOT yet rendered: stepped frames measured
33–50 s each under current shared-VM load (load 40 at 13:59 CST),
so a full match capture must run in a quiet window. Nothing here is
claimed proven. Item 2 stays 0% fight-proven until the owner judges
the new video. Ranked next: (1) run stepped capture in quiet window,
eye-check frames + waveform/loudness, deliver; (2) fix mirror-match
`suit` crash; (3) anim banks for bruno/cyborgx or keep them out of
proof pairings; (4) owner device playtest.

## Update — new smooth proof RENDERED (2026-12-21 lane, owner yes 22:50 CST)

`proof/western-heart-smooth-match-20261221.mp4` (also delivered to
`~/workspace/your_files/western-heart-smooth-match-20261221.mp4`),
sha256 `0d7767419954cbb6b40c7fdb9ac1dfd8b8e65356cc5b1bc9e1438a71d3675236`
(`proof/western-heart-smooth-match-20261221.sha256`). Owner verdict
still owed — item 2 stays 0% owner-judged fight-proven until he
judges this cut / playtests on device.

- Pairing/stage: Pantera (king bank, 25 real T3 actions, 48,024 tris,
  owner-approved throws) vs Tobi (hwoarang bank, 22 real T3 actions,
  89,140 tris), Octagonal Shrine Par-Fang, scene 139,466 tris.
  Yukihyo/Phantom defaults measured ~1.96M tris and cannot render
  stepped frames in reasonable time on software GL — named swap.
  Shrine of the Blade was captured first; its floor break drops the
  fight to a crypt disc under the pano ceiling (fighters visible,
  ugly), so the shipped cut uses the no-floor-break shrine.
- Method: deterministic stepped capture in the existing GitHub
  Actions e2e job (`test/e2e/smooth-match-capture.mjs`, env-gated
  `WH_SMOOTH_CAPTURE=1` after this run): virtual clock, fixed
  33.333 ms game steps, one screenshot per step, assembled 30 fps
  CFR so video time == game time. Seeded Math.random. Capture-only
  patches named: direct renderer (no bloom), shadows off,
  pixelRatio 0.5 (HUD DOM stays 1280x720), `?demo=1&skipTitle=1`.
  Game code untouched by capture.
- Cut: 37.0 s, 1280x720, 30/1 fps CFR, video 4.18 Mbps, audio AAC
  160 kbps 48 kHz, integrated loudness -14.7 LUFS, true peak
  -0.92 dBTP, zero silence gaps >=1 s at -40 dB. Segments labeled:
  VS screen 1.5 s (loading trimmed after it, labeled), round intro +
  AI-vs-AI demo fight, controls overlay (A/D move, W/S sidestep,
  1/2/3/4 limbs, J punch, K kick, U grab, Space block), end label
  "Proof cut ends before wall break (round continues)" — capture ran
  1,605 frames / 52 s with 19 contact seconds; the shipped cut ends
  at frame 1,110 before the wall break (frame ~1,125) puts debris
  between camera and fighters. No KO in the cut (HP at cut end
  Pantera ~55 / Tobi 50, timer 29).
- Audio: continuous music bed (`battle-volatile.mp3`, low volume,
  fades) + actual announcer-chain WAVs at logged virtual times
  (have-what-it-takes-03, round-1-01, fight-01, pay-the-price-01,
  critical-01, yesss-01, devastating-01) + Pantera cries, loudnorm
  -16 LUFS target. Chain is the default voice; ear verdict owner's.
  Tobi has no voice manifest yet (named in console log, silent).
- Eye-check (frames in `proof/smooth-match-20261221/`, meta.json
  with per-second state/camera/groundY): VS correct; fight start
  both rigged/animated, HUD names/health/timer visible; contact
  frame hit FX + knockdown, health moved both sides; mid/end both
  fighters in frame, no T-pose, no title/pad overlay, no frozen
  loading presented as fight.
- Root-cause fixes landed in this lane (each measured, not guessed):
  1. Fight camera never tracked: camdirector camera-controls
     default-enabled, integration pumped update(dt) every frame and
     rewrote the camera to its initial pose (0,1.8,7) after every
     fight-camera update. `game/js/camdirector.js` now starts
     disabled until takeOver().
  2. PRESS START title covered menu + fight capture; e2e taps the
     title like a player, capture uses skipTitle.
  3. Menu pad covered fight corners: `body.in-fight` was never set;
     `show('hud')` now sets it so padSync hides the pad in-fight.
  4. Menu pad ABXY grid container ate menu taps (empty cells);
     grid is pointer-events none, buttons auto.
  5. Stale tests aligned to canon: final-round/game-over/champion/
     versus slots recorded-owner-confirmed-clip-not-located, cape
     house real GLB, _arcadeContinue(wasDraw), Node Image stub so
     bf-* GLBs measure in the roster gate, gate --all child-process
     isolation (OOM at ~24/84 in-process).
- Known defects still open (named, not hidden): wall-break debris
  occludes fighters after frame ~1,125 and fighters continue past
  the original wall with camera clamped at x=7.2; Shrine floor-break
  crypt presentation is ugly (pano underside ceiling); menu-touch
  e2e still fails after capture (flow tap/rematch timeouts — see PR);
  game-unit-tests still has a failing test (see PR checks).
