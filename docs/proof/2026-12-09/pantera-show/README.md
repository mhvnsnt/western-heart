# Pantera STEP6 — King T7 round intros, win poses and card photo (2026-12-09)

Branch `feat/t7-pantera-show-20261209`. Pantera = King T7. What changed:

- **Clips.** `tools/anim/t7_show_bank.py` copies King T7's own show motions out of the graph-bake cache. That cache is the same
  0x64 → 0xC8 conversion through the game's own sampler as every other `t7_king` clip, and the frames are left untouched. The
  copies go into `game/assets/anim/t3/t7_king/show_kg_*.json` with `"anim_set": "SHOW"`:
  - kg_s00..kg_s04 are the round intros (kinrotsm 1131..1135).
  - kg_w00 / kg_w01 are the win poses (1136 / 1137).
- **Gate.** The anim gate still rejects them in FIGHT. `createT3ShowActions` turns them into INTRO_OUTRO actions only through the
  new crossover.json `show_to_fight` slots `intro_t7` / `win_t7`. Only the `t7_king` bank fetches them.
- **Play.**
  - Round 1: `game.js _startRound` calls `playIntroPose()` on both fighters, which picks a random variant the way T7 does. FIGHT! waits for
    the longest intro, and the show clip ends at FIGHT!.
  - Round wins: the victory state plays kg_w00 or kg_w01 once and holds the last frame.
  - Root travel: the retarget keeps only hip height, so the clip's own horizontal root path is applied to the body's visual offset
    (`fighter.lean`). The intro ends exactly on the spawn point and the win pose starts where the fighter stands.
  - Automated browsers (navigator.webdriver) skip the intro unless `window.__whSkipIntroPoses = false`, so every CI harness keeps its timing.
- **Card photo.** This is Pantera's own model (pantera-leoman), held on the last frame of kg_w00 and rendered by the game's renderer.
  - Only the fighter and the scene's lights are visible, so no lighting, colour or material change.
  - It is rendered twice, on a black and on a white clear colour, which gives an exact alpha matte (`tools/promo-capture/throw-pose/card_matte.py`).
  - The T7 CharacterSelect textures contain no King portrait usable as Pantera, so they were only a layout reference (head-and-shoulders,
    three-quarter). No T7 texture is shipped.
  - Installed as `game/assets/portraits/pantera.png` (320) and `game/ui-wh/portraits/pantera_bust.png` (512). The portraits
    manifest entry is updated, and `test/portraits.test.mjs` passes.

## Results (`results.json`)

All 7 clips reach their last T7 frame. WH body vs King T7 FK is measured per frame with a height-scaled yaw + translation fit:

| clip | frames | worst joint after crossfade | mean | travel WH / T7 (m) |
|---|---|---|---|---|
| kg_s00 | 150 | 0.140 m | 0.071 m | 0.88 / 1.04 |
| kg_s01 | 171 | 0.142 m | 0.068 m | 0.10 / 0.11 |
| kg_s02 | 191 | 0.146 m | 0.067 m | 0.14 / 0.16 |
| kg_s03 | 369 | 0.142 m | 0.068 m | 7.36 / 8.63 (walks in from off-camera) |
| kg_s04 | 171 | 0.142 m | 0.068 m | 0.10 / 0.11 |
| kg_w00 | 150 | 0.153 m | 0.069 m | 0.40 / 0.47 |
| kg_w01 | 204 | 0.140 m | 0.069 m | 0.00 / 0.00 |

- The WH / T7 travel ratio is 0.85 on every clip. That is Pantera's hip scale.
- The larger first-frame values (up to 0.39 m) come from the 0.05 s / 0.15 s crossfade out of the stance.
- The steady 0.14 m residual is rig proportion: WH plays the T7 rotations on its own bone lengths. Full-body pose matching is STEP7.
- kg_s01 and kg_s04 are byte-identical in King T7 itself. Both are kept, as T7 ships them.

Round flow (`round-flow.json`, the game's own _startRound with intros on):

- At +1.3 s and up to 0.3 s before the intro ends, the round is still 'intro'.
- At 0.4 s after the intro it is 'fight', and the show clip has been cleared.
- Round 2 plays no intro and opens at 1.1 s as before.

## Files

- `show-sheet.jpg` — 6 frames of every clip, live game.
- `intros/pantera-kg_s00-t7-vs-wh.mp4`
- `intros/pantera-kg_s01-t7-vs-wh.mp4`
- `intros/pantera-kg_s02-t7-vs-wh.mp4`
- `intros/pantera-kg_s03-t7-vs-wh.mp4`
- `intros/pantera-kg_s04-t7-vs-wh.mp4`
- `wins/pantera-kg_w00-t7-vs-wh.mp4`
- `wins/pantera-kg_w01-t7-vs-wh.mp4`

Each MP4 is left: King T7 FK (orange) with WH joints dashed; right: WH live side camera at the same virtual frame.

- `stills/` — first and last frame of every clip.
- `metrics/` — per-frame, per-joint errors and harness logs.
- `card/pantera-card-320.png`, `card/pantera-card-512.png`, `card/pantera-card-on-blue.jpg` — matte check.
- `card/render-black-512.jpg`, `card/render-white-512.jpg`, `card/render.json`
- `SHA256SUMS`

Harness:

- `tools/promo-capture/pantera-show-probe.mjs` (SHOW=intro:i | win:i)
- `tools/promo-capture/pantera-round-probe.mjs`
- `tools/promo-capture/pantera-card-probe.mjs`
- `tools/promo-capture/throw-pose/make_show_video.py`
- `test/t7-show-clips.test.mjs`

Grab holds: Pantera's throw attempt / hold clips (ThrmvLB2_00, ThrmvRB2_00, ThrmvBB2_L0/R0, Thrmv_B1_00) already play from the T7
throw pairs (#1903 / #1906). This PR does not change them.
