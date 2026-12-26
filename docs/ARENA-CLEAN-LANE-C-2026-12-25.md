# Western Heart lane C — Arena + clean proof wave — Dec 25, 2026
— Muse Fringe

PARTIAL: fresh audit + labeled proof done and landed by PR [skip netlify]. Texture/lighting/geometry upgrade, all-49 in-engine recapture, and dynamic clean re-gate NOT done — the fresh clone failed the execution-risk check, so no repo code was run, built, rendered, or edited from a checkout in this lane. Owner fresh plain yes needed to go ahead and process/run/render in a clone. Nothing gate-red merged. No flat procedural shapes or schematic proof used as progress.

## Exact counts (origin/main 45b6b18fc9e8d5911667410a02557dd7a37a059a)
- Open PRs: 168 (highest #2160). Main since Dec 23 board (02e6847e): only #2093 Rin mouth v19 and #2159 recovered-files landing merged. No arena PR and no clean/rig PR merged.
- Arenas: 49 public = Canon Lands 8 + Cape Jones 2 + Tekken Retro (T3) 15 + Urban Reign 6 + Sun Ra boss 1 + WWF No Mercy 17. (Private-only T7 Mishima Dojo is extra, not in the 49.)
- Code census in game/js/stages.js claims: real-pano 8, real-glB 20 (Cape 2 + Sun Ra 1 + No Mercy 17), real-obj-atlas 21 (T3 15 + UR 6), procedural 0, partial 0. Owner eye verdict overrides the census labels: none look right, none are Tekken 8 quality.
- Clean: 19/83 = 22.9% on main (64/83 not clean). Selectable 84/84. Madeline/Madelyn test rig out of the clean denominator. Okashii pending merge would make 85 selectable — not yet: Okashii bake stack top #2158 is CONFLICTING/DIRTY, unmerged.
- T8 meshes/clips/arenas held: 0 (Xbox encrypted). SF6: frame data only (#2149, MERGEABLE/BLOCKED, unmerged). No buy without owner money word — none made.

## Arena defects named (eye-checked panel, honest subset 5/49)
Last-5, exact registry names:
1. BACKSTAGE: BOILER ROOM — nm-boiler-room — backstage_boiler_room.glb
2. BACKSTAGE: HALLWAY — nm-hallway — backstage_hallway.glb
3. BACKSTAGE: LOCKER ROOM — nm-locker-room — backstage_locker_room.glb
4. BACKSTAGE: PARKING LOT — nm-parking-lot — backstage_parking_lot.glb
5. LOBBY — nm-lobby-glb — lobby.glb

All 5: untextured beige/blocky geometry, blown white highlights, white ground ring visible; Parking Lot is a near-black slab with a white platform. Root cause read in stages.js (text audit): the No Mercy builder renders the GLBs with an unlit vertex-color basic material (no texture map, no PBR), so interior point lights blow out flat beige surfaces instead of shading real materials. Cape Jones house/beach builders are flat box/sphere/cone procedural set dressing despite the census calling them real-glB — also not Tekken 8 quality. Canon stages are pano-backed; T3/UR are atlas-textured legacy geometry. Upgrade owed for all 49: real held-asset PBR textures (diffuse/normal/roughness), lit standard material, exposure/lighting rebalance, ground-ring removal except liminal/underwater, geometry dressing from real assets, then labeled in-engine captures of all 49 and owner verdict.

## Open arena PRs audited
- #2128 Arena last-5 exact names + labeled panel: OPEN, MERGEABLE/BLOCKED. Names/panel only — does not fix textures.
- #2124 Arenas v2 Tekken 8 method (Cape): OPEN, MERGEABLE/UNSTABLE, stacked on #2117. Poly Haven CC0 PBR sets + Rin story arenas, ground circles removed except liminal/underwater; its own body says in-engine capture owed and proof is a labelled software composite — not in-engine proof, and it does not cover the No Mercy backstage-5 GLBs. Not merged, not counted as done.
- #2117 Rin story arenas: OPEN, MERGEABLE/BLOCKED.
- #2149 SF6+T8 legit pull: OPEN, MERGEABLE/BLOCKED. SF6 frame data only; T8 held 0.
- #2158 Okashii bake: OPEN, CONFLICTING/DIRTY. #2160 FightingEngine Dec25: OPEN, MERGEABLE/UNSTABLE.

## Clean re-gate
Not re-run in this lane (checkout execution blocked, see PARTIAL above). Main has had no rig/clean merge since the 19/83 gate, so 19/83 = 22.9% stands; percentage does not move without dynamic gate proof. Approved untouched in this lane: Pantera, Purple Rain, Negativo, Ryusan, Retsu direction, Okashii baked — no model files touched.

## Proof
- your_files/western-heart-arena-clean-dec25-panel.jpg (eye-checked; labeled last-5 in-engine captures 5/49 with counts/defects header)
- your_files/western-heart-arena-clean-dec25-audit.md (this file)
- Repo PR [skip netlify]: docs/ARENA-CLEAN-LANE-C-2026-12-25.md + proof/arena-clean-dec25/panel.jpg

## Ranked next
1. Owner fresh plain yes to process/run/render in a clone; then No Mercy builder lit-PBR material + real textures + lighting rebalance for the backstage-5 first, recapture in-engine, owner verdict.
2. Roll the same PBR/lighting treatment across all 49 (Cape procedural builders replaced with real assets), labeled captures 49/49.
3. Merge #2124/#2117 only after in-engine captures prove them and checks are green, batched [skip netlify]; keep #2128 as the names record.
4. Dynamic clean re-gate on merged main with named-model panel/video; move clean % only on that proof. Resolve #2158 conflicts so Okashii can land and selectable becomes 85.
