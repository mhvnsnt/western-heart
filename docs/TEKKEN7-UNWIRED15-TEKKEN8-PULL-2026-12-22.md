# Tekken 7 unwired-15 graph source + Tekken 8 pull — 2026-12-22 (lane 3, item 3)

Base main `816a7769`. Board + AGENT_COMMS read fresh. Gated denominator unchanged:
35/35 graph bases, 22,863/22,863 graph clips, wired distinct 36/50. This lane
corrects the held state of the 15 and pulls Tekken 8 frame data to 43/43.
No WH assignment invented, no cousin-base substitution, Pantera approved
throws untouched, 0 deletions.

## Owner direction (Dec 22, as handed to this lane, verbatim)

"keep upgrading everything especially rigs, Pantera rig/skeleton/mesh/topology/weights clean = standard all characters; no shortcuts/shooting dark/hand-tooling/guessing; look at frames 60Hz gate; keep pulling Tekken7+Tekken8+all mentioned games, Tekken8 bought Xbox Standard (pass later), get files decrypted/decoded/extracted from modding communities/wherever, pull in wire in, legitimate routes owned-copy basis honest held states."

## Correction: the 15 graph sources ARE held, decoded

Wave 7 (PR #1960/#1963 era) stated no graph base/clips held for the 15 under
`game/assets/anim/t7/` — true for baked WH graph-clips, still 0/15 baked.
The decoded graph source for **all 15** is held in private
`mhvnsnt/game-reverse-engineering` at
`teardown/tekken7-steam/tkdata/mothead/{json,bin,mask,movelist,nua}/`
(meta source field, file-stated: "TEKKEN 7 tkdata.bin mothead/bin (owner
Steam copy)"). Every file was re-downloaded and sha256-verified this lane;
manifest + census in `game/assets/movesets/t7/UNWIRED15-GRAPH-REGISTRY.json`.
Raw bytes stay private, never in public western-heart.

| character | code | identity (file-stated) | graph moves | distinct anim refs (0x0/0x4000/0x8000) | graph source | WH clips | WH assignment |
|---|---|---|---|---|---|---|---|
| claudio | ita | [CLAUDIO] | 2109 | 1306 (133/255/918) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| devil-jin | dvj | [DEVIL_JIN] | 2222 | 1404 (113/371/920) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| eliza | elz | [Vampire] | 2076 | 1309 (122/294/893) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| fahkumram | nsc | [NSC] | 2089 | 1375 (335/126/914) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| feng | fen | [FENG] | 2293 | 1378 (129/331/918) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| geese | mry | [Geese_Howard] | 2081 | 1283 (116/278/889) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| gigas | crz | [Gigas] | 2109 | 1301 (119/268/914) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| kazumi | kzm | [KAZUMI] | 2226 | 1455 (167/377/911) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| kazuya | kaz | [KAZUYA] | 2333 | 1378 (111/341/926) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| kunimitsu | knm | [Kunimitsu] | 2309 | 1512 (437/179/896) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| leo | leo | [Eleonor] | 2258 | 1379 (127/332/920) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| leroy | nsb | [NSB] | 2230 | 1448 (423/119/906) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| lidia | nsd | [LIDIA] | 2272 | 1415 (375/133/907) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| marduk | mar | [MARDUK] | 2365 | 1491 (222/354/915) | held decoded GRE, sha256 manifest | 0 baked | owner owed |
| noctis | mrz | [Noctis] | 2099 | 1316 (132/283/901) | held decoded GRE, sha256 manifest | 0 baked | owner owed |

Totals: 15 characters, 33,071 graph moves, 20,750 distinct anim refs.
Notes: feng `fighter_field=birodo`, marduk `fighter_field=jotei` in GRE
converter metadata (matches INDEX no-file pattern claims) — pattern decision
still owner-owed, not assigned here. nsb/nsc/nsd `rotsm.arc` are
byte-identical in GRE; verify throw-mask provenance during bake before
claiming per-character throw clips for leroy/fahkumram/lidia.

## Bake pipeline (runnable, existing repo tools)

The 35 gated bases were baked by `tools/anim/t7_roster_batch.sh` from the
same GRE mothead. The 15 were skipped only because they are absent from
`tools/anim/t7_codes.json` (no WH assignment). Exact run:

```
tools/anim/tkmovesets2/native/build.sh /tmp/tkm-build
# add the 15 codes to tools/anim/t7_codes.json with "wh": [] (names above)
tools/anim/t7_roster_batch.sh --mothead <GRE>/teardown/tekken7-steam/tkdata/mothead \
  --out game/assets/anim/t7 --tkm /tmp/tkm-build \
  --codes ita,dvj,elz,nsc,fen,mry,crz,kzm,kaz,knm,leo,nsb,nsd,mar,mrz \
  --cache-root /tmp/tkm-cache
python3 tools/anim/t7_unwired15_registry_gate.py
```

Then per character: 60Hz gate every clip (fps/frame continuity/quaternion
norm/flip check in the gate tool), throw contacts measured, named-move reel
eye-checked frame by frame, contacts/wire only after owner assigns a WH
fighter/bank. **Bake execution this lane: NOT run.** The fresh sparse clone
of this repo failed the runtime execution-risk check, so executing its
scripts needs the owner's plain yes first. Registry/census/pull below were
done by API + own scripts, no clone code executed.

## Tekken 8 pull

Held exact after this lane (`game/assets/anim/t8/T8-PULL-REGISTRY.json`):
frame data **43/43 characters, 6,676 moves** (was 41 measured 6,423;
pulled Miary Zo 122 + Roger Jr. 131 from wavu.wiki CC0 Cargo, sha256 in
registry; Yujiro Hanma announced early 2027, not released/held);
8 T8 clip-maps; GRE release `t8-community-pieces-v1` (26 assets, 7 character
exports + Screw pack 24 exports + TKData King + name_keys 45,716);
kaiutzi21 xlsx. Meshes 0, animation clips 0, arenas 0, readable install 0:
Xbox Standard owned (pass/DLC not owned yet), Steam not owned, Xbox install
encrypted. No pirated route.

Tools wired into registry with versions/hashes: TKMovesets2 1.3.2
(2026-12-09, sha256 3458d038…a8d, T7+T8 export from game files + CLI),
Polaris TKData Mod Loader v0.802, FModel nov-2026, UModel T8 build +
peek6/Polaris-Project (UE5.2). Runnable extraction pipeline (movesets via
TKMovesets2/tkdata.bin, meshes/arenas via FModel/UModel with AES-256 key
extracted from own Shipping exe — key never committed, animations via
AnimSequence/TKMovesets2, 60Hz gate + eye-check, raw bytes GRE private) is
step-by-step in the registry JSON.

## Ranked next

1. Owner plain yes to execute the fresh-clone bake -> 15 graph bases baked +
   gated (50/50 source characters), reels eye-checked.
2. Owner WH assignment list for the 15 (feng/birodo, marduk/jotei pattern
   first) -> wire T7_MOVES per move from UNWIRED15-JOIN.json.
3. Readable owned T8 install (PC copy or owner extraction) -> run registry
   pipeline for meshes/clips/arenas; pass characters only when pass owned.
