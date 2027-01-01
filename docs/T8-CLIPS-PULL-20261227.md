# Tekken 8 clips pull — denominator and routes (2026-12-27)

— Muse Cape

## Direct answer

All Tekken 8 clips are **not pulled yet**. Clip bytes held: **0/43
characters, 0 clips**. Searched again 2026-12-27: the community has
maintained tools and modified moveset mods, not a complete vanilla clip
pack to download. Every real extraction route needs a readable owned PC
install. V's copy is Xbox, and console storage is encrypted/not readable
as an extract source. That one PC install is the unlock; everything else
below is ready to run in one batch the day it lands.

## Denominator (counted in repo, 2026-12-27)

- Tekken 8 roster: **43 characters**
- Frame/move rows held (wavu CC0, `docs/t7t8-reference/frame-data-t8-full/`):
  **6,676 rows / 43 chars**, plus generic 48 rows (44 files)
- Compiled table `game/data/t8_frame_tables.json`: 41 chars / 6,411 rows —
  missing Miary Zo (122) and Roger Jr. (131) from the compiled table;
  the per-character files hold both. Named discrepancy, fix is a rebuild.
- Community moveset exports named: 7 (King, Bryan, Jin, Heihachi, Shaheen,
  Yoshimitsu, Asuka) + Screw Combos pack 24 chars; WH clip-maps 8 fighters
- **Clip bytes held: 0** — fight, stance, intro/outro, rage/heat, face/hand,
  camera, reactions. Meshes/rigs/arenas/facial/voice also 0.
- Intake slots wired: 43 chars × 8 categories = **344**
  (stance-locomotion, attacks, throws, reactions, intro-outro, rage-heat,
  face-hand, camera)
- Free Tekken 8-only bases waiting on these clips: Azucena 149 rows,
  Clive 122, Reina 150, Victor 122, Miary Zo 122 = **665 rows, clips 0**

Per-character rows and status: `game/data/t8-clips-pull-20261227.json`.
Gate: `game/tests/t8-clips-pull.test.mjs` fails any claim of held clips.

## Routes, checked 2026-12-27

1. **TKMovesets2 1.3.2** (Kiloutre/TKMovesets, latest 2026-12-09) —
   export any/all T7+T8 movesets from game files, command-line
   import/export, camera/face/hand animation flags, T8↔T7 conversion,
   47,285 T8 move names. Needs the PC game files. This is the main pull.
   https://github.com/Kiloutre/TKMovesets/releases
2. **FModel** — UE5 pak/utoc/ucas browse/export, character JSONs,
   AnimSequence assets. Needs PC install.
   https://www.nexusmods.com/tekken8/mods/435
3. **umodel (T8 build) + Ryn glTF plugin** — skeletal mesh/skeleton as
   glTF with all weights per vertex (PSK caps at 4). Needs PC install.
4. **Polaris TKDataModLoader/Editor** — `tkdata.bin` movesets, character
   list, customization. Needs PC install.
   https://github.com/umin135/Polaris_TKDataModLoader
5. **TekkenMods moveset mods** — community *modified* movesets; useful
   provenance/reference, not a vanilla complete pack.
   https://tekkenmods.com/mod/2429/
6. **Frame data** — held, CC0, counted above.
7. **Xbox copy** — playable, encrypted, not an extract source.

## One-batch pull, the day a PC install lands

1. TKMovesets2 export all 43 movesets (CLI) with camera/face/hand flags.
2. FModel export character JSONs + AnimSequences; umodel glTF meshes.
3. `node tools/t8-clips/intake.mjs <extract-dir> --out manifest.json` —
   hashes/counts everything, refuses key-like files, unknown stays
   UNMAPPED. No keys recorded, ever.
4. Exact join rows→clips per character (6,676 rows), retarget onto
   Western Heart bodies, reskin identity, every-input proof, V verdict.
   Missing stays UNMAPPED; no generic fallback, no invented clips.

Law: owned-install/community provenance only; no pirated complete pack;
merge green-only.

— Muse Cape
