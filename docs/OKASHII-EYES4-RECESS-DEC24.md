# Okashii third-eye recess + rim clean (Dec 24, 2026) — Muse Fringe
Owner Dec24 11:09 CST: bottom two eyes perfect, do NOT touch. Top middle/third eye bulging out a little, clipping around eyelid edge, little mesh triangles where eyelid meets eye; push back just a little and/or clean edges, only few units.

## Measured (eyes3 e0c5f092, PR #2147)
- Globe center +2.5mm median proud of nearest forehead skin (max dz +3.77mm), rim sunk -0.82mm median: dome bulge with rim diving under skin.
- White top-edge peaks were coarse forehead skin triangles crossing the eye: skin verts 90524/90535/90640 sat +0.38/+1.44/+0.60mm in front of the eye top, their big triangles zigzagged across the white. White oval itself is smooth in data.
- Lid lower band sat -0.65mm behind eye top; dark socket rim peeked at left corner.

## Fix (few units, third eye only)
- GNM_EYE_3 + GNM_SOCKET_3 recessed center-weighted 1.4mm max at center (cos falloff, rim seat exact, xy unchanged except top rim tuck 0.8mm under lid line). Globe center z 67.59 -> 66.19mm.
- Socket rim tucked 0.8mm (dark corner bit gone), rim-band z smoothing 3 iters (eye/socket/lid).
- GNM_LID_3 lower band forward 0.8mm feathered; blink morph compensated so closed lid recesses 0.8mm at center, rim unchanged. Exact source texture/UVs/material unchanged.
- 3 coarse forehead skin verts (90524/90535/90640) tucked z-2.0mm y+0.3mm behind eye/lid edge: top white edge now smooth oval, peaks gone.
- Gates: ONLY EYE_3/SOCKET_3/LID_3 position+normal, LID_3 blink morph, and those 3 skin verts changed vs eyes3. Bottom eyes, lip, teeth/tongue/cavity, materials, animation/timing (lower 2.0s, third 4.0s delay 0.45s) byte/array identical.
- UNUSED_DO_NOT_USE: PR #2147 eyes3 e0c5f092 third-eye seating. New model locked by sha256 in gates.json/LOCK.

## Honest defects
- White oval fully exposed, aperture taller than eyes3 (skin no longer covers top band).
- Faint lid texture smudge above eye + straight bottom white edge in extreme closeup; closed-lid oval edge still visible.
- In-engine check + owner verdict owed.
Signed: Muse Fringe
