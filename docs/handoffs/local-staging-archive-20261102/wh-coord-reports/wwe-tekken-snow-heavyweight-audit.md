# Western Heart — WWE / Tekken missing-material audit + Snow Leopard + heavyweight check

- Repo: `mhvnsnt/western-heart` (public, branch `main`)
- Date checked: 2026-11-02 (bucket HEAD/GET checks 2026-11-02 ~13:41–13:43 GMT / 07:41–07:43 CST)
- Method: READ-ONLY. GitHub Contents API + raw file reads on `main`. No PR created, no repo clone modified, no deploy, no Steam login, no model fabricated.
- Directory hygiene: `~/workspace/wh-sparse` was NOT touched (only listed). A sparse clone into my own `~/workspace/wh-audit-sparse` stalled on this very large repo, was killed, and its partial directory was removed — all findings below come from the API reads, not from that clone.
- Count caveat: the recursive `main` tree API returned `truncated: true` (60,981 entries returned). Tree-only totals are therefore labelled "tree-reported" and are used only where they cross-check against a PR total or a live Contents-API directory listing. Directory counts verified by the live Contents API are labelled "live-verified".

## 1. WWE audit

### 1.1 WWE 2K19 — teardown HAS landed, batch 1 only

**PR verification — claim of 1,677 files: VERIFIED, with a 1-file reconciliation.**

| PR | Title | Merged | Changed files |
|---|---|---|---|
| #1480 | WWE 2K19 teardown transfer from GRE (1/3): pull manifests + extracted/ch + extracted/ingame | 2026-11-01T23:14:40Z | 1,036 |
| #1481 | WWE 2K19 teardown transfer from GRE (2/3): extracted/edit/ch — CAW edit character parts | 2026-11-01T23:15:25Z | 607 |
| #1483 | WWE 2K19 teardown transfer from GRE (3/3): extracted/edit body + fullbody_type + hair + head | 2026-11-01T23:19:10Z | 34 |
| #1485 | Handoff: WWE 2K19 teardown transfer from GRE (1,677 files, verified) | 2026-11-01T23:31:23Z | 1 (docs/handoffs/WWE2K19-TRANSFER-2026-11-01.md only, 73 additions) |

