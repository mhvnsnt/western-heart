# Western Heart — Wire-all: T8 / Nioh / DOA + duplicate split (2026-12-23)

Owner: get all done; fill mesh/install gaps with already-created modding/internet
stuff. Rule kept: public modding tools/data only, no pirated binaries, community
extracted meshes not redistributed (they need an owned install) — held substitutes
wired, provenance labeled. Machine registry: `data-sources/wire-all-20261223.json`.
Test: `game/tests/wire-all-20261223.test.mjs` PASS (481 rows).

## Duplicate split — wired (PR #2006 pairings, owner-approved by get-all-done)
| Fighter | New bank | Overlay rows wired | Bank clips baked | Frame join unique |
|---|---|---:|---:|---:|
| RIN | knm Kunimitsu | 185 | 730/731 | 0 (no t7chicken file; TekkenDocs overlay held) |
| RETSU | crz Gigas | 103 | 565/565 | 60/103 |
| KAI | mrz Noctis | 106 | 573/573 | 54/106 |
| STAR | elz Eliza | 87 | 543/543 | 24/87 |
Packs `game/assets/movesets/{rin,retsu,kai,star}-split.json` + `wire.json` in each
bank dir. Selectable=false honestly: per-clip anim_ref resolution, rig gate on own
model, in-engine proof owed; old duplicate packs retained until proof so no fighter
is kitless. Canon primaries unchanged: Demonio jin, Phantom yos, Skull bry,
King Tyrant/Sakura edd/xia. Paul Tou/Gyou still owner call (not in this mandate).

## Tekken 8 — frame 43/43 (6,676 moves), meshes/clips/arenas 0
Community route already created: FModel + CDDTreborn/Tekken-8-Resources
(Mappings.usmap, umodel_win32_t8 glTF full weights), peek6/Polaris-Project UE5.2,
umin135/Polaris_TKDataModLoader (tkdata.bin), Nexus tutorial 435.
Blocker exact: no readable owned PC install (Xbox encrypted, pass/DLC not owned).
Nexus/TekkenMods mesh mods are derivative assets for own-install use — not pulled
into repo. Substitute wired: T7 baked banks 15/15 (9,272/9,274 clips) + T8 frame.

## Nioh — 0 held meshes/clips; system spec wired into registry
Tools: Joschuka/Project-G1M (g1m/g1t/g1a/g2a, Nioh+DOA6), fmt_g1m, gust_stuff,
3DMigoto Mod Enabler (Nexus nioh2/18), Universal Koei Tecmo Toolkit.
Blocker: owned Steam installs not staged on VM; no public legal mesh/anim dataset
exists (Nexus = own-install replacements). Public data wired: stance high/mid/low,
Ki Pulse, Flux/II, Heaven/Man/Earth, Running Water, Flash Attack (Fextralife
Samurai Skills) as WH fighter-depth spec; no numbers invented.

## DOA — DOA6 12,816 clips/32 held+wired substitute; DOA4 decrypt owed
Tools: Project-G1M, REDELBE/rdbtool/g1mtools, REDELBE-s-Last-Raikiri,
KashiraModManager, DarkStarSword 3DMigoto, Roundtrip VB (0BSD, no game data).
Blockers: DOA4 mot/anm AFS custom-encrypted; DOA6 clip-number→move mapping absent;
stance verified 18/32, Bass unverified. 6 community kits (130 moves) held.

— Muse Cape (wire-all lane)
