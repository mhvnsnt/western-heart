# Western Heart — Showcase Lane C: visuals / proof inventory + batch plan

**Basis:** `mhvnsnt/western-heart` main `bdd7f04` (proof listings returned at that ref),
84 fighters in `roster-parsed.json`, `portraits-manifest.json` (root, SHA
`0310545aef105d8156bd09283123af5b7e36de4f`), and `proof/` directory listings only
(API/text reads via `/opt/hatch/bin/github call-read-tool get_file_contents`).
No repo code was run or checked out; no rendering was done. PR #1982 untouched.
Group sheets are **not** credited as per-fighter proof unless a manifest/filename
names the fighter — a thumbnail in a crowd sheet is not a showcase asset.
Denominators are stated on every number; nothing is blended across them.
`madelyn` is a morph/bone/joint/key test rig (board, owner Dec 22): kept in the
84 selectable/visual denominator, excluded from moveset denominators (83).

## Headline denominators

| Visual proof type | Have / denominator | What it actually is |
|---|---|---|
| Portrait manifest entry (stance posed, framed) | **56/84 framed** (57/84 entries) | `portraits-manifest.json`: 58 entries total = 57 roster + `sha` (not on the 84 roster). All 58 `stance:true`; `mariposa-monarch` is the 1 entry with `framed:false`. |
| Portrait on the fighter's own roster model | **≤51/84** | 6 roster entries pose a substitute model: `rin`/`byou` on `steve-fox`, `tou`/`kai`/`retsu`/`gyou` on `pantera` (roster models are `demonio-a1`/`byou`/`tou-body`/`kai-body`/`retsu-body`/`gyou-attire1`). Attire-suffix diffs (`zen-attire1`, `slice-attire1`, …) counted as own-model. |
| Individual stance/rig clip (own model, named file) | **2/84** | `proof/roster-rig-20261222/{pantera,bannon}-stance.mp4` (+ matching `-light.mp4`), plus 1 group `panel.jpg` (fighters not named in listing, not credited per-fighter) and `proof/arena5-roster-gate-20261221/bannon-stance/stance-f002.png`. |
| Named-move reel on the WH fighter's own model | **1/84** | Pantera only: `proof/tekken7-pantera-complete-dec21/pantera-complete-moves-proof.mp4` + contact sheet, and `proof/tekken7-pantera-throws-dec21/` throws reel + sheet (owner-approved, locked). |
| Named-move reels on T7 source bases (not WH models) | **50/50 T7 bases** | Waves 2–7 = 34 reels (6+6+6+6+6+4) + Pantera complete = 35/35 roster-wave graph bases; unwired-15 bake = 15/15 reels + contact sheets. Each wave dir also carries a group `contact-sheet.png` + `gate.json`. These prove the *bank*, not the WH fighter wearing it. Board: wired distinct WH fighters 36/50; the 15 baked bases are standalone `t7-<code>`, WH assignment owner-owed. |
| Fighting proof (in a match clip) | **2/84 fighters; 0% owner-judged** | Pantera vs Tobi only: `proof/western-heart-smooth-match-20261221.mp4` (37.0 s) and `-20261222.mp4` (53.5 s, wall-break/KO/round 2), frames in `proof/smooth-match-202612{21,22}/`. Owner-judged fight-proven stays 0% until V judges/playtests. Older `playable-match-20261221.mp4` is rejected and stays rejected. |
| Numeric dynamic gate (not visual) | **84/84 measured, 16/84 clean** (arena5, 10 Hz) | `proof/arena5-roster-gate-20261221/roster-dynamic-gate.json`. Board's later 60 Hz run (`proof/roster-rig-20261222/roster-dynamic-gate-60hz.json`): 83/83 measured, 19/83 clean, missing clips 12/83. Clean ≠ showcased; it only says stance/walk/light deform within tolerance. |
| Group/menu sheets (not per-fighter credit) | — | `proof/03b-char-select.png`, `proof/arena-roster-20261221/contact-sheet.png`, `proof/arena-roster-finish-20261221/roster-sheet.png`, `proof/laneJ-menus6-roster84-20261221/01-menus-6of6-cards.png`, `proof/lane3-contacts-20261221/contacts-proof-sheet.png` + `leglock-foot-contact.gif`. Useful as capture-route proof, not as 84 showcases. |

