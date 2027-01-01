# Western Heart Batch 1 architecture — Brutal Fist / Urban Reign donor binding

Date: 2026-12-12. Repo: `mhvnsnt/western-heart`, main read as text at
`cdba95f0b635e7bf4334149f9dbfd9baaffc8d17` (given as current main = live).
No repo code was run, no browser, no merge, no upload/delete.
`~/workspace/agent_comms.md` was not read (quarantined).

**Rate-limit note (honest scope):** GitHub returned HTTP 429 part-way through
the read. Per the hard-stop rule no further GitHub calls were made. Everything
below is from files already fetched at that commit plus the local
`BRUTAL-FIST-PULLIN.md` audit. Not inspected because of the stop, and therefore
not claimed: `game/js/main.js` call sites for `ensureMovesets`, the
`game/assets/models/` listing (street-reign GLBs), internals of
`teardown/urban-reign/tools/ur_bank_convert.py`, and
`game/assets/anim/ur-general-weapon/clips.json` contents. The coordinator
should re-check those four before the PR is opened; none of them can change
the main finding, which is in files fully read.

## Plain answer first

Batch 1 should be the Brutal Fist / Urban Reign binding — but it is
**25 fighters, not 26**, and the first break is not animation at all. It is
loading:

1. The 25 `bf-*` moveset files exist and already name their Urban Reign donor
   clip for every move (`anim_ref: "ur:ur-char001:ur_m041"` and so on).
2. Those files **never load in a fight**. Their entries sit at the top level
   of `game/assets/movesets/index.json`, not under `index.fighters`, and
   `movesets.js` refuses to fetch any id that is not in `index.fighters`.
3. Even if they loaded, nothing in the engine reads an `ur:` anim_ref:
   `fighter.js getRealMove()` drops `anim_ref`/`donor` from the move object,
   and `_attackClipPlan()` has tiers for T7, DW, T3 rows, donors and matches —
   no UR tier.
4. Even with a UR tier, there is **no per-character UR clip pack in the game
   assets to play**. The only UR packs under `game/assets/anim/` are the three
   shared general pools. The donor clips (`pmotNNN` banks) are decoded and
   catalogued, and per the teardown inventory they are embedded in donor GLBs,
   but they are not in the `wh-anim-pack/1` + skeleton form the engine's
   retarget eats. A bake/conversion step is still needed — with the existing
   UR tools, not a new homebrew converter.
5. Bannon is a separate row. His roster moveset is `bannon.json` (27 moves,
   VF Jeffry-based, wired 2026-11-20; the file itself says the `bf-bannon`
   King-proxy stub is retired). He has no `anim_ref` mapping, and
   `bankIdFor('bannon','bannon')` currently returns **null** (no bank at all),
   because `MOVESET_MAP` only has `bf-bannon` and the index has neither
   `bannon` nor `bf-bannon` under `fighters`. Counting him in a "26/26 donor
   bound" claim would be false. He needs an owner call (below), plus the
   null-bank fix either way.

No larger/easier shared batch beats this one (comparison at the end). This
batch touches 25 of 85 roster fighters (29% of the roster row) with one shared
flaw and one shared fix path, and every input it needs already exists decoded
in the repo.

## Numbers by row (do not mix rows)

