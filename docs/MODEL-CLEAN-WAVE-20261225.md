# Western Heart — Lane B MODELS clean-wave execution queue — 2026-12-25

— Muse Cape

PARTIAL — dynamic clean 19/83 not re-proven; remaining 64/83 named below.

## Exact denominators (unchanged, no fake advance)

| Check | Result |
|---|---|
| Selectable | **84/84** |
| Fighters (Madelyn test rig excluded) | **83** |
| Model resolve / GLB parse / skinned | **83/83** |
| Dynamic clean in-engine | **19/83** (prior board, NOT re-proven this lane) |
| Broken | **31** |
| Unverified, structurally verified | **49/49** |
| Not fully approved (Retsu/Kai) | 2 |
| Approved bake candidate (Rin) | 1 |
| TANGENT on main | **0/83** |
| GLB trailing bytes (1–3 B) | 18/83 |

Approved base: Rin newest baked base `eb17f233`, PR #2141 merged. Zui
tangent baked in PR #2141; main-model tangent denominator stays 0/83
until the wired tangent model lands on main — not rounded up here.
Runtime RIN Mouth Slime + locked Tekken aura stay runtime-only,
unbaked. No hand-tool/procedural substitutes. Bake approved/fixed only.

## What this lane advanced

PR #2168 landed structural verification (83/83) and PR #2174 landed
the wave order. This lane turns that order into the executable
per-fighter queue: `game/data/model-clean-wave-queue.json` carries all
83 fighters with wave, model path/size, structural record, named
defect, next action, bake gate, tangent queue state and trailing-byte
flag. Gate: `game/tests/model-clean-wave-queue.test.mjs` locks the
denominators so a later lane cannot silently inflate clean/bake counts.

| Wave | Count | Work |
|---|---:|---|
| W0 approved base | 1 | Rin: verify `eb17f233` in-engine; runtime ooze/aura unbaked |
| W1 deep-refit recapture | 9 | Demonio, Diablo, Dio, Michiko, Slice, DocFrank, Charger, Dorowani, Deathfang — recapture PR #2038 refits + owner verdict |
| W2 spec-only | 2 | Phantom, Rave — execute spec, recapture, verdict |
| W3 named defect | 8 | Scimitar, Megami, Burger, Star, Kronos, Koreshi, Zen, Chatur — owner call / clip bytes / soul-body first |
| W4 broken recapture | 12 | Remaining broken: recapture + verdict, fix-first |
| W5 not-fully-approved hold | 2 | Retsu, Kai — bake held, recapture + verdict |
| W6 unverified dynamic | 49 | Structural done; dynamic recapture + verdict, bake held |
| **Total** | **83** | Broken 9+2+8+12 = **31** |

Tangent: MikkTSpace bake queue, approved-only, Zui first (already
baked in PR #2141), then Rin on the approved base; no tangent bake on
unapproved/broken models. Trailing bytes 18 (demonio, phantom, skull,
sakura, waterfall, burger, torch, bruno, negativo, yukihyo, slice,
charger, dorowani, ryuji-rock, koreshi, buffalo-bill, vainabel,
chordz): truncate to GLB header length only as part of that fighter's
approved bake/export — re-uploading ~491 MB of unapproved GLBs via API
for 1–3 trailing bytes was rejected as clobber/budget risk with zero
visual change.

## Remaining, exact

Dynamic clean **64/83 owed** (83 − 19 prior-board clean): headed
in-engine stance/move recapture per fighter in wave order + owner eye
verdict each; broken fix-first; bake only after approval. This lane
ran no repo code and cloned nothing, per instruction, so no new
dynamic-clean claim is made. Owner calls still owed: Scimitar hand,
Slice requantize, Demonio devil trigger, Megami afro/lashes/CDN;
clip bytes owed: Charger/Kronos (owned SF6), Koreshi (owned Storm),
Deathfang Iori, Star Christie 8/20 slots.

Proof: `proof/model-clean-wave/panel.png`,
`game/data/model-clean-wave-queue.json`,
`game/tests/model-clean-wave-queue.test.mjs`.

— Muse Cape
