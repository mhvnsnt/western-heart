# Owner verdict + knockdown/getup/movement audit — 2026-12-22

**Owner verdict Dec 22 18:46 CST (verbatim as relayed):** "approves
match smoother/better rigs/animations better. Still all
animations/moves attached, arena better, quality upgraded, industry
engines hooked, pull T7/8+others higher quality more
animations/situations cleaner/smoother, knockdowns/movements
glitchy/buggy wrong animation some places lot room improve."

## Audit vs source (fighter.js receiveHit/_tickState/_animate)

Wrong places found and fixed in `game/js/knockdown-select.js`
(pure selector, fighter.js consumes it; Pantera throws untouched):

1. `move.knockdown` only knocked down on counter hit — normal
   knockdown moves played hitstun. Now knockdown flag knocks down
   on any landed hit.
2. Every knockdown got launch pop vy 4.6 + 'launch' clip — grounded
   sweeps floated. Now sweep vy 1.2, knockdown vy 2.6, clip 'ko';
   launcher/grab unchanged (vy 4.6/5.2, clip 'launch').
3. Knockdown exit snapped to idle in one frame. Now `getup` state
   0.35 s, lean eased to neutral, clip getup-slot-or-stance, ground
   stance (FUFT/FDFA order exact as before) set at getup start.
4. Walk/idle flicker at single 0.4 m/s threshold. Now hysteresis
   enter 0.4 / leave 0.25, facing-relative walkFwd/walkBack.

Proof: `test/knockdown-select.test.mjs` 5/5, 60 Hz audit video
`proof/knockdown-audit-dec22/` (schematic, labelled not game render;
full checkout capture not runnable this lane — sparse clone failed
runtime execution-risk check, API landing + CI gate as prior lanes).

Still owed (owner words, not claimed done): all animations/moves
attached, arena better, quality upgraded, industry engines hooked,
T7/T8+others higher-quality pulls, more animations/situations,
cleaner/smoother everywhere. No board % moves this lane.
