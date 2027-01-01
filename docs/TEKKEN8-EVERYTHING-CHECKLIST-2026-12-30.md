# Western Heart — Tekken 8 everything checklist — 2026-12-30 [skip netlify]

Signed **Muse Fringe**. Lane C. Owner Dec 30: everything from Tekken 8
and other games pulled/wired, models/moves/movesets working, correct
industry-standard mod-community pre-done first, no scratch/hand-tooled,
proof, board. The owner does not name specifics — this checklist is
the specifics, so no system is silently missing.

## Plain result

**30/30 systems** a Tekken 8 character/fight needs are now in one
registry (`game/data/t8-systems-checklist.json`), each with exact
held / wired / proven / missing + pre-done route and denominator.
Gate `test/t8-systems-checklist.test.mjs` fails if a row drops, loses
its denominator, inflates bytes, or passes WH joint-limit defaults
off as T8 values. Three held-but-unwired pure modules found in the
entry-graph audit (`t8-systems.js`, `limb-collision.js`,
`character-systems-registry.js`) are now wired in through
`game/js/t8-systems-checklist.js`, which `game.js` imports; their
match-integration steps are named owed in the rows, not claimed.

## Honest denominators (unmoved where proof is owed)

- T8 frame data **43/43 chars, 6,676 moves** held.
- T8 content bytes **0/7 classes** (meshes, AnimSequence clips,
  arenas, audio, PhysicsAsset joint limits, IK rigs, Niagara) —
  readable owned PC copy is the one door, owner money word, not
  bought. No piracy/AES keys/credentials.
- Pre-done systems pinned **13/13** (PR #2257, retoc/FModel/mapping/
  UAssetGUI/umodel/MSL-PRP/ItemPrefab/ECI/soundKit/TKData).
- Fight list complete **0/21** (visible 7 / partial 3 / none 11,
  owner eye/device 0/21). Roster clean **20/84**, fully done
  **0/84**, arenas clean **0/51** (load 51/51).
- Joint limits are WH anatomical defaults, **NOT T8 values**.

## The 30 systems