| Row | Count | Source read |
|---|---|---|
| Roster fighters (`game/js/roster-full.js` entries) | 85 | counted `id:` entries |
| Brutal Fist roster entries | 26 (25 `bf-*` + `bannon`) | roster-full.js lines 391–468 |
| BF moveset files on disk (`game/assets/movesets/bf-*.json`) | 26 (incl. retired `bf-bannon.json`) | movesets dir listing, ~7.7 KB each |
| BF moves per file | 11 | index entries + `bf-titan.json` read in full |
| BF attack moves with a donor clip named | 286 = 26×11 (275 for the 25 live `bf-*`) | `teardown/brutal-fist/donor-map.json` |
| Unique donor clips needed (25 fighters) | 275, 16,175 frames total | donor-map × ur-banks join, computed |
| UR native banks decoded | 31 banks / 1,151 clips / 484 named | `teardown/brutal-fist/ur-banks.json`, counted |
| UR donor banks used by BF | 26 of 31 (25 live + Bannon's ur-char042) | donor-map |
| UR general-pool packs in game assets | 3 packs; normal 342 clips, 30frame 373 clips, weapon ~114 (derived: 829 total per WIRING-INVENTORY − 342 − 373) | clips.json read for two; weapon not read (429) |
| Moveset index fighters | 128 fighters / 54,834 moves; BF entries are **not** among them | index.json read |
| Animation banks registered in `T3_BANKS` | 55 entries (54 unique keys; `law` listed twice) | t3anims.js |
| BF model URLs in `assets.js` | 26 `bf-*` GLBs under `../roster/bf-*/attires/attire1/` | assets.js lines 239–270 |

Staged vs landed: all of the above is **landed on main** at the commit read.
Nothing in this doc is landed yet; this doc is an input to the coordinator PR.

## What already works in current main

- **Roster + models:** 26 BF roster entries with role/title/style, 26 model
  URLs in `assets.js` (jager and tarzanian-devil use realigned GLBs). Per the
  local pull-in audit the BF GLBs are skinned (25× 58 joints Mixamo-named,
  Maime 22 joints, no fingers) with **0 embedded animations** — they animate
  only from external banks. That audit is older than this commit; re-verify
  joint counts in the batch test, do not assume.
- **A working bank pipeline for other fighters:** `fighter.js bankIdFor()` →
  `t3anims.js loadT3Clips()` (skeleton.json + action clips + `rows.pack.json`
  + `hit_frames.json`) → `retargetT3Clips()` onto the model's own rig →
  `createT3Actions()` behind the anim gate. 55 bank entries (T3, T7 generic,
  TTT2) ride this one path. This is the path UR packs must join; do not build
  a second player.
- **Attack clip selection with timing warp:** `_attackClipPlan()` tiers
  (T7 throw → T7 move → step plan → own row → notation → anim → row donor →
  match → generic), strike/throw class guard, and `_applyAttackWarp()`
  placing the clip's hit window on the move's active frames. A UR tier slots
  in beside the T7-move tier, ahead of step plans.
- **Hit detection that follows the playing clip:** swept weapon-limb segment
  vs 14 hurt capsules on live bone positions (`hitbox.js`), plus the range
  fallback. If the UR clip moves the limb, the hitbox follows it — targeting
  needs no new system, only correct limb labels (see risks).
- **BF fighters do animate today, on the wrong data:** `MOVESET_MAP` gives each
  `bf-*` a T3 proxy bank (king×8, bryan×5, jin×4, xiaoyu×4, yoshimitsu×3,
  heihachi×2 across the 26), and `loadRealMovesets()` fills
  `window.WH_MOVESETS[bf-*]` with the aggregate T3 `{light, medium, grab}`
  table. So they fight as T3-proxy fighters, not as themselves. Bannon does
  not even get that: no bank, no aggregate (his id is in neither map).
- **Decoded UR data is deep:** 285 motion banks / 3,357 motions searchable
  (`teardown/urban-reign/BANK-COMPLETION.md`); 31 pmot fighter banks;
  484 own-bank name proofs at maxDev ≤ 0.10 mm; general pools already
  converted to packed banks. The remaining unproven remainder (402 records:
  307 cross-bank, 92 no-bank, 3 borderline) is documented and gated — Batch 1
  must not annotate cross-bank clips as a fighter's own.

## The exact missing links, in order

### Link 1 — BF movesets never load (data shape bug)

`game/assets/movesets/index.json` has `fighters: {128 entries}` and then the
26 `bf-*` entries as **top-level siblings** of `fighters`. But:

- `movesets.js _fetchOne(id)`: `if (_index && _index.fighters &&
  !_index.fighters[id]) return Promise.resolve(null);` — the file is never
  fetched.
- `movesets.js getMovesetInfo(id)` reads only `_movesets[id]` or
  `_index.fighters[id]` — BF info is invisible, so `bankIdFor` falls back to
  `MOVESET_MAP`.
- `MOVESET_IDS` in movesets.js lists the BF ids (with `bannon`, not
  `bf-bannon`), so the intent to load them is recorded; the index shape
  defeats it. Roster ids missing from `index.fighters` are exactly the 26 BF
  entries plus `madelyn` (85 roster − 58 indexed = 27; computed).

Fix in data, not by loosening the loader: move the 25 live `bf-*` entries
under `fighters` with `t3_source` (already present), and add `donor` /
`anim_bank` fields naming the UR donor so `bankIdFor`/preload can see them
without fetching the full file. Add a `bannon` entry for his real moveset.
Keep `bf-bannon` out of `fighters` (retired) or delete its top-level entry —
but do not leave a top-level shape that looks loaded and is not. Add a test
that every roster id with a moveset file is in `index.fighters` (this exact
bug class already bit buffalo-bill, per the movesets.js comment).

### Link 2 — the move object drops the donor reference

`fighter.js getRealMove()` builds the runtime move from the moveset record
and copies `t3row/t3source/animBank/animRow` — but not `anim_ref`, `donor`,
or `donor_move`. The BF records carry all three on every move
(e.g. Titan `1`: `anim_ref "ur:ur-char001:ur_m041"`,
`donor_move "moco_huntingh2"`, `donor_framed false`). Copy `anim_ref` (and
`donor`) through `getRealMove`, exactly as `anim_t3` is copied today.

### Link 3 — no UR tier in attack clip selection

`_attackClipPlan()` never parses `ur:` refs; the only `anim_ref` parsing in
fighter.js is the layer2 `t3:` regex. Add one tier, modelled on the T7-move
tier (which is the proven precedent for "this move's own real clip from
another bank, timed on the move's frames"):

- Parse `^ur:(ur-char\d+):(ur_m\d+)$` from the move's `anim_ref`.
- Resolve against the fighter's **own donor pack only** (the donor named in
  the moveset's `donor`/`anim_set_lock`, e.g. Titan → ur-char001 /
  pmot001.ppk). A ref naming a different donor than the moveset's own is a
  data error: log and fall through, never play another fighter's donor clip.
  This keeps the isolation rule the rest of the engine enforces
  ("never another character's per-move clips").
- Action name `ur:<donor>:<clip>` (namespaced like `row:<bank>:<row>` step
  plans and `t7:<key>`, so it can never collide with a bound-bank action).
- Lazy retarget in `_attackClip()` beside the `t7:`/`dw:` branches, with a
  `_urskip` set on retarget failure so the move falls back to the existing
  tiers instead of retrying every press. Prewarm (`prewarmAttackClips`)
  then covers BF moves for free — 11 notations each, well inside the
  120-notation budget.
- Timing: UR clips have no decoded hit window (no `hit_frames.json`
  equivalent; UR has no frame data — donor-map timing is BF-catalog
  startup/active/recovery, `timingSource: "bf-catalog"`, `donor_framed:
  false`). Use the existing proportional fallback
  (`t0 = D*S/(S+A+R)`) that `_attackClipPlan` already applies when
  `clipHitWindow` returns nothing. Do not invent hit frames. If a later lane
  measures extension peaks per clip (the `clipStrikeProfile` route), timing
  improves without a format change.

### Link 4 — no per-donor UR pack in game assets (bake still needed)

`game/assets/anim/` holds `ur-general-normal` (342 clips, 6,696,775 B pack),
`ur-general-30frame` (373 clips, 11,425,558 B), `ur-general-weapon`
(2,293,348 B pack). **These are the shared anonymous pool, not the donor
banks.** Their clips are also named `ur_m000…`, so binding a BF `anim_ref`
against a general pack by name would play a wrong, anonymous motion that
happens to share an index. That is the single most dangerous shortcut in this
batch; the test suite must pin donor-pack identity (pack `bank` field =
`pmotNNN.ppk`), not clip name alone.

What exists for the donor banks today:

- `teardown/brutal-fist/ur-banks.json` — catalogue of all 31 pmot banks,
  1,151 clips with frames/duration/motdatName. Metadata only, no motion data.
- `teardown/brutal-fist/donor-map.json` — the 286 slot→clip assignments with
  durations and BF timing. Metadata only.
- `game/assets/movesets/ur-charNNN.json` ×31 + `ur-native-index.json` —
  per-donor move records (484 `motdatName` annotations). Not in
  `index.fighters`, not in `MOVESET_IDS` — records, not loaded movesets.
- Per `teardown/urban-reign/WIRING-INVENTORY.md`: native clips `ur_m*` +
  `Idle` embedded in `game/assets/models/street-reign/charNNN.glb` for the
  31 pmot fighters (untextured copies; textured swap still owed), and the
  general pools converted to packed banks. The street-reign GLBs are not
  referenced in `assets.js` (grep: no `street-reign`), and embedded-clip
  handling there only registers Idle/Walk/Run. (GLB listing itself not
  verified — 429.)
- Tools already in repo: `teardown/urban-reign/tools/ur_gyu.py` (bank
  decoder), `ur_bank_convert.py`, `ur_embed.py` / `ur_batch_embed.py`,
  `ur_name_bridge.py`, `ur_gates.py`. The general packs prove the
  gyu → `wh-anim-pack/1` conversion exists; Batch 1 runs that same converter
  on the 25 donor pmot banks. No new converter, no scratch rebuild.

**Bake output shape must match what `loadT3Clips`/`retargetT3Clips` eat**,
which the general packs do not yet: their `skeleton.json` is
`{format:"wh-anim-skel/1", fps:60, bones:["bone_0",…,"bone_36"],
root_bone:"bone_12", mapping:"motion bone b -> GLB node index b (H-index);
local = bind (x) euler-delta (RzRyRx)"}` — no `joints[]` with
name/parent/rest, and bone names are `bone_N`, not canonical
Hips/Spine/LeftArm…. `retargetT3Clips` needs the source hierarchy, rest
positions and canonical names (its `sourceInfo` reads `skel.joints`,
`skel.root_rest_y`). So the bake must emit, per donor:

- `skeleton.json` — `wh-anim-skel/1` with `joints: [{name, parent, rest}]`
  in canonical names, rest positions from the donor rig (the H-index node
  graph is, per WIRING-INVENTORY, proven for bodies at max dev 1.8e-07;
  accessories are the suspect part and are not needed for motion).
- `rows.pack.json` — `wh-anim-pack/1` (`{format, fps, bones, rows}`) so
  `decodePackRow` reads it unchanged; rows keyed by clip index, each record
  carrying `move_row` = clip number and the bank identity.
- `clips.json` — the manifest (name/frames/duration/motdatName), same shape
  as the general packs, plus `bank: "pmotNNN.ppk"` and donor id.

The bone_N → canonical mapping must come from the existing UR decode/embed
tools' own knowledge of the rig, verified per donor (21 motion bones;
which indices are hips/spine/arms/legs is rig data, not something to guess
in this doc). If the tools do not already carry that map, that map is the
one genuinely new data artifact in the batch, and it must be proven the same
way the name bridge was: retarget a known clip, render, compare — not
asserted. Facing: UR banks need the same facing check T3 banks get
(`bankFacing` knee test in t3anims.js, offline twin
`tools/anim/t3_bank_facing.py`); do not assume +Z.

