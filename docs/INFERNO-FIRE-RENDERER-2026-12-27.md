# Inferno fire renderer upgrade — Muse Fringe, Dec 27 2026

Owner: WWE 2K26 fire looks better than the flat panel; upgrade even
more; best most-optimized fire we can get in-game; panel looked flat.

## Research verdict: hybrid, not one technique
Shipped AAA fire = baked-sim flipbooks layered over shader volume.
Full-perimeter raymarching dies on fill rate (pixels x steps);
single flow-noise plane/cone reads flat. WebGL2 is the baseline
(Xbox Edge / mobile; WebGPU compute enhancement only). Cost driver
is transparent overdraw, not particle count.

## Landed: game/js/inferno-fire-renderer.js (6 draw calls, 0 CPU update)
1. Trench shells — 3 nested extruded ribbons merged, flow-noise
   fbm erosion, blackbody gradient, vertex sway: real parallax
   volume from every angle, no flat card edge. (1 draw)
2. Hero flames — deterministic GPU-looped instanced quads,
   cylindrical billboard, 3 depth rows, procedural fbm flame body;
   seed attributes uploaded once, vertex shader loops lifetime.
   Flipbook sheet can drop in later via shader swap. (1 draw)
3. Smoke — instanced soft billboards, normal blending, dark
   occlusion behind bright core. (1 draw)
4. Embers — GPU-looped points, foreground depth. (1 draw)
5. Trench bed emissive + 4 flickering point lights, no shadows.
Heights = inferno-fire.js segmentFlameHeight x16: visual == truth.
Bigger impact = bigger flame (existing impactEnergy), unchanged.

## Budgets (tiers in code, test-gated)
| Tier | Flames | Smoke | Embers | Shells | Lights |
|---|---|---|---|---|---|
| high (desktop/Xbox) | 320 | 80 | 1400 | 3 | 4 |
| mid (mobile DPR>1.5) | 176 | 44 | 640 | 3 | 4 |
| low (mobile DPR 1) | 112 | 24 | 320 | 2 | 2 |
Target <=3.5ms GPU high / <=2.5ms mid, overdraw <4x, bloom threshold
on hot cores only (existing UnrealBloomPass). Corner raymarch
volumes (12-20 steps, half-res) = future hero-moment layer only.

## Proof
In-engine stepped capture (Three.js, real renderer module + real
inferno-fire.js state, jab->heavy->launcher->dive/wall impacts):
proof/inferno-fire-upgrade-dec27.mp4 + panel. Proof set is a ring
platform; stage-builder fielding (Inferno arena entry + game-loop
hit wiring) remains board item 5 — renderer is the missing piece
that was flat, now fieldable.

## Board movement
Weapons/Inferno fielded: logic wired + fire renderer landed/proven
(was: logic only, flat panel). Fielded-in-match still 0 until stage
+ loop wiring; number moves on that proof, not this one.

— Muse Fringe
