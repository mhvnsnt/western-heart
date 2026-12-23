# Western Heart rig + texture fix wave — DIAGNOSTIC prep (not gameplay proof)
Date: 2026-12-22 19:41-19:42 CST owner verdicts. Status: BLOCKED on execution approval (below). No fixes claimed, no new clean %.

## Owner verdicts recorded (as relayed; second name uncertain)
1. 19:41 CST: Burger and a second name transcribed "ammonia" (UNCERTAIN — do not guess; fix ALL affected so covered) still have skin-weight / mesh-deformation / topology issues, not looking like source files; fix all their models and attires and any other models with the same issue.
2. 19:41 CST: Purple Rain (purplerain) and Negativo texture issues, textures broken through export; fix any models/attires it is happening to; audit texture export pipeline whole roster, source-exact vs source files. Sheets showed purplerain dark purple cropped low, negativo white/black cropped low — framing defect also to fix in proof renders.
3. 19:42 CST: schematic/2D procedural proof banned as gameplay proof. Rig/texture proof must be actual 3D models in game/arena with animations where gameplay claimed; gate cards only labeled diagnostic.

## Exact approval needed (execution-risk gate)
Fetching origin/main (142bfa40, PR #1993 roster-clean-proof merge) triggered an execution-risk check: checkout code may run code during ordinary processing. Needed, in plain words: owner yes to check out / run code from mhvnsnt/western-heart origin/main in the local clone (~/workspace/wh-wave-dec22/repo), run its gate/render/fix tools, edit models/attires, and land merged main with read-back verification. Until then: no checkout, no gate re-run, no renders, no push. This file is the non-execution prep.

## Verified state before (gate-wave2.json, 83 fighters, parsed as data)
- Clean 19/83 = 22.9%: retsu, pantera, phantom, skull, sakura, purplerain, nightwolf, negativo, yukihyo, mariposa-monarch, pond, tobi, kronos, deathfang, ryuji-rock, buffalo-bill, chordz, gashadokuro, aotsuki. NOTE purplerain/negativo are gate-clean yet texture-broken per owner — current gate does NOT check textures; texture gate must be added (below).
- Crush/stretch 39: bf-aaron-ruben, bf-brutus, bf-cipher, bf-cody, bf-echo, bf-edwin-kennedy, bf-el-toro-de-oro, bf-finxsse, bf-hall-nighter, bf-hollow, bf-jager, bf-kobra, bf-maime, bf-master-sensei, bf-onyx, bf-stan-combs, bf-static, bf-stick-up, bf-tarzanian-devil, bf-titan, bf-triple-xxx, bf-tyneshia, bf-viper, burger, byou, cainelias, charger, chatur, demonio, diablo, dio, docfrank, dorowani, dxmmii-patchwork, koreshi, rave, rin, samura1, thor. Worst (sheet): dio 8.3%, cainelias 7.6%, bf-tarzanian-devil 6.9%, bf-onyx 6.6%, charger 6.0%.
- Ankle twist 41; missing clips 12 (bruno, burger:light, cyborgx, kinpo, megami:walkFwd, menajerii:light, michiko, scimitar, slice, vainabel, waterfall, zen); knee-backward 3 (megami, menajerii, ryusan); handcuff 1 (charger); toes-backward 7.
- Burger: crush 3.4% + 4.4%, missing light; sheet still shows horizontal light pose, cropped. Model: roster/burger/attires/attire1/model-rigged.glb.
- Menajerii (worst leg): ankle 105/71/102°, toes backward, knee backward 44°, missing light. Demonio: crush 2.4%, ankle 50/56°.
- Pantera (standard, untouched): clean, worst crush 0.43%. roster/pantera/attires/leomon/model.glb.

## Texture audit prep (paths from sparse-patterns.txt, plain text)
- purplerain: roster/purplerain/attires/attire1/model-rerig.glb (rerig export — suspect texture drop/re-encode in rerig step).
- negativo: roster/negativo/attires/attire1/source/negativo-a1-refit.glb (refit export — same suspect class).
- Same export classes across roster (audit all): model-rerig (phantom, sakura, skull, samura1), model-rigged-cdn (cainelias, dxmmii, kingtyrant, parvati), model-rigged-textured (miruko, rahkasa, tsuyu-asui), *-cdn / *-tex game models (kai-soul-tex, tou-soul-tex, cyborg-x-cdn, star-house49, torch-tripo-a1), realigned (bf-jager, bf-tarzanian-devil), pelvisfix/noplane/ashlane variants.
- Texture gate to add before any clean claim: per attire GLB — embedded image count/dimensions/format vs source, material baseColorTexture presence per primitive, UV attribute presence/range, texture colorSpace, alpha mode; fail = texture-broken family counted separately. Source-exact: re-export from source files preserving embedded textures, never re-encode/downscale silently.
- Framing fix: proof camera fits model bounding box with margin, front/side/back, full body in frame (purplerain/negativo cropped-low defect); verify feet+head visible every panel.

## Fix plan on approval (generic, Pantera standard, no hand-tooling)
1. Fresh origin/main checkout; read board + AGENT_COMMS at 142bfa40; post lane start + these verdicts.
2. Skin-weight cleanup generic pass on all 39 crush + burger all attires: prune distant/accessory-bone weights, renormalize, cap influences like Pantera; topology/deformation check every animation + every attire.
3. Ankle/knee/toes/handcuff source-exact axis fixes; missing-clip mapping (no substitution for zen/vainabel per board).
4. Texture pipeline audit all 83 + attires with new texture gate; re-export broken from source.
5. 60Hz gate re-run all 83; actual 3D in-arena animated proof video + front/side/back closeup panels (burger, worst crush dio/cainelias, purplerain, negativo, sample fixed), named, eye-checked; gate cards labeled DIAGNOSTIC only.
6. Land merged main, origin/main read-back, 0 owner deletions, sweep staging, board/AGENT_COMMS update with verdicts + name uncertainty.
