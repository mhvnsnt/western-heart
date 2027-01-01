# Character Creation Generation Pipeline — Classic CAW Wiring

Lane A deliverable: `game/js/gen-pipeline.js` (+ `gen-pipeline.test.mjs`).
Pure JS, no dependencies, ESM — importable from the game and testable with
`node --test`. This document explains how the generation pipeline sits on
top of the existing creation suite and what is wired vs spec.

Existing suite docs this builds on (not duplicated here):
`customization/CHARACTER-CREATION.md`, `CREATION-SUITE-UI-WIRING.md`,
`DEFJAM-CAW-WIRING.md`.

## One spine, three modes

Every creation runs the same stage spine; modes differ in which stages
apply and what satisfies them.

```
input → generate → texture → rig → anatomy → customize → validate → export
```

| Mode | What it is | Stages that apply |
|---|---|---|
| `ai` | AI generation: image/text → generated mesh → texture paint → rig | all 8 |
| `statue` | Import a GLB, rig it yourself; anatomy defaults all OFF | input, texture (optional), rig, anatomy, customize, validate, export |
| `classic` | Classic CAW from parts/slots (below) | input, rig (preset), anatomy, customize, validate, export |

Mode aliases accepted by `createCreation()`: `ai-generation`,
`import-glb`, `classic-caw`.

### A) AI generation

- Generators (catalog `PIPELINE_CATALOG.generators`): Hunyuan3D via the
  free `hy3dlab` Hugging Face mirror (free), Tripo (freemium), TRELLIS
  (free). Input is a text prompt or an image ref.
- Texture is its own stage — the texture paint step
  (`texture-paint`, `hunyuan-texture-paint`, `tripo-texture`) runs after
  generation and records a `textureRef`; it is not folded into generate.
- Rigging is its own stage (below).

### B) Statue mode

- Input is an imported GLB (`input.glbRef`). There is no generate stage.
- Rig defaults to `manual` — rig it yourself — and the stage records the
  resulting `skeletonRef`/`boneCount`, or `static: true` for an unrigged
  statue prop.
- Texture is optional: an explicit `method: 'none'` / `status: 'skipped'`
  is a reviewed decision and satisfies the stage.
- Anatomy toggles default OFF. All OFF + reviewed = a statue: solid
  surface, no mouth aperture, no oral cavity, no teeth, no tongue, no
  separate eyes, no organs, no morphs.

### C) Classic CAW

Classic sources (catalog `PIPELINE_CATALOG.classicSources`), with the
repo's indexed/documented denominators — stated exactly, never rounded
into "held and wired":

| Source | Held denominator | Status |
|---|---|---|
| WWE 2K CAW | — (no count claimed) | documented in `CHARACTER-CREATION.md` |
| WWF No Mercy | 220 body parts / 2,431 attire / 118 faces | indexed |
| WWE WrestleMania XIX | 1,200 meshes | indexed |
| Def Jam parts | 22,360 indexed / 1,218 GLB `geometry_pending` | indexed, geometry **not** held |
| Tekken 6 / 7 / 8 slots | 16-slot spine (shared) | documented |

The Tekken 16-slot spine vocabulary is exported as `TEKKEN_SLOTS`
(hair, face, makeupPaint, headwear, eyewear, neck, upperBody, lowerBody,
feet, gloves, wrist, waist, back, fullBody, prop, effect) and is what
`customize.attire.slots` keys should use for Tekken-sourced attire.
Def Jam parts go in `customize.parts`; per `DEFJAM-CAW-WIRING.md` the
1,218 `geometry_pending` GLBs must not be presented as selectable geometry
until that lane lands them.

Classic mode has no generate/texture stage (textures ride with attire),
and selecting a classic source satisfies the rig stage via the preset
skeleton (`classic-preset` rigger).

## Rig stage (all modes)

Riggers (catalog `PIPELINE_CATALOG.riggers`):

| Rigger | Kind | Cost |
|---|---|---|
| Tripo auto-rig | auto | freemium |
| UniRig | auto | free |
| Mixamo auto-rigger | auto | free |
| Segment-weight baseline (local) | auto | free — spec, not implemented |
| Manual (rig it yourself) | manual | free |
| Classic preset skeleton | preset | free |

## Anatomy toggles

Eight toggles, each independently OFF-able (`ANATOMY_TOGGLES`):
`mouthAperture`, `oralCavity`, `teethUpper`, `teethLower`, `tongue`,
`eyes`, `organs`, `morphs`. OFF meanings are spelled out per toggle in
`PIPELINE_CATALOG.anatomy` (e.g. `mouthAperture` OFF = mouth is solid
surface and cannot open). Kebab/snake aliases (`mouth-aperture`) are
accepted by `setStageOption`.

## Coverage denominators (honest x/y)

`coverage(state)` returns per-stage `{done, total, ratio, applicable,
required, complete, missing}` plus an overall x/y. Rules:

- A stage that does not apply to the mode reports **0/0**, `ratio: null`,
  and is excluded from the overall denominator — never counted as done.
- Anatomy denominator is **9** = 1 reviewed item + 8 toggles. The done
  count is enabled toggles (+reviewed); `complete` only requires
  `reviewed`. A reviewed all-OFF statue is complete at **1/9** — the
  enabled count and completeness are separate facts and both are shown.
- Reviewed-none decisions count where they are real decisions
  (texture skip in statue mode; `sourceReviewed` / `appearanceReviewed` /
  `attireReviewed` / `movesetReviewed` in customize), except classic mode
  must actually pick a source.
