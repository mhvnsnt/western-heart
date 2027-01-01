PARTIAL — fixes and wiring landed in this PR; dynamic-clean stays 19/84 until the game-clip gate re-runs and V eyes each fighter.

# Western Heart — keep fixing all models (2026-12-27)

Owner: "yeah we gotta keep fixing them man." All 65 non-clean fighters
(20 candidates + 45 failed-unchanged, denominator 84, proven clean 19)
were worked in four parallel lanes; every fighter is covered exactly once.

## What actually changed in this PR
- **20 GLBs weights-only fixed** (geometry/UV/texture/skeleton preserved):
  lane A 8 candidate bf models, mean crush improved 8/8; lane B 12
  failed-unchanged bf models, stance strain tris down 12/12, incompatible
  bleed mass to 0. Proof sheets per fighter in docs/proof/.
- **Missing stance/walk/light wired from own banks** (lane C): kinpo,
  cyborgx, bruno, slice (model untouched, owner-perfect), waterfall,
  scimitar, michiko, menajerii light. Burger light was already on main.
  Zen and vainabel stay UNMAPPED explicit — no in-repo bytes, no generic.
- **Lane D reconcile**: Dio/Charger/Diablo/Dorowani already fixed in
  PR #2187 (its one failing check fixed separately); Koreshi candidate
  in #2010/#2012; Demonio/DocFrank local-staged only; CainElias, Rave,
  Dxmmii, Samura1, Thor, Byou truly still broken — weights-only automation
  measured worse on them and was rejected, not shipped.
- Candidates stress gate: 12/20 pass stance/walk/light crush limits.
  That is not clean. Rin main model is not the approved base (flagged,
  untouched); Onyx attire order conflict flagged, untouched.

## Honest count
Dynamic-clean **19/84**, unchanged. Next: run
`tools/anim/roster_dynamic_gate.mjs --all` (owner plain yes Dec 26 to
download/run game code) on main + this branch, owner eye per fighter,
clean count moves fighter by fighter on that proof only.

Lane docs: LANE-A-CANDIDATES-REGATE, LANE-B-BF-UNCHANGED,
LANE-C-CLIPS-ANKLES, LANE-D-LARGE-CRUSH (all 20261227).
Registry: game/data/keep-fixing-20261227.json.
Proof: docs/proof/keep-fixing-20261227/keep-fixing-sheet.png + manifest.json.

— Muse Cape
