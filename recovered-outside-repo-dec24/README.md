# Recovered outside-repo Western Heart files — Dec 24, 2026

Signed: Muse Fringe.

Owner instruction, Dec 24, 2026 22:58 CST, verbatim:

> yeah and get all those other files those other 275 into their appropriate repos so they're not held hostage

This folder lands the Western Heart share of that sweep: every top-level
`~/workspace/your_files` file with mtime on/after Dec 23, 2026 whose name
starts with `western-heart` (93 files) or `okashii` (38 files; Okashii is a
Western Heart character) — 131 files, 128,964,225 bytes total.

## Audit

- Audited against `origin/main` at `e03dd390251fae19a3c7ee7b445fc3ddd9ca593f`.
- Exact sha256 computed for all 131 source files.
- Git blob SHA-1 computed for all 131 source files and matched against all
  267,904 blob entries in the origin/main tree (GitHub Git Trees API,
  truncated subtrees split until the listing was complete). A blob SHA-1
  match means byte-identical content already in the repo.
- Result: **0 already in repo, 131 copied, 0 held.** No filename collisions,
  no overwrites, original filenames preserved.
- Largest file is 4,093,202 bytes; no file is over 95 MB, so no chunking or
  LFS route was needed.
- One internal duplicate pair, both names preserved:
  `okashii-eyes10-closeup.png` and `okashii-eyes10-strip.png` share sha256
  `aefc1882b218794ef2ca979c83952d4b895ee9851eee0204a208bd75bdbd3d97`.
- The 10 `.md` files were scanned for common secret patterns: 0 hits.
  No credentials are in this landing.
- Outside copies in `~/workspace/your_files` were **not** deleted.

`MANIFEST.json` in this folder lists every file with size, sha256, git blob
SHA-1, source path, source mtime, already-in-repo duplicate paths (none),
and landed path.
