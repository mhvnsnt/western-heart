# Arenas reconciliation — #2164 / #2171 / #2124 (2026-12-25)
PARTIAL: Liminal Chamber is an interim Sketchfab CC-BY Daisie china-dragon reskin (Sparking! ZERO Map006 extract 0/9 held); in-engine capture/camera verdict owed for liminal-chamber + void-grid; last-5 PBR in #2171 and Rin other-6 in #2117/#2124 are unmerged. Proof here is software-labelled, not in-engine. — Muse Cape

— Muse Cape

## Denominator (honest states)
- Main before this PR: **49** public arenas. After: **51**
  (+ `liminal-chamber` interim, + `void-grid` practice).
  Private-only `t7-mishima-dojo` is extra, never counted in the 49/51.
- Rin story 7: `liminal-chamber` wired here (interim GLB from #2164);
  other 6 (`rin-atlantis`, `rin-amazon`, `rin-pirate-kraken`,
  `rin-jellybean-hell`, `rin-inferno`, `rin-central-mountain`) remain
  unmerged in the #2117 → #2124 chain. Not on main, not claimed.
- Last-5 untextured No Mercy rooms on main (`nm-boiler-room`,
  `nm-hallway`, `nm-locker-room`, `nm-parking-lot`, `nm-lobby-glb`):
  exporter sRGB fix + named-group PBR + all-49 PBR floors live in
  **#2171** (Fringe), not yet merged. Main floors are still procedural
  canvas until #2171 lands green. This PR does not duplicate that lane.
- Tekken 8 arenas held: **0**. Sparking! ZERO Map006: **0/9**
  categories held, 0 bytes. No proprietary bytes faked.

## What this PR wires
- `liminal-chamber` into `STAGES` (tier RIN STORY): stage select +
  fight flow via new generic `glbstage` builder loading the interim
  china-dragon-reskin GLB (Sketchfab CC-BY, Daisie — credit in def +
  `game/assets/stages/liminal-chamber/CREDIT.md`). Provisional interim
  scale/offset from source bbox; in-engine camera verdict owed.
  Ground circle on (owner: liminal + underwater only).
- `void-grid` into `STAGES` (tier PRACTICE): grey void + grid floor
  practice arena, rename law from #2164. Never labelled liminal.
- `game/js/arena-registry.js`: PBR / lighting / collision / spawn /
  camera row derived per arena from the same defs the fight flow uses,
  plus the denominator above in code. Gate:
  `game/tests/arena-registry.test.mjs`.
- Interim GLB + base GLB + china texture + proof sheets carried over
  byte-identical from #2164 (same blob SHAs).

## PR reconciliation
- **#2164** (Void Grid/Liminal, base = opening-fight branch): arena
  files land here against main instead, so Liminal is not hostage to
  the Opening stack. Its verify-deliverables failure (7 proof PNGs
  without a verification record) is fixed here by
  `docs/proof/arenas-reconcile-dec25/MANIFEST.md` naming every proof
  file. #2164 can close as superseded for arena files once this lands;
  its opening-fight-scene.js hunk stays with that stack.
- **#2171** (Fringe, base main): last-5 + all-49 PBR. Only failures
  were instruction-gate body format + verify-deliverables; body fixed
  in this lane, merge green-only. Overlaps #2124 floors — #2171 is
  the floor/PBR route, do not merge both blind.
- **#2124** (base #2117): Rin v2 PBR + ground-circle removal. Only
  failure was instruction-gate body format; body fixed. Chain
  #2117 → #2124 still needs green + owner verdict; ground circles
  there: liminal + atlantis (underwater) only, matching this PR.

## Proof (labelled)
- Software renders (NOT in-engine): `docs/proof/liminal-china-reskin/`,
  `docs/proof/sketchfab-liminal/`, `docs/proof/void-grid-liminal/`,
  `docs/proof/sparking-liminal/`, `docs/proof/liminal-extract-only/`
  — carried from #2164, listed in the manifest.
- In-engine capture: **owed** for liminal-chamber + void-grid (and
  49/49 under #2171). No in-engine claim is made here.
- Test: `node game/tests/arena-registry.test.mjs` PASS locally
  (denominator 49->51, rin-unmerged=6, last5=5, map006=0/9);
  `node --check game/js/stages.js` OK.

## Map006 / install blocker
Ultimate Liminal = actual Sparking! ZERO Map006 extract. Blocker:
no readable owned PC install in workspace; community packages found
are mod paks overriding Map006 in an owned install, not a clean
extract. Route: owner PC install → ZenTools/umodel (UE5.1)/FModel →
extract all 9 categories → swap `glb` path, keep registry row.
Until then the CC-BY interim stays, labelled interim everywhere.

— Muse Cape