## Who has NO individual visual proof

**26/84 have no individual visual proof at all** (no portrait entry, no named
stance/rig clip, no named reel, no match clip) — the entire `bf-*` block except
Bannon, plus the test rig:

`bf-aaron-ruben, bf-brutus, bf-cipher, bf-cody, bf-echo, bf-edwin-kennedy,
bf-el-toro-de-oro, bf-finxsse, bf-hall-nighter, bf-hollow, bf-jager, bf-kobra,
bf-maime, bf-master-sensei, bf-onyx, bf-pablo, bf-stan-combs, bf-static,
bf-stick-up, bf-tarzanian-devil, bf-titan, bf-triple-xxx, bf-tyneshia, bf-viper,
bf-wreck-patterson` (25) + `madelyn` (1, test rig — panel only, no moveset owed).

**27/84 have no portrait entry** = the 26 above + `bannon`. Bannon is partially
covered outside portraits: stance PNG + `roster-rig-20261222` stance/light clips
(2 clip types), but no portrait, no named-move reel, no match clip.

**Partial-coverage flags on the 57 with portrait entries:**
- Substitute-model portraits (re-capture owed): `rin, byou, tou, kai, retsu, gyou` (6/57).
- Unframed: `mariposa-monarch` (1/57; 246 bones — framing, not stance, is the gap).
- Stance source split across the 58 manifest entries: `cmu-14_01` 43/58, `tekken-bank` 15/58.
  A CMU stance portrait is not evidence the fighter's own bank stance works.
- Missing stance/walk/light clips at the 60 Hz gate (12/83): `zen, kinpo, waterfall,
  scimitar, cyborgx, michiko, bruno, slice, vainabel` (all three), `burger` (light),
  `megami` (walkFwd), `menajerii` (light). Their portraits exist; their motion proof does not.
- Everyone except Pantera (83/84) lacks an own-model named-move reel; everyone except
  Pantera/Tobi (82/84) lacks match footage. This is the real showcase gap — portraits
  are 2/3 done, motion showcase is ~1–2 fighters deep.

## Showcase batch plan (in-engine / GPU, $0, no slow CPU)

**Per-fighter deliverable (4 assets, all from the live engine build, never a
re-render of a proof):**
1. **Stance still** — own model + own bank stance, select-screen PreviewPane route
   (the route `portraits-manifest.json` already documents), 1280×720 PNG, framed
   head-to-toe with margin, neutral arena backdrop, name plate burned in.
2. **Skeleton overlay still** — same frame/camera with bone/joint overlay drawn
   in-engine (joint dots + bone lines + bone count label), so rig quality is
   judgeable at a glance; catches handcuff/ankle/knee-back defects visually.
3. **Moveset reel** — 20–30 s MP4, 1280×720, 60 fps CFR: stance loop → walk fwd/back
   → light/heavy → 6–10 named signature moves with name captions (notation + WH move
   name), 1 throw/grapple where the bank has one, hit-stop/contact frame held 0.5 s.
   Reuse the gated T7 bank clips; the reel proves them *on the WH model*.
4. **Fight clip** — 15–20 s in-engine vs a fixed sparring partner (Pantera, the
   approved floor) on one standard arena: intro stance, exchange both ways, one
   knockdown, round-end pose. Same partner/arena/camera for all 84 so clips compare.

**Capture route:** headless in-engine capture (WebGL build in-repo / PreviewPane
route) driven by a batch script on free GPU (Colab/Kaggle/Oracle per TOP LAW #1,
or local GPU if present) — one process per batch, deterministic seed/camera/light,
assets written straight to `proof/showcase-<batch>/` with a `manifest.json`
(fighter, model, bank, clip names, sha256 per file). No CPU software rendering,
no per-fighter manual sessions. Encode once from the master frames (one resample
max, quality-gate rule); contact sheet per batch generated from the masters.

