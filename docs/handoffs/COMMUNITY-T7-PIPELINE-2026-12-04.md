# Community Tekken 7 pipeline: research, King head-to-head, roster batch plan (2026-12-04)

Owner ask (Dec 4): stop hand-wiring one fighter at a time and use what the Tekken modding community already has, so
every Tekken-based fighter gets its full moveset and animations at once.

## 1. What the community uses (checked 2026-12-04)

| Tool | What it outputs | Accuracy | Licence | Linux / offline | Needs the game running? |
|---|---|---|---|---|---|
| **TKMovesets2** (Kiloutre) https://github.com/Kiloutre/TKMovesets , https://tekkenmods.com/mod/2429/tkmovesets2 . Latest 1.3.1 (2026-11-27), commits still landing on Dec 4 (pinned here: `ed7ffe5`) | `.tkmvst` movesets (every move, cancel, requirement, hit condition, reaction list, throw, extra property, MOTA animations) for T7/T8 (+ TTT2/TRev/T6/T5 → T7). Headless CLI: `build-disk-movesets-t7 TKDATA_BIN DIR all` builds **every** T7 moveset from the game files, `dump-t7-anims` dumps every decoded body animation, `animation-info`, T7↔T8 conversion. Editor has an animation preview and a cancel graph. | The standard tool of the T7/T8 moveset modding scene; imports its own exports into the live game. Its animation preview is regression-tested against Blender (`anim-preview-check`). | GPL-3.0 | Windows exe only (Win32/BCrypt/ImGui). The decode and preview code is portable C++: we built it natively on Linux (section 2). | **No** for disk export (`build-disk-movesets-t7` reads `Content/Binary/tkdata.bin`); yes for memory export/import |
| TekkenMovesetExtractor (Kiloutre) https://github.com/Kiloutre/TekkenMovesetExtractor | Old JSON + anim folders | Superseded | GPL-3.0 | Python but memory-based | Yes. **Archived**, "obsolete, use TKMovesets" |
| BlenderTekkenDirect (Kiloutre) https://github.com/Kiloutre/BlenderTekkenDirect + Koenji's TekkenMannequin (MEGA 05pBGLAL) | Live T7 pose preview in Blender; `TekkenAnimHelper.applyRotationFromAnimdata` is the community channel → bone applier | Reference applier (TKMovesets2's C++ preview ports it) | no licence file | Applier works headless in Blender (we already use it) | Only for live preview |
| BlenderTekkenAnimationImporter (Kiloutre/KulaGGin) https://github.com/Kiloutre/BlenderTekkenAnimationImporter | Blender import/export of T7 anims | README: "rare are the animations that are compatible"; Blender 2.92, last push 2023 | no licence file | yes | no |
| TK7_SK_CH (Ludenous1) https://github.com/Ludenous1/TK7_SK_CH | Puts custom rigged models INTO T7 | Model porting, not animation export | — | Blender 2.93–4.1 | no |
| Frame data: TekkenDocs/RBNorway https://tekkendocs.com/api/t7/king/framedata , https://github.com/pbruvoll/rbnTekkenFrameData ; geppopotamus.info ; Wavu wiki (T8) | Per-move startup/block/hit/damage/notes (JSON API) | Community-verified, cross-checked with geppo | "use how you like, credit RBNorway" | web/JSON | no |

Not found anywhere: a public pre-exported dump of every T7 character's movesets + animations (also checked on
2026-11-20, `tools/anim/tkmovesets2/COMPARISON-REPORT.md` §5). No T7 decomp/recomp exists.

**Input check: the owner's files are enough.** The private RE repo `teardown/tekken7-steam/tkdata/mothead/` already
holds the decrypted, inflated files TKMovesets2's disk exporter reads out of `tkdata.bin` (`T7DiskMoveset.cpp`
`BuildFile`): `bin/<code>mot.bin` + `mask/<code>rotsm.arc` for **all 57 codes** (every T7 character, DLC included),
`mask/common.arc`, `movelist/`. So no Steam install, no Wine and no running game are needed. Only TKMovesets2's
`tkdata.bin` reader is skipped (we already have its output); everything after it is the same input.

## 2. Head-to-head on King (TKMovesets2 vs our bake)

