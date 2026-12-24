# Zui actual 3D model — Steve stance/idle — 2026-12-24

Owner: Zui needs his actual model moving, actual 3D model, not character select card image.

- Model: owner Tripo `zui.glb`, 31,721,680 B, 1,575,851 verts, 50 joints, 1 skin, PBR texture.
- Stance: REAL held Tekken 7 Steve `boyt_kamae(DVD)` (`t7_steve/t3_neutral.json`, 94f@60 loop, for_fighter=zui) retargeted world-space 21/21 bones (Chest->Spine2, fingers follow hands). Prior lane wrongly said Steve neutral bytes not held — they are held; CMU135_04_boxing in GLB is broken and not used.
- Rig/weights audit: weight sums 1.0/1.0, zero-weight verts 0; zero-mass joints Left/RightHandPinky1+2 (pinky fix owed, not baked — Zui not owner-approved bake candidate).
- Proof: actual skinned GLB geometry/texture moving in Steve guard (poster/video), Rin vs Zui cutscene two-shot with actual Zui. Software render, not in-engine; in-engine capture owed.
- Wiring: `game/js/zui-actual-model.js` + gate test PASS.

— Muse Cape
