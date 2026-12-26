# Onyx skin/bone weighting R3 — 2026-12-26

Owner verdict on R2 guard proof: "Look at it and fix the rest." Update on
PR #2197 (Echo untouched). Weights only; bind geometry/topology/UV/texture/
skeleton untouched; head tilt kept (head-rigid core + finger weights re-pinned
exact from R2).

## What was still wrong in the R2 proof
- Left hand island (166 verts, skin-brown) was split Hand 70 / LeftUpLeg 81
  mass — the brown slab tearing under the left sleeve in guard pose.
- 218-island patch mesh: per-vertex weights diverged inside islands, so
  patches tore internally (guard 234 tris >1.5x strain, leg-lift 949).
- Rejected after measuring worse: coincident-vertex weld smoothing (layered
  clothing/bag verts share positions but need different bones), hand-zone
  UpLeg strip (pants/bag verts must stay on UpLeg), Foot/ToeBase transfer
  (shoe already rides ToeBase; transfer raised leg/foot strain).

## Fix
Island-coherence blend: weights blended 50% toward their island mean
(70% for leg-dominant islands), so each clothing/body patch deforms
coherently; mixed hand/UpLeg island reassigned to LeftHand/LeftForeArm.
Meshopt-compressed (glTF-Transform/meshoptimizer), decode-verified
12,567 verts / 58 joints / 1 skin. Weight-gradient p95 0.051 -> 0.021,
zero core zero-mass.

## Measured result (7 test poses, strain = posed/bind edge length, tris >1.5x)
- Guard: 234 -> 31 (p95 1.075 -> 1.014, >3x 62 -> 6)
- Extreme: 232 -> 33
- Arms-up: 189 -> 33
- Elbow bend: 200 -> 9
- Leg lift: 949 -> 207 (p95 1.540 -> 1.068, >3x 281 -> 18; still worst, named)
- Spine/head: 96 -> 14
- Foot/toe: 119 -> 6

Proof: `docs/proof/onyx-weighting-r3/` — Blender Cycles bind/guard/leg-lift
before-vs-after (posed via skinning simulation, not in-engine), strain audit.
Dynamic-clean unchanged 19/83; owner eye verdict + in-engine capture owed.
Old cards remain exact alternates (PR #2194).

GLB at `roster/bf-onyx/attires/attire1/model-rigged.glb` 512,048 B
sha256 `bbd89b14…`. Gate: `game/tests/onyx-weighting-r3.test.mjs`.

— Muse Cape
