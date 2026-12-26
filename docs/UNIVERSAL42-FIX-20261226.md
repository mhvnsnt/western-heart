# Universal fix — all 42 broken-card fighters (2026-12-26)

Owner direction: universal fix bones/rigs/skeletons/cards, keep same framing and the pose each fighter is already trying to hit cleanly, industry standard, no shortcuts or skipped steps. Dio is the only approved different framing. Slice model owner-perfect bake-locked (card only). Onyx head tilt/positioning keep, Echo/Cipher old cards saved alternate, fix bodies/faces.

## Honest denominator
- Audited 42/42 in five parallel lanes.
- Lane A (Diablo Phantom Retsu Demonio Burger Waterfall Michiko DocFrank): root causes measured — mesh yaw 90° vs skeleton (Burger/Diablo/Waterfall), quantized positions with dequant hidden in IBM (Phantom/Demonio/Michiko/DocFrank), TANGENT 0/8. Staged repaired GLBs verified IBM err ≤3.5e-6, weights/normals clean, grounded. Cards bind-framing proof only; stance recapture + verdict owed. GLBs 37–57MB staged locally, re-quantize-with-dequant gate before landing. **Correction 2026-12-26 (owner): first lane-A sheet was molecule/torn proof and Retsu was the wrong old model — see UNIVERSAL42-CLEAN-SOURCE-20261226.md; clean full-source sheet replaces it.**
- Lane B (Slice Charger Megami Deathfang Dorowani Koreshi Cain Aaron): cards fixed 7/8 at universal 768 framing, Deathfang audit-only pending R4 verdict. Slice model untouched. Koreshi stance slab + Cain leg twist named, not hidden.
- Lane C (Brutus Onyx Rave Cipher Cody Echo Edwin ElToro): 0/8 fixed, 8/8 owed — template pivots 58/58, cmu fallback Rave/Edwin, gate fails 5–18. Old cards exact alternates.
- Lane D (Finxsse HallNighter Hollow Jager Kobra Maime Mariposa MasterSensei): 0/8 fixed, 8/8 owed — template pivots, cmu fallback Hollow/Mariposa/Sensei, Sensei facing +X.
- Lane E (Pablo Stan Static StickUp Tarzanian Titan TripleXXX Tyneshia Viper Wreck): cards fixed 10/10 universal framing, rigs template 58j, finger dead-joints 13–38 each owed hand reweight + in-engine proof.

## Universal pipeline (no step skipped)
1. Audit actual GLB: bind frame, IBM/dequant, facing, pivots vs landmarks, weight mass per joint, tangents/normals/UV.
2. Repair: yaw/dequant bake, landmark pivot refit, IBM recompute, side-gated reweight, MikkTSpace tangents.
3. Own-bank stance only — cmu/generic fallback banned, UNMAPPED explicit.
4. Card recapture same framing/pose, 768, no edge guillotine, old card exact alternate.
5. Dynamic in-engine gate_fails=0 + owner eye verdict, then bake approved only.

Dynamic-clean claimed 0 new. Software proof labelled. Merge green-only.

— Muse Cape