**Batches of 12 (7 batches × 12 = 84), roster order; execution order 6 → 7 → 5 → 1 → 2 → 3 → 4**
(missing-visual block first, then substitute-model/missing-clip repairs, then the rest):

| Batch | Fighters (12) | Priority note |
|---|---|---|
| 1 | rin, byou, tou, kai, retsu, zen, gyou, pantera, demonio, phantom, diablo, skull | 6 substitute-model portraits re-captured here; zen stance bank is private/Dural — flag, don't substitute |
| 2 | samura1, sakura, zui, kinpo, waterfall, kingtyrant, burger, awapop, scimitar, purplerain, nightwolf, dio | kinpo/waterfall/scimitar missing clips; burger light |
| 3 | cyborgx, michiko, star, torch, bruno, negativo, thor, yukihyo, slice, docfrank, baek-master-white, mariposa-monarch | cyborgx/michiko/bruno/slice missing clips; mariposa framing fix |
| 4 | dxmmii-patchwork, charger, dorowani, chatur, pond, ryusan, tobi, megami, menajerii, kronos, deathfang, ryuji-rock | megami walkFwd, menajerii light; tobi fight clip already exists (re-cut to standard) |
| 5 | koreshi, rave, buffalo-bill, vainabel, cainelias, chordz, gashadokuro, aotsuki, silvertongue, bf-aaron-ruben, bannon, bf-brutus | vainabel missing clips; first no-visual fighters |
| 6 | bf-cipher, bf-cody, bf-echo, bf-edwin-kennedy, bf-el-toro-de-oro, bf-finxsse, bf-hall-nighter, bf-hollow, bf-jager, bf-kobra, bf-maime, bf-master-sensei | **Run first:** 12/12 no visual proof today |
| 7 | bf-onyx, bf-pablo, bf-stan-combs, bf-static, bf-stick-up, bf-tarzanian-devil, bf-titan, bf-triple-xxx, bf-tyneshia, bf-viper, bf-wreck-patterson, madelyn | 11/12 no visual proof; madelyn = stance+skeleton panel only (test rig, no reel/fight owed) |

**Gate criteria (a batch ships only if all pass; FAIL = fix, don't show):**
- **Completeness:** 12/12 fighters × 4 assets (madelyn × 2) present in manifest with
  sha256; denominators reported as `n/12` per batch and cumulative `n/84`.
- **Identity:** model in frame = roster model for that id (no steve-fox/pantera
  substitutes); name plate = roster name; bank named in manifest.
- **Framing/sharpness:** full body in frame with margin in stance + overlay stills
  (the mariposa failure), no clipped head/feet, master-resolution PNG (no upscale).
- **Rig honesty:** skeleton overlay joints track the mesh (no detached/handcuff
  limbs); dynamic-gate status quoted per fighter from the 60 Hz gate — a fighter
  with known crush/ankle fails is labeled FAIL in the sheet, not hidden or posed around.
- **Motion:** reel/fight clips 60 fps CFR, no frozen/duplicated-frame stretches,
  every captioned move actually plays; contact frames show limb-to-target contact.
- **Provenance:** captured from the in-engine build at a named main SHA; proofs are
  outputs only, never inputs to the next batch; one batched push per batch.
- **Owner verdict:** batch contact sheet + reels to V per batch; showcase % moves
  only on owner-judged batches (same rule as fight-proven), reported as `judged n/84`
  separately from `captured n/84`.

**Expected end state:** captured 84/84 stance+overlay, 83/83 reels+fight clips
(madelyn excluded), portrait manifest regenerated to 84/84 own-model framed,
substitute-model count 0/84, no-visual count 0/84.

— Muse Cape (showcase lane C)
