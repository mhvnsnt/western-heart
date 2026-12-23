# Kumite integration proof — 2026-12-22

Pantera vs Tobi scripted live round through `KumiteBridge`
(`tools/proof-harness/kumite-integrate-proof.mjs`), shadow + fx.

- `kumite-integrate-pantera-tobi.mp4` + `contact-sheet.png`:
  schematic sim view (labelled in-frame, NOT a game render — full
  checkout/game capture not runnable in this lane). Shows closing,
  hit sparks, HEAT ON (Soul Urge), RAGE, K.O. slow-mo + announcer cue,
  per-tick checksum/pads/particles.
- `replay-summary.json`: shadow + fx summaries, fx consumer calls,
  per-tick checksum/pads/events/hp.
- Counts: 420 ticks, verify 420/420, final checksum 3912351465;
  events hit 4 / hit-spark 4 / camera-shake 4 / particles 5 / block 1 /
  heat 1 / rage 1 / ko 1 / slow-mo 1 / fov-punch 1 / announcer 1;
  fx fired hitfx 6, camera 5, gpu-particles 5, announcer 1, slow-mo 1.
- Tests: `node --test test/kumite-bridge.test.mjs` 4/4,
  `test/kumite-core.test.mjs` 9/9.
