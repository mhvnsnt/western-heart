# Western Heart — weapons + Inferno fielded in match — 2026-12-27

PARTIAL: fielded + in-engine proof in this PR; owner eye + device
playtest still owed before board item 5 counts 100%.

## What landed
- Real held props, no procedural stand-ins: chair / table / ladder /
  thumbtacks pouch / kendo stick / sledgehammer / baseball bat —
  textured source GLBs from Bannon-game
  (`assets/models/2k26/weapons/0004/0005/0011/9431/4112/0102/4029`),
  now `assets/weapons/*.glb` (5.8 MB total, measured verts/bounds
  in PR). Held props attach to the fighter's right-hand bone.
- `js/weapons-inferno-field.js`: pure field state + THREE fielding.
  Tekken 1/2/3/4 only (WEAPON_INPUTS): 1+2 interact/pickup/climb/
  setup/pour, holding 1 swing / 2 overhead / f+1 thrust / 3 toss /
  4 drop, ladder f+3/f+4 dive, table-slam + thumbtack-slam hazards,
  durability/break, thrown-prop physics + hit.
- Inferno specialty arena: `inferno-fire.js` impact-scaled state
  (bigger impact = bigger flame, fed by real HP deltas in the loop)
  driving the merged PR #2232 hybrid GPU fire renderer
  (`inferno-fire-renderer.js`, 6 draw calls) around the arena.
  Burn DoT in the flame zone, hazard KO only through a roaring
  segment (height + heat gates), normal Tekken KO unchanged.
- Game-loop wiring (`js/game.js`): opt-in match types only —
  wrestling rules, Inferno stage, `?weapons=1` / `?inferno=1`.
  Input claim runs before normal Tekken attacks and only claims
  when a prop context exists; per-frame field update after combat
  resolution; announcer slots wired (recorded hard-hit/critical-hit/
  hype/kill-ko today; weapon-pickup/weapon-thumbtacks/weapon-break
  are silent to-record pools in `js/announcer.js`).
- Tekken start/crowd unchanged: no broadcast entrances, crowd
  tekken-minimal (PRESENTATION_SCOPE asserted in test). A normal
  Tekken match loads no props and no fire.

## Proof
- `test/weapons-inferno-field-dec27.test.mjs` PASS: pickup/swing/
  overhead/drop/toss-hit/table setup+slam/tacks pour+slam/ladder
  climb+f+3 dive, impact-scaled flame 0.69 m → 1.05 m on bigger hit.
- `proof/weapons-inferno-field-dec27.mp4` + panel: in-engine
  (real prop GLBs + PR #2232 fire + real fighter model), scripted
  Tekken inputs, HP/heat/flame-height logged per second.

## Still owed (board item 5)
Owner eye on proof, device playtest, Inferno stage select entry +
arena identity art, weapon swing animation clips (held prop rides
hand bone; authored swing clips owed), announcer to-record lines.

— Muse Fringe
