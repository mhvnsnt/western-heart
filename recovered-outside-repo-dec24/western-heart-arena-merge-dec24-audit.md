# Western Heart — arena/merge Dec 24, 2026
— Muse Fringe

PARTIAL: audit + proof done; texture/lighting fix, wrestling grapple capture, and repo landing NOT done — fresh clone failed execution-risk check, so no code was run/built/rendered/landed from it. Owner fresh plain yes needed to run/render/land in clone. Nothing gate-red merged. Netlify guard: no deploy spent Dec 24 by this lane; any landing must carry [skip netlify], one production deploy/day max, batch at/after 20:00 CST or 5+ eligible PRs.

## Basis
- origin/main 02e6847e728b9b8f504df73a29529926547caa0c (unchanged since Dec 23 board merge). Open PRs: 142.
- Panel: western-heart-arena-merge-dec24-panel.jpg (eye-checked)

## Arena last 5 of 49 — textures/lighting verdict: NOT FINISHED
1. BACKSTAGE: BOILER ROOM — nm-boiler-room — backstage_boiler_room.glb
2. BACKSTAGE: HALLWAY — nm-hallway — backstage_hallway.glb
3. BACKSTAGE: LOCKER ROOM — nm-locker-room — backstage_locker_room.glb
4. BACKSTAGE: PARKING LOT — nm-parking-lot — backstage_parking_lot.glb
5. LOBBY — nm-lobby-glb — lobby.glb
All 5 untextured beige/blocky, blown highlights, parking lot near-black slab, white ground ring visible. Main has not moved, so Dec 23 capture is still main truth. PR #2128 (names+panel only, MERGEABLE/BLOCKED, checks 4 SUCCESS/11 pending/1 SKIPPED) does not fix textures. PR #2124 arenas-v2 PBR is Rin story arenas, not these backstage GLBs. Fix owed: real PBR textures + lighting rebalance per GLB, ring removal, in-game recapture, owner verdict.

## Merge batch gates/conflicts — green only: NONE merged
- #2082 CONFLICTING/DIRTY 10S/5F (canon-names, verify-deliverables, static, game-unit-tests, material-gate) 1C/1SK
- #2089 CONFLICTING/DIRTY 14S/2F (instruction-gate, verify-deliverables)
- #2092 CONFLICTING/DIRTY no checks reported
- #2104 CONFLICTING/DIRTY 14S/3F (instruction-gate, verify-deliverables, game-unit-tests)
- #2106 MERGEABLE/BLOCKED 13S/1F (instruction-gate)
- #2107 MERGEABLE/UNSTABLE stacked 8S/1F (static)
- #2110 MERGEABLE/UNSTABLE stacked 6S/3F (instruction-gate, verify-deliverables, static)
- #2114 Megami CONFLICTING/DIRTY no checks
- Integrated nine #2012/#2048/#2050/#2063/#2064/#2068/#2069/#2071/#2073: all BLOCKED or CONFLICTING, failures and/or cancelled checks, none green.
- New Dec24: #2124 UNSTABLE checks pending, #2128 BLOCKED pending, #2129 BLOCKED 1F+pending, #2130 UNSTABLE pending. None mergeable-green at audit.

## Clean re-gate
Main unchanged => clean 19/83 = 22.9% stands (64/83 not clean, 84/84 selectable, Madeline test rig excluded). Stricter branch gate 16/83 = 19.3%, texture 0/83, unmerged in #2082. No rig PR merged, percentage does not move.

## Wrestling visuals
On file: western-heart-wrestling-inengine-20261223-panel.jpg/.mp4 — eye-check shows Pantera vs Tobi fight HUD/ROUND 1/FIGHT, no grapple, pin, submission, rope-break or count visible. Systems claimed 8/8, visual proof of wrestling itself still owed + owner device verdict.

## Ranked next
1. Owner fresh yes to run/render/land in clone; then backstage-5 PBR texture+lighting fix and recapture.
2. Fix #2082 five red gates + conflicts, merge batched [skip netlify] only when green; close integrated nine as superseded after.
3. Wrestling in-engine grapple/pin/submission capture reel.
4. Re-gate clean on merged main; move % only on proof.
