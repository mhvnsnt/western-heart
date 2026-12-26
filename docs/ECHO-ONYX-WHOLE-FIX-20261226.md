# Echo face + Onyx whole-model fix — 2026-12-26

Owner direction: fix Echo's face/everything (stretched mouth cool but more wrong), save old card as reference alternate; fix Onyx whole model (head-tilt card liked, body/model fix), save old card alternate.

## Root cause (measured)
- Both: 58-joint Mixamo template, no baked anims, head region dominated by Neck/Spine2/Shoulder weights (Echo head-region Neck-dom 630, Spine2 201; Onyx Neck 577, Spine2 546) → face/hair stretch under pose.
- Echo: claw helper bones (bone_10-12/17-19) carried 316 weight-mass on non-hand verts (legs/torso) → spikes in posed render.
- 22 (Echo) / 24 (Onyx) zero-mass finger/toe joints remain — named, not faked.

## Fix (industry, topology/UV/texture/material preserved)
- Face/hair rigid to Head above neck line (Echo 1,243 verts, Onyx 779), blend band below.
- Claw-helper weights removed from non-hand verts, redistributed.
- Gentle mesh-graph diffusion weight smoothing (8 iters), renormalized, top-4.
- Old cards saved exact byte-identical as `bf-echo-alt-old.png` / `bf-onyx-alt-old.png` (also PR #2194).
- Full segment-distance reweight was tried and REJECTED (legs exploded in posed proof) — surgical preserve-original-weights fix shipped instead.

## Honest limits
- Blender Cycles software posed proof, not in-engine; dynamic-clean unchanged 19/83, owner eye verdict owed.
- Echo mouth/nose dark stretch is partly baked texture/geometry design in bind — weights no longer stretch it further; texture repaint not done.
- Finger zero-mass joints remain; sleeve/arm winging under extreme arm rotation still visible on Onyx.
- GLBs shipped uncompressed (1.1MB) vs main meshopt (~0.66MB).

— Muse Cape
