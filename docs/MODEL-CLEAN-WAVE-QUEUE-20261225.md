# Western Heart — model clean wave queue — 2026-12-25

— Muse Cape (MODELS lane)

## Denominators (before = after this lane; no fake movement)

| Measure | Count |
|---|---|
| Fighters (Madelyn test rig excluded) | 83 |
| Selectable | 84/84 |
| Model resolves / GLB parses / skinned+UV+weights | 83/83 (PR #2168 registry) |
| Dynamic clean in-engine | **19/83** (prior board, not re-proven) |
| Broken fix-first | 31 |
| Unverified, structurally verified | 49 |
| TANGENT attribute on main | 0/83 |
| Trailing GLB bytes (exporter hygiene) | 18/83 |

**Blocker, exact:** a fresh clone of this repo failed the execution-risk
check again this lane (same as PR #2161/#2168). No repo code was run,
no GLB loaded/rendered/edited from a checkout, no in-engine/headed
capture route exists until the owner gives a plain yes to process/run/
render in a clone. This queue is the executable order for that wave;
nothing below is claimed fixed, baked, or clean.

Laws held: approved masters only; bake approved/fixed only; Rin newest
baked base (PR #2141 merged) + exact RIN Mouth Slime (PR #2113) +
locked Tekken aura (PR #2100) never regressed/hand-tooled; runtime
ooze/aura unbaked; seam-aware MikkTSpace tangents; meshoptimizer LOD
under quality floor; merge green-only.

## Wave order (highest impact first)

### 1. Deep-refit recapture specs — fix done, headed proof owed (9)
Demonio, Diablo, Dio, Michiko, Slice, DocFrank, Charger, Dorowani,
Deathfang (PR #2038 refits). Per fighter: headed in-engine stance +
walk + signature move, same-pose before/after, feet grounded, no
helper-weight drift, owner eye verdict. Slice additionally: owner call
float vs requantize. Demonio additionally: devil form/trigger owner
decision. Charger/Deathfang clip bytes still 0 (SF6 Blanka / Iori,
owned-copy decode) — recapture stance only, do not fake moves.

### 2. Spec-only deep-refit (2)
Phantom (Yoshimitsu primary), Rave — PR #2010 spec only, no refit GLB.
Refit from approved master, then step-1 recapture. No bake before verdict.

### 3. Named single defects
- **Scimitar hand:** right-hand twist fix PR #2028 + Shaheen bank
  PR #2035; owed same-pose recapture + owner verdict.
- **Megami:** newer rig sits in physics-playground-pwa draft; owed afro
  merge, skin the unskinned lashes, hide straight hair/goggles, CDN
  pack. Main GLB: 469 joints, 41 images, 0 animations — do not bake.
- **Zui pinky:** not in PR #2168 registry defect field; headed finger
  check owed before any edit. Zui tangent already baked (PR #2141
  line) — verify baked tangent is what main assets serve; registry
  still reads TANGENT absent on `roster/zui/attires/attire1/model-rigged.glb`.
- **Burger:** Kusaregedo retarget onto Burger body (Demon form);
  bridge mesh rejected, stays rejected.
- **Star:** Christie sole, bank 12/20, 8 clip slots bytes not held,
  row-level rebuild owed.
- **Clip bytes 0:** Kronos (Zangief/Golem SF6), Koreshi (Kakashi
  Storm), Charger, Deathfang — owned-copy decode only, no fallback.
- **Recapture-only broken:** Skull, Kinpo, Waterfall, Thor, Chatur,
  Pond, Ryusan, Tobi, Menajerii, Vainabel (eye proof), Chordz,
  Gashadokuro, Aotsuki.

### 4. Soul bodies — Sha / Jin / Byou status (audited on main tree)
- **Byou:** model held `roster/byou/attires/attire1/model.glb`
  (25.9 MB, 79 joints, skinned/UV/weights), category unverified —
  dynamic-clean recapture + verdict owed. Not clean yet.
- **Sha / Jin:** no roster GLB on main tree. Jin exists only as
  customization parts/reskin + T-pose refs; soul-tex GLBs on main are
  Kai/Tou. Soul-body status = **not held as selectable model**;
  needs owner source/approval before any build — do not hand-tool.
- **Zen** soul-body forms (spirit/tentacle/oversoul): recapture owed.

### 5. Tangent queue (MikkTSpace, seam-aware, approved/fixed only)
0/83 on main. Order: (a) Rin approved base — verify, bake only if
owner-approved version; (b) Zui — reconcile PR #2141 baked tangent
into served asset; (c) dynamic-clean 19 after verdict; (d) broken 31
only after fix+verdict; (e) unverified 49 only after clean verdict.
Never tangent-bake an unapproved model.

### 6. LOD queue (meshoptimizer/gltfpack, quality floor)
After tangents per fighter. Existing `gltfpack-budget` workflow is the
budget gate. LOD0 = approved master untouched; simplified LODs must
pass silhouette/UV-seam/weight checks + headed screenshot diff.
Largest first: Zui 31.7 MB, Zen 29.2 MB, Byou 25.9 MB, Scimitar
23.2 MB, Michiko 21.8 MB.

### 7. Exporter hygiene
18/83 trailing bytes (Demonio, Phantom, Skull, Sakura, Waterfall,
Burger, Torch, Bruno, Negativo, Yukihyo, Slice, Charger, Dorowani,
Ryuji-Rock, Koreshi, Buffalo-Bill, Vainabel, Chordz): strip on next
approved re-export only, never as a standalone unapproved bake.

## Gate for every fighter leaving this queue
Headed in-engine capture (stance/walk/signature) + structural parse +
owner eye verdict in Western Heart side chat. Gate PASS ≠ approval.
Dynamic clean moves 19/83 only on that proof, fighter by fighter.

## Owed
- Owner plain yes: process/run/render repo in a clone (unblocks all).
- Owner verdicts: Scimitar hand, Slice requantize, Demonio trigger,
  Sha/Jin soul-body source, Megami draft promotion.
- Installs/decodes: owned SF6/Storm clip bytes (Charger, Kronos,
  Koreshi, Deathfang, Star 8 slots).

— Muse Cape