Native Linux build of TKMovesets2's own decode + pose code (no Windows, no game):
`tools/anim/tkmovesets2/native/build.sh` clones upstream, compiles `TAnimUtils::ParseAnimation0x64`
(`Utils/Animations_T_x64.cpp`) and `AnimPreview::Model/Pose` (`GameSpecific/AnimationPreview/PreviewModel.cpp`, the C++
port of Kiloutre's applier on the mannequin `Resources/AnimPreview/mannequin.bin`) into `tkm_pose`.
`compare_bake.py` forward-kinematics our bake-cache clip on `skeleton.json` and fits it to TKMovesets2's joints.

Clips (from `kinrotsm.arc`, the same bytes for both): `rotsm_574` Kg_FLnage00_n (1+3 thrower, 130 f),
`rotsm_575` Kg_FLnage00_y (1+3 receiver, 130 f), `rotsm_315` Kg_rp00 (strike, 40 f).

| Layer | Result |
|---|---|
| Decoder: TKMovesets2 `ParseAnimation0x64` vs our `t7_anim64_to_c8.py` (the game's own sampler, CPU-emulated) | **Identical.** All 23 channels, every frame: rotations max 0.0001°, positions exact |
| Pose: TKMovesets2 mannequin joints vs our wh-anim/1 bake (Blender + `TekkenAnimHelper`) | **Identical.** Body max residual 0.000011 m (574), 0.000012 m (575), 0.00001 m (315). The fitted rotation is the expected constant +90° yaw (T7 faces +X → WH faces +Z) |
| Root / pair frame | Hips track equal: `root_t` = (T7 fwd, up, −T7 z) = (forward, up, character-left), the convention `t7-throw-clips.js` `t7PairPos` uses (lateral → body +X = left). Signs check out |
| Speed | `tkm_pose` 7 ms per clip vs ~1–2 s per clip for the Blender bake: ~200× faster, so the whole roster's animations decode in minutes |

**Root cause verdict.** Our T7 decoder and the retarget onto the T7 mannequin are **not** the cause: they match the
community tool exactly, for both throw roles and for a strike. The AI-built code reproduces the community decode; the
owner's worry is fair to check, but it's not where the throw poses go wrong. The mismatch the owner saw is introduced **after** the bake, at
runtime, when the clips are applied to the Pantera/opponent GLB rigs. The pose-fix probe running in parallel
(`throw-pose-fix/overlay-1+3-a.png`, 11:50–11:52 CST) measures 0.14–0.23 m mean joint error in game vs T7 FK:
knees 0.33–0.75 m (the Pantera leoman rig's bent-knee rest vs King's straight leg), hips height ratio ~0.85 (rig
scale), and late in 1+3 the receiver's travel. Fix that in the rig retarget step (rest-pose-aware retarget of the
mannequin clip onto each GLB, scale root travel by rig height), not in the decoder. That work belongs to the pose-fix lane.

Data: `/workspace/community-t7/h2h/` on the box (tkm*.json, ours*.json, cmp_*.py); not committed (derived from game files).

## 3. Roster: Tekken-based fighters and their source (from `game/js/roster-full.js` `base`, memory, roster map)

T7 code from the motbin `character_name` (RE repo json). "(verify)" = confirm via `T7Disk::CharacterNames`.

| WH fighter | Source Tekken character | T7 code | Notes |
|---|---|---|---|
| Pantera | King | kin | full graph done (78 strikes/strings, 12 throws, AB chain) |
| Yukihyō | Armor King | aki | owner: takes Armor King's slot |
| Demonio | Jin Kazama | jin | **must not read as Steve Fox** (Steve is Zui's source; Rin's attire-1 model is `steve-fox`, keep it off Demonio) |
| Rin | Jin Kazama | jin | |
| Zui | Steve Fox | ste | |
| Retsu, Skull | Bryan Fury | bry | |
| Tou, Gyou | Paul Phoenix | pau | |
| Diablo | Heihachi | hei (yhe = young Heihachi) | Zen lists base Dural (not T7) |
| Kai, King Tyrant | Eddy Gordo | edd | |
| Phantom | Yoshimitsu | yos | |
| Sam-ur-A1 | Jack-7 | jac (confirmed: ja4 is non-roster per TKMovesets2 `T7DiskMoveset.cpp:221`) | |
| Saku Ra, Sha | Xiaoyu | xia | Star: base Christie, moves Xiaoyu; owner must confirm. Christie is not in the T7 files (no code in the 57 motbins; TTT2 source) |
| Kinpo | Asuka | ask | |
| Waterfall | Josie | mut | |
| Burger | Bob | bob | |
| Awapop | Nina | nin | |
| Scimitar | Shaheen | arb | |
| Purple Rain | Lee | lee | |
| Nightwolf | Julia | jul | |
| Dio | Akuma | mrx (confirmed: TKMovesets2 aliases "Akuma (Mr.X)"; move list "Wrath of the Raging Demon") | |
| Cape Jones | Alisa | asa | |
| Michiko | Katarina | ltn | |
| Torch | Anna | ann | |
| Bruno | Miguel | mig | |
| N3GΔTIV0 | Negan | nsa | |
| Thor | Ganryu | gan | |
| Slice | Dragunov | dra | |
| Mariposa | Zafina | zaf | |
| Rave | Lei Wulong | lei | |
| Buffalo Bill | Marshall Law | law | |
| Chordz | Lars | lar | |
| Gashadokuro | Kuma | kum | |
| Aotsuki | Panda | pan | owner canon: T3 bear bank today |
| Silvertongue | Lili | lil | |
| Kevin | Kevin (Baek donor) | — | Baek not in T7 |
| DXMMII | Mokujin | — | T7 Mokujin copies others |
| **SmutBase 6** | | | full live rigs from their base .blend files |
| Pond | Raven (Master Raven) | frv (confirmed: move list Haze stance; nsb = Leroy, nsc = Fahkumram) | WH has `anim/t7/raven` |
| Ryusan | Lucky Chloe | dnc (confirmed: motbin name [Chloe]) | WH has `anim/t7/luckychloe` |
| Tobi | Hwoarang | hwo | |
| Chatur | True Ogre | — | T7 has no True Ogre (TTT2 → TKMovesets2 converts TTT2 → T7) |
| Megami | Jun Kazama | — | not in T7 (TTT2/T8 source) |
| Menajerii | Roger Jr. | — | not in T7 (TTT2 source) |

Not Tekken-based (other pipelines): Bannon (VF5 Jeffry / 2K), Kronos, Deathfang, Ryuji, Koreshi, Vain Abel,
Cain Elias, Charger, Dorowani, the bf-* wrestlers. Wang (Byou) is T6-only.

## 4. The automated batch (one command)

```
tools/anim/t7_roster_batch.sh --codes all --mothead <RE repo>/teardown/tekken7-steam/tkdata/mothead \
    --out game/assets/anim/t7 --parity
```

One pass per source code, the same order King went through, with no hand-typed moves:
1. **Moveset**: `t7_graph_import.py --reactions` per `<code>mot.bin`. That gives the whole cancel graph, inputs, frame
   data, hit conditions, reaction lists and throws. It's the same record layout as TKMovesets2's
   `docs/t7-structures.md`. Cross-check per code with `build-disk-movesets-t7` on a Windows/CI runner when a
   `tkdata.bin` is available.
2. **Animations**: `tkm_pose` (TKMovesets2 decoder + mannequin applier, native) on every clip the graph reaches, both
   MOTA banks + `common.arc`. It writes the same wh-anim/1 files the Blender bake writes (proven equal above), about 7 ms
   per clip, so all ~57 codes finish in minutes instead of ~30 min per character in Blender. The Blender path stays as the
   cross-check on a sample.
3. **Throw/reaction pairs**: `t7_throw_pairs_export.py` per code. It reads the thrower move, then the ReactionList
   receiver, then the escape pair, plus the damage properties (0x821b/c/d) and break requirements (131/132/133). It's
   already generic and nothing in it is King-only.
4. **Retarget onto each WH rig**: rest-pose-aware retarget from the T7 mannequin onto the fighter's GLB (bone map
   by name, per-rig rest correction and height-scaled root travel). This is the step the throw-pose finding points at.
   Build it once and prove it on Pantera, then it applies to every rig.
