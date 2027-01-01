# God Within branch repair — 2026-11-29

## What happened

The branch `godwithin/wiring-20261126` was gutted. Tip `6a673fb` ("Production log:
God Within expansion design landed") held a tree of only **12 files (4 top-level
entries)**. The full branch at `e2b6839b` (2026-11-27) held **42 top-level
entries, 64,651 files** — the whole game. `game/js/godwithin.js` returned 404 at
the tip, and PR #1861's diff could not be computed (API reported additions 0 /
deletions 0 / changed_files 0). The PR must not have merged in that state.

## Cause (verified)

`push.sh` passed the **COMMIT sha** as `base_tree` in the GitHub create-tree API
call. GitHub accepts it, but builds a tree containing only the files that call
lists. Every post-`e2b6839b` commit therefore replaced the branch tree with a
tree of only its own files:

- `7c9849d` menu-art P1 (first gutting commit — tree fell to 6 files)
- `068652f`, `2a6e608`, `718cbb4` content inventory 1–3/3
- `2c4d443` inventory production log
- `8944070` heartmind wiring, `f52818e` brawler proof
- `873da74`, `ccea566`, `85f3fa2`, `6f71c5b` expansion design 1–4/4
- `6a673fb` expansion production log (tip at repair time)

A second variant of the same bug lived in the menu-art lane's `push-p1.sh`: it
resolved the tree sha correctly, but passed `base_tree` via `-f` alongside
`--input` — `gh --input` replaces the request body, so the flag was silently
dropped and the tree again held only the listed files.

**Nothing was lost.** `e2b6839b`'s tree holds the full game, and every gutted
commit's files live in its own tree.

## Repair

Repair commit **`e86f8d28646d7af9d58e71e95e64ede3d3a50642`** (on top of `6a673fb`,
normal commit — no rebase, no force-push, history preserved):

- New tree `920f074a1dcf242fda5665782216abe50acfb7eb`, built with
  `base_tree` = `e2b6839b`'s **TREE** sha `cb6ffacefcf14106bcade500590156ca54e4aa07`
  (never the commit sha), overlaid with all 12 tip files, later wins.

## Verification (read back via the API at the new tip)

- Top-level entries: **42** (was 4).
- `game/js/godwithin.js` `b1c2b0af`, `modes.js` `569d4513`, `brawler.js`
  `63b4677a`, `dream-system.js` `341e8287`, `rolypolys-hub.js` `55414050` —
  all restored from `e2b6839b`. `godwithin.js` blob 50,639 B.
- `docs/GOD-WITHIN.md` `bff9ab30` (matches `e2b6839b`),
  `docs/GOD-WITHIN-CONTENT-AND-TRANSLATION.md` `7b3f492f` (51,014 B),
  `docs/GOD-WITHIN-EXPANSION-DESIGN.md` `2c436905`.
- Heartmind wiring: `game/js/main.js` `13c2c71b`. Brawler proof:
  `.github/workflows/game-checks.yml` `4a1768bd`,
  `test/e2e/heartmind.e2e.mjs` `38840d23`. Menu-art: `game/js/mainmenu.js`
  `ce0f3958`, `game/index.html` `c4041543`, `game/menu-art.css` `b0d4428c`,
  `test/e2e/menu-art.e2e.mjs` `ab5c0251`.
- PR #1861 diff computes again: **5,600 additions / 36 deletions / 26 files**,
  head `e86f8d2`, mergeable: true.

## push.sh fixes (base_tree = TREE sha)

- `~/workspace/_god-within-content-inventory-20261129/push.sh` — fixed (was
  passing commit sha).
- `~/workspace/_god-within-expansion-design-20261129/push.sh` — fixed (same).
- `~/workspace/_god-within-unlockable-characters-20261129/push.sh` — fixed
  (same).
- `~/workspace/_wh-main-menu-art-drafts-20261129/push-p1.sh` — fixed (base_tree
  moved inside `tree-in.json`; `-f` + `--input` dropped it).
- `~/workspace/_clone-cleanup-20261121/push.sh` — already correct (resolves
  `.tree.sha`); no change.

## Not in this repair

The story+canon doc (`GOD-WITHIN-STORY-AND-CANON.md`, 126,090 B, held local by
its lane) was NOT pushed — it has a pending Byou/Zui correction and pushes
separately after this repair.

## Standing rule

**base_tree is always a TREE sha.** Resolve it with
`gh api repos/<repo>/git/commits/<head> --jq '.tree.sha'` and pass it inside
the tree JSON body — never as a bare commit sha, and never via `-f` alongside
`--input`. Verify the new tree's top-level entry count after every push.