Size: 275 clips / 16,175 frames. At the general packs' measured density
(~290 B/frame) that is **~4.7 MB** total across 25 donor packs (estimate,
labelled as such). Baking only the 275 referenced clips keeps it there;
baking all 31 banks whole (1,151 clips) is a later batch, not this one.
Lazy-load per donor on fighter bind (the `ensureDwMoves`/`ensureT7Moves`
precedent in `_bindT3`), never at boot.

### Link 5 — Bannon

Three facts, one owner call:

- Roster: `bannon`, moveset `bannon`, model `bf-bannon`.
- `bannon.json`: 27 moves, VF Jeffry-based, no `anim_ref`; its own
  `bannon_wiring` note says the bf-bannon stub is retired and no bannon.glb
  model exists in holdings (model gap — but `assets.js` does list a
  `bf-bannon` GLB URL; which is true on disk needs the re-check the 429
  blocked).
- `bankIdFor('bannon','bannon')` → null today: no stance, no walk, no bank
  actions; embedded/procedural fallback only. This is a live bug regardless
  of the donor question.

Options, in order of honesty: (a) Batch 1 fixes Bannon's bank binding to his
T3 proxy (king, per MOVESET_MAP's `bf-bannon` entry — add `bannon: 'king'`)
and his index entry, and leaves his attacks on the VF moveset + T3 bank;
donor binding for Bannon waits for Jay's call on whether his moveset is the
BF 11 or the VF 27. (b) Jay restores `bf-bannon` as the moveset, making it
26/26 donor-bound and retiring the VF set. (c) Mapping UR clips onto the VF
27 by hand — **rejected**: that is guessing assignments no source makes.
Recommendation: (a) now, (b) only on Jay's word. Report the batch as
**25 donor-bound + Bannon bank-fixed**, never "26/26".

## What Batch 1 does not finish (state it in the PR)

- **Stance/locomotion/reactions stay T3-proxy for BF fighters.** The donor
  map covers 11 attack slots per fighter; it names no stance, walk, block,
  hit or KO clip. Those keep coming from the bound T3 bank (king/bryan/…)
  via the existing path. Under the ALL-MODELS standard that row is still
  open for BF; Batch 1 closes the **attacks + mapping** rows and the
  **loading** row. A follow-up can mine each donor bank's unnamed clips
  (1,151 − 484 named) plus the general pool for state clips, with the same
  proof gate — that is Batch 2 material, not a reason to delay Batch 1.
- **Throws are strikes today.** All 286 BF moves are classed
  strike/string/signature, including clinch/suplex/powerbomb/brainbuster
  slots (donor-map clipClass: grapple only 17 of 286; unclassified 159).
  They will play as strikes with a swept limb hitbox: no throw lock, no
  receiver clip, no escape. Reclassing them as grabs without receiver data
  would break connect behaviour; leave class as-is in Batch 1, record the
  throw row as open.
- **Damage/timing provenance stays mixed, labelled:** startup/active/recovery
  from the BF catalog, damage donor-sourced on the WH 100 HP scale
  (`proxy_note` in each bf file), clip durations from UR. Clip duration vs
  move total (S+A+R) ranges 0.40×–9.58× across the 286 (computed) — the warp
  absorbs this, but extreme ratios (e.g. a 3.83 s grapple clip on a 0.40 s
  move) will look sped-up or truncated. Proof video must include the worst
  ratios, and any move whose clip cannot read at its timing gets named in
  the handoff, not silently retimed.

## Risks

- **Rig names / retarget:** BF rigs are Mixamo-named; `canonBoneName` strips
  `mixamorig[:_]` and `analyzeRig` requires 14 core bones — Maime's 22-joint
  rig is the tightest case and must be in the proof set. Retarget standard
  holds: joints rebuilt down the chain with the model's own bone lengths,
  gap/stretch measured 0.0 on the proof. `retargetT3Clips` already rebuilds
  from source hierarchy + target rest pose; the batch test must measure
  stretch on BF rigs specifically, not inherit T3-bank results.
- **Source skeleton truth:** if the bone_N → canonical map or rest positions
  are wrong, every clip folds the same way on all 25 fighters (shared flaw,
  shared fix — but also shared breakage). Gate: one donor (Titan/ur-char001)
  baked, retargeted, rendered in-game and eyeballed before the other 24
  packs are generated. Same for facing (knee test per donor).
- **Name collision:** general-pool `ur_mNNN` vs donor `ur_mNNN` (Link 4).
  Pin pack identity in code and test.
- **Targeting/hitboxes:** hitbox limb comes from the move's `limb` field,
  not from the clip. If a donor clip strikes with the other limb than the
  BF record claims, the swept segment is the wrong arm/leg and hits whiff
  or land invisibly. The range fallback can mask this in casual play, so
  proof must check limb-vs-clip agreement per slot (11 slots × 25 fighters;
  sample every slot on at least 3 fighters, all 11 on Titan + Maime).
  `clipStrikeProfile` (already in t3anims) can measure dominant limb from
  the baked clip — run it in the bake and flag mismatches in the manifest
  instead of discovering them in fights.
- **Attack timing/damage:** see duration-ratio spread above. Damage numbers
  are already in the moveset files; Batch 1 changes no damage. Any balance
  change is a separate, named decision.
- **Load order:** UR pack preload must not block fight start; until a donor
  pack lands, attacks fall through to today's T3 tiers (the T7/DW precedent).
  A BF fighter must never stand in bind pose waiting for a pack.
- **Anim gate:** donor clips are FIGHT set (`"set":"FIGHT"` in bf records);
  baked clips must not carry `anim_set:"SHOW"`, and `createT3Actions`'
  gate check must pass for `ur:` actions. Intro/win remain T3-bank show
  clips; UR demo/cutscene banks (35 demo + 203 tec/demo) stay out.
- **Disk/landing size:** ~4.7 MB of packs (estimate) in small per-donor
  files; land in small batches through the GitHub connection, verify by
  read-back fingerprint, then local copies can come off disk. No shrinking
  or recompressing whole files to save room.

## Exact files/functions to change

Code (all in `mhvnsnt/western-heart`):

1. `game/assets/movesets/index.json` — move 25 `bf-*` entries under
   `fighters`, add `donor`/`anim_bank`; add `bannon` entry; remove or
   clearly retire top-level `bf-bannon`.
2. `game/js/fighter.js`
   - `MOVESET_MAP`: add `bannon: 'king'` (bank fix; keep `bf-bannon` entry
     harmless or remove it — one id, one truth).
   - `getRealMove()`: copy `anim_ref` + `donor` into the runtime move.
   - `_bindT3()`: kick off donor-pack preload for BF fighters
     (ensureDwMoves precedent), fire-and-forget.
   - `_attackClipPlan()`: UR tier after the T7-move tier, before step plans;
     own-donor check; proportional timing.
   - `_attackClip()`: lazy retarget branch for `ur:` names + `_urskip`.
   - `_rootMotionApply()`: decide explicitly — UR clips carry root travel;
     either include `ur:` names in the row/T7 scope guard (with the same
     lateral/backward clamps) or record root motion as UNMAPPED for UR in
     the handoff. Do not leave it accidental. Recommendation: include,
     clamps on, proof-checked, because several donor clips are dash/lunge
     strikes (`hahr_dash_rk` etc.) whose reach is the travel.
3. `game/js/t3anims.js` — donor pack registry + loader reusing
   `decodePackRow`/`jsonToClip`/`retargetT3Clips`/`createT3Actions`
   (e.g. `UR_DONOR_PACKS`, `loadUrDonorPack`, `getUrDonorClips`,
   `urMoveClip`/`urMoveRetarget` mirroring the DW pair). No new player, no
   new retarget math.
4. `game/js/movesets.js` — no loader loosening; optionally a dev warning
   when a top-level index key looks like a fighter entry (the bug shape).
   `MOVESET_IDS` already lists the BF ids.
5. `game/js/roster-full.js` / `game/js/assets.js` — no change needed for
   the 25; Bannon model truth (Link 5) may force an assets.js correction,
   named separately if so.

Data (generated by existing tools, landed as data):

6. `teardown/urban-reign/tools/ur_bank_convert.py` (extend/reuse — read it
   first; the 429 blocked that here) to emit per-donor packs; if it cannot
   emit canonical skeleton joints, that extension is the batch's one tool
   change, kept inside the UR tools folder.
7. New: `game/assets/anim/ur-charNNN/{skeleton.json,clips.json,rows.pack.json}`
   for the 25 live donors (001, 002, 003, 016, 020, 021, 022, 030, 031, 032,
   041, 043, 044, 045, 046, 054, 055, 056, 057, 058, 059, 060, 061, 062, 063).
   Not ur-char042 until Bannon's call. Each pack: only the 11 referenced
   clips, manifest with bank identity, motdatName, frames, measured dominant
   limb, facing result.

Tests (new, beside existing ones; do not run repo code in this audit — the
batch lane runs them):

8. `test/ur-donor-binding.test.mjs` — every `bf-*` roster id is in
   `index.fighters`; every BF move's `anim_ref` parses, names the moveset's
   own donor, and resolves to a clip in that donor's pack manifest; pack
   `bank` identity matches `pmotNNN.ppk` (general-pool collision guard);
   `bankIdFor('bannon','bannon')` is not null.
9. Extend `test/attack-anim.test.mjs` pattern: UR tier wins over
   match/generic for a BF move; wrong-donor ref falls through; retarget
   failure lands in `_urskip` and the move still plays a T3 tier clip.
10. Retarget stretch check for BF rigs (Maime included) in the style of
    `test/chatur-retarget.test.mjs`: gap/stretch 0.0 measured, named per rig.

## Landing paths (landing is part of the batch)

Everything lands cleanly in `mhvnsnt/western-heart`, merged to main, in this
order so main is never broken mid-batch:

1. **Data packs first** (inert until code reads them):
   `game/assets/anim/ur-charNNN/{skeleton.json,clips.json,rows.pack.json}`
   ×25, small batches, read-back fingerprint per file.
2. **Index fix**: `game/assets/movesets/index.json` (this alone makes BF
   movesets load; attacks still play T3 tiers until step 3 — a safe,
   separately provable state).
3. **Code**: `game/js/t3anims.js`, `game/js/fighter.js` (+ movesets.js
   warning if taken).
4. **Tests**: `test/ur-donor-binding.test.mjs` + attack-anim extension.
5. **Proof + handoff** (below), landed in the same PR series, not after:
   - `docs/proof/2026-12-12/bf-ur-donor-binding/` — in-game capture MP4s +
     stills + `PROOF.md` (what was pressed, what played, frame audit).
   - `docs/handoffs/2026-12-12-bf-ur-donor-binding.md` — rows closed/open
     (attacks 275/275 donor-bound for 25 fighters; stance/locomotion still
     T3-proxy; throws still strikes; Bannon state + the owner call owed),
     worst duration-ratio moves by name, limb-mismatch flags, pack sizes and
     fingerprints, what not to duplicate, next batch candidates.
   - This architecture doc, landed as
     `docs/anim/BATCH1-BF-UR-ARCHITECTURE-2026-12-12.md` (coordinator PR
     input; local copy at
     `~/workspace/western-heart-audit/batch1-architecture-2026-12-12.md`).

No Kaggle/Colab/Oracle outsourcing: bake runs with the repo's own UR tools
where the work is, proof renders in-game where it is at. No paid tools.
Blender exporter rule does not trigger (no model re-export in this batch;
if a BF model ever is re-exported, Blender's own glTF exporter, morphs ON,
counts verified — standing rule).

## Test / proof route

1. **Unit/data tests** above (index shape, ref resolution, donor identity,
   tier order, skip fallback, Bannon bank).
2. **One-donor gate:** Titan (ur-char001) pack baked → in-game fight capture:
   stance (T3 king bank, labelled as such), then all 11 inputs, each clip
   visibly the donor motion, hits landing on the swept limb, no bind pose,
   no fold/spaz. Eyeball facing and stretch before baking the other 24.
3. **Batch proof:** in-game MP4 (attached in chat, moving, textured, bright,
   full body) covering: Titan all 11; Maime (22-joint rig) all 11; one
   fighter per T3-proxy bank group (king/bryan/jin/xiaoyu/yoshimitsu/
   heihachi) pressing 1 / 2 / 4 / 1+3 / signature; Bannon fighting on his
   fixed bank. Frame audit: consecutive frames differ, feet grounded except
   where the clip leaves ground, attacks connect at the stated range.
4. **Numbers reported by row** in the handoff: roster 85; BF donor-bound
   attacks 275/275 across 25 fighters; BF stance/locomotion still proxy
   25/25; Bannon bank fixed, donor binding pending owner call; throws-as-
   strikes 286 moves unchanged. No single percentage standing for all rows.

## Why no other batch beats this one

- **Own-slot TTT2 candidates** (`OWN_SLOT_CANDIDATES` minus active
  `OWN_SLOT_BANKS` = zui, kinpo, cyborgx, star, bruno, slice,
  mariposa-monarch, silvertongue — 8 fighters): banks exist and
  `layerOwnSlots` already works, so it is easier, but it is 8 fighters'
  state slots only, and those clips were judged by eye to pitch forward
  badly (walks near-horizontal). Binding them without a re-bake makes the
  game look worse. Smaller and riskier per fighter.
- **T7 generic own-slot expansion:** 17 fighters already active; the
  remaining candidates are the TTT2 set above. No larger clean group is
  waiting.
- **UR general-pool assignment** (829 anonymous motions to 41 proxy
  fighters): bigger on paper, but assignment is runtime-capture-gated per
  WIRING-INVENTORY — the motions are anonymous and per-fighter assignment
  evidence does not exist. Guessing assignments breaks the no-guessing rule.
- **All-31 UR banks bake:** superset of Batch 1's bake; the extra 6 banks
  (004, 005, 042, 070, 071, 072 — 207 clips) have no BF fighter waiting on
  them. Bake them when a fighter needs them; landing unused packs is disc
  and review weight for no playable gain.
- **Index-shape fix alone** (Link 1 without UR binding): 25 fighters'
  movesets load and their 275 BF moves play on T3 match/generic clips.
  That is a real improvement and it is step 2 of this batch — but stopping
  there leaves the donor clips, the whole point of the pull-in, unplayed.
  It is a milestone inside Batch 1, not a rival batch.

Batch 1 is the largest group sharing one flaw (donor named, never loaded,
never played), with every input already decoded in-repo, one existing
pipeline to join, and a proof that fits in one in-game capture session.
