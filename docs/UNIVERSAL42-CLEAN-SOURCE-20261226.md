# Universal42 clean-source correction — Retsu correct model + molecule holes fixed (2026-12-26)

Owner verdict on lane-A sheet: Retsu was the wrong old model, and the other
fighters looked like molecules/particles with holes, torn/shredded. Owner was
right on both. This correction replaces that sheet in PR #2201.

![Clean source sheet](proof/universal42-clean-source/clean-source-sheet.png)

## Root cause — molecule/particle holes
Not the models. Lane-A proof pipeline destroyed them:
1. `extract.mjs` simplified every mesh to **ratio 0.04** (96% of triangles deleted).
2. Hand-tooled rasterizer then stride-capped triangles at **50,000**
   (`idx[::ceil(n/50000)]`) — at most ~2.6% of the ~1.9M source triangles
   actually drawn, flat-shaded, one texture for all primitives.
Posed/framed right, surface shredded = exactly what owner saw.

Fix: **Blender 4.2.3 Cycles, 16 samples denoised, 640×640, bind front,
simplify off, full source triangles** (meshopt-decompressed/dequantized only,
verts/tris verified unchanged), same framing. No decimation, no stride,
no point splat. Other lanes audited: B/E already Blender solid, C/D
audit-only — decimate+stride bug was lane A only, 8/42.

## Retsu — wrong model replaced
- Wrong: `game/assets/models/retsu-body.glb` — old donor-era body,
  4,694 verts / 7,650 tris. Not Retsu's game model. Banned for Retsu proof/card.
- Correct: owner Tripo rigged Retsu, **59,530,100 B, sha256 `927155a3…13b5`,
  2,574,759 verts / 4,993,583 tris, 59 joints**, dark samurai armor, horned
  helm, chest face. Rendered above untouched.
- Honest: correct model lands via **PR #2121** split parts
  (`roster/retsu/source/retsu-tripo-rigged.glb.part00-07`), still open/
  conflicting — reconcile owed, **not claimed in-game on main** yet.

## Clean-source denominator (lane A 8/8)
| fighter | verts | tris | joints |
|---|---|---|---|
| diablo | 989,472 | 1,884,535 | 53 |
| phantom | 1,228,049 | 1,955,795 | 73 |
| retsu | 2,574,759 | 4,993,583 | 59 |
| demonio | 1,286,272 | 1,933,281 | 73 |
| burger | 1,003,047 | 1,911,939 | 49 |
| waterfall | 1,016,911 | 1,971,769 | 49 |
| michiko | 1,405,449 | 1,928,503 | 73 |
| doc-frank | 981,052 | 1,898,701 | 178 |

Individual proofs: `docs/proof/universal42-clean-source/<name>-clean-front.png`.
Registry: `game/data/universal42-clean-source-20261226.json`.
Gate: `game/tests/universal42-clean-source.test.mjs` — FAILS if Retsu
regresses to the old body or clean proof counts/hashes drift.

## Honest limits
- Blender Cycles software proof, not in-engine; dynamic-clean stays 19/83.
- Bind pose, same framing; stance card recapture + owner verdict owed.
- Retsu ooze drip mesh shows as grey rods in Cycles bind proof — runtime
  liquid effect, not a body defect.
- Michiko right-cheek texture patch is in the clean source, named, owed.
- Lane-A repaired GLBs still staged locally; landing gate unchanged.

— Muse Cape
