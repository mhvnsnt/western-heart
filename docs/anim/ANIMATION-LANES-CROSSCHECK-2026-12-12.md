# Western Heart — animation lanes cross-check (2026-12-12)

Repo: `mhvnsnt/western-heart`. Main read as text at
`cdba95f0b635e7bf4334149f9dbfd9baaffc8d17` (given as current main = live,
built 2026-12-10). No repo code was run, no browser, no merge, no
upload/delete. `~/workspace/agent_comms.md` was not read (quarantined).

Companion doc: `batch1-architecture-2026-12-12.md` in this same folder
defines Batch 1. This doc is the lane cross-check around it: who else is
touching animation / rig / moveset / targeting / model wiring, what main
already gained since 2026-11-15, and — per the priority addendum — whether
four local piles are already landed somewhere, so the coordinator does not
land them twice.

## Plain answer first

1. **No open lane is doing Batch 1.** Nobody else is binding the 25 `bf-*`
   fighters to their Urban Reign donor clips. No open PR touches
   `game/assets/movesets/bf-*.json`, the UR donor packs, or a `ur:` tier in
   attack selection. Batch 1 does not duplicate any open lane.
2. **Batch 1's real conflict surface is small and named:** `game/js/fighter.js`,
   `game/js/t3anims.js`, `game/assets/movesets/index.json` (plus tests and
   new `game/assets/anim/ur-charNNN/` packs). Only three open PRs touch any
   of those files: #713 (fighter.js + t3anims.js), #714 and #970
   (movesets/index.json). All three are old (Oct 22–24), two are
   conflicted ("dirty"), and none should be merged wholesale over current
   main — salvage slices only, the way #1843 salvaged #970.
3. **#1893 (bf-maime) is the one lane Batch 1 must coordinate with, not
   compete with.** It swaps Maime to AshLane's fixed model (textured,
   58-joint rig; Maime is male, per Jay in that PR). Batch 1's proof set
   includes Maime as the tightest rig case — that proof must run on
   whichever Maime model is on main when the batch lands, and the joint
   count in the architecture doc (22) is the old pull-in model, not
   #1893's 58-joint one. Land #1893 first or re-measure; do not assume.
4. **#1851 (T7 throw fix) is superseded by December main.** The Pantera/King
   T7 throw work it was prototyping landed bigger and better in
   #1873–#1877, #1878, #1881, #1900, #1902, #1903, #1906. Merging #1851 now
   would fight `game/assets/anim/t7/king/throws/index.json` and
   `game/js/t7-throw-clips.js` against that newer work. Verdict: do not
   merge; extract anything unique (proof videos, receiver notes) into a
   docs slice if wanted, then close with a reason.
