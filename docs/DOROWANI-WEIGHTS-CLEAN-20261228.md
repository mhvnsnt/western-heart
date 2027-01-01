PARTIAL — weights cleaned and moving-proven in software; in-engine capture and owner eye verdict still owed, dynamic-clean/perfected counts unchanged until re-gated on merged main.
# Dorowani skin-weight cleanup — shell, bottom/crotch, tail, other places (2026-12-28)

— Muse Cape

Owner V: moving good, make cleaner; skin weight issues shell,
bottom/crotch, tail, other places; automated computed industry
standard. Base = PR #2187 head `5fc85acf` Dorowani model
(40,640,684 B, sha256 `848203a7...92cf`, the exact model in the
merged moving proof PR #2246). Charger/Diablo/Slice/Dio/
Deathfang-eye locks untouched — none are in this diff.

## What was wrong (measured, mean group weight per region)

- Shell (261,646 gold back verts): head 4.4%, arms 6.8%, legs
  17.7% — nodding dragged the shell 58 mm (p95), one leg flex
  dragged it 123 mm, raising arms 40 mm.
- Tail (33,189 blue back-low verts): legs 25.3%, spine chain
  22.2% — one leg flex dragged the tail 174 mm (p95).
- Bottom/crotch: crotch spine chain 40.4% (spine bend dragged
  crotch 47 mm), bottom spine 13.2%.
- Other places: head weight down to y 0.85, arm weight down to
  y 0.64 on torso/shell sides, leg weight up to y 0.71, low
  shoulder weight on torso, 622,651 verts with 4 influences
  over 1% (blend mush).

## Computed fix (weights/joints only)

Region masks from bind-skinned geometry + base-colour; forbidden
group bleed removed with smooth distance/height falloffs and
redistributed to legitimate bones (shell -> hips/spine chain,
tail -> pelvis with Spine damped, bottom/crotch -> pelvis +
same-side thigh, Spine1/Spine2 removed there); global non-local
kills (head below jaw, arms low, legs high, low shoulders,
opposite-side); prune influences under 1%; sharpen gamma 1.35
(variants measured: analytic targets and Laplacian smoothing
both made clip strain worse and were rejected; gamma 1.35 was
the measured sweet spot). Ground-contact tail/shell tip keeps a
small leg blend by design — stance grounding was tuned to it;
removing it put the tip 10 mm under the floor.

Geometry/UV/normals/indices/textures/skeleton/bind/clips are
byte-identical in the plain GLB (only JOINTS_0/WEIGHTS_0 bytes
changed; bind pose is weight-invariant here, verified).
Ship GLB meshopt encode decode-verified: 1,623,202 verts /
1,951,038 tris / 73 joints / 3 clips, dense weight diff vs
plain mean 0.0014 (8-bit quantization only).
Ship: 40,593,372 B sha256 `f1cb5bb8...6c63`;
plain sha256 `4c569f1c...7a2e0`.

## After (measured)

- Shell: head/arms 0.0%, legs 0.4% total. Head-nod, leg-flex
  and arm-raise shell drag p95: 58/123/40 mm -> 0/0/0 mm.
- Tail: hips 87.0%, legs 4.3% total (ground tip only).
  Spine-bend tail drag 73 -> 16 mm.
- Crotch: hips 83.7%, spine chain 9.6%. Spine-bend crotch
  drag 47 -> 10 mm; bottom drag 45 -> 9 mm.
- Influences over 1%: 4-influence verts 622,651 -> 284,013.
- Clip strain (200k sampled tris, worst of 5 frames/clip):
  boxing p95 1.351 -> 1.333, limb test 0.972 -> 0.942,
  stance 1.196 -> 1.214 (frac>1.5 2.02% -> 2.27%, named
  trade for bleed removal; stance ymin 0 -> +2.7 mm).
- Moving proof: `docs/proof/dorowani-weights-clean-20261228/`
  video 1080x720 24 fps 117 frames (stance x2 + boxing, front
  + side, full geometry textured, no decimation/flat-fill/
  molecule, no burned-in labels), contact sheet + stills +
  metrics.json. Mean sampled frame diff 2.25, stance mesh
  ymin +2.8 mm, boxing ymin -7.4 mm.

Registry `game/data/dorowani-weights-clean-20261228.json`,
gate `game/tests/dorowani-weights-clean-20261228.test.mjs`,
pipeline `tools/dorowani-weights-clean/`.

## Honest limits

- Software proof only, not in-engine; owner eye verdict owed.
- Dynamic-clean stays 20/84 and perfected 0/84 (PR #2246
  re-gate) until this lands on main and is re-gated; Dorowani
  was not dynamic-clean there (walk/light fails) and this lane
  does not claim otherwise.
- PR #2187 still carries the older Dorowani bytes plus the
  other fighters; this PR supersedes only the Dorowani file.
  When #2187 merges, keep this file for Dorowani.

— Muse Cape
