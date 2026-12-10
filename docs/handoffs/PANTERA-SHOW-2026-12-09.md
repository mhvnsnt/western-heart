# Pantera STEP6: King T7 round intros, win poses, card photo (2026-12-09)

Branch `feat/t7-pantera-show-20261209`. Proof: `docs/proof/2026-12-09/pantera-show/README.md`.

## What ships

- **Clips.** `game/assets/anim/t3/t7_king/show_kg_s00..s04.json` are the intros and `show_kg_w00/w01.json` are the win poses. They are King T7
  kinrotsm 1131..1137, copied frame for frame by `tools/anim/t7_show_bank.py` from the graph-bake cache. All are `anim_set: SHOW`.
- **Code.**
  - `t3anims.js`: `T7_SHOW_CLIPS` (t7_king only) is loaded with the bank as clips `show:<kind>:<i>`. `createT3ShowActions` gates them
    through INTRO_OUTRO.
  - `crossover.json` / `anim-gate.js` DEFAULT: new `show_to_fight` slots `intro_t7` and `win_t7`.
  - `fighter.js`: `playIntroPose`, `_startShow`, `_clearShow`, `endShow` and `_applyShowRoot`. The idle case plays the intro and the victory
    case plays the win. Each plays once and holds its last frame.
  - `game.js _startRound`: round 1 only, FIGHT! is delayed to the longest intro, and the show clip ends at FIGHT!.
- **Root travel.** The clip's own root_t (x = forward, z = left) is applied to `fighter.lean.position`, scaled by hipScale x model/root
  scale. The intro is anchored at its last frame and the win at its first.
- **Harness.** navigator.webdriver skips intros unless `window.__whSkipIntroPoses === false`.
- **Card.** `game/assets/portraits/pantera.png` (320) and `game/ui-wh/portraits/pantera_bust.png` (512) show Pantera's model in the kg_w00 last frame.
  It was rendered by the game (`tools/promo-capture/pantera-card-probe.mjs`) and black/white matted (`tools/promo-capture/throw-pose/card_matte.py`), with no lighting or colour change. The portraits manifest is updated.

## Open

- Pose residual is about 0.14 m worst joint, which is rig proportion. Full-body pose matching on strikes, strings and stances is STEP7, and the show clips could take the same solver afterwards.
- kg_s01 equals kg_s04 in T7 data.
- The intro camera is the normal fight camera. T7's cinematic intro cameras are not decoded.
- Grab holds are the throw attempt clips, already T7 (#1903 / #1906).
