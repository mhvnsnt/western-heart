# Western Heart parts-and-hair audit — READ-ONLY

- Repo: `mhvnsnt/western-heart`, branch `main`, checked 2026-11-02.
- Method: GitHub API reads (contents API) + raw downloads of the two JSON files, parsed locally. A sparse clone into a separate directory failed mid-fetch (working tree vanished during blob fetch), so no clone was used for the counts; every count below was computed by parsing the downloaded files, whose sizes match the API listing exactly. No PRs created, no repo files modified, no deploy.
- Files verified present on `main`:
  - `customization/creation-suite-ui/data/parts-catalog.json` — 3,923,520 bytes, blob SHA `89a392c9fad89f981145b13156bdeeb03d71cd58`
  - `customization/create-fighter/data/PARTS-INDEX.json` — 2,694,790 bytes, blob SHA `2ab475ba428d70c7ce92e42784f82ca960dd05a5`

## 1. Exact entry counts — reported figures do NOT match main

| File | Reported | Verified by parsing | Header field in file |
|---|---|---|---|
| `parts-catalog.json` | 4,523 | **7,419** entries in `parts[]` | `total: 7419`; `counts` sources sum to 7,419 |
| `PARTS-INDEX.json` | 7,920 | **7,960** entries in `parts[]` | `total_parts: 7960` |

- Both files have 0 duplicate ids (`id` in catalog, `part_id` in INDEX).
- The two files are **different inventories, not two views of one set** — do not add them together. The catalog is a unified build (`PARTS-REGISTRY.json` + `parts-converted/CATALOG.json` + `parts-converted/defjam/CATALOG.json` + DOA4 GLB scan + hair/eye scans). The INDEX is a teardown index (`wmxix`, `defjam`, `no-mercy`, `doa4`, `ashlane`, `western-heart-library`, `cc0-hair`).
- The 40-entry INDEX gap (7,960 − 7,920) equals the `ashlane` source count (40), consistent with ashlane landing after the reported figure. The catalog gap (7,419 vs 4,523) is not explained by any single source in the file header; the catalog header itself says 7,419.

## 2. GEOMETRY PENDING vs real mesh/geometry reference (catalog, 7,419)

Two different signals — do not conflate them:

- `geometry_pending` flag: **4,939 pending (66.6%) / 2,480 not-pending (33.4%)**. Every entry carries the flag.
- `glb` field non-null: **1,794 (24.2%)**. `asset` field non-null: 3,663. `glb` OR `asset`: 3,673.
- **"Not-pending" does NOT mean "usable mesh."** Of the 2,480 not-pending entries, 1,879 have an `asset` but no `glb` (mostly texture PNGs), and 8 have neither `glb` nor `asset` (applied/default states). Only 593 not-pending entries have a `glb` (1,794 total with `glb` minus 1,201 pending-with-`glb`).
- **"Pending" does NOT mean "no file."** 1,201 pending entries carry a `glb` path — all of them are the Def Jam set (1,201 of 2,624 Def Jam entries). Per the catalog's own notes, those are POINTS-topology conversions pending a real mesh conversion pass. A `glb` path on a pending entry is not a usable mesh.
- By `part_class`: `mesh_part` 4,421 — 3,837 pending (86.8%), 584 not-pending (13.2%). `texture_part` 2,998 — 1,102 pending (36.8%), 1,896 not-pending (63.2%).
- By source (catalog): Def Jam 2,624 — 2,624 pending (100.0%); `parts-converted/CATALOG.json` 3,372 — 1,213 pending (36.0%); `PARTS-REGISTRY.json` 1,148 — 1,102 pending (96.0%); DOA4 library 272 — 0 pending (100.0% not-pending, all with `glb`); `cc0-hair` library 11 — 0 pending.

**Bottom line: no category below is 100% wired. The only 100% not-pending groups are the 272 DOA4 full-body costumes and the small CC0/default sets.**

