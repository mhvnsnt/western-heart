# Art Provenance — where every game image came from

REAL-LIKENESS law (owner 2026-11-29): art for our game shows ACTUAL
likenesses from characters in our game — real models, real files, real
references. No random AI-slop characters with no close likeness to anything
in our game. If it is not recognizably one of our fighters, it is wrong,
however pretty it is.

This file is the proof. Every image under `game/assets/` that shows a
character must have one row here naming the source roster GLB/model it was
rendered from and how it was made. The `law-art-provenance` workflow checks
new/changed images against this file on every pull request (warn mode).

## Format

One row per image. Columns: image path | source model (roster GLB) | how made
(Blender render / in-engine capture / front-end extract) | date | notes.

| Image | Source model | How made | Date | Notes |
|---|---|---|---|---|
| _(no provenanced images yet)_ | | | | |

## Status — 2026-11-29

The 7 staged menu-art drafts (hero key art + 6 submenu cards, staged
2026-11-29 by the menu-art lane) have NO rows here yet, deliberately: the
hero showed generic AI fighters, not our roster, and the owner ordered a
redo — Pantera on the left, Demonio on the right, rendered from the real
GLBs. The redone hero and the reworked cards get their rows here when they
are remade from the real models. Until then, no image in this file is claimed
as provenanced, and no image without a row here may be presented as final art.
