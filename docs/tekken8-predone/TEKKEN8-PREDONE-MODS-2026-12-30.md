# Western Heart — Tekken 8 pre-done mods pull — 2026-12-30 [skip netlify]

Owner Dec 30: pull more fully-done Tekken 8 mods decoded/extracted/decrypted
so nothing is scratch; hook appropriately, all characters fix.
Signed **Muse Fringe**.

## Plain result
The whole pre-done toolchain is now pulled, pinned and hashed (15 files,
`SHA256SUMS.txt` in staging `workspace/wh-t8mods-dec30/`), and retoc's Linux
binary is verified running on this VM (`retoc_cli 0.1.5`). What it cannot do
yet: read the game itself. Owner owns Tekken 8 Season 2 Ultimate on Xbox
(encrypted, no PC) — FModel/retoc need a readable owned PC install. That is
a money-word purchase, not bought. No piracy packs, no credential shares, no
AES keys anywhere in this lane or repo.

## Held / missing, exact (denominators)
- Frame data: **43/43 characters, 6,676 moves** held (unchanged by this lane;
  refresh route = tekkendocs/wavu CSVs, data usable with credit).
- Tools/docs/mapping pulled: **13/13 systems** have a named pre-done route
  (registry JSON beside this file): retoc v0.1.5, repak v0.2.3, FModel
  nov-2026 + CUE4Parse 1.2.2.202612, `T8_mapping_01_28_2026.usmap`
  (sha256 `5b0e2f60…`), UAssetGUI/API v1.1.0, MSL+PRP skeleton pair,
  umodel-T8 + glTF-all-weights + Weight_Transfer, Polaris projects
  (peek6/koenji/A5), Item-Prefab customization + Duplicate-IP/CI tools,
  TKDataModLoader v0.802 (tkdata.bin moveset/customization location),
  Niagara ECI hit-effect slot system, soundKit_TK v2.0.3b, frame-data source.
- Skeleton authority staged: `SKT_CH_base_msl.uasset` (917 unique strings —
  ADR muscle/helper/twist + full finger bones) and `SKT_CH_base_prp.uasset`
  (199 strings — proportion/offset bones incl. fingers, BODY_SCALE).
  Community-redistributed with no license stated, so binaries stay in
  staging, **not committed**; registry + re-pull script reproduce them.
- T8 content bytes: **0/7 classes** (meshes, AnimSequence clips, arenas,
  audio, PhysicsAsset joint limits, IK rigs, Niagara effects) — all behind
  the one PC-copy door, all extractable with the tools above, zero scratch.
- Fight list still **0/21**, weapons interactions **0/9**, roster clean
  **20/84**, arenas **0/51**: this lane moves no board percentage; it removes
  "we'd have to build the extractor" from every one of them.

## How each system hooks to WH characters (reskin/fit only)
- Skeleton MSL/PRP = retarget/fit target + bone-name authority for every
  humanoid fighter; helpers/fingers/twists never stripped. Zen spirit form
  and Pantera tail keep their own bones on top.
- Weights via glTF all-weights (PSK 4-weight cap is wrong, per Amaso guide);
  donor mesh only as legacy attire where identity fits, WH body default.
- Customization: CustomizeSet → ItemPrefab → BI/BCI/CI + cloth collision
  (CL_) + dynamic bone (DYB_) + SqueezeBoneAssets anti-clip maps onto WH
  creator slots/attires.
- Hit effects: ECI_ → NiagaraSystem `ns_ef_<code>_*` slot model = WH
  selectable effects; community Cyclone/homing/blue-spark replacements prove
  the FModel+UAssetAPI+retoc route. Actual effects authored/extracted exact,
  never procedural substitutes.
- Style holders (repo ROSTER.md): Rin/Demonio←Jin, Tou←Paul (Gyou Paul only
  if he needs somebody — owner open), Saku Ra←Xiaoyu, Kai←Eddy,
  Jin/Phantom←Yoshimitsu, Retsu/Skull←Bryan, Pantera←King, Diablo←Heihachi,
  Tobi←Hwoarang. Byou←Wang (Tekken 6, not in T8 — T6 kit stays his route).
  Zen is non-Tekken; T8 fit applies only to his humanoid forms.
- PhysicsAsset/IK/joint limits: read exact via UAssetGUI JSON once PC copy
  exists, fitted per character — never hand-invented numbers.

## Next, ranked
1. Owner money word on a readable PC Tekken 8 copy → same-session extraction
   wave: skeletons/PhysicsAssets/AnimSequences/ECI-Niagara/customization
   tables for all 43, hashed into repo manifest.
2. Until then: fit WH rigs to MSL/PRP bone names now (staged skeletons), so
   extraction day is a drop-in, not a re-rig.
3. Re-pull mapping + frame CSVs after each T8 patch; diff, don't re-guess.

— Muse Fringe