## 3. Hair

### Catalog (`parts-catalog.json`, `suite_slot: hair`)

- **327 hair entries: 312 pending (95.4%), 15 not-pending (4.6%), 12 with a `glb` (3.7%).**
- All 312 pending hair entries are `wmxix` library, with no `glb` and no `asset` (156 `mesh_part`, 156 `texture_part`). They are name-only entries in the suite grid until converted.
- The 15 not-pending hair entries actually wired in the creation-suite UI (default view — see below) are:
  - Real geometry (12): `hair-toon-dread-ponytail` (Toon Dread Ponytail GLB), `mariposa-hair-original-ponytail-roses` (ponytail + roses GLB), `silv-drills-tiara-corsage` (drill rolls + tiara + corsage GLB), and 9 CC0 entries — Beard, Buns, Buzzed, Buzzed Female, Long, Simple Parted, Dread Ponytail (GLB), plus Eyebrows Female and Eyebrows Regular (GLTF paths stored in the `glb` field, filed under the hair slot, not the eyebrows slot).
  - Texture only (1): `mariposa-hair-butterfly-default` (PNG, no `glb`).
  - No geometry reference at all (2): `silv-hair-original` (Original blonde hair) and `silv-hair-spy-sleek` (Spy sleek) — flagged not-pending but with `glb: null, asset: null`; these are applied/default states, not selectable meshes.
- So **hair with a real geometry reference in the suite UI = 12 of 327 (3.7%)**, not 15.
- Name search cross-check: 396 catalog entries contain "hair" in name/id — 327 in the hair slot plus 70 in the `face` slot (face textures). The 70 face-slot entries are not hair-slot parts.

### INDEX (`PARTS-INDEX.json`, `slot: hair`)

- **170 hair entries: 156 `wmxix` (`.ymg` native files), 9 `cc0-hair` (GLTF/GLB), 5 `ashlane` (GLB).**
- The INDEX carries no `geometry_pending` flag on hair entries; its readiness signal is `geometryReady` / `glb`. By the create-fighter UI's own rule (`catalog.js`: ready = `geometryReady` OR `source_game === 'cc0-hair'`), **14 of 170 INDEX hair entries are ready (8.2%)**: the 9 CC0 + the 5 ashlane GLBs.
- **Ashlane hair is INDEX-only: 0 ashlane entries exist in the catalog.** The suite UI (`creation-suite-ui`) therefore does not offer the 5 ashlane hairstyles; the create-fighter UI (`create-fighter`) does, via the INDEX.
- `catalog.js` header comment still says "3,372-part teardown index" — stale; the INDEX it processes is 7,960.

### Which hair is actually wired in the suite UI

- `creation-suite-ui/js/suite.js` loads `data/parts-catalog.json` directly (line ~1621). Its part grid **hides pending entries by default** (`ui.showPending` starts unset/falsy; grid filters to `!p.geometry_pending`). Pending hair is visible only after the user taps SHOW COMING SOON, and equipping a pending part only saves a marker ("This part is coming soon: equipping it saves it on the attire and marks where it goes") — it does not render a mesh. The 3D viewer shows a texture-part marker for pending parts, not geometry.
- Default-visible hair = the 15 not-pending entries above; real hair meshes among them = 12.
- The suite also offers a Hair collection button (`PARTS_TREE` key `hair`) and a Hairstyle slot (T7 slot `2`), both fed from the same 327-entry hair slot — the slot button's count display shows only the ready (not-pending) count: 15.

## 4. Clothing, accessories, tattoos, scars, eyes — catalog counts