5. **Movesets**: `t7_graph_pack.py` and slot fixes write `moves.pack.json` and the moveset JSON per WH fighter (SOURCE-MERGE:
   source T7 moves + the fighter's canon extras).
6. **Parity**: the generic version of `pantera-parity.mjs` per fighter: every input vs the T7 graph (clip, damage,
   reaction), throws with both clips + break/no-break, plus side-by-side MP4 proof.

## 5. Realistic time estimate

| Step | Estimate |
|---|---|
| Batch runner + `tkm_pose` → wh-anim/1 writer, proven equal on King's 1,019 baked clips | 0.5–1 day |
| Full export of every T7 source code (moveset + anims + throw pairs) | ~1 hour of machine time |
| Rest-pose-aware rig retarget, proven on Pantera throws with side-by-side video | 1–2 days (the real unknown) |
| Per-fighter moveset JSON + canon extras + wiring for ~35 T7-based fighters | 2–3 days (scripted; extras need owner canon) |
| Parity for every fighter | the bottleneck: ~30–40 min per fighter here (3 shards, 15 GB RAM) ≈ 20+ h serial; move it to a CI matrix (one job per fighter) to finish in ~1–2 h |
| **Total** | **about 1–1.5 weeks** to get every T7-based fighter's strikes, strings and throws in game with parity proof. Fighters with no T7 source (Chatur, Megami, Menajerii, Kevin, Mokujin) need the TTT2 → T7 converter step, which adds ~1–2 days |

Risks: Akuma, Lucky Chloe and Master Raven codes still need confirming. Rigs that differ a lot from the T7 body
(Aotsuki and Gashadokuro bears, Chatur ogre) need per-rig retarget tuning. Parity runs need more RAM than this box has.

## Rules kept

No raw game files committed (the clips, motbins and exe stay in the private RE repo and `/workspace/pantera-t7-sources`).
The upstream TKMovesets2 code is not vendored; `build.sh` clones it at build time (GPL-3.0, kept with the existing
`tools/anim/tkmovesets2/LICENSE-GPL-3.0.txt`). No Pantera runtime files were touched (fighter.js, t7-throw-clips.js,
pantera.json belong to the pose-fix lane).
