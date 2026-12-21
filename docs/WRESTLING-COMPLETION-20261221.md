# Wrestling completion — owner item 4 — 2026-12-21

Recreated on current main `f1c2661` (PR #1949 merged; announcer
batch PR #1951 `ce2726d` included) via the GitHub API route
(local clone flagged, no checkout run). Item 4 denominator:
**8/8 = 100%** — the 5 named systems already in match
(paired grapples, pin 1-2-3 + kick-out, submission/tap,
rope break, announcer slots 8/8 recorded) plus the three
owed pieces below. Owner device playtest / in-engine visual
verdict remains the owner's and is not claimed here.

## 1. Cover / lock poses (held source, no invented clips)

`game/js/wrestling-systems.js` `WRESTLING_POSES`:

- **Pin cover** geometry is the measured NORMAL-PIN-COVER
  gate from `mhvnsnt/M-Endorphin` `docs/TIRED_PIN_GATE.md`
  (owner correction 2026-12-18): chest separation ≤ 0.40 m
  XZ, pelvis ≤ 0.90 m, defender knee raised ≥ 0.20 m with
  attacker hand ≤ 0.40 m from defender leg/foot (leg hook).
  Named normal-pin branches there: Slapjack, Running Knee
  Strike 6, Rolling Pin.
- **Collar-and-elbow lock** per owner verdict 2026-12-20
  (Bannon grapple lockup is collar-and-elbow, exact from
  2K26/M-Endorphin source pairing): right hand collar
  (neck/shoulder), left hand elbow, chest contact.

Application: attacker enters `wrestlingCover` /
`wrestlingLock` fighter states; `fighter.js` plays the
fighter's OWN held clip slot (`crouchHold` cover, `grab`
lock — never another character's clips) with lean, and the
existing two-bone IK solver places both hands on targets
`game.js` reads from the real defender bones every tick
(leg hook / mat post; collar / elbow). Pose states are
cleared on release so they never leak into neutral.

## 2. Real menu entry (wrestling rules, not flag-only)

- `mainmenu.js`: WRESTLING card in the Versus submenu.
- `menus.js`: WRESTLING button in the classic menu.
- `main.js`: `mode-wrestling` routed to the mode
  controller; wrestling fights route through stage select
  like versus.
- `modes.js`: `MODE_LIST` WRESTLING entry, P1→P2 two-pick
  select, `_beginWrestling` starts one fall
  (`roundsToWin: 1`) with `wrestling: true`,
  `_wrestlingEnd` result screen + `wrestlingWL` record,
  rematch replays the pair in the same arena.
- `?wrestling=1` remains only as a QA flag.

## 3. Ring-out count-out system (announcer pool wired)

`WrestlingMatch.tickRingOut(dt, [p1, p2])`:

- Outside = beyond the ring bounds. On real ring stages
  (`stage.ropes`, No Mercy: mat ±3.64 m, ropes ±3.95 m,
  wall 5.2 m) rope-break line and ring-out line are the
  ropes at ±3.95 m; on non-ring stages the wall is the
  rope line and the outer 0.6 m strip is outside.
- Referee counts 1..10, one per second, per fighter;
  HUD note each count (`OUTSIDE THE RING — P2 COUNT: n/10`).
- Re-entering resets that fighter's count (HUD note).
- Both outside: both counted; both at 10 on the same tick
  is a double count-out draw.
- Count pauses while a pin/submission is active.
- At 10 the recorded **count-out announcer pool** fires
  (owner 14:18 CST batch, PR #1951), banner `COUNT OUT!`
  (never a fake K.O.), inside fighter wins the fall.

## Proof

- `proof/wrestling-completion-20261221.mp4` — 15.8 s,
  1280×720, sha256 `8629b4280303534f160cc7b936b59079dd5e6f4f0cad84c35dbc8f7fb6073e58`.
  Landed as `.mp4.b64` + `.sha256` (GitHub API push route
  is UTF-8 text only; rebuild: `base64 -d` the `.b64`).
  Honest label: systems proof render (menu entry, cover
  pose + pin count, collar-elbow lock, ring-out count
  1..10, COUNT OUT finish), eye-checked frame sheet —
  NOT an in-engine capture, because the local checkout
  route was flagged and this lane ran API-only. In-engine
  visual verdict is the owner's device playtest.
- Tests: `test/wrestling-systems.test.mjs` (count-out
  1..10, reset/re-entry, double count-out, pause during
  pin, inside never counted, pose geometry) and
  `test/wrestling-completion.test.mjs` (menu/mode/pose/
  count-out wiring + recorded pool). Run in CI
  game-unit-tests; authored module also run locally in
  isolation before landing.
- Deletions: none.
