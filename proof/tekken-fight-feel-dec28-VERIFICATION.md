# Verification — Tekken fight-feel Dec 28

PARTIAL: unit proof only. No in-engine video/panel this pass — fresh
checkout execution-risk flagged; audit/edit via GitHub API + fetched
file text, no repo code executed locally, no procedural substitute
presented as footage. Owner eye / device playtest owed.

## Test output (local, new module + wiring text assertions)

```
tekken-fight-feel-dec28 PASS {
  systems: 21,
  lateral: [ 0.75, 1.05, 1.65 ],
  koSlowmo: { scale: 0.22, duration: 0.85 }
}
```

`node --check` parse-clean: tekken-fight-feel.js, game.js, fighter.js
(parse only, not executed). Full game-unit-tests run in CI on the PR.

## Covered

- Tracking: linear whiffs sidestep (dz 0.9), tracking catches, homing
  catches both sides, weak-side tracking whiffs only to weak side.
- Pushback: block = knock/2, authored pushback override, wall
  transfer conserves spacing, attacker takes refused share.
- Tech/wakeup: stick table stand/back/side rolls, roll invuln,
  rising-kick press mapping, all 5 options exist.
- KO slow-mo: 0.22x for 0.85s, scale function on/off.
- Whiff: recovery frames, punish window (i12 yes / i31 no vs -30).
- Denominator: 21/21 named systems present.
- Wiring anchors in game.js/fighter.js + regression anchors
  (stunFromAdvantage, wall splat, throw break, reactionFor, block spark).

— Muse Fringe
