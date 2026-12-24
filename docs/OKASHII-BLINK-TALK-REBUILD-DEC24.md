# Okashii Gyoza blink + talk REBUILD on headfix base (Dec 24, 2026) — Muse Fringe

Owner Dec 24: PR #2139 blink/talk REJECTED (low-quality topology, third
forehead eye disappeared, built pre-headfix, flat vertex-color proof).
Law Dec 24 09:26: every fix locks the fix and locks what it changed from
as UNUSED. This rebuild is stacked on the APPROVED headfix PR #2140
(branch lane/okashii-headfix-20261224, model sha256 e4f2459f...).

## UNUSED_DO_NOT_USE (locked by this rebuild)
- PR #2139 (lane/okashii-face-gnm-20261224) model + proof: REJECTED,
  UNUSED_DO_NOT_USE. Do not merge, do not build on it.
- Pre-headfix base model sha256 1af90e50... (PR #2134 stack model):
  superseded by headfix e4f2459f... for all face work; UNUSED_DO_NOT_USE
  as a face/blink/talk base.
- Flat vertex-color proof renderer (tools/okashii-face-dec24/render.py
  style): UNUSED_DO_NOT_USE for owner proof; it erased the painted
  third eye. Proof is the approved textured rasterizer only.

## What was rebuilt
- Base: headfix GLB byte-for-byte skin positions; skull y>=1.55 weights
  identical to headfix (Head 100%, shoulder leak 0, max diff 0.0);
  weights outside the jaw field identical to headfix (max diff 0.0).
  Jaw field capped below y1.548 so it never steals skull Head weight.
- Third eye restored as REAL GEOMETRY: GNM donor eye/socket/lid
  (GNM_EYE_3/GNM_SOCKET_3/GNM_LID_3) at the measured painted site
  (-0.001, 1.640, 0.065, forehead tilt 11deg), skin aperture cut,
  blink_3 skin + lid morphs, other face morphs faded out around it.
- Blink timing (baked 8s `blink_talk` clip, measured from GLB):
  lower eyes together, period 2.0s, peaks 0.60/2.60/4.60/6.60;
  third eye period 4.0s (2.0x), peaks 1.05/5.05, delayed 0.45s after
  a lower blink, slower close/open (~0.57s vs ~0.30s).
- GNM mouth/teeth/gums/tongue/palate/uvula/pharynx donors and
  whole-face morphs (19 targets incl. blink_3) carried from the
  Dec 24 donor build, re-based on headfix; lids subdivided once,
  matched skin-tone vertex color, sunken rims; oral interior recessed
  so rest mouth shows no tooth row; gums/tongue desaturated.
- Fixed PR #2139 animation bug: morph-weights accessor count was
  keyframes only; now keyframes x targets (3059 = 161 x 19), so the
  clip actually plays in-engine.
- Proof: approved headfix textured C rasterizer reading the shipped
  GLB (skin real texture; donors via palette strip in the 4096 canvas).
  Frame strip + timing chart + 8s video, no words in video.

## Gates (proof/okashii-blink-talk-rebuild-dec24/gates.json)
Skin positions identical to headfix; skull/shoulder/outside-jaw weight
diffs 0.0; boundary edges 32055 = headfix 31966 UV seams + 89 aperture
loop edges (mouth/lower eyes/third eye), nonmanifold 0; blink_L/R
identical curves; third lid travel 18.4mm, closed range covers the
aperture; weight-sum error 1.5e-7.

## Honest defects / owed
- Lid patches still read as smooth oval patches in extreme closeup
  (flat skin-tone vertex color vs textured skin); third lid half-covers
  the iris at rest. Owner eye verdict pending.
- Rest mouth slit shows small tooth glints; teeth read small at AA.
- Model 35.1MB (sparse morphs); gltfpack size pass owed.
- In-engine three.js check owed (sparse morphs + weights clip).
- Roster/clean counts unchanged; merge order #2092 -> #2110 -> #2130
  -> #2134 -> #2140 -> this. PR #2139 never merges.

Signed: Muse Fringe
