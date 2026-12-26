# Western Heart unfinished audit — Dec 24, 2026 09:27 CST
— Muse Fringe

Read-only verification via `gh` against mhvnsnt/western-heart at 09:27-09:29 CST. No merges made. No Netlify deploy spent.

## Main / clean / Netlify guard
- origin/main `02e6847e728b9b8f504df73a29529926547caa0c`, commit date 2026-12-24T03:45:23Z, "Merge PR #2011 Dec23 board verification [skip netlify]". Main has not moved Dec 24.
- Clean stands **19/83 = 22.9%** on main (84/84 selectable, Madeline/Madelyn test rig excluded from clean denominator, 64/83 not clean). Nothing in scope merged, so % does not move. Stricter branch figure 16/83 + texture 0/83 remains unmerged (in #2082/#2012 lineage).
- Open PRs: **151** (Link header last page; repo open_issues 154 incl. issues).
- Netlify batch guard: 300 credits/month, reset Dec 23; **max 1 production deploy/day, batch at/after 20:00 CST or 5+ eligible PRs, `[skip netlify]` on every landing except the final batched one**. Every PR below carries `[skip netlify]` in title except #2124 (Arenas v2, no tag — must be added before any merge to main).

## In-scope PRs — exact state, all gate-red, none mergeable to main
| PR | State | Base | Size | Red checks |
|---|---|---|---|---|
| #2082 batch-9 integrated | OPEN CONFLICTING/DIRTY | main | +43,756/-5,944 f183 | FAILURE canon-names, game-unit-tests, material-gate, static, verify-deliverables; CANCELLED budgets |
| #2050 Tekken 50/50 wire + T8 registry + Charger SF6 | OPEN CONFLICTING/DIRTY | main | +21,627/-0 f44 | FAILURE instruction-gate, verify-deliverables; CANCELLED budgets, canon-names, game-unit-tests, guard, material-gate, menu-touch-e2e, rig-guard |
| #2092 Okashii selectable/Ryusan/Megami bank-yaw | OPEN CONFLICTING/DIRTY | main | +478/-16 f35 | no checks reported (empty rollup) — not green |
| #2139 Okashii blink+talk GNM | OPEN MERGEABLE/UNSTABLE | lane/okashii-lock-20261224 (#2134) | +896/-0 f12 | FAILURE instruction-gate, static, verify-deliverables |
| #2140 Okashii face/head twist fix | OPEN MERGEABLE/UNSTABLE | lane/okashii-lock-20261224 (#2134) | +132/-20 f6 | FAILURE instruction-gate, static, verify-deliverables |

Stack ancestors also red: #2110 (waist/arm, base #2092 branch) UNSTABLE instruction/static/verify FAILURE; #2130 (clean render, base #2110 branch) UNSTABLE; #2134 (lock registry 79 checks, base #2130 branch) UNSTABLE instruction/static/verify FAILURE. #2012 rig fix-all BLOCKED with 7 red; #2106 board BLOCKED instruction-gate only; #2107 Chatur rebuild (base #2082 branch) UNSTABLE static FAILURE.

**No merge gate-red: obeyed — nothing above is eligible. Cheapest greens are PR-body/format fixes (instruction-gate + verify-deliverables) on #2128/#2129/#2132/#2106, then static fixes on the Okashii stack.**

## Megami / Dio / Chatur / arena
- **Megami — NOT clean, eye owed.** #2136 skin/facing/spine OPEN CONFLICTING/DIRTY +875/-19 f38, no checks reported; includes #2068 newest-model wiring + #2114 hinge/hierarchy (both also CONFLICTING/DIRTY on main, #2068 red canon/instruction/material/static/ui-sources). Lane gates PASS (texture, leg 6/6, torso upright head y1.30 vs hips 0.95), residuals: clay afro/face artifact, walk diagonal, lashes bind y1.53 vs eyes 1.60, bucket upload + owner in-game verdict owed. Proof: western-heart-megami-skin-facing-fix-20261224-panel.png + -arena.mp4 (your_files).
- **Dio — NOT clean.** #2135 Dio/Chatur solver-on OPEN MERGEABLE/UNSTABLE (base #2129 branch) +286/-50 f9, instruction+verify FAILURE. Akuma source-exact (bank akuma, 40 moves/26 clips), molecule alternate default OFF (#2132 BLOCKED instruction+verify). Robe slab in stance/light/heavy remains; reweight candidate measured, NOT landed, not claimed clean without owner verdict.
- **Chatur — NOT clean.** #2129 universal self-collision OPEN MERGEABLE/BLOCKED +1,026/-0 f9 instruction+verify FAILURE, budgets CANCELLED; penetration 0.1909m→0, solver-on light 0.158→0 / heavy 0.127→0 above 3cm deadband, Ryusan approved untouched pen 0. R ankle/foot spike source-clip residual remains. T8 collision code held 0.
- **Arena — NOT finished look.** Main 49/49 wired ≠ finished. Last 5 exact (BACKSTAGE: BOILER ROOM / HALLWAY / LOCKER ROOM / PARKING LOT, LOBBY) untextured beige/blocky in #2128 (MERGEABLE/BLOCKED, docs/panel only, instruction+verify FAILURE). #2124 Arenas v2 PBR (Muse Cape) MERGEABLE/UNSTABLE base rin-arenas-20261223 (not main), +368/-188 f34, instruction-gate FAILURE only, no `[skip netlify]` tag, in-engine capture owed, backstage-5 GLBs not fixed by it. T8 arenas held 0 (Xbox owned/encrypted; no decrypted files in hand, none claimed pulled).

## Okashii rebuilt blink/talk — integration order (prepared, not executed)
Critical finding: **#2139 and #2140 are siblings, both stacked on #2134, and both replace the same binary** `roster/okashii-gyoza/attires/attire1/model-rigged.glb`. #2139 was built on base sha256 `1af90e50…` (pre-headfix weights); #2140 changes that same GLB's JOINTS_0/WEIGHTS_0 to sha256 `e4f2459f…` and updates `roster/okashii-gyoza/LOCK.json`. Merging both as-is = binary conflict / one overwrites the other (blink/talk GLB would reintroduce the head-twist weights; headfix GLB has no aperture/morphs/Jaw). They must be rebuilt into one GLB, in this order:

1. **Land the base stack first, in order, gate-green each, all `[skip netlify]`:** #2092 → #2110 → #2130 → #2134. Fix conflicts on #2092 and instruction/static/verify reds on #2110/#2130/#2134 before any merge. Do not merge #2082/#2050 into this stack (both CONFLICTING, 5 and 2+7 reds); Okashii stack is independent.
2. **Apply #2140 headfix next** (reweight head/neck column only; geometry/UV/skeleton/clips byte-identical). This becomes the new base GLB; LOCK.json hash `e4f2459f…` is the gate reference (79-check gate must pass).
3. **Rebuild #2139 blink/talk ON TOP of the headfixed GLB** — rerun tools/okashii-face-dec24/build_face.py against the `e4f2459f…` model, not `1af90e50…`: aperture cuts (mouth 35 tris, eyes 218 tris), GNM interior, 54th Jaw joint, 18 morph targets, `blink_talk` clip. Preserve headfix weights: skull rigid Head, jaw/beard follow Head except lower-face Jaw mask (1,051 verts jaw-dominant) — verify no shoulder leakage re-enters skull/jaw.
4. **Re-gate the combined GLB:** LOCK 79 checks with updated hash in LOCK.json, face gates (blink coverage 100% L/R, teeth z0.044 < lip 0.065, weight-sum error ~5e-8, morph decode ~1e-5), headfix edge-stretch (face p95 ≤0.219, head ≤0.290), boundary edges = 3 aperture loops only, nonmanifold 0. Then in-engine three.js check (sparse morph loader) — still owed, proof so far is software-raster.
5. **Owner eye verdict** on rebuilt proof (contact sheet + blink/talk video + headfix panel/video, your_files: western-heart-okashii-blink-talk-dec24-contact.png/.mp4, western-heart-okashii-gyoza-headfix-dec24-panel.png/.mp4 — note these are pre-rebuild, sibling-branch proofs).
6. **Merge as one batched landing** `[skip netlify]`; count toward the 20:00 CST / 5+ PR Netlify batch, final PR in batch drops the tag for the single daily deploy. Clean % unchanged until merge + roster re-gate + verdict (Okashii selectable 84→85 pending in #2092).

## Ranked next
1. Fix PR-body gates (instruction/verify) on #2106/#2128/#2129/#2132 — cheapest greens, unlocks Chatur collision + molecule + arena names.
2. De-conflict #2092, fix static on Okashii stack, land #2092→#2110→#2130→#2134→#2140, rebuild #2139 on headfixed GLB per order above.
3. Megami: de-conflict #2136 (absorbs #2068/#2114 — close those superseded), bucket upload, owner eye.
4. Dio robe reweight landing decision (owner eye on candidate) + Chatur ankle source-clip fix; neither clean until then.
5. Arena: add `[skip netlify]` to #2124, retarget to main after Rin base lands, PBR/lighting wave all 49 + in-engine labeled captures + owner eye; T8-quality method, held T8 files 0.
6. #2082/#2050: fix 5 red gates + conflicts or split; do not merge gate-red. Dec 25 FightingEngine pull/audit on release.

— Muse Fringe
