# Def Jam converter+wire + Urban Reign 669 unmapped map — 2026-12-23

Owner mandate: pull modding extracted/decoded data, wire held, honest
denominators, no fake. Basis: `mhvnsnt/western-heart` main `106b9c7`,
held extraction in `mhvnsnt/wrestling-game` teardown (Def Jam 10,734 files).
Tools: `tools/ur-map/map_urban_reign.py`,
`tools/defjam-convert/convert_defjam.py` (both idempotent, tested in
`test/defjam-ur-wire.test.mjs`, 4/4 pass locally).

## Urban Reign bf — 669 unmapped mapped (208 wired, 461 blocked-unproven)

Roster denominator (25 fighters, excludes dup `bf-bannon`): 944 donor
motions, 434 name-proven, **318 inputs before → 526 inputs after**.
Of the 669 previously unmapped motions, **208 were motdatName-proven**
(root-stream identity) and are now wired to WH inputs by proven-name
semantics (air/diving 111, wakeup 30, kick 23, throw 17, low 6, punch 6,
generic 6, special 4, dash 3, back-turned 2). Input assignment is WH
design (first unused category candidate, documented per move in `ur_map`);
clip identity/name/frames are extracted donor data. Damage and
startup/active/recovery split are archetype estimates from the clip's real
frame count, marked `estimated: true` — not extracted frame data.
Existing rows are verbatim and win contested inputs; anim_refs unique;
index counts/bytes synced.

**461/669 remain blocked**: no motdatName proof, so mapping them would
invent moves. Worst: Edwin Kennedy 44, Static 29, Titan 29, Aaron Ruben
29, Pablo 29 blocked. Unlock = motdat name-proof pass (type-14 root
decode gap), then re-run the mapper (idempotent; second run wires 0).
Including dup `bf-bannon`: 26 files, 995 motions, 329 → 567 inputs,
238 wired, 471 blocked. Full per-clip registry:
`docs/data-sweep/ur-unmapped-registry.json` (every one of the 709
unmapped clips accounted: wired with input+category, or blocked+reason).
Fighters with 0 proven-unmapped (Cipher, Echo, Edwin Kennedy, Finxsse,
Hollow, Jager, Kobra, Onyx, Static, Stick-Up, Triple XXX) stay 11/11 —
honest, not padded. Rig/gate-clean status unchanged (move wiring is not
rig proof).

## Def Jam FFNY — converter built, data wired 0 → 4 registries

`MAIN_ALL.DAT` format decoded this lane: 8-byte-aligned sections
`magic + size + record_size + row_count + records`; WAZA sections carry a
u32-count-prefixed descriptor header before 32-byte records; NAME sections
are u16-offset string tables where row i names WAZA row i. File =
[WAZA 826][FZUI 2088][NAME 826][WAZA 256][FZUI 873][NAME 224] +
121,264-byte unheaded tail (undecoded, reported not guessed).

Wired into `game/assets/defjam/`:
- `defjam-waza.json` — 826 + 256 move records (746 + 101 named rows;
  raw hex preserved; damage/ref/flag fields labeled candidate-unproven).
- `defjam-fighters.json` — 142 fighters, 79 distinct models, styles
  STF 25 / MAR 16 / WRE 13 / KIC 10 / SUB 8 / none 70 (models stay in
  wrestling-game per federation rule; WH roster assignment owner-owed).
- `defjam-combs.json` — 130 combo chains; 36/56 skill ids resolve to
  WAZA DB1 names (e.g. 54 = SMOKIN' JAB); 20 ids ≥1003 unresolved
  (DB2-offset-by-1000 hypothesis flagged, not asserted).
- `defjam-motion-index.json` — wres 423 (141 mnl/ord/orl triplets),
  blazin 329, base00 3.

**Blockers exact**: playable Def Jam animation still needs `.orl`
bone-track decode (bone mapping + time base TBD) and EAGL `.ord` decode;
FZUI payloads (2088 + 873 records) and the 121,264-byte tail are counted
but undecoded; WAZA candidate field semantics unproven; fighter→WH
assignment owner-owed. No Def Jam fighter/move is claimed playable.

## Verification

- Mapper idempotent (re-run wires 0, blocked unchanged).
- Existing bf rows byte-identical values; no duplicate anim_refs.
- `node --test test/defjam-ur-wire.test.mjs` 4/4 pass (local mirror of
  repo layout). CI on the PR is the merge gate (green-only).

— Muse Cape (defjam+ur wire lane)
