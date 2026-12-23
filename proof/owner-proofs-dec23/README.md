# Owner proofs landing — 2026-12-23 (nothing hostage sweep)

Owner order Dec 23 14:39 CST: push everything, merged to main, nothing hostage in
hidden/home folders, all work/videos/proofs labeled and findable by other agents.

Audit method: every `~/workspace/your_files/western-heart*` + `announcer-*` file
(73 files) hash-matched (git blob SHA-1) against the full `origin/main` tree
(62,533 blobs). 35 were already on main under the paths in the second table —
those local copies are verified duplicates. The 38 files in THIS folder were
missing from main and are landed here byte-exact (sha256 below). 0 deletions.

## Status labels (none of these is owner-approved canon unless stated)
- `western-heart-tekken50-*` — Tekken 50/50 wire candidate reels (PR #2050 lane), owner verdict owed.
- `western-heart-dio-charger-*`, `western-heart-burger-charger-dio-*`, `western-heart-charger-good-vs-broken-*` — Charger/Dio/Burger rig candidates; owner verdict Dec 22-23: really broken, NOT clean. Candidate proof only.
- `western-heart-rig-fixall-*`, `western-heart-rig-texture-*` — rig fix candidates, owner verdict owed, clean % does not move on these.
- `western-heart-movesperfect-*` — moves audit + arena reel, candidate.
- `western-heart-kumite-integrate-*`, `western-heart-knockdown-audit-*` — Kumite/knockdown candidate proof; knockdown glitches owner-named, not fixed.
- `western-heart-monk-zui-friend-*` — monk search record, superseded by Okashii Gyoza resolution (PR #2064); kept as search history.
- `western-heart-unfinished-board-20261223.md` — board snapshot Dec 23, superseded by live board.

## Landed here (38 files, 24.2 MB)
| file | bytes | sha256 |
|---|---:|---|
| `western-heart-burger-charger-dio-20261223-arena.mp4` | 1225810 | `7ca283cc8bf487bcbcf69858cb23ff67af47f35cdd989157e3a1b1e846ef91eb` |
| `western-heart-burger-charger-dio-20261223-contact.png` | 284982 | `7a3a32c5d091fb12a69e2a4dcefc8fb77e6c147d648b4dfe25703a1222af1af3` |
| `western-heart-charger-good-vs-broken-20261223.png` | 129887 | `3a8a85a322c3b96bf16951844564dbfe682f4da4bb906fc8fa8ad342f3e83bea` |
| `western-heart-dio-charger-burger-arena-20261223-panel.png` | 479510 | `bf3baa9c7051d9008bc5b2b4fd6d71ddf4bceec273e121508aad813100258b21` |
| `western-heart-dio-charger-burger-arena-20261223.mp4` | 794125 | `92ae6e5bfb3c617f8cde5380cbeadf0871df1c51973fc8fc1cd930a5d853b88a` |
| `western-heart-dio-charger-sourcebase-20261223-panel.png` | 443149 | `c64ca6109d8a85a434beb6c69a53e2149feef0c658ef9ea2f9c8fe9792f65f54` |
| `western-heart-dio-charger-sourcebase-20261223.mp4` | 1055701 | `3b9dd9d6b992c291ceb7de0bbc5be90d647e3b40663de7e6a6a9615e510745eb` |
| `western-heart-dio-charger-sourcemodels-20261223-panel.png` | 114294 | `3be3f7a15c85d5008885248ab95df1a994a14ae4380b1f564a9c562b9ab56a0c` |
| `western-heart-dio-charger-sourcemodels-20261223.mp4` | 494901 | `c58040bcc67d6e642b29cd100137ffe60532f047f5e071020c3175dfe80b7b31` |
| `western-heart-knockdown-audit-20261222.mp4` | 161539 | `139ec5a20c0702ad9102ce45aa3266dd99743c51b6e0e9be996662b1c94cc3d9` |
| `western-heart-kumite-integrate-20261222.mp4` | 275298 | `3560c8baacc17e548b1c4cdba7e233871a68b3f8f3dfdaa0b8e7beda21b74aa3` |
| `western-heart-monk-zui-friend-owner-image-20261222.png` | 43355 | `7e641be2bd3c84de4b322ec3302f0694d26a268a33da37f6b0d005f3eba529e0` |
| `western-heart-monk-zui-friend-search-20261222.md` | 8196 | `00cb4e59c4d6aa564b884da03889b210363b4ba5038b33ed9e8768949be5e274` |
| `western-heart-movesperfect-arena-20261223-contact.png` | 336051 | `656d9887a039272920d007baf28be9a2db8dbb93119a23a913b11f7f3b65e9eb` |
| `western-heart-movesperfect-arena-20261223.mp4` | 602685 | `d5b28ee07d483160a2e5bcde9316f7a3398361af7f7d9bbc525e5c4ef54d38ae` |
| `western-heart-movesperfect-audit-20261223.md` | 5228 | `34474fc8e2bdd3fb90c9590a2b966737e2a314ed65220e76ae7304b543f9114e` |
| `western-heart-rig-fixall-20261223-arena.mp4` | 1191708 | `a62ecb9fd27e6c7f22529e6ace46e07e6019d272531897ab2b9d49e04e510ca5` |
| `western-heart-rig-fixall-20261223-contact.png` | 281619 | `cef057f0f0ba7aeb2a9d04683b10c821fd1797008885fff648ae504363985e96` |
| `western-heart-rig-texture-arena-contact-20261222.png` | 348717 | `536553e8c9781a696246e50146bfab762d807c48c305b5a0b496b1dd5793a79a` |
| `western-heart-rig-texture-arena-proof-20261222.mp4` | 628092 | `52207a4502dde1a7bf92b2732973754fd939ee106ac7c7933fdf694792a33db9` |
| `western-heart-rig-texture-fixwave-20261222-DIAGNOSTIC-prep.md` | 5497 | `c7574446cb834736d84283d0f76c629a8d969634815e3742e6e65127375355e6` |
| `western-heart-tekken50-contact-20261223.png` | 1390100 | `0dde028e77622fb3c23511b1ce0ced62d71eaa59cc29bbeee112de1a3a324b17` |
| `western-heart-tekken50-crz-retsu-20261223.mp4` | 1304067 | `ab27bbdaafdcc9c158514ffcb3e6338dbf51d3b19f0657edccd55ea92d105a28` |
| `western-heart-tekken50-dvj-demonio-20261223.mp4` | 718291 | `4576f1cd7513a6b1b863c80f3da2e08499de14557c228ff291cd4e12edc55dcb` |
| `western-heart-tekken50-elz-t7-elz-20261223.mp4` | 909452 | `5353ee1c7cf7948aa767cfd1825c548b69ef47c7f4ee6f3556a3198206c35fd4` |
| `western-heart-tekken50-fen-okashii-gyoza-20261223.mp4` | 986742 | `c5bd91e00d66b0de2d7476188172c821109f2b23fb5b1539da6574605efa004c` |
| `western-heart-tekken50-ita-t7-ita-20261223.mp4` | 916392 | `2c36d55501d19b4d2c43f4f9ec898eee9fab752e8b1effad845758fe90571f65` |
| `western-heart-tekken50-kaz-diablo-20261223.mp4` | 1242922 | `fc274a6a523c5d8b867e60465fd7156878096b1c50a855efc3266cdaa6956b75` |
| `western-heart-tekken50-knm-rin-20261223.mp4` | 612165 | `d1f80f783c7ad8cd7f00eb194445d3583201e473bb973e6a76a1db08c7f9e53e` |
| `western-heart-tekken50-kzm-megami-20261223.mp4` | 558994 | `c2d60dceb602c07f3587e00a428f1d2814cf9dab2ad6281ed3cd344fbd97ebc5` |
| `western-heart-tekken50-leo-t7-leo-20261223.mp4` | 1003482 | `86614f2b594a054b22d1114e8aa65896842a165d009970b8ffe7bb0df9ef4e58` |
| `western-heart-tekken50-mar-jotei-20261223.mp4` | 969106 | `a3a0bf908294c49d8d4d00c3ec02334f4b942b8e3f831de04d8d602e38ec09f9` |
| `western-heart-tekken50-mry-t7-mry-20261223.mp4` | 900776 | `056eb2bb01fb056af866dc9756ec41a0769389ad11fac1a6236edc81d3e57d20` |
| `western-heart-tekken50-mrz-t7-mrz-20261223.mp4` | 952695 | `c4e02b986fad7427a6908998196629eb69644e04a2a4fe949db59dcb918f8f9d` |
| `western-heart-tekken50-nsb-t7-nsb-20261223.mp4` | 942574 | `06add5f4e957c4e7b88e22a9a81be80077f4ec53c7080b483caee2eeaceb540b` |
| `western-heart-tekken50-nsc-t7-nsc-20261223.mp4` | 945870 | `39e616b5c102b6fd4f86f8fb0e7ba6d83676d4db9fb17f3d524c1f7589900ee5` |
| `western-heart-tekken50-nsd-t7-nsd-20261223.mp4` | 963610 | `efa93c860a793f597f74e790c7087adde07699284f53a91ee1a81cfc47776ac9` |
| `western-heart-unfinished-board-20261223.md` | 3577 | `2c6f24ee36a5b663d1eab6748a4edef2b4e8482dcdc104b64bc12ff6edda45c2` |

## Already on main (35 verified duplicates, local copies swept after verify)
| local name | main path |
|---|---|
| `announcer-chain-ab-20261221.mp3` | `proof/announcer-chain-ab-20261221.mp3` |
| `announcer-chain-ab-20261221.mp4` | `proof/announcer-chain-ab-20261221.mp4` |
| `announcer-demo-20261221.mp3` | `proof/announcer-demo-20261221.mp3` |
| `announcer-demo-20261221.mp4` | `proof/announcer-demo-20261221.mp4` |
| `announcer-full-demo-20261221-tracklist.md` | `proof/announcer-full-demo-20261221-tracklist.md` |
| `announcer-full-demo-20261221.mp3` | `proof/announcer-full-demo-20261221.mp3` |
| `announcer-full-demo-20261221.mp4` | `proof/announcer-full-demo-20261221.mp4` |
| `announcer-full-demo-chain-20261221.mp3` | `proof/announcer-full-demo-chain-20261221.mp3` |
| `announcer-full-demo-chain-20261221.mp4` | `proof/announcer-full-demo-chain-20261221.mp4` |
| `western-heart-01-menus-6of6-cards.png` | `proof/laneJ-menus6-roster84-20261221/01-menus-6of6-cards.png` |
| `western-heart-arena-crowd-roster-proof.mp4` | `proof/arena-roster-finish-20261221/arena-crowd-roster-proof.mp4` |
| `western-heart-arena-roster-20261221.mp4` | `proof/arena-roster-20261221/arena-roster-20261221.mp4` |
| `western-heart-arena-roster-20261221.png` | `proof/arena-roster-20261221/contact-sheet.png` |
| `western-heart-contact-sheet.png` | `proof/arena-roster-20261221/contact-sheet.png` |
| `western-heart-match9-menus6-20261221.mp4` | `proof/match9-menus6-20261221.mp4` |
| `western-heart-menus6-continue-20261221.png` | `proof/menus6-continue-20261221.png` |
| `western-heart-menus6-game-over-20261221.png` | `proof/menus6-game-over-20261221.png` |
| `western-heart-playable-match-20261221.mp4` | `proof/playable-match-20261221.mp4` |
| `western-heart-roster-clean-proof-20261222-contact-all83.png` | `proof/roster-clean-proof-20261222/western-heart-roster-clean-proof-20261222-contact-all83.png` |
| `western-heart-roster-clean-proof-20261222-contact-clean19.png` | `proof/roster-clean-proof-20261222/western-heart-roster-clean-proof-20261222-contact-clean19.png` |
| `western-heart-roster-clean-proof-20261222-contact-defects.png` | `proof/roster-clean-proof-20261222/western-heart-roster-clean-proof-20261222-contact-defects.png` |
| `western-heart-roster-clean-proof-20261222.mp4` | `proof/roster-clean-proof-20261222/western-heart-roster-clean-proof-20261222.mp4` |
| `western-heart-roster-sheet.png` | `proof/arena-roster-finish-20261221/roster-sheet.png` |
| `western-heart-screen-title.png` | `proof/laneB-menu-flow-20261221/screen-title.png` |
| `western-heart-smooth-match-20261221.mp4` | `proof/western-heart-smooth-match-20261221.mp4` |
| `western-heart-smooth-match-20261222.mp4` | `proof/western-heart-smooth-match-20261222.mp4` |
| `western-heart-tekken-wave5-ann-moves-proof-20261221.mp4` | `proof/tekken7-roster-wave5-dec21/ann-moves-proof.mp4` |
| `western-heart-tekken-wave5-arb-moves-proof-20261221.mp4` | `proof/tekken7-roster-wave5-dec21/arb-moves-proof.mp4` |
| `western-heart-tekken-wave5-asa-moves-proof-20261221.mp4` | `proof/tekken7-roster-wave5-dec21/asa-moves-proof.mp4` |
| `western-heart-tekken-wave5-ask-moves-proof-20261221.mp4` | `proof/tekken7-roster-wave5-dec21/ask-moves-proof.mp4` |
| `western-heart-tekken-wave5-bob-graph-moves-proof-20261221.mp4` | `proof/tekken7-roster-wave5-dec21/bob-graph-moves-proof.mp4` |
| `western-heart-tekken-wave5-bry-moves-proof-20261221.mp4` | `proof/tekken7-roster-wave5-dec21/bry-moves-proof.mp4` |
| `western-heart-tekken-wave5-contact-sheet-20261221.png` | `proof/tekken7-roster-wave5-dec21/contact-sheet.png` |
| `western-heart-wrestling-completion-20261221.mp4` | `proof/wrestling-completion-20261221.mp4` |
| `western-heart-wrestling-systems-20261221.mp4` | `proof/wrestling-systems-20261221.mp4` |

## wh-* / western-heart-* staging audit (46 dirs, Dec 23 ~14:45 CST)
Active lanes touched within ~5h (DO NOT sweep, other agents working): western-heart-megami-dec23, wh-tobi-dec23, western-heart-monk-dec23, wh-srcbase-dec23, wh-retsu-tripo-dec23, wh-tekken50-dec23, western-heart-diocharger-dec23, wh-charger-sf6-dec23, wh-t8-everything-dec23, wh-tekken-wire-dec23, wh-rigall-dec23, wh-continue-dec23.
Older staging (Dec 21-22 lanes) left in place this pass: their landed output is in merged PRs/proof on main; local dirs are lane scratch (caches, frames, sparse clones) and sweeping them needs per-lane verify against their PRs — named here so nothing is hidden, not deleted unverified.
Open PRs at audit time: 86. Those lanes' work is in GitHub, not hostage; merge gate-green only, Netlify batch already used Dec 23 (AGENT_COMMS auto-land note), so this landing is [skip netlify].
