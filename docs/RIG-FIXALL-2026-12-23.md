# Rig fix-all lane — 2026-12-23

Owner verdict Dec 22 23:42 CST: Pantera / Purple Rain / Negativo looking
good = the standard; Charger / Dio / Burger broken all ways; none of the
others looked good. PR #2003 claimed clean 23/83 but was never merged and
the owner's eye contradicted its Burger/Charger/Dio labels — the gate
passed exploded models, so a shape/shard family was added and every
claim below is gate + eye-checked render.

This lane = main + PR #2010 (Fix43 refits, merged in) + PR #2003 fix
wave + Dec 23 fixes. It supersedes #2003 and contains #2010.

## Root causes fixed

- Texture: quantized re-exports store UVs ~16x down compensated by
  `KHR_texture_transform`; the proof renderer dropped the transform.
  Texture gate family added. Result: 0 texture fails / 83.
- Authored rest vs `skeleton.pose()`: pose() shatters armature-
  transformed/quantized rigs. Proof/gate measure at authored rest.
- Perpendicular mesh/skeleton frame (Burger/Charger): quarter-turn
  geometry; Charger additionally needed a half-turn + Left/Right joint
  swap (foot-reach measured: mesh toes opposed skeleton toes, his
  front render was his back). Burger/Charger also axis re-rigged in
  #2010; Burger now gates clean, Charger crush 2.8/2.1% remains.
- Defective skin weights: signature-detected rebuild from core bone
  segments. Defaults tuned by 60 Hz gate A/B (sigma 0.7, power 3):
  Charger crush 3.8/4.7/4.0 -> 2.8/2.1, Burger -> clean, Dio
  6.2/5.4/5.7 -> 4.2/3.4/4.2. Pantera/Purple Rain/Negativo do not
  carry the signature and are untouched; all three gate clean.
- Mirror-broken skeleton (Dio): paired chain mirrored onto the broken
  side, spine zigzag linearized, rest mesh preserved. Dio stance is
  coherent; crush + walk shape width remain (sword/skirt).
- Far prop vertices (Dio's sword) bind rigidly to Hips instead of
  leg segments.
- Missing clips: shared-bank fallback (kinpo/waterfall/scimitar/
  michiko/cyborgx/bruno/slice) and Burger light via shared-bank
  underlay (own t7_bob has no light/medium/heavy). Remaining missing:
  megami walkFwd, menajerii light, vainabel + zen all three (zen
  unmapped by owner decision; vainabel has no shared bank named).
- Burger attires 2-7 are unrigged statues (0 skins) wired as
  playable slots. Runtime nearest-vertex weight transfer from the
  attire-1 donor was built and eye-checked: legs coherent, torso/
  arms slabby (attire proportions differ from donor; mean NN
  0.053-0.067 m). It was removed rather than shipped shattered;
  attires 2-7 still fail loud at the rig gate and need the offline
  axis refit route (#2010 method) — named remaining work, not fixed.

## 60 Hz gate, 83 fighters (stance/walkFwd/light)

Clean **16/83**: buffalo-bill, burger, chordz, gashadokuro, kronos,
mariposa-monarch, negativo, pantera, pond, purplerain, ryuji-rock,
ryusan, sakura, skull, tobi, yukihyo.

Honest comparison: main's 19/83 was measured without the shape/shard
family and before the #2010 refits. Under this stricter gate phantom,
nightwolf, aotsuki, deathfang and retsu fail (crush 2.1-3.3%, retsu
knee-back gate vote — his stance render is coherent, knees forward);
burger and ryusan gained. The clean count did not move up; what moved
is that exploded models can no longer pass.

Families (fighters affected): crush/stretch 51, ankle twist 37,
shape 30 (mostly bf-* wide-stance width vs narrow rest span —
bf-viper eye-check is a coherent wide stance with one small detached
shard; counted as fails, not waived), toes-back 6, knee-back 1
(retsu, gate vote), handcuff 1 (megami), missing clips 4 fighters,
texture 0.

## Still broken, named

- Dio: crush 4.2/3.4/4.2, walk shape 1.17 width/height (sword/skirt).
- Charger: crush 2.8/2.1.
- Megami/menajerii: shape/head + ankle 71-175deg, missing clips.
- Ankle twist 50-67deg on 37 fighters: systematic retarget residual,
  next lane (ankle hinge remap A/B regressed when paired with roll).
- Crush 51 fighters, worst cainelias ~4.5%, bf-onyx ~6.8%.

## Proof

In-arena 3D proof (actual textured models in ring, stance + light,
front + side): `proof/rig-fixall-20261223/` in this PR; video +
contact sheet delivered to the owner with this lane's report.
Tests: `node --test test/roster-rig-fixes.test.mjs` 9/9.
Deletions: none.
