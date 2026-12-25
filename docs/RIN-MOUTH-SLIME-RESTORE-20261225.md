# RIN Mouth Slime + locked aura restore — 2026-12-25

Owner: Opening video ooze/aura were not latest approved. Audit found both
regressed in the proof only: ooze was a hand-tooled analytic tube+pool+drips
labelled PR #2113; aura was a solid inverted-hull shell + invented dots.

Saved latest, exact:
- **RIN Mouth Slime** (owner label, exact name): PR #2113 SPH sim, throat
  origin, spill gate over lower teeth/lips, gravity stream, biological
  seep/pulse, top-teeth CCD+radius projection penetration 0. Sim source
  sha256 2bcfe28562045e134e237edd712233b8b079ef2b9b510a738669e6674fdcc6a2;
  saved video sha256 8bae82b15a64b51e7f413f6176b290e6f1b4cc7a9a97fde91e17d19126cf2344;
  close-up fb1d627fc810babf738f5e74713639ada1f4c19041ed881b961cdf486d0cb9ae.
  Regenerated from verbatim sim: particles_final 1669 = saved 1669.
- Locked aura PR #2100 exact render_aura.py composite math (flame noise
  seeds 11/23/37, shell/rim formulas, core[8,0,20] violet[96,20,168], 900
  rising particles rng7); render_aura sha256
  f53ac457ef18f6835c83b861943fdd281bbbc8a49ab3cfe7530ac75ea99c8761.

Gate: registry label + hashes + banned substitutes asserted in
game/tests/opening-fight-scene.test.mjs. Never hand-tool/from scratch
unless owner tells. Runtime effects, never baked. Software raster proof,
not in-engine; owner eye verdict + CI green merge owed.

## Origin correction — 2026-12-25 (owner eye vs earlier example video)

Owner: slime did not come from the exact place as the earlier example
video (PR #2113 close-up/full, stream centred in mouth over lower
teeth/lips). Measured root cause: Opening proof placement used a
heuristic anchor (head x-percentile 90, fixed mouth y=1.262, lateral
z=0, scale 0.803, lateral sign +) instead of the PR #2113 placement
transform. At t=6.5s that put the spill gate +67mm in front of the
mouth, +61mm too high and -47mm lateral (exact gate in Opening space
[-0.9656, 1.2014, 0.0467]; throat emitter [-1.126, 1.239, 0.0467]).

Fix: exact PR #2113 transform verbatim — sdf_to_glb (scale
0.5062846522, axis x_glb<-z_sdf, y<-y, z_glb<--x_sdf) + single
head-skin translation (mh-m, gravity vertical) + Opening placed
transform; sim-to-Opening scale 0.8961. Heuristic anchor banned in
registry/test. Proof: docs/proof/rin-mouth-slime-origin/ (close-up
zoom + full Opening video, timing/camera/aura locks unchanged,
software raster not in-engine, owner eye verdict owed).

— Muse Cape