| # | System | T8 exact held | Wired | Missing / route |
|---|---|---|---|---|
| 1 | Skeleton MSL/PRP (muscle + proportion, helpers/twists/fingers) | 0/43 character skeletons in repo; shared MSL+PRP pair staged not committed (no license stated), 917+199 strings | fighter.js rig load; retarget.js roles; character-systems-registry.js profile (wired Dec 30 via t8-systems-checklist.js) | per-character PRP proportions + MSL bone-name fit for 84 fighters — CDDTreborn MSL_PRP_SKT staged pair + FModel/UAssetGUI on readable PC copy; fit WH rigs to MSL/PRP names now so extraction is drop-in |
| 2 | Skin weights (own per model, all-weights) | 0/43 | fighter.js skinning; morph-apply.js | 64/84 weight-quality fixes; T8 all-weights reference 0 — umodel-T8 + Ryn glTF all-weights (PSK 4-weight cap is wrong) + Weight_Transfer.py, pinned #2257; donor weights fit-only, WH body default |
| 3 | Joint limits / PhysicsAsset constraints | 0/43 PhysicsAsset values | limb-collision.js + t7-fbik.js + handPoses.js solvers (Dec 26 lane B #2214) | T8 exact swing/twist/hinge values per character; ragdoll limit integration — UAssetGUI JSON read of PhysicsAsset on readable PC copy, values drop into joint-limits.js per-model fields |
| 4 | Fingers/hands (30 channels, grip/fist/palm) | 0 finger bytes; MSL finger bones named in staged skeleton | fighter.js + handPoses.js clamp | roster capability denominator measured; clips lack finger channels — MSL finger bone authority + AnimSequence finger curves on PC copy; measure 84-rig capability first (no-buy) |
| 5 | Facial rig / lip-sync / blink | 0/43 facial bytes | fighter.js faceRig | per-fighter morph sets + T8 facial curves — FModel AnimSequence/morph export on PC copy; WH morphs stay identity |
| 6 | IK: full-body, foot/hand goals, stance aim | 0/43 IK rigs | fighter.js t7-fbik; stance-aim via select/scene graph | T8 IK rig definitions; ground/foot IK in match proof — Polaris ABP/IK rig export via FModel + peek6 Polaris-Project template classes |
| 7 | Animation clips + movesets (every input) | clip bytes 0/43; frame rows 43/43 6,676 moves; moveset exports 7 named + 24-char screw pack; clip-maps 8 WH fighters; name keys 45,716 | movesets.js + t7graph.js + t3anims.js in fighter/game | 782 UNMAPPED rows; T8 AnimSequence bytes; Titan/Hollow inputs — TKDataModLoader tkdata.bin moveset location + FModel AnimSequence on PC copy; exact-name held-clip joins first, UNMAPPED explicit never fallback |
| 8 | Targeting/tracking/homing/weak side | data 43/43 target/startup/block/hit/CH + tracksLeft/tracksRight; homing 379 of 6,724 rows | game.js imports tekken-fight-feel.js (Dec 28) | per-move flag mapping from held frame data into moveset rows — tekkendocs/wavu CSV refresh + frame-table join (held data, no-buy) |
| 9 | Hit/block reactions, guard stun, counter-hit, juggle/wall/ground | reaction clip bytes 0; frame hit/CH data 43/43; T7 motbin reactions held (Pantera 482 reactions) | game.js combat-systems; fighter.js reactions | T8 reaction clips; per-system in-engine proof for 21/21 — AnimSequence reaction export on PC copy paired attacker/defender exact; T7 graph reactions interim labelled |
| 10 | Throws/chain grapples/throw breaks, paired animation | throw rows 707 of 6,724; paired clip bytes 0 | fighter.js/game.js throw systems | paired T8 throw clips per host; range decision is owner call (BOARD.md) — AnimSequence pairs on PC copy; never slide downed body through attacker, exact pairing |
| 11 | Heat system (WH Soul Urge rename, owner-locked) | rules/frame data held: Heat Engager 224 rows, Heat Smash 51; gauge 900f/Burst -300f in t8-systems.js | game.js soulurge.update both fighters; t8-systems.js imported by t8-systems-checklist.js Dec 30 as reference core | engager/smash per-move wiring proof; chip/recoverable integration proof — held frame properties (engager/smash tags) joined to moveset rows, no-buy |
| 12 | Rage / Rage Art (<=25% HP) | rules held; Rage Art clip bytes 0 | game.js rage.update both fighters | source Rage Art clips/cinematics per host — AnimSequence + ECI effects on PC copy; WH cinematics interim labelled |
| 13 | Tornado (once/combo), chip damage, recoverable health | tornado rows 527; S2 chip 20% in Heat; engager +30 recoverable (180HP scale) | reference core via t8-systems-checklist.js Dec 30; match damage path integration owed (named, not claimed) | wire tornado/chip/recoverable into game.js damage routing with per-move tags — held frame tags + t8-systems.js core; no-buy, next lane |
| 14 | Power Crush / parry / reversal / sabaki properties | property rows: power_crush 47, parry 153, reversal 124 of 6,724 | game.js combat-core; ai.js reversal logic | per-move property join + in-match proof — frame-table property join (held, no-buy) |
| 15 | Body collision: pushbox/hurtbox/hitbox, wall/floor | 0 T8 collision code/values | game.js hitbox/combat-core every fixed step | T8 pushbox dimensions per character — PhysicsAsset/capsule read on PC copy fitted per WH body |
| 16 | Self-collision / limb capsules (hands never clip hips/thighs) | 0 | solver imported via t8-systems-checklist.js Dec 30; per-frame fighter attach audit owed (was held-but-unwired in entry graph) | attach solver in fighter pose step roster-wide + gate column — WH capsule spec fitted per rig (own measurements); T8 CL_ cloth collision + SqueezeBoneAssets maps on PC copy |
| 17 | Cloth/hair/jiggle/secondary + squeeze anti-clip | 0 DYB/CL/Squeeze bytes; system documented (DYB_ dynamic bone, CL_ cloth collision, SqueezeBoneAssets) | jiggle.js + softbody.js + mpm-tissue.js via fighter.js; springbones/cloth-hair/hair-* held-but-unwired in entry graph (named) | per-model DYB/CL/Squeeze equivalents + colliders; wire held hair/cloth modules or retire named — Polaris-Project DYB/CL/Squeeze template classes + ItemPrefab collision on PC copy; Unreal AnimDynamics map in #2259 |
| 18 | Ragdoll / KO physics / props debris | 0/43 PhysicsAssets | scene/game physics visuals; sim never reads it | T8 PhysicsAsset bodies/constraints per character — PhysicsAsset JSON on PC copy into joint-limits/ragdoll fields |
| 19 | Stage break: wall/floor/balcony blast-bound-hard-break | frame rows floor_break 297, balcony 1728; arena bytes 0 | game.js stageBreaks.update | T8 arena gimmick geometry/timing — FModel arena export on PC copy; WH arenas reskin identity |
| 20 | Arenas/stages | 0 T8 arenas; registry 22 T8 stages named | stages.js + scene.js arena load | clean/T8-quality pass per arena — arena export on PC copy as quality reference; WH arena identity stays |
| 21 | Fight camera (tracking, wall, KO/Heat push-in, slow-mo) | 0 camera data | scene.js fight-camera-math; game.js KO slow-mo via tekken-fight-feel | T8 camera curves; cage wall eased-motion capture — reference capture comparison; no byte route claimed |
| 22 | Hit effects / auras / Niagara ECI slots | Niagara ns_ef_* bytes 0; ECI slot system documented | game.js HitFX dt-driven (hitstop freezes it) | ECI_->NiagaraSystem slot assets per character; never procedural painter substitutes — FModel+UAssetAPI+retoc ECI route proven by community replacements, pinned #2257; assets on PC copy |
| 23 | Sound: hit/voice/announcer/music (Wwise) | audio bytes 0; soundKit_TK v2.0.3b pinned | game.js audio/voice/announcer/music | T8 Wwise .wem banks; per-fighter voice sets — soundKit_TK wav2wem/SMT on PC copy; WH voices identity |
| 24 | Intro / VS screen / win pose / banter pairs | cutscene/prefight clip bytes 0 | select-screen.js tekken-presentation; menus.js versus-banter | per-pair intro/win clips; wire or retire stage-intros.js named — AnimSequence prefight export on PC copy; WH dialogue canon only |
| 25 | Customization slots (CustomizeSet/ItemPrefab BI/BCI/CI) | item tables 0; system documented 99 DesignAssign sections | game.js customization-consumer applyFighterProfile; menus deep-customization | T8 slot taxonomy mapping per WH part; equippable burn-down — Item-Prefab tools pinned #2257 (Duplicate_IP/Create_CI) + customization tables on PC copy |
| 26 | CPU AI / difficulty / ghost / personality | 0 T8 AI data | game.js AIController + cpu-personality | wire or retire ai-behavior/ghost-ai named; T8 CPU behaviour reference — held frame data drives AI tables (no-buy); ghost from replay-codec.js |
| 27 | Input/buffer/notation/movelist/practice data | frame notation 43/43 held | main/game input + movelist | per-fighter movelist completeness = 782 UNMAPPED rows — frame-table join held data |
| 28 | HUD/menus/modes/select (T8 shell, WH identity) | UI bytes 0 | index.html -> main.js menus/select | T8 shell exactness pass — reference spec docs/research/t8-select-reference-spec.md; WH identity reskin |
| 29 | Replay / training / online rollback | 0 | main.js dynamic import replay/training; index online.js | rollback netcode proof; ghost data format — WH systems; no T8 byte route claimed |
| 30 | Pre-done extraction toolchain (retoc/repak/FModel/mapping/UAssetGUI/umodel) | tools pinned 15 files hashed; retoc v0.1.5 verified running; mapping usmap 2026-01-28 | pipeline registry; extraction door ready | readable owned PC install to extract from (money word) — owner money word -> same-session extraction wave all 43, hashed manifest |

Full held/wired/proven/missing/route per row: the JSON registry.
Held-but-unwired modules found and named: see
`held_but_unwired_found_dec30` in the registry (incl. springbones/
cloth-hair/hair-*, ai-behavior/ghost-ai, stage-intros,
hit-effects-actual — wire-or-retire owed, jiggle registry is
PR #2259 separate lane).

## Board movement

- Before: T8 knowledge scattered (predone 13/13 #2257, Dec 26 audit,
  fight 0/21), no single checklist, 3 pure modules held-but-unwired
  unnamed in the entry graph.
- After: checklist **30/30 systems** registered + gate-tested,
  **3/3** named held modules wired into entry graph.
- Unmoved honest: bytes 0/7, fight 0/21, clean 20/84, arenas 0/51.

## Ranked next

1. Owner money word on readable PC T8 -> extraction wave all 43
   (skeletons/PhysicsAssets/clips/ECI-Niagara/customization/audio),
   hashed manifest, values drop into registry fields.
2. No-buy now: tornado/chip/recoverable into damage routing;
   limb-collision attach in fighter pose step + 84-rig audit;
   per-move homing/property flag join from held frame data;
   roster finger-capability measurement.
3. Wire-or-retire the named held modules; fight-list proof 21/21
   in-engine + owner eye/device.

Proof: `proof/t8-systems-checklist-dec30-panel.png`, registry +
gate test above, CI on this PR.

— Muse Fringe
