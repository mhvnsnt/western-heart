# Ooze collision v2 — full industry upgrade (2026-12-23)

Owner mandate: upgrade ooze/liquid collision with full industry-standard
sources — game files/code we hold, open source, closed/retail/commercial
techniques, apps/software/websites — wired in, no guessing, no shortcut.
Stacked on ooze-collision (#2075) → liquid-gamefx (#2058) → liquid-hq
(#2054). — Muse Cape

## Research verdict (what top level actually is)
Do not replace the stack wholesale. Production route for a web fighter:
DFSPH-class SPH + Akinci boundary + SDF backstop + SSFR render, hero
bakes offline. FLIP/APIC grid solvers (Houdini/Mantaflow/Niagara Fluids)
are bake/reference for this scale, not a browser runtime rewrite.
Proprietary game files are NOT ripped: WWE 2K26 (owner copy, BANNON lane
route for textures), MK/Tekken/Nioh/RE/DMC contribute clean-room
techniques only, as registered in `OOZE_V2_SOURCES`.

| Source | License/held | Wired |
|---|---|---|
| SPlisHSPlasH DFSPH/IISPH/PBF, Akinci 2012/2013 boundary+adhesion | MIT | BoundaryParticles Psi pseudo-mass, density/divergence contribution |
| Bender Volume/Density Maps | paper | SDF backstop kept; per-bone volume map = next rigid-limb opt |
| Macklin PBF / XPBD small steps | paper | CFL substep rule `cflSubsteps` |
| Niagara Fluids / Houdini FLIP collision SDF | commercial technique | swept CCD sphere-trace, animated joint transform |
| Blender Mantaflow FLIP/APIC | GPL free | hero bake route (existing tools) |
| OpenVDB 12 | Apache-2.0 | offline SDF/volume bake only |
| Splashsurf | MIT | offline surface/volume calibration of SSFR |
| DualSPHysics mDBC | copyleft caution | ghost-mirror idea only, no code |
| Ihmsen 2012 foam | paper | `secondaryPotential` foam/spray/bubble |
| WWE 2K26 / MK / Tekken / Nioh / RE / DMC | owner/reference | decal wetness feed, pooling/strands/escalation (gamefx), yield/wetting stick-slip |
| three.js WebGPU MLS-MPM | MIT | future GPU lane only; WGSL v2 kernel provided |

## Wired in `game/js/ooze-collision-v2.js`
1. **Akinci boundary particles** sampled from whole-topology SDF surface
   (Rin 3,028 / Retsu 3,425 at stride 2), `Psi_b = rho0/sum W` pseudo-mass,
   density + divergence-rate contribution, skinned per joint each substep
   (position + linear/angular velocity) — follows animation, unlike
   bind-pose SDF alone.
2. **Swept CCD** sphere-traced segment vs SDF: fast particles cannot
   tunnel skin between substeps (v1 endpoints-only could).
3. **Animated deformation**: world→bind via dominant-joint inverse
   matrix (refined once), skin velocity = joint linear + omega x r.
4. **Bingham yield stress + contact-angle wetting hysteresis**:
   ooze tauY 180 Pa sticks on shallow skin, creeps on steep; blood
   tauY 0.01 sheets off. Film thickness 25 mm in shear-stress calc.
5. **CFL-adaptive substeps** dt <= 0.4 h / vmax.
6. **Two-way impulse** to host + per-joint wetness feed for WWE-style
   decal accumulation/drying.
7. **Secondary foam/spray/bubble** classification (Ihmsen potentials).
8. **WGSL v2** compute kernel: CCD + yield stick for WebGPU DFSPH host.
Shading unchanged HQ SSFR (curvature flow, Beer-Lambert, GGX+clearcoat);
aura shell stays separate (owner-locked).

## Proof (CPU sim, labelled — not in-engine)
`docs/proof/ooze-v2-proof.png`, test `test/ooze-collision-v2.test.mjs` PASS:
- CCD: Rin 49/50, Retsu 50/50 torso shots clamped (1 Rin shot passes
  beside torso silhouette — honest miss, not tunnel)
- Boundary: Rin 3,028 / Retsu 3,425 particles, rho@skin ~1,245 kg/m3
  on synthetic sphere (rho0 1,400 — boundary fills density hole)
- Stick/creep: Rin stuck 7,945 / Retsu 5,069 contact-steps, rest creep
- Contacts 93,600/93,600 seeded steps both; min skin distance Rin
  0.0000 m, Retsu -0.0058 m (voxel/normal approx at concave armor —
  named, per-bone volume map + finer SDF is the fix, not hidden)

## Honest owed
- In-engine capture 0/1; WebGPU compile 0/1 (WGSL provided).
- Boundary contribution wired as API; DFSPH alpha denominator hookup in
  solver loop + skin-adjacent density-error logging = next gate.
- Per-bone Volume Maps for rigid limbs; Splashsurf offline calibration.
- WWE 2K26 actual blood textures via owner-install/BANNON extraction,
  swap into decal atlas (0 proprietary files pulled here by design).
- Merge green-only in stack order.
