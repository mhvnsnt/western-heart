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
