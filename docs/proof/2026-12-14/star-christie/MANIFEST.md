# Star = Christie (owner correction, 2026-12-14)

Owner, 2026-12-14 20:01 UTC: "Okay, exactly. That means Zayu is supposed to go to Sakura. That's how it's supposed to be. That means when I said it, I was just confused. And then Christy goes to Star. So that's the correction."

This supersedes the 2026-10-20 bases.json line ("Xisyous moveset gos to Star"), which agents had read as Xiaoyu-to-Star.

What changed:
- `game/assets/movesets/star.json` rebased with `tools/moveset-merge/rebase_moveset.py`: 626 Xiaoyu rows (T7 259, T3 192, T8 175) and 145 unsourced proxy rows dropped; 707 capoeira rows added from Eddy's T8/T7/T3 data by `merge_sources.py --only star`. Christie Monteiro is in no Tekken 3, 7 or 8 dataset; her Tekken kit is the capoeira set she shares with Eddy (INFERRED from Tekken's own move lists, CANON.md pairs Star with King Tyrant as "the two capoeira fighters"). Star's own signatures Tide-Song and Undertow kept; Undertow's Xiaoyu stand-in clip replaced by the capoeira d/b+4 row. Old file archived byte-for-byte at `docs/archive/movesets/star-pre-christie-rebase-2026-12-14.json`.
- T7 moves: Xiaoyu pack `t7/xia/moves.star.pack.json` removed (it existed only on this branch); new `t7/edd/moves.star.pack.json` (265 moves wired, 75 clips) via `t7_fighter_wire.py --fighter star --code edd --graph --slot-free`.
- Bank: `fighter.js` FIGHTER_BANK star -> eddy; T7 stance/rest pose edd.
- Xiaoyu stays SAKU RA's only (sakura.json untouched).
- Christie's own TTT2 clips stay at `game/assets/anim/t3/christie/` (374 rows, no input tables decoded; judged by eye on 2026-11-07 as pitching forward on our rigs).

Renders (clay, game's own animation path, looked at): `star-db4-sweep-sheet.png` (low capoeira sweep), `star-ginga-stance-sheet.png` (ginga). mp4s beside them.

SHA-256 of every render in this folder (added 2026-12-18):

| file | sha256 |
|---|---|
| star-db4-sweep-sheet.png | 6ded61f97ab6cb4c0d91a72e6c0baae338e498da82ddf5759e14690f3c486d5a |
| star-db4-sweep.mp4 | c10d32cd7d02b9b2de0ccdd007f799612bd157f2c67d92b5dbe13ac86e51dbc0 |
| star-ginga-stance-sheet.png | ccc4124a06c6185fe04cadec89a6811842426b909b78b0ff3f750ffa45c68772 |
| star-ginga-stance.mp4 | 32021b1bad630ac25178023a129a03a1a4e09495485132e0e81a04a8c6db812d |
