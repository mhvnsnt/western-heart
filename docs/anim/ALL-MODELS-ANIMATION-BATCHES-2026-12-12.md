# Western Heart — all-models animation batches

Date: 2026-12-12. Repo: `mhvnsnt/western-heart`.
Measured main and live build: `cdba95f0b635e7bf4334149f9dbfd9baaffc8d17`
(live manifest built 2026-12-10; 2,700 files; 1,064,568,236 bytes).

## Standing standard

Every model and character gets animations, attacks, targeting, and mapping
working. Work is done in batches grouped by shared source or shared flaw.
Already-decoded/extracted parts and existing standard tools come first; no
homebrew or scratch rebuild where a part exists. Retargeting rebuilds joints
down the chain with the model's own bone lengths and measures gap/stretch at
0.0. Proof is a moving, textured, bright, full-body MP4 with attacks landing.
Numbers are named by row. Landing in the repo is part of every batch; nothing
finished stays only on local disc.

## Numbers by row

| Row | Count |
| --- | ---: |
| Models total (roster entries) | 85 |
| Selectable today | 82 |
| Animated clean, strict measured definition | 53/85 |
| Attacks mapped, strict measured definition | 41/85 |
| Targeting wired, measurable definition | 80/85 |
| Animation bank bound | 79/85 |
| Moveset file present | 84/85 |
| Moveset actually loads today | 58/85 |

Definitions and per-fighter evidence are in
`docs/anim/all-models-inventory-2026-12-12.md` and its JSON twin. These are
measured code/data rows, not a claim that every animation has been watched
clean in play.

## Batch order

### Batch 1 — Brutal Fist Urban Reign donor binding

Scope: **25 `bf-*` fighters donor-bound + Bannon bank-fixed**. Never report
this as 26/26 donor-bound.

Shared flaw, in order:

1. The 25 live `bf-*` moveset entries sit outside `fighters{}` in
   `game/assets/movesets/index.json`, so the loader returns null and their
   275 moves never load.
2. Runtime move construction drops `anim_ref`/`donor`.
3. Attack clip selection has no Urban Reign tier.
4. Per-donor Urban Reign packs are not yet in game assets. The three general
   pools are anonymous and must not be bound by clip name; donor pack identity
   must be pinned to its `pmotNNN.ppk` bank.
5. Bannon has no bound bank today. Fix his bank/index state in Batch 1; donor
   binding for Bannon waits for Jay's call on his moveset.

Planned landing order:

1. Claim `game/js/fighter.js`, `game/js/t3anims.js`,
   `game/assets/movesets/index.json`, and `game/assets/anim/ur-charNNN/` on
   `BOARD.md`.
2. Bake only the 275 referenced donor clips with the repo's existing Urban
   Reign tools into 25 inert per-donor packs. Gate on Titan first, then bake
   the rest. Coordinate Maime proof with open PR #1893 and record which rig
   was proven.
3. Fix the moveset index so the 25 files load.
4. Add the Urban Reign attack tier through the existing pack decode/retarget
   path; no second player and no new retarget math.
5. Add data/tier/fallback/stretch tests.
6. Capture in-game phone-size proof where the game is at; deliver short
   H.264 MP4 cuts and land proof records/handoff with the batch.

Open rows after Batch 1 must stay named: Brutal Fist stance, locomotion, and
reactions remain T3-proxy until donor state clips are mined and proven;
throw-like slots remain strikes until receiver data exists; Bannon donor
binding remains Jay's call.

### Batch 2 — T7 roster wiring from baked data

Use the generic T7 fighter wire tool already on main and the baked-but-not-
wired T7 roster data, in WH-STATE order. Each fighter closes animation,
attack, targeting, and mapping rows separately and is proven moving before
the next shared group is counted.

### Batch 3 — Brutal Fist state motion

Mine stance, locomotion, block, hit, and KO clips from the same donor banks
and shared pool only where assignment evidence exists. Anonymous clips are
not guessed into a fighter.

### Later shared-flaw batches

- 15 fighters whose movesets load but contain null `anim_ref` rows.
- 6 no-bank fighters, split by reason; Zen remains held for Jay's button-map
  call and is not pre-empted.
- 3 not-selectable fighters, split by material/model-pending reason.
- Proxy moveset rows outside Brutal Fist, grouped by source.
- Shared T3 archetype-bank fighters, replaced only where decoded own-source
  data exists; T3 remains logged fallback where no better source exists.

## Cross-check

No open lane duplicates Batch 1. The only open PRs touching its three core
files are old October lanes #713, #714, and #970; salvage slices only, never
wholesale merge. PR #1893 (Maime model) must be sequenced with Batch 1 proof.
PR #1851 is superseded by December main. PR #1090 remains held for Jay.

## Landing status for local piles

- `western-heart-audit`: named docs slices land with this batch record;
  proof webms/PNG bulk does not land whole. Eight teardown docs are already
  on main and are not re-landed.
- `western-heart-deploy`: deploy system is already in repo; four deploy
  reports land as a small docs slice. The old clone/git packs never land.
- `cap-work`: shippable packed outputs already landed in PRs #1745/#1746;
  plain/intermediate GLBs and vendor build do not land whole.
- `urban-reign-redux/decoded`: Urban Reign knowledge/tools are substantially
  in repo. The 51.6 MB runtime ELF, Redux moveset set as a second truth, and
  editor source tree do not land whole without a separate explicit decision
  and per-file diff. Batch 1 does not need them.

Local copies come off disc only after the repo copy is read back and hash
verified. Only copies are never deleted.

## Current blocker to executing Batch 1 code/proof

A fresh current-main checkout and `agent_comms.md` were quarantined by
execution-risk security notices. Text/API inventory and docs landing can
continue, but editing, building, testing, importing, or running that checkout
content needs Jay's explicit go-ahead after being told processing it can run
code. Until then Batch 1 code/data/proof is **not executed and not claimed**.
The exact implementation route is in
`docs/anim/BATCH1-BF-UR-ARCHITECTURE-2026-12-12.md`.
