PARTIAL — Dorowani moving proof + full 84 dynamic re-gate measured on actual models; in-engine capture and owner eye verdict still owed, perfected stays 0/84.

# Western Heart lane B — Dorowani moving + 84 re-gate (2026-12-28)

— Muse Cape

Owner V: Dorowani is good enough for now, see him moving, other stuff
later. Lane B only: no cage UI, no model-stack merge order touched
(#2187/#2237/#2238/#2242/#2244 left exactly as they were), Slice/Dio/
Cipher/Deathfang-eye locks and Charger/Diablo baked locks untouched.

## Dorowani moving proof

- Video: `docs/proof/dorowani-moving-20261228/dorowani-moving.mp4`
  (1080x720, 24 fps, 117 frames, 4.875 s, 1,647,525 B,
  sha256 `3a1793f4...eb7e1b`), contact sheet alongside it.
- Model: the PR #2187 stance/card model, exact bytes —
  `roster/dorowani/attires/attire1/source/dorowani-a1-crimson-cheeks-rigged.glb`
  at #2187 head `5fc85acf`, 40,640,684 B, sha256 `848203a7...92cf`
  (matches the #2187 registry). That model is NOT on main yet; this lane
  did not copy it in, so the proof names its source instead of pretending
  main already has it.
- Motion: his own embedded clips — `Stance_T3_Gon_t3_neutral` looped x2
  (46 frames), then `CMU135_04_boxing_r5_delta_retarget` (71 frames).
  Front + side views, full 1,623,202 verts / 1,951,038 tris / 73 joints,
  textured from the GLB's 4096 base-colour map. No decimation, no
  flat-fill, no molecule/point rendering, no burned-in labels.
- Honest label: SOFTWARE proof (three.js skinning + software rasterizer
  in `tools/anim/dorowani_moving_proof.mjs`, 2x supersampled). Not an
  in-engine capture; no game lighting/post. Motion is real measured
  movement, not a still: mean sampled frame diff 2.31, LeftHand travels
  0.29 m in y / 0.32 m in z, RightHand 0.35 m in z, hips bob 0.050 m,
  mesh grounding ymin ~0.000 (stance) / -0.008 m (boxing).
- Gate on Dorowani himself: stance PASSES on both the main model
  (crush 1.46%) and the #2187 model (crush 1.98%, limit 2%). Walk/light
  still FAIL on both — main: walk crush 4.0%, light crush 2.3% + L ankle
  58°; #2187: walk crush 2.2% + L toes-back, light crush 2.0% + L ankle
  59°. So: good enough to watch moving, exactly as V said; not
  dynamic-clean yet. The #2187 model is closer on walk (4.0% -> 2.2%).

## 84 dynamic re-gate — actual models, not the board

Ran `tools/anim/roster_dynamic_gate.mjs` (the game's own animation
path: stance / walkFwd / light sampled at 60 Hz; crush/stretch, holes,
ankle/knee/toe/shin twist, handcuff, facing-vs-velocity, missing clips)
on every fighter's actual default model on main `85a46b16b`, Madelyn
test rig excluded. Every model file was hash-verified against its main
blob before measuring. Full per-fighter JSON:
`docs/proof/roster-regate-20261228/roster-dynamic-gate-60hz.json`;
registry `game/data/roster-regate-actual-20261228.json`; gate test
`game/tests/roster-regate-actual-20261228.test.mjs`; panel `docs/proof/roster-regate-20261228/regate-panel.png` sha256 `a2b0d51bbce55be67404af42dc9fbcbe014228c99651c3eec4c5007be0a4c39f`.

- Measured: **84/84**. Proven dynamic-clean: **20/84**. Failed: **64/84**.
  Perfected: **0/84** (owner eye + in-engine still owed for everyone).
- The Dec 22 clean 19 ALL still pass on today's main models: retsu,
  pantera, phantom, skull, sakura, purplerain, nightwolf, negativo,
  yukihyo, mariposa-monarch, pond, tobi, kronos, deathfang, ryuji-rock,
  buffalo-bill, chordz, gashadokuro, aotsuki.
- The 20th is **Okashii Gyōza**, passing his first dynamic gate
  (crush 0.09% stance/walk/light, no leg fails). That is the number
  moving for a real reason, not board arithmetic.
- The Dec 27 recount's 20 candidates are now resolved by measurement:
  **1 passed (Okashii), 19 failed** — rin, kai, chatur, ryusan, megami,
  bf-brutus, bf-cipher, bf-cody, bf-echo, bf-finxsse, bf-hall-nighter,
  bf-hollow, bf-jager, bf-kobra, bf-maime, bf-onyx, bf-stick-up,
  bf-titan, bf-viper. The "ceiling 39/84" is dead; the real number
  today is 20/84 until fixes land on main and are re-gated.
- Failure families across the 64: ankle twist 38 fighters, crush/stretch
  29, toes-back 9, handcuff 5, knee-back 4, shin twist 2. Missing
  stance/walk/light clips: 20 fighters have at least one missing, 17
  are missing all three (rin, zen, kinpo, waterfall, scimitar, cyborgx,
  michiko, bruno, slice, vainabel, bf-aaron-ruben, bf-brutus, bf-cipher,
  bf-edwin-kennedy, bf-maime, bf-triple-xxx, bf-viper) — no bound bank
  on main for those, measured, not a download gap (moveset index and
  banks were complete and hash-verified).
- Closest to clean (single-family fails): ryusan (only R knee-back 56°
  in light, crush 0.13%), tou / gyou / chatur / baek-master-white /
  bannon / bf-hall-nighter / bf-pablo / bf-wreck-patterson (single ankle
  twist 50-64°, crush already inside limits), bf-static (crush only,
  2.6-2.8% vs 2% limit). Ankle transport is the biggest single unlock.

## Honest limits

- This re-gate measures main only. Fixes sitting in open PRs (rig-six,
  keep-fixing, lane A round 2, models round 3, clean-recount) are not in
  these numbers; when that stack lands in its own order, re-gate again
  before quoting a new number.
- Dynamic-clean is the measured stance/walk/light gate, not owner
  approval and not every move. Deathfang passing here does not undo any
  owner verdict on his hands/eye; Slice/Dio/Cipher locks were not touched
  and Slice still shows missing clips on main because his bank binding
  is not on main — that is a main-state fact, not a lane change.
- Dorowani video is software proof, not in-engine. In-engine capture +
  V's eye on the moving Dorowani remain the open verdict.

— Muse Cape