Grouping is by `suite_slot` (stated explicitly so the numbers are reproducible). "Wired" = `geometry_pending: false` (the suite's default-visible set). "Real mesh" = `glb` non-null. These differ — see §2.

| Category (suite_slots) | Total | Pending | Wired (not-pending) | With `glb` |
|---|---|---|---|---|
| **Clothing** — `upper_body, lower_body, attire, fullbody, outfit, top, pants, tights, shoes, gloves, gauntlets, scarf, cowl` | 2,345 | 1,603 (68.4%) | 742 (31.6%) | 755 (32.2%) |
| — clothing excluding DOA4 `fullbody` | 2,073 | 1,603 (77.3%) | 470 (22.7%) | 483 (23.3%) |
| **Accessories** — `accessory, gear, mask, head` | 2,891 | 2,856 (98.8%) | 35 (1.2%) | 976 (33.8%) |
| — `accessory` alone | 2,739 | 2,705 (98.8%) | 34 (1.2%) | 970 (35.4%) |
| **Tattoos** — any-field search for "tattoo" | **0** | — | 0 | 0 |
| **Scars** — true scar parts (see note) | **0** | — | 0 | 0 |
| **Eyes** — `eye, eyebrows, eye_lenses` | 16 | 6 (37.5%) | 10 (62.5%) | 3 (18.8%) |

Notes on the table:

- Clothing detail: `upper_body` 1,175 (1,174 pending, 99.9%); `lower_body` 330 (330 pending, 100.0%); `shoes` 50 (100.0% pending); `gloves` 48 (100.0% pending); `gear` is counted under accessories above but is 140/140 pending. The clothing wired figure is carried almost entirely by `attire` (456/457 not-pending, mostly texture assets) and DOA4 `fullbody` (272/272, all real GLBs). Without those two, clothing wiring collapses to the low single digits in most slots.
- Accessories detail: the 976 `glb` values are almost entirely pending Def Jam entries (see §2) — pending-with-`glb` is not usable geometry. Only 35 accessory entries are default-visible at all.
- **Tattoos: 0 entries in either file** (full JSON text search, catalog and INDEX). This is an absent category, not a pending one — nothing to convert, nothing to wire; it would have to be created.
- **Scars: 0 true entries.** The only substring hit for "scar" in either file is `mariposa-scarf-butterfly-default` ("Mariposa scarf") — a scarf, not a scar. No scar part exists in either file.
- Eyes detail: `eye` slot 13 (6 pending, 7 not-pending, 0 `glb` — all 7 wired are PNG texture variants); `eyebrows` 2 (both wired, both GLTF); `eye_lenses` 1 (wired, GLB). By the catalog's own `eye_kind` field: `placeable_part` 3 (the 2 brows + lenses — the only eye meshes), `texture_variant` 13 (7 wired PNGs + 6 pending entries with no `asset`/`glb` at all, i.e. duplicate texture-variant rows with no file). So **eyes with a real mesh = 3 of 16 (18.8%)**; eyes with a usable texture = 7; eyes with nothing = 6.
- For context, the `face` slot (not in the requested order) is 1,828 entries: 155 pending (8.5%), 1,673 not-pending (91.5%), but only 48 with `glb` — the rest are face texture assets.

INDEX equivalents (different slot vocabulary, for cross-check only): clothing slots (`upper_body, lower_body, attire, shoes, gloves`) 1,295; accessories/gears/masks/head 360; hair 170 (above); eyes slot 6 (all PNG textures); faces 348; textures 2,948; `defjam_unsorted` 2,209 (all `geometryPending: true`). By the create-fighter rule, **624 of 7,960 INDEX entries are ready (7.8%)**: `geometryReady: true` 615 (attire 273, bodies 220, faces 48, accessories 44, shoes 8, gloves 8, masks 7, hair 5, head 2; sources no-mercy 303, doa4 272, ashlane 40) plus 9 CC0 hair.

## 5. Which categories the suite UI actually offers vs catalog-only

Suite UI = `customization/creation-suite-ui/` (`index.html`, `js/suite.js`, `js/viewer3d.js`, `js/menu-data.js`). It loads `parts-catalog.json` only — it does **not** load `PARTS-INDEX.json`.

**Offered in the suite UI (parts tab):**

- BY SLOT view: every T7 slot that has at least one catalog part after `t7_slot`-else-`SLOT2CAT` mapping — slots 2 Hairstyle (327, 15 ready), 3 Full Head (6, 2 ready), 6 Face (351, 197 ready), 8 Face Paint (1,492, 1,484 ready — mostly face textures), 9 Upper Body (1,181, 7 ready), 10 Full Body (457, 456 ready), 11 Lower Body (606, 276 ready), 12 Upper Accessory (2,632, 1 ready), 13 Lower Accessory (74, 0 ready), 14 Extra (174, 34 ready), F Feet (50, 0 ready), H Hands (49, 1 ready), EYES Eyes (13, 7 ready), plus 7 unmapped `head`-slot entries shown under "Slot ?" (0 ready). The button count shown for each slot is the ready (not-pending) count only.
- COLLECTIONS view (`PARTS_TREE` in `menu-data.js`): Eyes (split into "EYE PARTS — place them yourself", 3 placeable, and "EYE TEXTURES", 13 variants), Decals (16: `decal_logo` + `tights` + `pants`; 9 ready), Masks (8: `mask` + `eye_lenses` + `cowl` + `gauntlets`; 4 ready), Hair (327; 15 ready).
- ATTIRE tab (`ATTIRE_TREE`): slots 1 Head, 2 Hairstyle, 3 Full Head, 4 Hair Accessory, 5 Glasses, 6 Face, 7 Facial Hair, 8 Face Paint, 9 Upper Body, 10 Full Body, 11 Lower Body, H Hands, F Feet, 12 Upper Accessory, 13 Lower Accessory, WL/WAIST L/R, 14 Extra, 15 Effects, 17 Aura. Parts are returned only where `SLOT2CAT` maps a catalog `suite_slot` onto that slot.

**Offered as labels but with ZERO catalog parts behind them (catalog-only gaps in the UI):**

- T7 slots **1 Head, 4 Hair Accessory, 5 Glasses, 7 Facial Hair, 15 Effects, 17 Aura** — no catalog part maps to them. (The 7 `head`-slot Def Jam entries have no `t7_slot` and no `SLOT2CAT` entry, so they land under "Slot ?" instead of slot 1.)
- **Facial Hair as a standalone category: 0 entries** in either file (no `facial_hair` slot or kind anywhere). The create-fighter UI fakes it as a virtual category merged from face textures + head parts; the suite UI has no such merge.
- **Tattoos and scars: no UI category and no parts.** They appear only as research notes in `menu-data.js` describing other games' creation systems (e.g. entries noting tattoo shops, scar options, 261 hairstyles, 31 tattoo presets in external titles) — those numbers describe other games, not Western Heart parts, and must not be quoted as Western Heart inventory.
- **Glasses/eyewear as a category: 0 parts.** `eye_lenses` maps to slot 6 Face, not slot 5 Glasses.

**Catalog-only (in the file, not reachable as a named UI category):**

- `suite_slot: head` (7 Def Jam entries, all pending) — reachable only via the "Slot ?" bucket.
- The long tail of `accessory`/`gear` entries collapsed into slot 12/13/14 — individually listed in grids, but with 98.8% pending they are COMING SOON rows by default, not usable parts.
- `fighter-parts.json` (creation-suite-ui `data/`, 12 categories: HAIR, HEADWEAR, FACE, TOPS, BOTTOMS, FULL BODY, UNDERWEAR, HOSIERY, GLOVES, FOOTWEAR, ACCESSORIES, BODY BASE) is a separate per-fighter mesh-swap system (swap slots), not the catalog grid — it does not add parts to the counts above.

**In-game wiring (separate from the suite UI):**

- `game/js/customization-consumer.js` (present, 21,082 bytes) does **not** load `parts-catalog.json` or `PARTS-INDEX.json`. It merges `customization/PARTS-REGISTRY.json` plus per-game catalogs (`parts/no-mercy`, `parts/tekken7`, `parts/tekken6`, `parts/tekken5`, `parts/defjam`, `parts/wmxix` `CATALOG.json` files) via `packages/creation-suite/src/catalogs.js`, and attaches parts at bone sockets. Its slot map covers hair, headwear, face, tops, bottoms, fullbody, underwear, hosiery, gloves, footwear, accessories. So a part can be catalog-listed in the suite without being in-game wired, and vice versa — the two paths were not cross-checked entry-by-entry here.
- `game/js/clothing-layers.js` (present, 6,484 bytes) is a per-mesh visibility toggle engine over GLB mesh names, driven by `game/data/clothing-layers.json` (present, 5,831 bytes) — it toggles layers on existing attire GLBs; it adds no parts.
- `game/js/cloth-hair.js` (present, 7,214 bytes) is a hair/cloth physics simulation module (chains, Verlet) — it simulates hair motion; it adds no hairstyles.
- `customization/templates/`: `body-templates.json` (9 templates), `face-parts.json` (4 categories: eyes 4, facial_hair 6, masks_etc 5, hats 3), `face-presets.json`, `morph-sliders.json`, `skin-tones.json`. Caveat: **0 of the 18 `face-parts.json` `part_ref` values match any `part_id` in the INDEX or any `id` in the catalog by exact string** (the refs use an older id format, e.g. `no-mercy:facial_hair/01`, `western-heart-library:eyes/default_brown`). The template file's own comment claims the refs point at real parts — that claim does not verify by exact id match in either current file. The underlying parts may exist under different ids; that mapping was not verified here.

## Still owed (nothing here is 100%)

1. **Hair conversion — 312 of 327 catalog hair entries (95.4%) pending**, all `wmxix`, no file reference. Only 12 real hair meshes are wired in the suite UI. Ashlane's 5 hair GLBs exist in the INDEX but were never added to the catalog, so the suite UI misses them.
2. **Clothing conversion — 1,603 of 2,345 (68.4%) pending**, concentrated in upper body (99.9%), lower body (100%), shoes (100%), gloves (100%). The 31.6% "wired" figure is flattered by attire textures and DOA4 full-body costumes.
3. **Accessories — 2,856 of 2,891 (98.8%) pending.** Only 35 default-visible; the 976 `glb` paths in this group are mostly pending Def Jam POINTS-topology conversions, not usable meshes.
4. **Def Jam mesh conversion pass — 2,624 catalog entries, 100% pending**, including 1,201 that already carry a `glb` path. This is the single largest pending block (35.4% of the whole catalog).
5. **Tattoos — 0 entries, 0 UI.** Entire category to create (or explicitly cut).
6. **Scars — 0 entries, 0 UI.** Entire category to create (or explicitly cut). The only "scar" hit is a scarf.
7. **Eyes — 6 of 16 pending with no file at all; only 3 real eye meshes** (2 brows + 1 lens set). The 6 pending eye rows are duplicates of texture variants with no asset — they should be deleted or given files, not just converted.
8. **Facial Hair, Glasses, Hair Accessory, Effects, Aura, Head slots — 0 catalog parts each** despite UI labels for all of them.
9. **Template refs — `face-parts.json`'s 18 `part_ref`s match 0 current ids** in either file; the template-to-part mapping needs re-verification or re-pointing before templates can be trusted to equip real parts.
10. **Reported-count drift — the 4,523 / 7,920 figures are stale.** Current verified figures are 7,419 and 7,960. Any downstream report, UI copy, or progress percentage still quoting 4,523 / 7,920 should be updated.
11. **In-game vs suite gap — not verified entry-by-entry.** The consumer merges different catalog files than the suite loads; whether a suite-visible part actually appears in-fight was not checked per part here.
