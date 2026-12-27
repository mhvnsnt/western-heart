PARTIAL: solver clamp wiring + solver-math proof only; in-engine re-gate on current main and owner eye still owed before any clean number moves. Joint-limit values are WH-authored anatomical defaults, Tekken 8 character bytes held 0/43. Dynamic clean gate-proven 19/84 (Dec 22 gate, denominator corrected Dec 27), unchanged by this lane.

# Western Heart — character systems lane B: joint-limit clamp in solvers (Dec 26, 2026)

Signed: Muse Fringe. Builds on PR #2207 (joint-limits registry/gate
merged). This lane wires the clamp+audit INTO the solvers. Chimera
law: systems exact, look/identity owner's. Approved models untouched
(Pantera/Ryusan/Megami/Okashii models not modified; Megami/Okashii
get limit overrides only).

## Denominators (percentages move only on re-gate proof)

| Item | State | % |
|---|---|---|
| Selectable | 85 | — |
| Structural clean | 83/83 | 100% |
| Dynamic clean (60Hz gate) | 19/83 | 22.9% (unchanged) |
| Tekken 8 frame data held | 43/43 chars, 6,676 moves | 100% |
| Tekken 8 character bytes held | 0/43 (meshes/clips/rigs/PhAT values/weights/fingers/IK/collision code) | 0% |
| Okashii finger channels | 0/19 | 0% |
| Solver clamp wiring | 3/3 solvers (limb-collision, t7-fbik, handPoses) | 100% of named solvers |

Joint-limit numbers are WH-authored anatomical/gate defaults,
labelled as such in code. They are NOT Tekken 8 values and are never
claimed as such; extracted T8 values drop into the same per-model
fields later with no code change.

## Wired

- `game/js/joint-limits.js`: Foot/ankle hinge flex [-45,45] (was
  missing — ankle audit previously skipped Foot); Rigify DEF bone
  mapping (DEF-upper_arm/forearm/hand/thigh/shin/foot/toe — Chatur
  waist arms now resolve to limits); `clampFlexAngle`,
  `clampFingerAngles`, `measureFlexDeg`, `clampChainFlex`
  (position-space hinge clamp, rigid rotation, segment lengths
  preserved exactly), `fingerCapability` (channels/30, scheme,
  presence only — skinning never claimed), `PER_MODEL_JOINT_OVERRIDES`
  (chatur ankle/elbow, megami spine twist tightened for the named
  spine/facing defect, okashii finger limits ready; dio/charger/
  burger empty = defaults, values UNMAPPED, never invented).
- `game/js/limb-collision.js`: elbow/knee clamp inside the PBD loop
  (de-penetration and limits converge together), per-model overrides
  via `opts.modelId`, returns `jointAudit` per chain
  (flexBefore/flexAfter/clamped/excess). Adapter
  `limb-collision-three.js` passes fighter id, stores audit in stats.
- `game/js/t7-fbik.js`: `t7ClampJointLimits` + `t7JointAudit` run at
  end of `solveT7FullBody`; elbow/knee/ankle (shin->foot->toe when a
  toe bone exists; no toe = audited unmeasured, never claimed
  clamped). Result carries `jointAudit`.
- `game/js/handPoses.js`: every finger angle clamped per segment in
  `_applyFinger` (fist 60/75/65, grip 75/85/75, thumb inside limits,
  unchanged); per-model overrides via constructor opts;
  `fingerCapabilityReport(bones)` exported for roster measurement.
- `game/js/character-systems-registry.js`: named defect entries —
  Chatur ankle residual 56-60deg vs [-45,45] (excess 11-15deg),
  Okashii finger channels 0/19, Megami spine/facing, Dio robe
  (cloth, UNMAPPED), Charger/Burger (UNMAPPED specifics).

## Proof (eye-checked panel, tests run Dec 26)

- `proof/joint-limit-clamp-laneB-dec26.png` — solver-math panel:
  Chatur ankle 60->45, knee 170->140, elbow 175->150, finger
  120->90 / 130->105. This is NOT in-engine capture; in-engine
  proof + 60Hz re-gate per character remain owed and dynamic-clean
  stays 19/83 until they run.
- `test/joint-limit-solvers.test.mjs` 12/12 green: ankle audit/clamp,
  DEF mapping, position clamp + length preservation, clean chain
  untouched, finger clamp, finger capability schemes, limb-solver
  clamp+audit, 60Hz gate families (crush/twist/stretch/handcuff/
  facing/contact/penetration/ankle/knee), registry honesty.
- Existing suites re-run green against patched solvers:
  joint-limits 6/6, character-systems-registry 26/26,
  limb-collision pass, t7-fbik 6/6 (King throw targets still
  <=3cm with clamp active).

## UNFINISHED BOARD — Western Heart (lane B view)

1. Dynamic clean 19/83 -> 83/83: in-engine 60Hz measured frames per
   character/clip through gateClip; Chatur ankle re-gate first.
2. Roster finger-capability %: run fingerCapabilityReport +
   skinned-vert proof per model (83 denominator); Okashii 0/19
   channels built; Megami/Michiko real finger rigs.
3. Megami spine/facing in-engine verdict; Dio robe cloth fix;
   Charger/Burger defect specifics measured, then fixed.
4. Own-weights audit per model (83) -> registry weightsOwn.
5. IK chains mapped per character (83) incl. extra pairs.
6. Heat Engager/Smash, Tornado, Rage Art assignment per fighter
   from held frame data (43/43) + own moveset.
7. Readable owned Tekken 8 copy for source-exact values (held 0;
   no buy without owner money word).

— Muse Fringe
