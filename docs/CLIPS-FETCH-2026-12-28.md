# Western Heart — clips fetch audit — 2026-12-28

Signed Muse Fringe. Owner order Dec 28: get all clips/missing stuff,
mod communities already decoded/decrypted, no held-zero excuses.
Scope stays Western Heart: relevant WWE 2K26 only, Tekken
style/inputs unchanged, weapons core stage-based.

## What actually moved

The Dec 27 line "WWE 2K26 interaction clips held 0" was wrong as a
blanket statement. Owner Bannon-game bank already holds **5,277
decoded 2K26 clips** of 11,372 cataloged rows (animit-coverage),
13 in-hand MotionArea banks, 453 decoded clip files on disk.
Relevant weapon/table/ladder/climb/pickup/setup rows audited:
**183** — **13 verified in hand** (motions 154/155 rope climb,
843 Drag to Table Lean / on Fire, clip hashes in registry),
**56 file-known** (exact MotionArea bank named, 20 banks, bytes
not yet pulled), **114 unlinked** (motion 65535, no clip file
linked in CAM data). Registry:
`game/data/weapons/wwe2k26-interaction-clips-registry.json`,
all 183 rows with status/file/hashes, test-gated.

## Exact still missing, and the lawful route for each

- 56 file-known rows: pull the 20 named MotionArea banks from
  owner staged 2K26 subsets / re-extract bakedfile01/03 `.cak`
  with Aurora Forge free 2-Series CAK Explorer + CLIPS Editor
  (free app/loaders, auroraforge.live; supporter 3-Series
  optional) or CakeTools pack already in owner box-storage.
  Overall 5,890 catalog rows sit in not-extracted banks.
- 114 unlinked rows: no motion/clip link exists in held CAM
  data; resolving them needs the readable PC install archives
  (same Aurora/CakeTools route) to search weapons/climb banks
  directly. Owner 2K26 copy is Xbox (encrypted); no readable
  PC copy held; **no purchase made, money word owed**.
- Tekken 8: frame data 43/43 characters / 6,676 moves held;
  clip/mesh/arena bytes **0/43**. Route: FModel/UModel Tekken 8
  glTF build + retoc (IoStore) + UAssetGUI on a readable owned
  PC install. Xbox Season 2 Ultimate encrypted; Steam copy
  money word owed.
- SF6: frame data 32 characters / 2,442 moves held; clip/mesh
  bytes **0**. Route: RETool/REE.PAK.Tool pak extract +
  fmt_RE_MESH Noesis plugin (meshes/textures/animations) on a
  readable owned PC install; ownership unknown, money word owed.
- Community clip/asset packs and credential shares were **not**
  fetched: legitimate owned-copy + community-tool routes only.

## Tools fetched this pass (source, pinned)

retoc `885a8da` (Tekken 8 IoStore), REE.PAK.Tool `d22c153`
(SF6 pak), fmt_RE_MESH-Noesis-Plugin `7950d27` (SF6
mesh/anim), UAssetGUI `028b33c` (Tekken 8 assets). Source
clones held in lane workspace; not run this pass (execution-risk
check on fetched content), registry records repo/commit/use so
any lane can pull the same pinned tools.

## Board movement

Weapons clips: "held 0" → **13 verified rows / 3 motions in
hand, 56 bank-named, 114 unlinked of 183 relevant**. T8 bytes
stay 0/43, SF6 bytes stay 0, both with named tool routes and
money-word gate. Next: pull 20 named banks, decode 56 rows,
slot verified 154/155/843 clips into climb/table-lean states,
owner eye.

— Muse Fringe
