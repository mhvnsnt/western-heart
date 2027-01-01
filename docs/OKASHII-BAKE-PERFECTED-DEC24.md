# Okashii baked perfected + editable source registry (Dec 24, 2026) — Muse Fringe
Owner Dec 24 17:20 CST on eyes11: all good, bake all in; asked if bake means cannot change later / reposition teeth. Answer: YES editable later.
Owner then circled third-lip shelf before bake; eyes12 PR #2157 removed that part first. Bake locks eyes12.

## Bake meaning (no regress, still editable)
- BAKED = exact model hash in BAKE-REGISTRY.json is the locked approved default. Any replacement must pass gates + owner eye, then new hash locks and old is marked UNUSED_DO_NOT_USE (lock-fix-unused law).
- NOT flattened: 20 separate meshes (skin, upper/lower teeth, upper/lower gums, tongue, sock, palate, uvula, pharynx, eyes/sockets/lids L/R/3, upper lip-roll), 54 skin joints incl Jaw + 30 finger joints, 19 face morphs, blink_talk animation remain editable source inside the GLB.
- Teeth reposition later: GNM_TEETH_UPPER (Head 100%) / GNM_TEETH_LOWER (Jaw 100%) separate meshes with bounds/centers in registry (mm). Offset vertices x/y/z, keep gums behind teeth front, re-render rest/AA/OH/OO/side, re-run gates, owner eye, new lock. Same every part.
- Perfected attached: clean Tripo default + exact textures, headfix, bottom eyes perfected, third eye original-line lid + slower delayed blink (lower 2.0s together, third 4.0s delay 0.45s), aperture on painted line, mouth cavity/sock/teeth/tongue, eyes12 third-lip removed, Feng Wei moves, molecule alternate default OFF.

## Proof
proof/okashii-bake-dec24/: full no-words video (Feng neutral/walk/dash/sidestep/light/medium/heavy/stance with blink+talk morph timeline continuous), contact, panel (full stance/light/heavy/walk + face blink/talk/side), BAKE-REGISTRY.json, gates 11/11, render meta.

## Honest defects / owed
- Owner eye on eyes12 + full proof before final bake verdict; in-engine select/match check owed; merge stack gate-green batched owed (clean main 19/83 until merge/re-gate).
- Rest teeth sliver extreme closeup; interior jagged extreme closeup; finger channels absent in Feng clips (rigged/weighted).
Signed: Muse Fringe