- Fresh-creation denominators: AI 1/34 (export format preset), statue
  excludes generate (0/0), classic excludes generate + texture (0/0).

| Stage | Denominator | Items |
|---|---|---|
| input | 3 | name, kind (matches mode), payload (prompt/image, GLB, or preset/source) |
| generate | 3 (AI only) | generator, status done, meshRef |
| texture | 3 (not classic; optional in statue) | method, status done/skipped, textureRef/skipped |
| rig | 3 | method/rigger, status done (or static/preset), skeletonRef (or static/preset) |
| anatomy | 9 | reviewed + 8 toggles enabled |
| customize | 5 | source, profile, appearance, attire, moveset |
| validate | 6 | gate checks below |
| export | 2 | format, record generated |

## Validate gate

`validateCreation(state)` runs six checks and names failures exactly:
`inputComplete`, `meshOrPresetPresent`, `rigOrStatic`, `anatomyReviewed`,
`customizeComplete`, `textureOk`. `advanceStage()` refuses to leave an
incomplete required stage unless `{force: true}` is passed explicitly.

## Wiring into the existing creation suite

The rule: **one serialization path.** The existing suite's `profile.js` /
`toCustomizationJson` owns the final customization JSON. This module does
not fork it — it produces the state and the hand-off shape:

```js
import {
  createCreation, setStageOption, coverage,
  validateCreation, toRosterRecord, toCustomizationJson,
} from './gen-pipeline.js';

const state = createCreation('ai', { name: 'Generated Fighter' });
setStageOption(state, 'input', { kind: 'image', imageRef: 'refs/fighter.png' });
setStageOption(state, 'generate', { generator: 'hunyuan3d-hy3dlab-hf', status: 'done', meshRef: 'meshes/fighter.glb' });
setStageOption(state, 'texture', { method: 'texture-paint', status: 'done', textureRef: 'textures/fighter.png' });
setStageOption(state, 'rig', { method: 'auto', rigger: 'unirig', status: 'done', skeletonRef: 'rigs/fighter.json' });
setStageOption(state, 'anatomy', { reviewed: true, eyes: true, mouthAperture: true });
setStageOption(state, 'customize', {
  source: 'tekken-8',
  profile: { hometown: 'Parts Unknown' },
  appearance: { heightClass: 'heavyweight' },
  attire: { slots: { hair: 'mohawk-01' } },
  movesetRef: 'movesets/generated-fighter',
});

coverage(state);            // honest x/y per stage for the UI progress readout
validateCreation(state);    // { passed, checks, missing }
const record = toRosterRecord(state);        // roster record (below)
const json = toCustomizationJson(state);     // { profile, appearance, attire, moveset }
// → hand `json` to the existing profile.js / toCustomizationJson path
//   per CREATION-SUITE-UI-WIRING.md; do not serialize around it.
```

`toRosterRecord(state)` exports a record compatible-ish with the
customization JSON: top-level `profile` / `appearance` / `attire` /
`moveset` keys carry the classic customization payload (appearance also
carries the anatomy toggles + `statue` flag; attire carries `source`,
`slots`, `parts`), with `mesh`, `rig`, `creation` (provenance + coverage
snapshot), and `validation` alongside. UI wiring per
`CREATION-SUITE-UI-WIRING.md`: one screen/panel per stage, progress from
`coverage()`, catalog pickers from `PIPELINE_CATALOG` (show cost +
held status next to each generator/rigger/source so spec options are
never presented as live).

Unknown modes, stages, options, generators, riggers, and classic sources
throw `TypeError` — UI typos fail loudly instead of dropping creation data.

## Wired vs spec (this lane)

| Piece | State |
|---|---|
| State machine (3 modes, 8 stages, advance gating) | **wired** — `gen-pipeline.js`, 17/17 node tests |
| Coverage denominators + validate gate | **wired** |
| Roster-record / customization hand-off shape | **wired** (shape only; final JSON via existing `profile.js`) |
| Catalog (generators, texture, riggers, anatomy, classic sources, cost + held) | **wired as data** |
| Hunyuan3D hy3dlab / Tripo / TRELLIS generation calls | spec — `held:false, wired:false`, no API call in this module |
| Texture paint execution | spec — stage + refs only |
| Auto-rig execution (Tripo / UniRig / Mixamo / segment-weight baseline) | spec — stage + refs only; baseline not implemented |
| GLB import (statue mode) | spec — records `glbRef`; importer is another lane |
| Classic part/slot pickers in the suite UI | spec — source ids + slot vocabulary only; counts are the repo's indexed denominators |
| Def Jam GLB geometry (1,218 `geometry_pending`) | not held — indexed only |

Nothing in the catalog claims held/wired for an external service. When a
lane actually integrates a generator or rigger, flip its `held`/`wired`
flags in `PIPELINE_CATALOG` in the same change that lands the integration.

## Tests

```
cd game/js && node --test gen-pipeline.test.mjs   # 17/17 passing
```

Coverage includes: mode/stage spine, alias + error handling, catalog
cost/held honesty, classic denominators exactly (220/2,431/118, 1,200,
22,360/1,218, 16-slot spine), fresh-state denominators, statue 1/9
anatomy completeness, full AI/statue/classic flows through the validate
gate to a roster record, and the four-key customization hand-off.

— Muse Cape
