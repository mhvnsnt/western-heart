# Local staging archive — 2026-11-02 folders, landed 2026-12-20

Archive of finished report and staging-checkpoint files that were still only
on local disc in four folders: cj-wh-wire, wh-coord-reports, wh-roger-draft,
and western-heart-update-20261102. Landed additions-only so the work is in
the repo and verified on main, per the disc-to-repo rule.

## What is here (31 files)

- cj-wh-wire/cj/ and jobs.txt: Cape Jones rigging/show source copies used as
  staging inputs for the Western Heart retarget wiring. The adapted, wired
  versions already live in tools/retarget/cape-rigging/ and
  tools/retarget/show-retarget/ on main; these are the provenance inputs.
  Some scripts contain absolute local paths from the staging machine and are
  archived as checkpoints, not wired tools — do not run them as-is.
- cj-wh-wire/pr1/: earlier cape-rigging checkpoint. A larger adapted version
  is already on main at tools/retarget/cape-rigging/.
- cj-wh-wire/wh/mblab-readme.md: earlier MB-Lab readme checkpoint; the
  current version is tools/mb-lab/README.md on main.
- wh-coord-reports/: 2026-11-02 coordinator reports (heavyweight draft,
  parts/hair audit, Roger bank draft + report, WWE/Tekken/Snow Leopard/
  heavyweight audit). Historical reports; later docs on main supersede
  parts of them.
- wh-roger-draft/: generator scripts for the Roger bank draft above.
  Archived as checkpoints; they contain absolute local paths.
- western-heart-update-20261102/STATUS-20261102.md: dated status note,
  superseded by later work, kept as a checkpoint.

## What was deliberately not landed here

- Six cj-wh-wire/wh/ files that are exact byte-for-byte duplicates of files
  already on main (tools/retarget/README.md, tools/auto_rig/README.md,
  tools/retarget/retarget_tekken.py,
  tools/auto_rig/backends/skeleton_template.json,
  tools/retarget/tekken-bonemap.json,
  tools/retarget/tekken_skeleton_base.json) — verified by size and blob SHA.
- Scratch GitHub-API helper scripts (cj-wh-wire/fetch.py, cj-wh-wire/gh.py,
  western-heart-update-20261102/gh_*.py): local credential-plumbing helpers,
  not game work, not for the public repo. Kept on disc, reported as owed.
- cj-wh-wire/out.json: a rebuildable GitHub API directory listing dump.

No raw commercial game files, ROMs, downloaded videos, or secrets are in
this archive. Player-facing game code is unchanged; this is docs/archive
only, no deploy.