1,036 + 607 + 34 = **1,677 files**, all additions, 0 deletions, all three PRs merged. Current `teardown/wwe2k19/` on `main` holds **1,678 blobs** = those 1,677 + the 1 pre-existing `README.md` pull-plan file (which was not part of PRs #1480/#1481/#1483). That reconciles exactly; it is not a discrepancy.

**Current contents of `teardown/wwe2k19/` (live + tree cross-check):**

- 5 top-level manifest/plan files: `FILES-SHA256.txt`, `PULL.md`, `SOURCE-SHA256.txt`, `batch1.txt`, `README.md`
- `extracted/` — **1,673 files**:
  - `extracted/ingame/motion/` — **1,000 files (59.8% of extracted)**
  - `extracted/edit/` — **641 files (38.3%)**: `edit/ch/` 607 (5 character groups: 50302: 127, 50402: 127, 48202: 126, 50102: 118, 50202: 109), `edit/fullbody_type/` 28, `edit/body/` 2, `edit/hair/` 2, `edit/head/` 2
  - `extracted/ch/` — **32 files (1.9%)**: `ch10002/` 16, `ch10102/` 16
- By extension (tree-reported): `.bin` 1,059, `.dds` 597, `.yobj` 6, `.cnpc` 5, `.cnct` 5, `.onet` 1, plus `.md`/`.txt` manifests.

**What batch 1 actually is (per `teardown/wwe2k19/PULL.md`):** offline file extraction only, Steam app 817130 / depot 817131 (owner licence), DepotDownloader filelist `batch1.txt` (42 PACs: edit/body, edit/ch, edit/head, edit/fullbody_type, ingame/motion/body), unpacked with `tools/wwe/pac_unpack.py`. Decoded: 42 HSPC, 45 SHDC, 21 ZLIB, 46 OODL, 607 BPE → 597 DDS textures, 6 YOBJ models, 5 CNPC + 5 CNCT (CAW part data), 1 OneT, ~1,059 unidentified Yuke's sub-blocks (`.bin`, mostly motion data from `50_mpc`). Names are hash IDs only — **no readable wrestler names imported in this batch**. Verification files: `FILES-SHA256.txt` (every committed file), `SOURCE-SHA256.txt` (source PACs).

**Still owed for 2K19 (stated in PULL.md itself):** YOBJ → glTF conversion, YANM decode of the motion `.bin` blocks, and more batches. So 2K19 is **batch 1 landed, not a complete game teardown**.

**Stale-doc flag (not fixed — read-only task):** `teardown/wwe2k19/README.md` still says "Status: Awaiting extraction via DepotDownloader" even though batch 1 is merged. That README needs a lane update; it does not change the file counts above.

**Routing flag for the owner:** `teardown/wwe2k19/README.md`, `wwe2k20/README.md`, and `wwe2k22/README.md` all state the same rule — raw game files → PRIVATE repo, only proprietary wiring/derivatives → public. The 2K19 extracted `.bin`/`.dds`/`.yobj` files are nevertheless already on public `main` via PRs #1480/#1481/#1483. This audit does not approve or reverse that; it only records that any *further* raw commercial files (models, textures, animations, audio, ROMs) must go in **NO public PR**, per this task's instruction.

### 1.2 WWE 2K20 — README-only pull plan, 0% extracted

- Live-verified: `teardown/wwe2k20/` contains exactly **1 file: `README.md` (1,022 bytes)**.
- README states: Steam App ID **1015500**, Owned: YES (vil3m, 57.3h), **Status: Awaiting extraction via DepotDownloader (delisted — needs Steam auth)**.
- Planned pull (not landed): animations, rigs, customization/CAW parts unique to 2K20, showcase/story structure. Wiring targets named in the README: animation banks, creation-suite catalogs with `source_game: "wwe2k20"`. Coordination: issue #866.
- Extracted-file count: **0 / planned set = 0%**.

### 1.3 WWE 2K22 — README-only pull plan, 0% extracted

- Live-verified: `teardown/wwe2k22/` contains exactly **1 file: `README.md` (1,824 bytes)**.
- README states: Steam App ID **1255630**, Owned: YES (vil3m, 49.2h), **Status: Awaiting extraction via DepotDownloader (delisted — needs Steam auth)**.
- Planned pull (not landed): full animation library, rigs, creation-suite parts/categories/slots, full CAW system structure, community-creations format/structure. Wiring targets: `game/assets/anim/` (animation banks), rig reference, `packages/creation-suite/src/catalogs.js` (per-source catalog), `packages/creation-suite/src/` (slotmap, layering, menu). Coordination: issue #866.
- Extracted-file count: **0 / planned set = 0%**.

### 1.4 WWE 2K24 — NO directory at all

- Contents API for `teardown/wwe2k24` returns **404 Not Found**. There is no 2K24 directory, no README, and no pull plan on `main`.

### 1.5 WWE blocker — stated plainly

**A Steam pull for 2K20 / 2K22 (and any future 2K24 pull) is BLOCKED on the owner's Steam auth. Agents never log into Steam. This was not attempted and must not be faked.** The owner must run DepotDownloader (or hand over an extracted set) before any 2K20/2K22 file can land. Delisted status (both READMEs say "delisted") means the owner licence + auth path matters even more — there is no store-page fallback to pull from.

---

## 2. Tekken audit

WH roster baseline used for comparison: `game/js/roster-full.js` parses to **59 fighter entries**. Moveset-library baseline: `game/data/moveset-library/index.json` (built 2026-10-22), **9,516 total moves** across 6 landed banks, plus 9 pending banks. `game/data/movesets/` holds only **4 manifests** (bannon, el-toro, npc-finxsse, pablo); per-fighter asset kits live separately in `game/assets/movesets/` and are not library banks, so they are not counted as Tekken-teardown coverage here.

### 2.1 Summary table

| Teardown | Files on main | Movesets | Models | What it actually is |
|---|---|---|---|---|
| tekken5 | 11 (live-verified) | 0 files | 0 files | Docs + survey + manifests only |
| tekken3 | 19,499 blobs (tree-reported); key subdirs live-verified below | 20 fighters + common (43 files, live-verified) | 15 model dirs (live-verified) | Strongest Tekken teardown; motion banks + geometry + stages |
| tekken-tag-tournament-2 | 56 blobs (tree-reported) | 0 | 0 | Container/format docs + 13 opaque small extracts + pull manifest; binaries NOT in repo |
| tekken7 | 173 blobs (tree-reported) | 0 native (per coverage doc) | 25/51 roster models held per coverage doc (49%), mostly via releases, not in-repo files | King-focused in-repo set + docs + 1 arena; native extraction blocked on game paks |

### 2.2 Tekken 5 — docs only, 0% extracted models/movesets

- Live-verified `teardown/tekken5/`: **11 blobs** — 7 direct files (`DEVIL-WITHIN-DATA.md`, `INVENTORY.md`, `ROSTER.md`, `STAGES.md`, `TEARDOWN.md`, `t5_char_codes.txt`, `t5_motion_manifest.txt`) + `tools/` 2 (`iso9660_extract.py`, `t5_survey.py`) + `rigging-reference/` 1 (`tekken5-hand-arm.md`) + `ui/` 1 (`UI-EXTRACTION-STATUS.md`).
- `ROSTER.md` documents **32 fighters** (20 default + unlockables; boss Jinpachi Mishima unplayable) **from public game data — explicitly "verify against disc file inventory"**, not from extracted files.
- `INVENTORY.md` / `TEARDOWN.md` survey a PS2 ISO (`SLUS_210.59`, 4,039,974,912 bytes, deleted after verified extraction per owner directive): 10 disc files, `TK5DATA2.BIN` romD archive with a **498-name motion manifest** and **109 character codes** — but those are *names/manifests in text files*, not extracted motion/model files in the repo.
- Its own TEARDOWN.md claims coverage went "0% → ~15% after this PR" — that is **survey/documentation coverage, not extraction coverage**. Versus the WH roster: **T5-native movesets 0%, T5-native models 0%**. T5 is not even listed as a pending bank in the moveset-library index (pending banks are t7, ttt2, t6, soulcalibur, urban_reign, bloody_roar, sf, def_jam, vf5-motion) — so there is currently no library slot waiting for T5 rows.
- Still missing vs WH: every T5-native moveset/model/animation; the fallback for T5-era fighters (e.g. Raven, Lars's T6 debut note, Marduk) is currently T3 / T7-docs / TTT2-docs, not T5 files.

### 2.3 Tekken 3 — the only Tekken moveset bank in the library

Live-verified subdirs:

- `movesets/` — **43 files**: `MOVESET-SUMMARY.md` + 21 fighter/common pairs (`.csv` + `.json` each) = 42 files. Fighters: anna, bosconovitch, bryan, eddy, forestlaw, gon, gunjack, heihachi, hwoarang, jin, julia, king, kuma, law, lei, nina, ogre, paul, xiaoyu, yoshimitsu (20) + `common`. Move-row counts per MOVESET-SUMMARY.md: e.g. king 652 rows / 218 attacks, yoshimitsu 449/247, xiaoyu 594/243, plus round-2 banks totalling 5,663 additional rows. **Mokujin has NO moveset** — bank type 15 record is size 0 — and there is no `divmot15` file (see animations below).
- `animations/` — **21 files** (live-verified): `divmot00`–`divmot14`, `divmot16`–`divmot20`, `divmot99_common` — i.e. 20 fighters + common, **no divmot15 (Mokujin)**. Consistent with the moveset gap.
- `models/` — **15 directories** (live-verified): 7 BNS-numbered (`king95`, `jin151`, `yoshimitsu103`, `heihachi191`, `bryan183`, `gunjack215`, `xiaoyu127`) + 8 named (`anna`, `bosconovitch`, `eddy`, `hwoarang`, `julia`, `lei`, `nina`, `paul`); tree-reported 38 blobs under `models/`.
- `stages/` — **15 directories** (live-verified, letters a–u excluding some), all 15 fight-stage panoramas per TEARDOWN.md (geometry parsed: 12,909 verts / 8,014 packets / 36 objects per TMD; textured panoramas/floor tiles still need the full remake pipeline).
- `docs/` — 6 files; `disc/` — `files/` dir + `readme.txt`. Tree-reported totals for the whole `tekken3/` dir (19,499 blobs) are dominated by `tim-output/` (17,116, tree-reported) and `tools/` (1,974, tree-reported) and `renders/` (233, tree-reported) — treat those three as tree-reported, not live-verified, because of the truncated-tree caveat.
- Library impact: bank `t3` in `game/data/moveset-library/index.json` = **4,648 moves from 20 source banks = 48.8% of the library's 9,516 moves**. That is the single largest bank.

**Usability limit — the moveset source law:** `game/data/moveset-library/claimed-map.json` (enforced by `game/js/moveset-library.js`) says movesets may ONLY be pulled from unclaimed fighters. Claimed Tekken names (13): Akuma→Dio, Armor King→Yukihyo, Bosconovitch→Doc Frank, Christie Monteiro→Star, Eddy Gordo→King Tyrant, Jin Kazama→Demonio, King→Pantera, Lars Alexandersson→Chordz, Lee Chaolan→Purple Rain, Ling Xiaoyu→Saku-ra, Shaheen→Scimitar, Yoshimitsu→Phantom, Zafina→Mary Posa. Free T3 names listed in the claimed map: **True Ogre, Lucky Chloe, Hwoarang, Raven, Jun Kazama, Craig Marduk, Roger Jr. (crew verifying)**. So T3's 20-fighter extraction ≠ 20 fighters freely usable for WH — claimed fighters are refused by the assembler unless an approved exception names them (current exceptions: Cain-Elias, Deathfang, Zen — none is a T3 Tekken pull).

### 2.4 Tekken Tag Tournament 2 — roster documented, extraction gated

- Tree-reported **56 blobs**: direct docs/JSON (18–19 files incl. `ROSTER.md`, `STAGES.md`, `TEARDOWN.md`, `TEARDOWN-STATUS-20261025.md`, `EXTRACTION-RUNBOOK.md`, `CONTAINER-ANALYSIS-20261025.md`, `DATA000-XML-JOIN-20261025.md`, `DATA001-DATA028-DECODE-20261030.md`, `DATANNN-MAP-20261025.md`, `MVLT-GLYPH-MAP-20261030.md`, `TTT2-PC-PORT-ASSESSMENT.md`, `HEADER-LISTING.txt`, `INNER-LISTING.md`, `XDVDFS-LISTING.md`, `data001-section-table.json`, `data028-section-table.json`, `ttt2-inner-listing.json`, `INVENTORY.md`) + `tools/` 22 (tree-reported; top level: `god_surgical.py`, `remote7z.py`, `stfs_blobs.py`, `stfs_list.py`, `ttt2_virtual_god.py`, `xdvdfs_reader.py` + `lzx-decode/` and `surgical/` subdirs) + `extracted-small/` **13 hash-named files, live-verified** (98,304–339,968 bytes each, no plaintext names) + `pulls/pull-manifest.json` (1 file, live-verified) + `rigging-reference/` 1 + `ui/` 1.
- `ROSTER.md` lists **60 names (59 console + Dr. Bosconovitch)**, explicitly documented from public game data (Tekkenpedia), **NOT extracted from the archive** — the archive contains only opaque Xbox 360 STFS containers with no plaintext names.
- `TEARDOWN-STATUS-20261025.md`: the 13 GB `ttt2.7z` (72 files) was verified, but the **inner pulls are 9 `.bin` files whose manifest landed and whose binaries are NOT in the repo** (per the repo's rule against copyrighted game files in a public repo; binaries stay local / reproducible from release `ttt2-7z-v1`). The remaining blocker is the Namco container header (`0f f5 12 ed …`, high-entropy payload) — "cracking this header is the teardown's next hard step — it gates the character/model data."
- Library impact: bank `ttt2` = **pending, 0 moves**. Still missing vs WH: all TTT2-native movesets, models, animations — including the TTT2-only WH mappings the T7 coverage doc assigns to this lane (True Ogre→Chatur, Jun Kazama→Megami, Roger Jr.→Menajerii, male Raven→Pond).

### 2.5 Tekken 7 — models partial, native movesets/animations 0%

- Tree-reported **173 blobs**: `king/` 94 (live cross-check: 72 root blobs + `pantera/` 18 diffuse PNGs + `views/` 4 PNGs; root includes 1 FBX, King `_D/_N/_S` texture PNG sets, `License.txt`, 2 export scripts) + `tekkenmods-docs/` 59 (tree-reported; top level is `README.md` + `files/` dir) + `models/` 9 (`king-variants/` index + source-category dirs) + `arenas/` **1 file, live-verified** (`mishima-dojo_2024-map.rar`, 40,790,120 bytes) + `tools/` 1 (`umodel_linux`) + `ui/` 2 + `rigging-reference/` 1 (`tekken7-hand-arm.md`) + 6 top-level docs (`T7-STEAM-EXTRACTION.md`, `TEKKEN7-ROSTER-COVERAGE.md`, `TEKKEN7-ROSTER-MAPPING.md`, `tekken-missing4-catalog.md`, `tekken-model-catalog.md`, `tekken-model-pull-all.md`).
- Per `TEKKEN7-ROSTER-COVERAGE.md` (generated 2026-10-23, the doc of record for T7):
  - Fighter models (T7-native, repo + releases): **25 / 51 = 49%**; 5 more obtainable free (Paul, Lili, Lucky Chloe, Eliza, Lidia); 21 with no free T7 model found (incl. Law, Lars, Marduk, Jack-7, Lei, Kazuya, Devil Jin, Leo, Claudio, Gigas, Kazumi, Bob, Kuma, Panda, Geese, Noctis, Negan, Leroy, Fahkumram, Bryan-T7).
  - Fighter movesets (T7-native): **0 / 51 = 0%** — requires the 47 GB game paks. Fighter animations: **0 / 51 = 0%** (Akuma SFM pack ships a community animset — partial, the sole exception). Stances/win poses: 0 / 51. Stages: **1 / 34 ≈ 3%**. Audio (Wwise): 0%. Customization part meshes: 0 / 16 slot classes. UI: docs only, ~5%.
  - Priority-11 verdict: 3 held (Feng Wei, Hwoarang, Zafina), 4 blocked with no free source (Law, Lars, Marduk + Lucky Chloe obtainable-but-unpulled), 4 not in T7 at all (True Ogre, male Raven, Jun, Roger Jr. → TTT2/T5–T6 lanes).
  - Missing-4 catalog: Heihachi + Yoshimitsu found via community/GTA sources; **Bryan Fury (T7) NOT found, Jack-7 NOT found**.
- Library impact: bank `t7` = **pending, 0 moves**. T7 native extraction is blocked on game files (Steam paks) in the same way as the WWE Steam pulls — owner-side game access, not something this audit can supply.

### 2.6 What could go in a public PR vs what must not

**Could go in (original-derivative / public-structure data only):** roster docs and coverage matrices, container/format analysis docs, move-row frame-data structure (the form already in `teardown/tekken3/movesets/` CSV/JSON), catalog/mapping docs, rigging-reference docs, tekkenmods-docs knowledge, WH-original wiring/catalogs that cite a source game without embedding its files, and the T5/T7/TTT2 survey manifests (names, counts, hashes) — i.e. the same class of material as the docs already in these dirs.

**Must go in NO public PR:** raw commercial files — models (`.fbx`/`.glb` ripped from the games), textures (`.dds`/`.tim`/`.png` texture dumps), animations/motion banks (`.bin` motion data beyond the already-landed analysis form), audio/Wwise, ROMs/ISOs, and Steam-pak contents. Note: several such derived files are already present in `teardown/tekken3/` and `teardown/tekken7/king/` on public `main`; this audit flags that as an owner-routing question and does **not** propose adding more of them.

**Missing-material roll-up vs WH (59 fighters, 9,516-move library):**
- T7-native movesets/animations: 0% — pending bank, blocked on game paks.
- TTT2-native movesets/models: 0% — pending bank, blocked on container decryption.
- T5-native movesets/models: 0% — no bank at all, docs/survey only.
- T3-native movesets: extracted for 20 fighters + common, but law-gated to unclaimed/free fighters only; Mokujin missing entirely.
- T7-native models: 49% held (repo + releases) per the 2026-10-23 coverage doc; that doc, not this audit, is the source for the 25/51 figure.

---

## 3. Snow Leopard — bucket 404, repo file intact, owner re-upload item

### 3.1 Which "Snow Leopard" this is

Two different things share the name in this repo — do not conflate them:

1. **Pantera Attire 4 · SNOW LEOPARD** — the model tested here. `roster/pantera/attires/snow-leopard/pantera-snow-leopard.glb`.
2. **YUKIHYŌ, title "Snow Leopard Ninja"** — a separate WH fighter in `game/js/roster-full.js` (base Armor King, moveset king, model `yukihyo-attire1`). That fighter's model was NOT the subject of this bucket test.

### 3.2 Repo reference (live-verified)

- Repo file: `roster/pantera/attires/snow-leopard/pantera-snow-leopard.glb`, **7,434,348 bytes**, live-verified via Contents API (dir holds exactly `README.md` 1,971 bytes + that GLB).
- README (owner 2026-10-17): reskin of the older classic Pantera build into a snow-leopard colorway — blue tights, white head with snow-leopard rosette spots, blue eyes, pink nose; 4 embedded diffuse maps recolored, geometry/rig untouched; render proof `docs/tpose-refs/pantera-snow-leopard/p1_front.png`.
- Game wiring:
  - `game/js/assets.js`: `'pantera-snow-leopard': '../roster/pantera/attires/snow-leopard/pantera-snow-leopard.glb'`
  - `game/js/attires.js` (Pantera list): `{ model: 'pantera-snow-leopard', label: 'ATTIRE 4 · SNOW LEOPARD' }`
  - `game/js/asset-config.js`: `remoteBase: 'https://western-heart-assets.mhvnsnt.workers.dev'`, and `repoPathForModelUrl()` maps `../roster/…` to repo-relative `roster/…`, so the bucket URL the game requests is exactly:
    - `https://western-heart-assets.mhvnsnt.workers.dev/roster/pantera/attires/snow-leopard/pantera-snow-leopard.glb`
- Upload intent: `tools/deploy/r2-upload-manifest.json` (2,242 entries) contains this exact path as **entry 2183** (`repo_path` = `r2_key` = the path above, source blob `ab46d8730`). It was *meant* to be in the bucket.

### 3.3 Bucket test results (HTTP status only; no model downloaded, no model fabricated)

| Bucket path (HEAD unless noted) | Status |
|---|---|
| `roster/pantera/attires/snow-leopard/pantera-snow-leopard.glb` | **404 Not Found** (GET also 404, 137-byte XML error body) |
| `roster/pantera/attires/leomon/model.glb` (Attire 1, control) | 200 OK (GET 4,414,284 bytes) |
| `roster/pantera/attires/leopard-king/model-refit.glb` (Attire 2, control) | 200 OK |
| `roster/pantera/attires/classic/pantera-classic.glb` (Attire 3 base, control) | 200 OK (GET 7,625,916 bytes) |
| `roster/pantera/attires/crimson-rage/pantera-attire5-crimson.glb` (Attire 5, control) | 200 OK |
| `roster/pantera/attires/p2-wired/pantera-attire4-p2.glb` (Attire 6, control) | 200 OK |

Pantera-attire bucket coverage by HEAD: **5 / 6 = 83.3% present; Snow Leopard is the sole 404**. The bucket itself is up (controls return 200), so this is a **missing-object gap for this one key, not a bucket outage and not a path typo** — the key matches the manifest and the repo path character-for-character.

**Why the game may still load it anyway (fallback, not a fix):** `resolveAssetCandidates()` in `asset-config.js` tries remote → local → jsDelivr. The jsDelivr control for the same path returned **200 with exactly 7,434,348 bytes** (matching the repo size), and at 7.4 MB the file is under jsDelivr's 20 MB 403 threshold noted in `asset-config.js`. So the in-game failure mode is "remote 404, then fallback load", not necessarily a hard failure — but the remote-base primary is broken for this attire and should not be relied on as fixed.

**Incidental control (not the Snow Leopard finding):** `game/assets/models/pantera.glb` also returned bucket 404 on a GET check. That file is in `SHELL_BUNDLED_MODELS` (local-first), so its bucket 404 is lower urgency; it is noted here only so the owner can decide whether the bucket upload is missing more than one key. It was not investigated further in this task.

### 3.4 Snow Leopard owner blocker

**OWNER RE-UPLOAD ITEM: re-upload `roster/pantera/attires/snow-leopard/pantera-snow-leopard.glb` (7,434,348 bytes, repo blob `ab46d8730` per the manifest) to the `western-heart-assets` bucket at the exact key `roster/pantera/attires/snow-leopard/pantera-snow-leopard.glb`, or re-run the R2 upload for manifest entry 2183, then re-HEAD the URL above and confirm 200.** No replacement model was fabricated, and none should be — the repo file is intact and is the correct source.

---

## 4. Heavyweight templates — why they read very muscular, and a DRAFT adjustment

### 4.1 Source files

- `customization/templates/body-templates.json` — 9 templates: **3 Heavyweight** (super-heavyweight, powerhouse, showman), 3 Cruiserweight (technician, highflyer, luchador), 3 Women's (powerhouse-w, athletic-w, striker-w). Baked meshes: `customization/templates/meshes/*.glb`, 9 files, ~2.02–2.10 MB each (live-verified).
- `customization/templates/morph-sliders.json` — schema `wh.morph-sliders/1`, `span: 0.5`, `meta_max: 1.25`. **It contains NO per-template defaults.** It is a slider *catalog*: slider value 0 = the template's own shape; overall sliders are `b_weight` → `meta:mass` and `b_tone` → `meta:tone`, plus per-region muscle sliders (`b_delts` → Shoulders_Mass, `b_biceps` → Arms_UpperarmMass, `b_pecs` → Torso_BreastMass, `b_quads` → Legs_UpperlegsMass, `b_calf_m` → Legs_LowerlegsMass, `b_abs` → Abdomen_Tone, etc.). So the "defaults" the player sees are exactly the `body-templates.json` values below; the sliders only move *relative* to them.

### 4.2 All 9 templates, exact values from `body-templates.json`

| Template | Division | MB-Lab Mass | MB-Lab Tone | MB-Lab Age | Proportions muscle | Proportions weight | Proportions height |
|---|---|---|---|---|---|---|---|
| **super-heavyweight** | Heavyweight | **0.85** | 0.25 | 0.35 | 1.05 | **1.42** | 1.02 |
| **powerhouse** | Heavyweight | 0.45 | **0.75** | 0.30 | **1.15** | 1.12 | 1.00 |
| **showman** | Heavyweight | 0.50 | **0.90** | 0.15 | **1.22** | 1.16 | 1.01 |
| technician | Cruiserweight | 0.00 | 0.50 | 0.00 | 1.00 | 1.00 | 1.00 |
| highflyer | Cruiserweight | -0.25 | 0.80 | -0.10 | 1.10 | 1.02 | 0.99 |
| luchador | Cruiserweight | -0.50 | 0.55 | -0.15 | 0.85 | 0.86 | 1.02 |
| powerhouse-w | Women's | 0.55 | 0.85 | 0.20 | 1.20 | 1.25 | 1.03 |
| athletic-w | Women's | 0.05 | 0.70 | 0.00 | 1.08 | 1.02 | 1.00 |
| striker-w | Women's | -0.35 | 0.65 | -0.10 | 0.95 | 0.88 | 0.96 |

Averages:

| Group | Mass | Tone | Age | Muscle | Weight | Height |
|---|---|---|---|---|---|---|
| 3 Heavyweight (avg) | **0.60** | 0.63 | 0.27 | **1.14** | **1.23** | 1.01 |
| Other 6 (avg) | -0.08 | 0.68 | -0.03 | 1.03 | 1.01 | 1.00 |
| Difference (heavy − other) | **+0.68** | -0.04 | +0.29 | **+0.11** | **+0.23** | +0.01 |

### 4.3 Plain-terms explanation

Heavyweight bodies read very muscular **not because of Tone alone** — the heavyweight Tone average (0.63) is actually slightly *below* the other-6 average (0.68); highflyer (0.80) and powerhouse-w (0.85) have higher Tone and still read lean/athletic, not bulky. The muscular read comes from **two bulk factors stacked on top of each other**:

1. **MB-Lab Mass (bulk/size) is far higher.** Heavyweight Mass averages 0.60 vs -0.08 for the other six — a +0.68 gap. Mass adds overall bulk; Tone only sharpens/defines whatever bulk is already there.
2. **The proportions `muscle` multiplier scales the baked mesh a second time.** Powerhouse (1.15) and showman (1.22) are the two highest male muscle values, on top of their already-high Mass. Technician, the baseline, is 1.00. So the game bakes a big, defined MB-Lab body and then scales its musculature up again.
3. **Powerhouse and showman combine both:** Mass 0.45–0.50 (bulk) + Tone 0.75–0.90 (hard definition) + muscle 1.15–1.22 (second scale) = big *and* cut, which reads as "very muscular" rather than just "big".
4. **Super-heavyweight is the different case:** Mass 0.85 (highest of all 9) + weight 1.42 (highest of all 9) + Tone only 0.25 (soft). It reads huge and soft, not cut — its problem, if any, is sheer mass/weight, not definition.

Note on scope: powerhouse-w (Women's division, not counted in the 3 Heavyweight templates) actually rivals the heavyweights — Mass 0.55, Tone 0.85, muscle 1.20, weight 1.25. If the owner also thinks the women's powerhouse reads too muscular, the same draft logic applies to it, but it is **not** changed in the draft below because this task's heavyweight set is the 3 Heavyweight-division templates.

### 4.4 DRAFT adjustment — NOT merged, NOT applied, owner to judge

Nothing below was written to any repo file. If the owner approves, the change is to `customization/templates/body-templates.json` **plus a rebake** — editing the JSON alone will NOT change the on-screen body, because the game loads the already-baked `customization/templates/meshes/*.glb` files. Rebake path per the templates README is `tools/mb-lab/run_mblab_job.py` from the `mb_lab` spec; flag: the README also mentions a `specs/` dir, but **no `specs/` directory was found under `customization/templates/` in the live listing**, so the rebake inputs need verifying before anyone runs it.

| Template | Field | Current | DRAFT new | Why |
|---|---|---|---|---|
| super-heavyweight | Mass | 0.85 | **0.70** | Keeps it the biggest template, trims the extreme bulk |
| super-heavyweight | Tone | 0.25 | 0.25 (unchanged) | Already soft; do not make it cut |
| super-heavyweight | muscle | 1.05 | **1.00** | Removes the second-scale bump; bulk now comes from Mass alone |
| super-heavyweight | weight | 1.42 | **1.30** | Still heaviest by far; less cartoon-scale |
| powerhouse | Mass | 0.45 | **0.35** | Less bulk under the definition |
| powerhouse | Tone | 0.75 | **0.55** | Softens the hard-cut look; still defined, not smooth |
| powerhouse | muscle | 1.15 | **1.05** | Near-baseline second scale |
| powerhouse | weight | 1.12 | **1.08** | Small trim, keeps it heavier than technician |
| showman | Mass | 0.50 | **0.35** | Same bulk trim as powerhouse |
| showman | Tone | 0.90 | **0.65** | Biggest single change: 0.90 is the highest Tone of all 9 and drives the "movie-muscle" hardness |
| showman | muscle | 1.22 | **1.08** | Drops it from highest-muscle to athletic-w territory |
| showman | weight | 1.16 | **1.10** | Keeps it above technician, below powerhouse-w |
| All three | Age, height | as-is | unchanged | Age/height are not the muscular-read problem |

Draft result (averages, for the owner to judge): Mass 0.60 → **0.47**, Tone 0.63 → **0.48**, muscle 1.14 → **1.04**, weight 1.23 → **1.16**. Heavyweights would still sit above the other-6 averages (Mass -0.08, muscle 1.03, weight 1.01) — they would still read as heavyweights, just not as extremely muscular — and super-heavyweight would remain the largest template on every bulk measure. The `morph-sliders.json` defaults do not need changing for this draft, because slider 0 = template shape; players could already dial `b_tone` down in the suite, but that does not change the first-impression default this draft addresses.

---

## 5. Owner blockers — exact list

1. **Steam auth (WWE 2K20 / 2K22, and any T7 native extraction):** owner must run DepotDownloader / supply extracted game files. Agents never log into Steam. Blocks: 2K20 (App 1015500), 2K22 (App 1255630), T7 native movesets/animations (47 GB paks per coverage doc). No workaround was fabricated.
2. **Snow Leopard bucket re-upload:** re-upload `roster/pantera/attires/snow-leopard/pantera-snow-leopard.glb` to the `western-heart-assets` bucket at the exact key in §3.2, then confirm HEAD 200. No replacement model was made.
3. **TTT2 container decryption:** the Namco container header gates all TTT2 character/model data; the 9 inner-pull binaries are manifest-only in the public repo by design. Needs a decryption/reverse-engineering lane, not a re-pull.
4. **Heavyweight draft decision:** approve / amend / reject the §4.4 draft values. If approved, someone must also verify the MB-Lab rebake inputs (missing `specs/` dir flag) and rebake the 3 meshes — JSON-only edit will not change the game.
5. **Stale 2K19 README + public-repo raw-file routing:** `teardown/wwe2k19/README.md` still says "Awaiting extraction" after the merge, and raw 2K19 extracts already sit on public `main` despite the READMEs' private-repo rule. Owner/lane to confirm whether that routing stands or needs correcting; this audit changed neither.

## 6. What was NOT done (scope compliance)

- No PR created, no branch made, no repo file modified, no deploy run.
- No Steam login, no DepotDownloader run, no game-file download.
- No model fabricated (no Snow Leopard replacement, no heavyweight mesh, no Tekken/WWE model).
- `~/workspace/wh-sparse` untouched. Work was read-only API reads plus a killed/removed sparse-clone attempt in my own directory.
