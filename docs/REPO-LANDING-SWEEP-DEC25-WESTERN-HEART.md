# Western Heart repo-landing sweep — Dec 25, 2026

Signed: Muse Fringe

## Baseline
- Disk before: 88G/150G (59%), 62G free. your_files 864 entries / 5.0G (all lanes).
- Biggest in this lane: `wh-rigall-dec23` 9.2G.

## Inventory (exact)
- 84 top-level work dirs: `~/workspace/wh-*` + `~/workspace/western-heart*`. None is a top-level git clone (no `.git` at top level).
- 26 nested git clones (maxdepth 4): 20x `mhvnsnt/western-heart`, 1x local-path remote (`wh-rigall-dec23/repo2` -> `wh-wave-dec22/repo`), 5x third-party tool clones under `western-heart-sf6-t8-dec24/pull/` (RE-Mesh-Editor, TekkenMovesetExtractor, sf6-mod-viewer, sf6-sensei, tekkendocs — all clean, upstream-clean, not ours to land).
- Also: `bannon-wh-source-dec22`, `god-molecule-western-heart-dec20`, `god-molecule-western-heart-upgradeD-dec20`, `universal-walk-leonida-v30/wh-src` (clean, main 02e6847e728b), goals `western-heart-announcer-pack-merge`, `western-heart-to-100`.
- your_files: 108 files matching `*western*` (107 by `western|^wh-` grep + hit-effects-actual panel).
- Downloads/tmp/home: no Western Heart work found (only `/tmp/wh-tree.{txt,err}` scratch from another lane, Dec 25 18:05 UTC).

## Nested-clone audit vs origin
- Partial snapshot clones (most of tree deleted in index, ~263k-268k staged deletions — NOT real work, never commit): `western-heart-fix2082-dec23/repo` (267878), `western-heart-movesperfect-dec23/repo` (267770), `western-heart-prproof-dec22/repo` (267766), `wh-laneB-dec25/repo` (268040, HEAD = main 45b6b18fc9e8), `wh-retsu-tripo-dec23/repo` + `work` (267878 each), `wh-smooth-dec21/repo` (263431).
- Clean, pushed, lane branches already open as PRs (ahead of main, upstream ahead=0): diocharger/rig-fixall 5d5ed6a622c5 (+14), molecule-attire 3a645755982f (+1, PR #2132), okashii-correct 53472249c7e5 (+1, PR #2092), srcbase/dio-charger 2bed3530b5f6 (+1, PR #2063), fightingengine repo-fe 743d16171bc0 (PR #2160, see below).
- Clean, no upstream set, commits exist on GitHub (compare API): megami-dec23 7de342471f13 (PR #2136), proofsystems 91c0f981b114 (PR #2089), roster-dec23 0f8e11523075 (PR #2068).
- Small real dirty (preserved, not blind-committed): `western-heart-molecule-dec24/repo` 72 deletions (partial-tree), `western-heart-roster-dec23/repo` 12 (10 M + 2 untracked anim/attire dirs), `wh-rigall-dec23/repo` 50 (staged rig-texture fixwave + untracked tools; superseded by PR #2003/#2010/#2082 batch lanes — owner/Cape call, not blind-landed).
- Clean at old main 02e6847e728b: arena-merge, lockfix-law, wh-src.

## Open PRs: 168 total
- 100 on page 1 + 68 on page 2. Many stacked (base != main), HELD / DO NOT MERGE / DIAG ONLY / DELETION titled (e.g. #1090 HELD, #1762 DELETION, #2008 DIAG, #377/#182 do-not-merge). None blind-merged.
- PR #2160 FightingEngine/RETKON: MERGEABLE/CLEAN, not draft, +29878/-0, 9 files, all 16 checks pass (1 skipping). MERGED to main 2026-12-25: merge commit `c0dda504a98469c51edbfe0e49dc694667d81cc5`, verified read-back on origin/main. [skip netlify] in title + merge subject.
- PR #2162 hit-effects: MERGEABLE/BLOCKED, canon-names + instruction-gate FAIL, 4 checks pending, updated minutes before audit (active lane). NOT merged.
- PR #2161 arena-clean: BLOCKED, instruction-gate fail, body labeled PARTIAL. NOT merged.
- PR #2158 Okashii bake: BLOCKED (+13567/-22, 206 files). NOT merged.
- PR #2146 quality-lock: CLEAN, all checks pass, +2131/-0 — merged, BUT base was stacked branch `opening-fight-scene-20261224` (PR #2141), not main. Merge commit `fe0badef2e7dd88192ae5de915e5367acaaa6f1d` is on that stack, NOT on origin/main (compare main...fe0bade = diverged +47/-18). PR != main; lands only when #2141 (UNSTABLE, +193531/-3, 99 files) lands.
- PR #2159 (merged Dec 25 05:13 UTC) already landed 131 recovered your_files files to `recovered-outside-repo-dec24/`.

## your_files hash audit vs origin/main tree (45b6b18f, 268040 files / 195242 blobs)
- 93/108 files hash-identical to a blob already on main (66,827,183 bytes). Verified copies; sweep-eligible.
- 15 not on main (19,666,331 bytes):
  - 7 god-molecule-western-heart Dec20 files (17,880,211 bytes) — God Molecule lane, not landed here.
  - western-heart-arena-clean-dec25 audit+panel (339,627) — in PR #2161 branch, PARTIAL/blocked.
  - western-heart-fightingengine 2 panels (179,560) — landed by this sweep PR to `proof/fightingengine-dec25/`.
  - western-heart-hit-effects 2 panels (787,122) — active lane PR #2162, preserved.
  - western-heart-tarzanian-devil panel+mp4 (479,811) — active Dec 25 lane, preserved.

## Landed this sweep
- PR #2160 -> main `c0dda504a984` (above).
- Sweep PR (this doc + 2 FightingEngine panels), [skip netlify], signed Muse Fringe. SHA recorded in final report after merge/read-back.
- Secret scan: landed files are 2 PNG panels + this markdown; no credentials, no `.env`/keys. No file >1MB, no chunking needed.
- Netlify: all merges [skip netlify]; no deploy triggered by this lane.

## Sweep / disk freed
- Only hash-verified copies are sweep-eligible. 93 your_files copies (66.8MB) verified on main — deletion left to the coordinated sweep so the owner-facing proof copies are not removed lane-by-lane without the parent call. GB freed by this lane so far: 0 (honest; no unverified deletion).
- 84 work dirs + 26 nested clones preserved: most contain unique proof/model material whose PRs are still open/stacked; deleting before those PRs land would lose the only local copy. `wh-rigall-dec23` 9.2G is the big one — sweep only after its fixwave PRs (#2003/#2010/#2082) resolve.

## Remaining hostages (exact)
1. 168 open PRs (stacked Okashii eyes2-12/bake #2143-#2158, Rin/Retsu Dec23 stack, Cape #2141/#2138/#2137, HELD/DIAG/DELETION) — need owner/Cape merge order, not blind merge.
2. PR #2162 hit-effects (failing canon-names + instruction-gate, active), #2161 arena PARTIAL, #2158 Okashii bake BLOCKED.
3. Active Dec 25 trees preserved untouched: `wh-hiteffects-custom-dec25`, `western-heart-fightingengine-dec25` (648M, repo-fe clean/pushed), tarzanian proof in your_files.
4. Small dirty trees: molecule-dec24/repo, roster-dec23/repo, wh-rigall-dec23/repo (above).
5. 7 god-molecule Dec20 your_files (God lane) + 93 verified your_files copies awaiting coordinated sweep call.

Signed: Muse Fringe
