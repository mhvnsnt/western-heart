# DOA retarget + AKI identities + Def Jam kits + Fire Pro F4/F10/F11/F13 + KOC2 wire (2026-12-23)

Follow-up to PR #2043 (DOA/AKI system logic) and PR #2022 (Def Jam converter).
This lane does the conversions those PRs named as owed, from data held in
this repo only. Denominators are per system, never blended.

## DOA6 stance retarget — 18/32 → 31/31 fighters

- Parsed the ANP3 `.ifp` stance clips from the `doa6-gtainside-ifp-20261122`
  release zips (frame layout proven against the held bank JSON), FK'd them
  on the GTA ped hierarchy, and converted joint positions to WH `wh-anim/1`
  quaternions on the 22-bone WH Mixamo-style skeleton
  (`tools/doa-aki-defjam-koc2/convert_lane.py`).
- Stance detection for the 14 previously unmapped fighters used the same
  loop criterion as the verified 18 (first/last quat dot ≥ 0.99 on
  Normal+Pelvis, bounded root travel) over clip `00000`/`(loop)` candidates,
  plus a standing-pose check (head > hips > feet). All 14 passed:
  Bass, Bayman, BradWong, Christie, Eliot, Hayabusa, Helena, Hitomi,
  JannLee, Kokoro, Lisa, Raidou, Rig, Zack.
- The 32nd bank is the Common pool; its loop candidate `CMN01282` is a
  grounded pose (head below hips), rejected as a stance, counted honestly.
- Output: `game/assets/anim/doa6-wh/<fighter>_stance.json` (31 clips).
- Fight moves: **0 mapped** of 12,816 held clips. Numbered clips with no
  number→DOA-move mapping held; mapping them would invent moves.
- DOA bank rows: 146 = holds 23 (high 7 / mid-punch 6 / mid-kick 4 / low 6)
  + strikes classified 13 + throws 17 + **unclassified 93**
  (`hit_level` null on 138/146 held rows; never guessed).

## AKI No Mercy identities — counted, prior "42" was unsourced

PR #2043 hardcoded `identities_unmapped: 42` with no source. Counted here:

- Bank rows 4,409 (anim fids 0x3322–0x445A); **1,982 rows resolve by fid**
  to the 1,395 named moves in `teardown/aki-n64/maps/nomercy-map.json`
  (P1+P2); 2,427 rows are the unresolved shared anim pool.
- Converted clips already in repo: 1,395/1,395 moves with P1 clip,
  609 P2 clips, 2,005 files in `teardown/aki-n64/clips/nomercy`.
  `source_character` is null on every row because the pool is shared —
  identity lives in the fid→move map, not per-row character fields.
- **53 wrestler identities** extracted from held taunt names
  (Angle, Austin, Jericho, Rock, Undertaker, …) with row counts in the registry.
- Sampled pose-key clips converted to WH `wh-anim/1` in
  `game/assets/anim/wrestling-wh/`; the converter handles the full set.

## Def Jam FFNY — kits wired, playable clips blocked on absent bytes

- WAZA 1,082 rows (847 named), 142 fighters, style kits STF 25 / MAR 16 /
  WRE 13 / SUB 8 / KIC 10 wired in the registry with `clip_ref: null`.
- **Playable clips: 0.** Tree census of
  `teardown/def-jam-fight-for-ny/surgical`: 156 `.o`, 78 `.ssh`, 10 XML,
  2 DAT, **0 `.orl`, 0 `.ord`**. The wres (423) / blazin (329) / base00 (3)
  motion files are indexed but their bytes are not held in this repo, so
  no clip can be decoded from held data. Exact unblock: land the
  `.orl`/`.ord` bytes (or the WRES_ALL.VIV/BASE00.VIV containers) in this
  repo, then decode per `teardown/def-jam-fight-for-ny/ANIMATION-FINDINGS.md`
  (.orl per-bone tracks → PosePaletteBank skeleton in the held `_F.o` files).

## Fire Pro — F4/F10/F11/F13 mechanism wired (9/13 → 13/13 mechanism)

`game/js/doa-aki-defjam-koc2-systems.js` (pure, tested): F4 sim resolver
(priority chains + logic tables, same resolver as played matches), F10
layered-part scale validation (0–200%), F11 Move Forge assembly format +
validator, F13 ring/entrance data resolver. In-engine seams remain owned
by the combat/customization/stage lanes. Exact Fire Pro rates still
BLOCKED on Assembly-CSharp.dll + saves; defaults are WH tuning, marked so.

## KOC2 — stale denominator corrected, converted clips wired

Prior "39,467 raw paths, 0 decoded" is stale. Held now: 16,660 MVS files
indexed (`teardown/king-of-colosseum-2/indexes/kc2firemvs.csv`) and
**5,090 converted preview clips** in repo = 2,926 distinct moves
(2,162 P1/P2 pairs + 764 P1-only), indexed by move/side in the registry
with a `koc2Clip()` lookup. Sampled clips converted to WH `wh-anim/1`.
Raw MVS bitstream decode remains open (`MVS-FORMAT.md`: needs the ELF
`MotionBase` loader disassembled); the converted clips are the decoded
form held in repo and are what is wired.

## Files

- `tools/doa-aki-defjam-koc2/convert_lane.py` + `build_registry.py`
- `game/data/doa-aki-defjam-koc2-registry.json`
- `game/assets/anim/doa6-wh/*_stance.json` (31)
- `game/assets/anim/wrestling-wh/*.json` (AKI/KOC2 samples, 7)
- `game/js/doa-aki-defjam-koc2-systems.js`
- `game/tests/doa-aki-defjam-koc2.test.mjs` (8/8 passing locally)
- Proof: `docs/proof/doa-aki-defjam-koc2-20261223.png`
  (FK stick figures from the converted clips, not in-engine capture)

Merge green-only.

— Muse Cape (doa-aki-defjam-koc2 lane)
