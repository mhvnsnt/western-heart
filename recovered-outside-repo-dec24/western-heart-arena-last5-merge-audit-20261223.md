# Western Heart — Arena last-5 exact names + merge audit — Dec 23/24, 2026
— Muse Fringe

## Arena last 5 of 49 (exact, game/js/stages.js NM_ARENAS + arena-log.json)
1. BACKSTAGE: BOILER ROOM — nm-boiler-room — backstage_boiler_room.glb
2. BACKSTAGE: HALLWAY — nm-hallway — backstage_hallway.glb
3. BACKSTAGE: LOCKER ROOM — nm-locker-room — backstage_locker_room.glb
4. BACKSTAGE: PARKING LOT — nm-parking-lot — backstage_parking_lot.glb
5. LOBBY — nm-lobby-glb — lobby.glb
Defect: all 5 untextured beige/blocky, blown highlights (parking lot near-black slab) — NOT finished; texture/lighting + owner verdict owed.
Labeled panel: western-heart-arena-last5-20261223-labeled-panel.jpg
Landed: PR #2128 lane/arena-last5-names-dec23 [skip netlify], docs/ARENA-LAST5-EXACT-NAMES-2026-12-23.md + proof/arena-last5-20261223/labeled-panel.jpg (commits 4a55c2ab, 10467751), base main 02e6847e.

## Merge batch audit (live gh, main 02e6847e)
- #2082 OPEN CONFLICTING/DIRTY, 10 SUCCESS/5 FAILURE(canon-names,verify-deliverables,static,game-unit-tests,material-gate)/1 CANCELLED/1 SKIPPED — NOT mergeable.
- #2089 OPEN CONFLICTING/DIRTY, 14/2 FAILURE(instruction-gate,verify-deliverables)/1 SKIPPED.
- #2092 OPEN CONFLICTING/DIRTY, no status checks reported (head 822e7979) — cannot call green.
- #2104 OPEN CONFLICTING/DIRTY, 14/3 FAILURE(instruction-gate,verify-deliverables,game-unit-tests)/1 SKIPPED.
- #2106 OPEN MERGEABLE/BLOCKED, 13/1 FAILURE(instruction-gate)/1 SKIPPED.
- #2107 OPEN MERGEABLE/UNSTABLE -> lane/batch-9prs-dec23 (stacked on #2082), 8/1 FAILURE(static)/1 SKIPPED. Chatur rebuild: Ryusan CLEAN, Chatur NOT clean (R ankle 60 light residual).
- #2110 OPEN MERGEABLE/UNSTABLE -> #2092 branch (stacked), 6/3 FAILURE(instruction-gate,verify-deliverables,static)/1 SKIPPED.
None gate-green; none merged this lane.

## Clean % main vs branch
Main 19/83 = 22.9% (64/83 not clean, Madeline test rig excluded, 84/84 selectable).
Stricter branch gate in #2082: 16/83 = 19.3%, texture fails 0/83. Unchanged — no rig PR merged.

## Megami rebuild
PR #2114 OPEN CONFLICTING/DIRTY, no checks reported, lane/megami-rig-fix-dec23: Jun hinge-true re-bake + Parvati hierarchy, leg gate 0 bad frames, dynamic gate clean 1/1; texture gate FAIL owed (mesh_3 Torso-6, mesh_12 AngelAfroDomeMat untextured), bucket upload + owner verdict owed. Proof your_files western-heart-megami-rig-fix-20261223-panel.png/.mp4. NOT merged, clean % unchanged.

## Chatur universal self-collision
Solver built+tested standalone 9/9 (western-heart-chatur-collision-dec23/, audit your_files western-heart-chatur-self-collision-audit-20261223.md), NOT landed/in-game: execution-risk checkout block, owner fresh yes needed to run/render/land in clone. Landed capsules in #2089 cover hair/cloth only; FK arms (incl. Chatur lower pair) not resolved on main. Universal roster coverage NOT proven.
