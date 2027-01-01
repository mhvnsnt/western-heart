# Western Heart lane D audit (items 5 arena + 7 roster cleanliness) — 2026-12-21
Main audited via GitHub API read-only: e0034a1 (moved past briefed 31375f7; PR #1934 merged).
EXECUTION GATE: sparse clone content failed execution-risk check; BOARD.md rule 6 bans sparse/partial-checkout commits; BOARD claim row (2026-12-12 lane) records same gate: "Code/proof execution blocked on Jay explicit approval to process quarantined checkout content". No game code run, no proof rendered, no PR/merge this lane until owner gives that explicit yes. Audit below is text/API only.

## Item 5 ARENA
- Registry game/js/stages.js (2173 lines): 66 public stages = 10 initial (8 canon lands + 2 Cape Jones) + 15 T3 retro + 17 No Mercy OBJ (WRESTLING) + 6 Urban Reign + 1 Sun Ra + 17 No Mercy GLB (WWF NO MERCY); +1 private T7 Mishima Dojo gated on __WH_PRIVATE_ASSETS.
- Unique denominator 49 (17 No Mercy arenas duplicated OBJ+GLB tiers = defect: same arena twice in select).
- Real-asset backed: T3 15 (real OBJ panorama + decoded atlas), No Mercy 17 unique (real AKI geometry; GLB tier adds ring/ropes procedurally rebuilt, template posts/ropes/aprons omitted per source comment), UR 6 (decoded shells, vertex colours only, textures NOT wired), canon pano 6/8 (tree/plains/octagonal/helix/palace/phantom pano-wh.png; helix also Pink Narwhal GLB). = 44/49 unique = 90% real-backed by count.
- Procedural-only / partial: shrine, tong-nou, cape-jones-arena, cape-jones-halloween-beach, sunra (GLB sky w/ gradient fallback) = 5/49.
- Crowd: NO crowd system in stages.js (3 mentions, all description text "crowd bowl" in No Mercy geometry). No animated/rigged crowd wired.
- Ring: No Mercy GLB tier rebuilds ropes procedurally; turnbuckles mentioned x2. No 2K26 ring kit in this repo's stages (that is Bannon).
- Lighting: per-stage lighting block on every def (sky/fog/hemi/sun/rim/fill) + game/js/lighting-rig.js exists; PointLight x16 in builders.
- Fail-loud: NOT done. 11 console.warn + silent blockout/palette/tint fallbacks, 0 console.error. Missing GLB/pano/atlas degrades silently to procedural — exactly the banned silent-procedural path. Fix = named on-screen/console.error fail-loud + fallback flagged in HUD/dev overlay (smallest increment, ready to land post-approval).
- Assets present: game/assets/stages/{eastern-mind,mat-legends,no-mercy,nomercy,pink-narwhal,sf-ex,sunra,t3,thumbs,ur}; arenas/drafts/ sacred baseline exists.
Item 5 estimate: 90% real-asset count, but crowd 0%, fail-loud 0%, UR textures 0/6, duplicate tier defect => honest item5 ~65-70% until those land + in-match proof.

## Item 7 ROSTER CLEANLINESS
- game/js/roster-full.js: 84 entries unique (was 85 at 2026-11-09 census, 80 visible then).
- SELECT_HIDDEN (select-screen.js): byou, zen (+ jin_soul, doc-frank-machine-shop not in current 84) => selectable max 82/84 = 97.6%.
- modelPending mentions x3 in roster-full.js; byou (no Wang body, no-wrong-body gate) + zen named blockers from Nov census; tou Paul extraction was the live route then — re-verify post-approval.
- Clean-working in match (no crush/twist/handcuff/holes, facing==velocity): 0/84 re-proven this lane (execution gate). Prior proof exists per-fighter in repo history (e.g. Pantera King parity 78/78) but no current whole-roster cleanliness gate run. Honest item7: selectable 97.6%, clean-proven current = unmeasured, do not claim %.
- Worst defects named: byou/zen hidden-no-model; duplicate No Mercy tier (arena); silent fallbacks; UR untextured; crowd absent.
## Next (post owner explicit yes to process checkout)
1. Full (non-sparse) clone, claim BOARD row, branch.
2. Fail-loud patch stages.js (error + visible flag, keep fallback only as labelled draft), dedupe No Mercy tiers (keep GLB tier, retire OBJ tier or vice versa per owner), wire UR textures if held, crowd from No Mercy bowl geometry animation or held crowd assets.
3. Roster cleanliness gate script: load each selectable fighter in match, idle/walk/strike/grapple frames, facing dot velocity, bone-length/crush checks; fix worst first; proof video/stills.
4. PR checks green, merge, verify origin/main, sweep.
