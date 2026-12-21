# Western Heart local archive — 2026-12-20

Mars order: push everything, hold nothing hostage. This archive preserves the Western Heart lane's local work that was not verified on main, as chunked tar.gz parts (16 MiB parts, studio-tools route). Additions only.

## Contents / classification
- `root-text.tar.gz`: 5831 original batch docs/scripts/logs/manifests from mochiichao-work/western-heart-anims root + hidden_files.
- `retargeted.tar.gz`: 818 retargeted GLB/preview/cache files (CMU/UAL motion on original Dorowani/Gabu/human rigs).
- `previews.tar.gz`: 211 original preview renders.
- `ual2.tar.gz`: 2 Quaternius UAL2 CC0 files.
- `wh-sparse-superseded.tar.gz`: 11 superseded wh-sparse local versions preserved; main has newer versions, nothing overwritten.
- Already on main, not duplicated: 41 staging files (blob SHA identical at path without staging/ prefix) + 6 wh-sparse files (blob SHA identical).
- Needs Mars input, NOT in this archive: 18 staging-cape-jones files (cape-jones lane, not touched) + 7 credential-plumbing helpers in western-heart-update-20261102 (surrogate import; never push to a public repo). No secrets, ROMs, raw commercial game files, or downloaded videos are in this archive. Secret-pattern scan of anims text: 0 hits.

## Reassemble
For each archive: `cat parts/<name>.tar.gz.part* > <name>.tar.gz`, verify sha256 against manifest.json `archives`, then `tar -xzf <name>.tar.gz`. Full per-file size + sha256 + classification is in manifest.json (6945 entries).
