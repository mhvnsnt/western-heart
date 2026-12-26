# Broken character-select cards — still broken denominator (2026-12-26)

Direct answer: **43/83 owner-named cards are still the broken versions on main.**
Dio is fixed + owner-approved in PR #2187 (not merged yet). Slice model is
owner-perfect in bind; stance render still shows fused-leg sheet, so no Slice
card was shipped from it and model untouched. After Dio lands: **42 remaining**.

Remaining 42: diablo, phantom, retsu, demonio, burger, waterfall, michiko, docfrank, slice, charger, megami, deathfang, dorowani, koreshi, cainelias, bf-aaron-ruben, bf-brutus, bf-onyx, rave, bf-cipher, bf-cody, bf-echo, bf-edwin-kennedy, bf-el-toro-de-oro, bf-finxsse, bf-hall-nighter, bf-hollow, bf-jager, bf-kobra, bf-maime, mariposa-monarch, bf-master-sensei, bf-pablo, bf-stan-combs, bf-static, bf-stick-up, bf-tarzanian-devil, bf-titan, bf-triple-xxx, bf-tyneshia, bf-viper, bf-wreck-patterson.

Additional visual flags outside owner-named 43 (crop/artifact, owner verdict
owed, not counted in 43): kai, samura1, nightwolf, thor, dxmmii-patchwork, gashadokuro, aotsuki, silvertongue.

Root cause: cards were captured from broken/generic-fallback poses; later GLB
refits did not recapture cards. A refitted GLB is not a fixed card. Fix route
per fighter: approved/fixed model -> own stance -> in-engine/select capture ->
owner eye verdict -> hash gate. No T-pose/bind substitute shipped as stance.

Proof sheets: `docs/proof/broken-cards-audit/named43-sheet-*.png` (all 43 on
main) and `rest-sheet-*.png` (other 40). Slice stance attempt in same folder, rejected/not shipped.

— Muse Cape