5. **Main gained a lot since Nov 15 — do not re-do it.** 154 PRs merged,
   860 commits on main between 2026-11-15 and `cdba95f`. The big animation
   gains are listed in §4. Headline: Pantera = King T7 move-for-move
   (strikes 78/78, throws, chains, turnaround, intros/wins, full-body pose
   match on strikes and throws), a generic T7 fighter wire tool with
   Yukihyo + Demonio packs (#1909), all 35 T7 roster codes baked as data
   (#1882–#1886, explicitly not wired), DOA6 + VF5 + SCVI + SFIV/SFxT/USFIV
   banks/movesets, and a moveset library index of 54,455 moves / 128
   fighters (#1800).
6. **Local piles: none of the four is landed whole, and none should be
   landed whole.** Parts of each are already in the repo under other
   names/paths (details in §6). Landing any pile as-is would double-land
   the parts that are in and dump intermediates (plain GLBs, proof webms,
   an old clone's git packs, a 51.6 MB ELF) that were never meant to ship.
   Per-pile verdicts are in §6.

## Numbers by row (do not mix rows)

| Row | Count | How counted |
|---|---|---|
| Open PRs | 41 (7 draft) | `list_pull_requests` state=open, all pages |
| PRs merged 2026-11-15 → 2026-12-10 | 154 | closed PRs with `merged_at` ≥ 2026-11-15 |
| Commits on main in same window | 860 | `list_commits` sha=`cdba95f`, since 2026-11-15 |
| Merged PRs matching anim/rig/moveset/model/throw keywords | ~85 of the 154 | title/branch keyword match (rough row, labelled as such) |
| Open PRs touching Batch 1's three core files | 3 (#713, #714, #970) | file lists fetched per PR |
| Roster fighters | 85 | architecture doc count of `roster-full.js` |
| Batch 1 scope | 25 `bf-*` donor-bound + Bannon bank fix (not 26/26) | architecture doc |

Method limits, stated plainly: GitHub code search returned
`incomplete_results: true` with 0 items for every query (BF26, pile names,
etc.), so "not found by code search" is **not** used as evidence anywhere
below — pile verdicts rest on direct path checks, PR titles/bodies/file
lists, and commit titles. One PR read (#1569 get) hit HTTP 429; its file
list was fetched, its body was not. For PRs with >200 changed files, only
the first 200 file names were fetched; that is noted where it matters
(#1861, #1817, #1818, #1895–#1898, #1525).

## 1. Batch 1 conflict surface (what other lanes must not clobber)

From the architecture doc, Batch 1 will touch:

- `game/assets/movesets/index.json` — move 25 `bf-*` entries under
  `fighters`, add donor fields, add `bannon` entry.
- `game/js/fighter.js` — `MOVESET_MAP` bannon fix, `getRealMove()` copies
  `anim_ref`/`donor`, UR tier in `_attackClipPlan()`, lazy retarget in
  `_attackClip()`, donor preload in `_bindT3()`, root-motion decision.
- `game/js/t3anims.js` — UR donor pack registry/loader reusing the existing
  pack decode + retarget path.
- New data: `game/assets/anim/ur-charNNN/{skeleton,clips,rows.pack}.json`
  ×25, baked with the repo's existing UR tools.
- Tests: `test/ur-donor-binding.test.mjs` + attack-anim extension.
- Proof + handoff docs.

Claim these files on `BOARD.md` before starting (the board's own rule).
Everything below is judged against this surface.

## 2. Named lanes, one by one

### #1893 — bf-maime: AshLane's fixed Maime (open, unstable, updated 2026-12-06)

- **State:** open, not draft, mergeable_state `unstable`, +234/−2, 12 files,
  6 commits, head `claude/amazing-keller-p8644u@5385609`.
- **Touches:** `roster/bf-maime/attires/attire1/model-ashlane.glb` (new),
  `game/js/assets.js`, `game/assets/models/model-facing.json`,
  `game/js/material-status.js`, `tools/anim/ab_pose_probe.mjs`,
  `tools/models/fix_tripo_metallic.mjs`, `tools/rig_repair/{armpit,separate}.py`,
  proof under `docs/proof/2026-12-06/bf-maime-ashlane/`.
- **What it is:** Maime's Brutal Fist pull-in model lost its textures;
  AshLane holds the fixed version. PR swaps in that model (textured,
  58-joint rig) and records Jay's canon: Maime is male. `WH-STATE` lists
  #1893 as "Claude — do not touch."
- **Vs Batch 1:** **coordinate, do not duplicate.** No file overlap except
  `assets.js` (Batch 1 needs no assets.js change for the 25). But Maime is
  in Batch 1's proof set as the tightest rig. If #1893 lands first, the
  rig being proven is the 58-joint AshLane one and the architecture doc's
  "Maime 22 joints" line is stale. If Batch 1 lands first, its Maime proof
  is on the old model and must be re-run after #1893. Either order works;
  silently assuming either joint count does not.

### #1851 — Lane E: T7 throw fix (open, dirty, updated 2026-11-23)

- **State:** open, mergeable_state `dirty` (conflicted), +1324/−38, 52
  files, 1 commit, head `t7-throw-fix/lane-e-wireup-20261121@44e8f8a`.
  Body says DO NOT MERGE without the owner's call.
- **Touches:** `game/assets/anim/t7/king/throws/` (rebuilt receiver/escape
  clips + `index.json` +844/−12), `game/js/t7-throw-clips.js`,
  `game/tests/t7-throw-clips.test.mjs`, proof MP4s.
- **Vs Batch 1:** no direct overlap (Batch 1 does not touch T7 throws).
  **Vs current main: superseded.** Since Nov 23, main landed the full
  Pantera/King T7 throw program: reaction-list receivers/escapes (#1873),
  wired throw pairs with breaks and T7 damage (#1874, #1875, #1877), chain
  throws (#1878, #1900, #1903), pose warp (#1881), full-body FBIK pose
  match ≤0.0001 m (#1902), turnaround throws (#1906). #1851's rebuilt
  receivers and index edits predate all of that and conflict with it.
  Verdict: **do not merge.** If its proof videos or receiver notes hold
  anything December main does not, salvage as a docs-only slice; then
  close with the reason named. It is not a Batch 1 blocker either way.

### #1861 — God Within mode wiring (open DRAFT, dirty, updated 2026-11-30)

- **State:** draft, `dirty`, +23860/−139, 278 files, 91 commits, head
  `godwithin/wiring-20261126@5d0ec8e`. Body: "DRAFT — for CI proof only.
  DO NOT MERGE. The owner decides merges."
- **Touches (first 200 of 278 files fetched):** God Within docs set
  (`docs/GOD-WITHIN*.md`, unlockable character docs), workflows, `AGENTS.md`,
  `HANDOFF.md`, `CANON.md`; body lists `game/js/godwithin.js`, `modes.js`,
  `mainmenu.js`, `main.js`, `stages.js`, `rolypolys-hub.js`. No
  `fighter.js` / `t3anims.js` / movesets index in the fetched 200.
- **Vs Batch 1:** **no duplication.** God Within is a mode/canon lane
  (Devil Within / Urban Reign / Def Jam / Sato reskinned into WH canon).
  It talks about Urban Reign as a mode source; Batch 1 binds UR donor
  clips to BF fighters in versus fights. Different systems, different
  files. The only shared risk is canon wording (what UR material is
  called) and `main.js` if a future God Within slice and a Batch 1 slice
  both edit boot code — Batch 1's plan does not need `main.js`.
  Note: the God Within owner order itself already landed as canon docs in
  #1865 (2026-11-27), so #1861 is the wiring draft behind an already-
  recorded decision, not the decision itself.

### #1820 / #1835 / #1837 — model audit trio (all open, updated 2026-11-22)

- **#1820 Lane F model audit:** open, `dirty`, +120/−30, 7 files. Touches
  `game/js/attires.js`, `game/js/assets.js`, `game/assets/models/MODEL-STATUS.md`,
  `roster/TRIPO-REGISTRY.md`, attire-slot docs for chordz/scimitar/ryuji-rock.
  Finding: roster 85, 83 model keys resolve; genuinely missing were Byou,
  Ryuji (bare id), Kutz, Realizzt; Chordz/Scimitar/Cornerstone had models
  but no attire ladder. **Vs Batch 1:** no overlap (attire ladders, not
  donor binding). Partly overtaken by main: Scimitar's skin-explosion
  defect found here was fixed on main by #1844 (pose-safe re-encode,
  2026-11-22); Bannon's model wiring landed in #1838. Salvage-or-close
  candidate; do not merge wholesale against December `assets.js`.
- **#1835 Kutz Chordz canon:** open, `clean`, +11/−10, 1 file
  (`roster/chordz/CANON.md`). One fighter, two names, personality halves.
  **Vs Batch 1:** none. It is the only `clean` PR in this whole list —
  mergeable on its face, owner-held per HANDOFF. Note for batch work:
  Chordz's moveset attribution changed around this (Goh-based Kutz struck);
  any future Chordz batch must read current canon, not October mappings.
- **#1837 show-three-models proof:** open, `blocked`, +69/−0, 6 files,
  proof images + README only. **Vs Batch 1:** none. Its Scimitar blank-
  render evidence is the defect #1844 fixed on main. Docs/proof slice or
  close; nothing to duplicate.

### #1073 — moveset reconcile mega-batch (open, dirty, updated 2026-10-27)

- **State:** open, `dirty`, +1,292,908/−89,459, 11 files, 1 commit.
- **Touches:** 9 moveset files only — burger, demonio, diablo, kinpo,
  pantera, phantom, scimitar, skull, torch — plus a decision doc and test.
  Reconciles #1039 playable work with #1048 motbin wiring: one correct
  moveset per fighter.
- **Vs Batch 1:** **no file overlap** (no `bf-*` files, no index), but a
  **stale-truth hazard**: pantera/demonio/scimitar/skull/kinpo movesets
  have all been rewritten on main since Oct 27 (Pantera T7 program,
  #1909 demonio pack, moveset-fix waves P1A/P1B/P2/P3). Merging #1073
  would clobber December truth with October truth. Verdict: **do not
  merge wholesale.** If any of its 9 reconciliations still holds something
  main lacks, that has to be proven fighter-by-fighter against current
  main first — the burden is on the salvage, per fighter, not assumed.

### #970 — Batch2 moveset pull (open, dirty, updated 2026-10-24)

- **State:** open, `dirty`, +34,931/−22,728, 10 files, 16 commits.
- **Touches:** scimitar/slice/skull/zui/kinpo movesets,
  `game/assets/movesets/index.json` (+333/−109), 4 anim-gap docs.
- **Vs Batch 1:** **direct index overlap** — one of only three PRs touching
  Batch 1's index file. But it is already partly landed: #1843 (merged
  2026-11-22) took the clean slice (slice.json Dragunov + the 4 gap docs,
  which are on main today under `docs/anim/`). The rest (scimitar/skull/
  zui/kinpo rewrites + index) predates the November moveset-fix waves and
  the T7 program. Verdict: **do not merge; do not re-land the gap docs**
  (already in). Any remaining value needs a fresh diff against current
  main per fighter. Batch 1 must not wait on it and must not rebase onto
  its index.

### #908 / #875 — face-cone skin-weight rig fix (both open, dirty, Oct 23–27)

- **#875:** open, `dirty`, +871/−3, 117 files, 13 commits. Universal
  face-cone audit + fixer (`tools/rig/weight_audit.py` etc.), 163 of 279
  character GLBs processed before disk filled; modifies many roster GLBs.
- **#908:** open, `dirty`, +460, 45 files, 2 commits. Same bug, 37 models
  fixed + CI guard (`tools/rig-guard/face_weight_guard.py`).
- **Vs Batch 1:** **no file overlap** (Batch 1 re-exports no models), but
  two real interactions. (1) These two PRs duplicate **each other** — same
  bug, overlapping model sets, different tools. Only one should ever land,
  after a head-to-head; landing both double-edits GLBs. (2) If either
  lands and rewrites BF model GLBs, Batch 1's retarget stretch proof
  should be re-run on the rewritten models (weights changed under the
  same rig). Neither is a Batch 1 blocker; both are stale against
  December models (Pantera attires #1863, Maime #1893, etc.), so their
  GLB edits cannot merge as-is.
- Standing-rule note: any model re-export in a salvage must use Blender's
  own glTF exporter with morphs ON and counts verified — neither PR's
  approach should be copied blindly into a new batch.

### #713 / #1090 — Zen VF5 Dural (both open, Oct 22–25)

- **#713:** open, `unstable`, +17/−8, 4 files. Adds
  `game/assets/anim/vf5/dural/{skeleton,vf5_stance}.json`, edits
  `game/js/fighter.js` (+8/−8) and `game/js/t3anims.js` (+7) — **the only
  open PR touching Batch 1's two core code files.**
- **#1090:** open DRAFT, `dirty`, +7692/−1, 1 file
  (`game/assets/movesets/zen.json`). HELD FOR APPROVAL — Zen Dural layer
  (194) + Twelve layer (5) button map; must not merge without Jay's
  approval of the map/damage scale.
- **Vs Batch 1:** #713 is tiny and old; main has since gained the VF5
  complete teardown (#1827, merged 2026-11-22) and Zen canon fixes
  (#1806, #1825 — Zen's own Tripo body). Whether #713's stance wiring is
  already superseded by that work must be checked before anyone merges
  it; if it is still wanted, it should be re-cut as a fresh small PR on
  current main, sequenced **before or after** Batch 1's fighter.js/
  t3anims.js edits, not in parallel. #1090 stays held; Batch 1 does not
  touch zen.json and must not pre-empt Jay's button-map call.
- Canon guard: Zen is the Still Soul; Jin_soul is the Blade Soul, a
  different character from any donor named Jin. Donor data only, no
  donor-as-character anywhere in these lanes.

## 3. Other open lanes that touch the same systems

All 41 open PRs were listed; the ones not named above that touch
animation/rig/moveset/model systems:

| PR | State | Touches | Vs Batch 1 / verdict |
|---|---|---|---|
| #1892 wavu T5 frame data | open, blocked, 31 files | `docs/t7t8-reference/frame-data-t5/` only | No overlap. Data landing, ships no game data. |
| #1894–#1898 source landings (Tekken5_Tools, devilwithin-coop, T6 online, TTT2-PC, T5DR) | open, blocked | `tools/open-source/*` only | No overlap. WH-STATE: "do not touch." Note #1897 TTT2 tools could matter to a future TTT2 batch, not Batch 1. |
| #1817 WMXIX sweep / #1818 TNA sweep | open, blocked | `teardown/wwe-wrestlemania-xix/`, `teardown/tna-impact/` split archives | No overlap. Disk-sweep landings; main already has WMXIX CAW meshes/textures (#1772/#1773) — these are the disc/extraction remainder. |
| #1798 No Mercy leftovers | open, blocked, 5 files | `teardown/wwf-no-mercy/` move DB + AKI docs | No overlap. Companion to merged No Mercy bank work. |
| #1796 Roly-Polys hub / #1797 Tong-Nou transmigration | open, blocked | `game/js/rolypolys-hub.js`, `transmigration.js`, data | No overlap with Batch 1 files. Sato/mode lanes; same family as #1861 — coordinate canon wording only. |
| #1762 delete shifted textures/rom | open, blocked, 5,031 files, −30,179 lines | deletion of superseded extraction | No overlap, but it is a mass deletion: never merge without reading the deletion list (BOARD rule). |
| #1714 hair fit v6, #1702/#1701 Megami GNM face proofs, #1696 Megami verdicts, #1678 Megami×Angel pilot | open, blocked/dirty | Megami model/face/hair proof + canon docs | No Batch 1 overlap. #1701/#1702 duplicate each other (same GLB, two proof packets); #1678/#1701/#1702 all say do-not-merge until proof pass. One Megami truth must win before any Megami batch. |
| #1600 Roster-100 souls models | open, dirty, 47 files | rin/byou/tou/sha/kai/retsu/gyou models, cards, `assets.js`, `roster-full.js` | No Batch 1 files, but stale vs Nov 22 canon fixes (#1825 Zen/Gyou/RIN). Salvage per fighter only. |
| #1569 Pond model rebuild | open draft (body not fetched — 429), files fetched | Pond GLB on WH_Skeleton | No overlap. Model lane; Blender exporter rule applies to any salvage. |
| #1525 hair / #1526 eyes / #1527 tattoos+scars (creation suite) | open drafts, dirty | `customization/parts/*`, suite UI; #1527 also touches `game/js/fighter.js` | #1527 is a second fighter.js toucher — old (Nov 3), dirty, draft. Sequence after Batch 1 or re-cut; do not parallel-edit fighter.js. A clean slice of the wider #1057 suite already landed (#1842). |
| #1057 creation suite universal rigs | open, dirty, 16 files | suite UI, `packages/creation-suite/src/rig-adapter.js`, `assets.js` | No Batch 1 overlap. Partly landed via #1842 slice; remainder stale. |
| #826 T7 character select | open, dirty, 12 files | select screen | No overlap. |
| #714 Cornerstone moveset | open, dirty, 15 files | ryuji-rock movesets + `movesets/index.json` | **Index overlap** with Batch 1. Old (Oct 22); Cornerstone model/attire truth moved in #1820/#1837. Do not merge wholesale; re-cut if still wanted, sequenced around Batch 1's index edit. |
| #706 Ashlane→DOA map + Vain Abel | open, dirty, 34 files | claimed-map, DOA4/KOF3D federation movesets, vainabel.json | No Batch 1 files, but **mapping-truth hazard**: it locks Maime→Eliot (DOA) etc. from Oct 22. Batch 1 binds bf-* to UR donors per the donor-map on main; nobody should re-derive BF mappings from #706. DOA6 bank already landed (#1831) by another route. |
| #377 Keemap retarget | open, unstable, base is not main | vendored Keemap + proof it collapses Scarlett rig | DO NOT MERGE (its own title). Evidence lane only. Batch 1 must not use Keemap; it reuses the in-repo retarget path. |
| #182 rig auto-fix research | open draft, dirty | `tools/rig_repair/RESEARCH.md` (diff vs main is huge because branch is ancient) | DO NOT MERGE. Reference only. |
| #1072 music rotations | open, unstable | music pools | Not an animation lane; listed for completeness. |

**Targeting row, stated plainly:** no open PR and no merged PR since
Nov 15 is a targeting/lock-on lane (title/commit search: the only
"target" hits are retargeting). Targeting today is the swept-limb hitbox
following the playing clip (architecture doc) plus throw pair/grab logic
from the Pantera program. Batch 1 therefore does not duplicate a
targeting lane; its targeting duty is limb-label-vs-clip agreement in
proof, as the architecture doc says.

## 4. What current main already gained since 2026-11-15

154 merged PRs / 860 commits. Animation-relevant gains, grouped so no
batch re-does them:

**Pantera = King T7 program (the December spine).** Strikes/strings parity
78/78 (#1871 and predecessors); throw reaction-list receivers/escapes
(#1873); throw pairs wired with breaks + T7 damage (#1874, #1875, #1877);
chain-throw inventory (#1876) then Arm Breaker (#1878), Reverse Arm Slam
(#1900), remaining chains incl. RSSB/JGS/Pile Driver/crouch/air (#1903);
throw pose warp (#1881); full-body FBIK pose match on throws (#1902) and
on every single-fighter T7 clip (#1908); turnaround attacks (#1906);
intros/win poses/card (#1907); all six Pantera attires rigged + wired
(#1863). Open leftovers are named in WH-STATE (Ultimate Tackle, Pile
Driver damage question, FBIK floor/contact follow-ups) — a future batch
must start from that list, not from #1851.

**Generic T7 wiring + roster data.** Native TKMovesets2 bake tooling,
King check within 1e-5 (#1879, #1880); all 35 T7 codes baked as data in
5 PRs, explicitly **not wired** (#1882–#1886); fighter-id parity workflow
(#1887, #1888, #1890, #1891); generic `t7_fighter_wire.py` + Yukihyo and
Demonio moveset packs (#1909, merged 2026-12-10 — the newest thing on
main). Donor names in that data (e.g. Demonio's donor) are donor data
only, not characters. Next T7 batch = wire more fighters with #1909's
tool in WH-STATE's order; do not rebuild the tool.

**Moveset truth waves (November).** Library index 54,455 moves / 128
fighters (#1800); real T7 `anim_ref`s for 111 already-playing moves
(#1809); moveset-fix P1A deletions (#1790), P1B re-attribution (#1791),
P2 rebuilds incl. Baek + Bannon/Jeffry (#1792), P3 index hygiene (#1789);
Kevin canon moveset (#1822) + default model (#1836); Demonio Devil-slot
attachments (#1805); canon-moveset inventory (#1823,
`docs/canon-moveset-inventory-2026-11-21.md`). Any batch touching
movesets starts from this truth; October PRs (#970, #1073, #706, #714)
predate it.

**Other banks/teardowns landed.** DOA6 animation bank (#1831); VF5
complete teardown (#1827); SCVI teardown, 22 fighters (#1826);
SFIV 25 + SFxT 55 movesets (#1832); USFIV v6, 44 fighters / 3,853 moves
(#1845); No Mercy bank re-extract + full ROM (#1755, #1759) and move map
(#1757); WMXIX CAW meshes + specials + textures (#1772, #1777, #1773);
KoC2 extraction (#1770); T7 Steam meshes (#863); Urban Reign preview-clips
work product, 1,695 files (#1855 — see §6); finger-rig hand-pose driver
(#1839); WWE J_Hips root-motion decode (#1778).

**Model/deploy gains.** Bannon wired to his own bf-bannon model (#1838);
Scimitar pose-safe re-encode (#1844); Batch2 clean slice from #970
(#1843); big-model CDN packing (#1745, #1746) and cap-aware deploy
(#1744, #1788, #1828, #1905); creation-suite clean slice (#1842);
select-card audit (#911).

## 5. Repo docs state (BOARD / HANDOFF / WH-STATE)

- **`docs/handoffs/WH-STATE-2026-12-04.md`** — the freshest state doc.
  Updated 2026-12-09 to the true state; lists merged Pantera steps,
  open leftovers, roster wiring order, and "open PRs by other agents — do
  not touch: #1892, #1894–#1898, #1893." It is already slightly behind
  main: it describes step 7 (strike FBIK) and the generic T7 wire as
  in-progress branches; both merged 2026-12-10 as #1908/#1909, which is
  where `cdba95f` sits. Trust WH-STATE + the Dec 10 merges together.
- **`BOARD.md`** (root, set up 2026-12-04) — claim board. One active claim
  (docs workshop set). Standing ownership: models/animations/promo =
  MoneyManBusch (Grok Bot), Pantera first; open-PR backlog unclaimed,
  needs triage owner; Pantera throw-range decision is Jay's call. Its
  counts (40 open, 19 conflicted) are Dec 4 numbers; today is 41 open.
  Batch 1 should add its claim row here before editing.
- **`HANDOFF.md`** — last refreshed 2026-11-23, main tip then `32ec401`.
  **Stale.** Its owner-focus section (Nov 27: models/animations/promo from
  extracted data, Pantera first) still stands, but its state, open-PR
  list, and open-decisions list predate the whole December program.
  WORK_QUEUE item #2 already flags the refresh as owed. Do not plan a
  batch from HANDOFF alone.
- **`WORK_QUEUE.md`** (Dec 4) — triage 40 PRs, refresh HANDOFF, finish/
  wire T7 roster data, root README, checksum manifest, Pantera throw
  decision, land workshop set. Items 3 and 7 have since moved (roster
  data 5/5 landed; workshop set landed #1889); the queue doc itself has
  not been updated to say so.
- **`docs/team/TASKBOARD.md`** — seeded 2026-10-23, stale (claims from
  October). BOARD.md itself warns: if the two boards disagree, stop and
  reconcile; do not run two competing boards.
- **`docs/PR-STATUS.md`** — generated 2026-11-03, stale (20 open PRs then).
  Do not use its counts.
- **`docs/ANIMATION-PIPELINE.md`, `docs/MOVESET-COVERAGE.md`,
  `docs/anim/*`, `docs/rigs/RIG-AUDIT-2026-11-01.*`** — October/early-
  November references. Useful history; not current state. The current
  animation truth is WH-STATE + BUILD-LOG + the merged PRs in §4.

## 6. Local piles addendum — landed / already-in-repo / still-local

Checked by direct path existence on main at `cdba95f`, PR titles/bodies/
file lists, and commit titles. Code search was incomplete (see method
limits) and is not relied on. Nothing was uploaded, deleted, or run.

### 6a. `~/workspace/western-heart-audit` — 469M / 250 files

- **What it is:** 28 top-level audit/canon markdown docs, a 120-file
  `proof-piece1-fixes/` folder (22 webms — the bulk of the 469M — plus
  111 pngs, logs, probe scripts), frame folders, and now
  `batch1-architecture-2026-12-12.md` + this cross-check.
- **Already in repo:** 8 of the top docs are on main under `teardown/` —
  `TEARDOWN-PART-A/B/C/D/E`, `TEKKEN-TEARDOWN-SPEC.md`, `HIDDEN-9-MODELS.md`,
  `NINE-SOULS-CANON.md` (same filenames; byte-identity not verified).
  Do not re-land those 8.
- **Still local only:** the other ~20 docs (AUDIT, HEARTMIND set,
  PIECE1–8 briefs/diagnosis/playtest, BRUTAL-FIST-PULLIN,
  MOVESET-TEMPLATE-LIBRARY, PANTERA-HEARTMIND, F3 rerun), all proof
  webms/pngs/logs, and the two Dec 12 batch docs. No `western-heart-audit/`
  or `proof-piece1-fixes/` path exists on main; no merged/open PR title
  claims this pile.
- **Verdict:** **do not land whole.** Land selectively: the Dec 12 batch
  docs with the Batch 1 PR series (architecture doc already has a planned
  repo path), and any HEARTMIND/PIECE docs the coordinator names, as docs
  slices. The 469M of proof webms are intermediates — proof that matters
  should be re-rendered in-engine as MP4 per current standard, not
  bulk-landed. Nothing here blocks Batch 1.

### 6b. `~/workspace/western-heart-deploy` — 276M / 4,361 files

- **What it is:** mostly an old repo clone (`repo/.git` pack files are the
  bulk; 1,077 pack/idx/rev/promisor sets), plus 4 deploy reports
  (`DEPLOY-{f4a6e2d1,528aeea8,7847f735,2798c177}.md`), dry-run/push logs,
  a scratch tool and CDN verify script/log, dated Nov 15–16.
- **Already in repo:** the deploy *system* it was exercising landed and
  kept moving: cap-aware deploy (#1744), auto-deploy workflow (#1788),
  fetch-retry (#1794), cap-skip (#1828), Pages prune (#1905), and
  `tools/deploy/deploy_api.py` on main today. The clone's contents are by
  definition already in the repo's history.
- **Still local only:** the 4 DEPLOY reports + logs + scratch tool. No
  PR title claims them; no matching path on main.
- **Verdict:** **do not land.** The clone must never be pushed (it would
  re-land history and risk clobbering current main — the exact failure
  BOARD.md warns about). If the deploy reports have audit value, land
  them as a small docs slice; otherwise this pile is a deletion candidate
  **after** coordinator confirmation, not a landing candidate. (No
  deletion done here.)

### 6c. `~/workspace/cap-work` — 1.1G / 297 files

- **What it is:** the Nov 15–16 CDN-cap packing workdir: 12 plain/
  intermediate GLBs (`megami-plain.glb` 306M, dxmmii/yukihyo plain +
  plain85 variants, `phantom-rerig.glb`, kt/ph draco/meshopt/webp tests),
  gltfpack vendor build, audit scripts, `r2-manifest.json`,
  `model_urls.*`, PR body drafts (`pr-body.md`, `pr-body-batch2.md`).
- **Already in repo:** its *output* landed — #1745 packed 4 models
  (cain-elias, king-tyrant, gashadokuro, vixen `-cdn.glb` files + proof
  pngs) and #1746 packed 5 more (cyborg-x, dxmmii, megami-via-parvati,
  yukihyo-a2/a3 `-cdn.glb` + proof). Those `-cdn` GLBs and
  `docs/proof/2026-11-15/cap-cdn-pack/` pngs are on main. The PR-body
  drafts correspond to those merged PRs.
- **Still local only:** the plain/intermediate GLBs (pre-pack sources and
  codec tests), vendor build tree, r2 manifest, audit leftovers. No
  `cap-work/` path on main; no open PR claims it.
- **Verdict:** **do not land whole — the shippable output is already in.**
  Landing the 1.1G of intermediates would double-land models in a worse
  form and blow the deploy cap the work existed to respect. If a plain
  GLB is ever needed as a source, name that one file and land it
  deliberately. Otherwise deletion candidate after coordinator
  confirmation. (No deletion done here.)

### 6d. `~/workspace/urban-reign-redux/decoded` — 53M / 104 files

- **What it is:** `redux-runtime.elf` (51.6M — nearly the whole pile),
  `redux-movesets/` (30 JSONs: 29 named fighters + SUMMARY), `inputs/`
  (PPK-FORMAT, PPK-GEOMETRY, UI-SYSTEM, ppk probe, FAQ, iso strings,
  mission-ppk manifest), `editor-src/` (66 files, Redux Editor 0.5 source).
- **Already in repo:** the Urban Reign teardown generally is deep on main
  — `teardown/urban-reign/` has 42 entries (format docs incl.
  PPK-FORMAT/PPK-GEOMETRY/UI-SYSTEM by name, `tools/` with 36 UR tools
  incl. `ur_bank_convert.py`, `motion/` gyu banks, `preview-clips/` from
  #1855's 1,695-file landing, `redux/` with inventory/manifest/extraction
  docs + scripts). The general-pool UR packs Batch 1 must not confuse
  with donor packs are in `game/assets/anim/ur-general-*`. So the
  *knowledge* in `inputs/` is substantially landed under repo paths
  (byte-identity per file not verified).
- **Still local only:** `redux-runtime.elf` itself (no such path on main;
  no PR claims it), the `redux-movesets/` JSON set as a set (no
  `redux-movesets/` path on main; repo moveset truth is the donor-map +
  ur-char records + general pools), and the editor-src tree as-is.
- **Verdict:** **do not land whole.** The ELF is a 51.6M binary that needs
  an explicit coordinator decision (split pieces + manifest if it must
  land; never a plain push). `redux-movesets/` must not be landed as a
  second moveset truth beside `teardown/brutal-fist/donor-map.json` —
  if any of its 29 fighter files holds assignments the donor-map lacks,
  that is a per-fighter diff to prove, then a named slice. Editor-src:
  check against `teardown/urban-reign/redux/` + `tools/` before landing
  anything; likely mostly duplicated. Batch 1 needs none of this pile —
  its inputs are already on main.

## 7. Recommendations (order of operations)

1. **Claim Batch 1's files on BOARD.md** (`fighter.js`, `t3anims.js`,
   `movesets/index.json`, `game/assets/anim/ur-charNNN/`) and state
   25 donor-bound + Bannon bank fix — never 26/26.
2. **Sequence #1893 (Maime) explicitly** before Batch 1 proof, or re-run
   Maime proof after it. Record which Maime rig was proven.
3. **Do not merge** #1851, #1073, #970, #714, #706, #875+#908 (both),
   #377, #182 wholesale. Each is either superseded by December main or
   duplicates another lane. Salvage = fresh small slice diffed against
   current main, per fighter/file, with the burden of proof on the
   salvage. Close with reasons once salvaged or confirmed superseded —
   that is the BOARD/WORK_QUEUE triage item, and this doc is its
   animation-lane input.
4. **Keep #1090 held** for Jay's Zen button-map call; re-cut #713 fresh
   only if still needed after checking it against #1827/#1825, sequenced
   around Batch 1's code edits. Same for #1527's fighter.js touch.
5. **Next batches after Batch 1**, from already-decoded parts, in
   shared-flaw groups: (a) T7 roster wiring with #1909's generic tool in
   WH-STATE order (35 codes baked, not wired — that is the row);
   (b) BF stance/locomotion/reactions mining from donor banks + general
   pool (Batch 1 leaves these T3-proxy, stated); (c) Pantera leftovers
   named in WH-STATE. Each with animations + attacks + targeting +
   mapping rows stated separately, proof moving in-game.
6. **Piles:** land only named docs slices (Dec 12 batch docs first);
   never land `western-heart-deploy/repo`, cap-work intermediates, audit
   proof webms, or `redux-runtime.elf` without an explicit, separate
   decision. Deletion of local piles only after repo copies are verified
   by fingerprint — and that decision is the coordinator's, not done here.
7. **Refresh HANDOFF.md / WORK_QUEUE.md / PR-STATUS** as part of triage;
   until then, WH-STATE (Dec 9) + Dec 10 merges (#1908/#1909) is the
   current truth, and BOARD.md is the claim surface.

## Sources

GitHub API as text only: open PR list (41), closed PR list (500 sampled,
154 merged since 2026-11-15), commit list on main since 2026-11-15 (860),
per-PR get + file lists for all named/relevant PRs, file/dir contents at
`cdba95f` for BOARD.md, HANDOFF.md, WORK_QUEUE.md, BUILD-LOG.md,
docs/PR-STATUS.md, docs/ANIMATION-PIPELINE.md, docs/team/TASKBOARD.md,
docs/handoffs/WH-STATE-2026-12-04.md and Dec 9 Pantera handoffs, root/
docs/teardown/game/tools directory listings, and direct path checks for
the four piles. Local pile inventories by name/size/count only; no local
code was run. Companion: `batch1-architecture-2026-12-12.md`.
