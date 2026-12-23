# Western Heart — all mentioned games sweep — 2026-12-22

Base: `mhvnsnt/western-heart` main `0c200a335982d3d7aaba86570bbf07f8a309f2da`
(read remotely via GitHub API 2026-12-22 evening CST; no repo code run in
this lane — a local clone failed an execution-risk check and was removed
unexecuted, so this registry lands as new files only, 0 deletions).
Companion machine-readable registry: `docs/all-games-sweep-2026-12-22.json`.
Prior maps this updates, not replaces:
`docs/XBOX-STEAM-INVENTORY-WESTERN-HEART-2026-12-21.md`,
`docs/SOURCE-GAP-MAP-2026-12-21.md`,
`docs/TEKKEN7-UNWIRED15-TEKKEN8-PULL-2026-12-22.md` (PR #1970).
Tekken reskin/arena/systems detail lives in PR #1983
(`docs/TEKKEN-RESKIN-ARENA-SYSTEMS-2026-12-22.md`, 54 model→WH candidates);
this sweep is the per-game held/wired/gap table across every mentioned game
and does not duplicate that registry.

## Owner direction, verbatim as handed to this lane

1. Dec 22: "go get everything from all games mentioned making Western Heart
   pull wire" — inventory from repo docs/board/AGENT_COMMS/inventory; pull/wire
   what is legitimately held/reachable in repos (Bannon-game, M-Endorphin,
   game-reverse-engineering private); registry exact gaps owned-not-in-hand
   vs held; no pirated route; no sign-in homework (saved logins via main
   only, note if needed).
2. Dec 22 18:02 clarification: "pull movesets/animations/arena-building
   methods/systems/characters stuff; actual models only if reskinning into
   WH characters — model fitting identity/moveset/rig of WH character can
   come reskinned alternate attire. Registry model->WH character/attire
   candidates fit evidence, no random dumping. Document verbatim."
3. Dec 22 18:04: "also heat effects, camera effects, all different type
   stuff pull Tekken etc he can't name. Audit/pull/wire unnamed systems
   heat/rage, camera, hit sparks, slow-mo, KO effects, particles,
   lighting/post, sound design, UI juice registry named from files proof
   match."

## Laws applied

- Owned is not in hand. "Held" = verified present in a named owner-repo
  path. "Wired" = a board/doc/file in this repo claims it in the match or
  menus, with the denominator stated. Percentages move only on proof.
- Movesets/animations/arena methods/systems first. A foreign model enters
  only as a reskinned alternate attire for a named WH character whose
  identity/moveset/rig it fits, with fit evidence in the registry row.
  No random dumping. WH Tripo/original body stays the default attire;
  donor bodies are legacy/last attires (`ROSTER.md` asset rule).
- Legitimate routes only: held owner-repo material, community
  decrypted/decoded/extracted data on an owned-copy basis, reference study.
  No pirated route, no raw retail encrypted files in public western-heart,
  raw bytes stay in private repos. No sign-in homework in this lane: any
  Steam/Xbox session need is named for main chat below.

## Per-game held / wired / gap

Ownership source: Dec 21 verified inventory doc (Xbox/Steam, relayed from
main) plus Dec 22 updates in memory/board. Steam account `vil3m`, 90
licenses incl. Brawlhalla, TEKKEN 7 / WWE 2K22 / 2K20 / 2K19, no GTA on
Steam. Xbox Game Pass Ultimate active to 2027-01-12. Series X, no PC.

| Game | Owned (verified) | Held in repos (evidence) | Wired in WH | Exact gap / next pull |
|---|---|---|---|---|
| TEKKEN 7 | Steam | 35 graph bases, 22,863 unique clips; 50/50 overlay movesets, 8,660 moves; frame data 50 dirs; 57 rotsm banks + common.arc in private game-reverse-engineering; unwired-15 graph source held decoded in GRE `teardown/tekken7-steam/tkdata/mothead/` sha256-manifested (PR #1970) | 35/35 graph bases gated, distinct wired 36/50; Pantera/King throws 267/267, contacts 86/86, approved perfect | Bake unwired 15 (33,071 graph moves, 20,750 anim refs) once owner assigns WH hosts — assignments owner-owed, none invented; roster clean 16/84=19% last measured, re-gate owed |
| TEKKEN 8 | Xbox: Standard Dec 21, Season 2 Ultimate bought Dec 22 ($62.99, Season 1+2 DLC owned/installing; Season 3 pass not bought) — supersedes Dec 21 "pass later" | Frame data 43/43 (`docs/t7t8-reference/frame-data-t8-full/`); `game/assets/anim/t8/` 3 entries; kinpo-t8/phantom-t8 GLBs in `game/assets/models/`; Heat system as Soul Urge (below) | Soul Urge/Heat rules wired in `game/js/soulurge.js`; T8-style select skin `game/js/ui-skin.js` | Meshes/clips/arenas 0 held from Xbox copy (encrypted). Pull = community decoded UE5 pak/FModel-style data or readable owned install via main; gate under Pantera standard before wiring. No sign-in in this lane |
| Tekken 3 / Tag / 5 / 6 legacy | Mentioned/legacy; Tekken3Recompiled-private held | `teardown/tekken3/5/6/`, `tekken-tag-tournament-2/`; 14 `t3-*.json` movesets + input tables; `game/assets/anim/t3/` 108 entries; TTT2/T5/T8 frame data in `docs/t7t8-reference/` | 15 T3 retro stages real-asset (`game/assets/stages/t3/` 30 entries); t3 movesets in game data | T5/T6/Tag2 held-unwired beyond frame data; no T3 King on Pantera (house rule). Pull order after T7/T8 |
| WWE 2K26 Monday Night War + packs 1-6 + Street Fighter pack | Xbox Ultimate-tier edition owned | Held 2K material in Bannon (archive), Bannon-game, WWE-2k-repo, WWE-2k26-bf100-wave2, wwe-wrestler-models, M-Endorphin; Xbox save sealed private wwe-2k26-saves, SBOS=Oodle Kraken cracked Dec 22 (save objects, not game banks) | Wrestling systems 5/5 in match (paired grapple entry, pin 1-2-3/kick-out, submission/tap, rope break, announcer slots), `game/js/wrestling-systems.js`; pin/submission = selectable match type, Tekken KO default | Paired grapple/strike banks, real ring/arena/crowd kit, create-a-fighter parts, entrances, referee: held banks first, then bf01/CakeTools PC extraction via main-supplied material. Xbox copy alone yields no files. SF pack parts/attires same route |
| WWE 2K22 / 2K20 / 2K19 | Steam (nWo / Digital Deluxe) | Bannon-game `ARENA_2K19_BATCH1/2`, `LANE4_RETARGETED_2K19`; WH `teardown/wwe2k19/20/22/`, `teardown/wwe-2k/` | Arena batches worked in Bannon-game; WH arena 49 stages (real-asset claim under re-gate, cape GLB pending per Dec 22 lane 2) | Shell texture conversion + crowd kit wiring proof, not ownership |
| UFC 6 Ultimate | Xbox owned | No held retail files verified in any repo read | None; reference only | Clinch/takedown/ground/stamina-health reference study into Tekken-way grapple classification; Frosty/FMT extraction only against an owned install supplied via main — unverified, blocks nothing |
| GTA VI Ultimate / GTA V | Xbox owned (VI Ultimate; V physical + Game Pass) | Saves/layout/catalogue/schema only (chimera-save-garage/vault); 0 RAGE code/meshes/animation clips; no readable RPF9 | None as meshes; Leonida layout dressing reference for stages | Reference-only row. No community-decoded clean mesh fetch exists; never claim GTA meshes pulled. No GTA on Steam |
| Fire Pro Wrestling World | Steam owned | Bannon-game `FIREPRO_BATCH_2026-12-15.md`; WH `teardown/firepro/`; teardown-fire-pro private | Design reference | Wire CPU logic/pacing parameters into `game/js/ai/`, edit-creation taxonomy into creation suite. Code work only, no fetch blocker |
| Wrestling Empire | Steam owned | `teardown/wrestling-empire/` | Design reference | Booking/match-flow/career structure into match-type flow. No file fetch needed |
| Gang Beasts | Steam owned | `teardown/gang-beasts/` | Reference only | Floppy grapple/throw/climb physics feel as M-Endorphin layer on top of source-exact clips, cleanliness-gated; never replaces source animation |
| Brawlhalla | Steam owned (free, in 90 licenses) | Nothing held in WH | None | No WH fit named in any doc read; platform-fighter reference only if owner names a system. No pull planned |
| Street Fighter (incl. 2K26 SF/Elite pack, SF4/5/EX/SFxT) | SF pack owned via 2K26 Xbox; series mentioned | movesets-v2 sfxt 55 + usfiv 44 + sf4 25; 12 `sf-*.json` in game; `game/assets/stages/sf-ex/`; teardown sf-ex-plus-alpha/ex2-plus/ex3, sf4, sf5, ultra-sf4, street-fighter-x-tekken, street-fighter-3d-games; V-System wired (below); Zen base Eleven/Twelve concept | V-System `game/js/v-system.js`; sf moveset data in game | Clips: data-first, same rule as VF/DOA — no extracted standalone SF fight clips claimed. 2K26 SF pack attires await 2K extraction route above |
| Bloody Roar | Mentioned; no verified ownership in inventory docs read | No teardown dir, no moveset file found in WH tree read this lane | None | Gap, honestly: beast-transformation system is the WH fit (Demonio/Deathfang form-change), moveset/system reference first. Needs owner-confirmed owned copy or community decoded data before any pull; no model dumping |
| Soulcalibur II / VI | Mentioned | 24 `scii-*` movesets-v2 + 22 `scvi-*.json` in game; `teardown/soulcalibur-2/`, `soulcalibur-6/`; GRE `soulcalibur/`, `scvi-doa6-acquisition-2026-10-14.md` | Moveset data in game (weapon styles on made WH characters) | Weapon-move clips/ring-out system proof; models only as reskin attires per registry rule |
| Virtua Fighter 5 | Mentioned | 9 `vf-*.json` in game; movesets-v2 vf-dural 189 / vf-jeffry 115 moves; `teardown/vf5/`, `virtua-fighter-5/`; fan MMD/MUGEN Jeffry clips labelled fan-made | Moveset data wired; assignments Dural→Zen concept, Jeffry→Burger (below) | Zero extracted standalone VF fight clips found (Dec 14 hunt). Directional inputs icons-only in source. Clips from held converters/fan motions labelled as such, never as extracted |
| Dead or Alive 4/5/6 | Mentioned | 6 `doa-*.json` in game; doa-bass 110 / doa-christie 132 moves; `game/assets/anim/doa6/` 3 entries; teardown dead-or-alive-4/6, doa6; Bass converted GLBs (below); DOA5LR bins + converters in moveset-library/clips | Moveset data wired; Vain Abel = Bass base 42/44 moves `doa_source` verified | Zero extracted standalone DOA fight clips; frame columns blank in public source. Nexus animation packs not downloaded (no account; no tap/code homework). Danger Zone knock-through already in stagebreaks |
| Eastern Mind (Tong-Nou) | Canon source | `teardown/eastern-mind/` 14 entries (6 stage dirs, incarnation system, palettes, soundtrack, transcript); `game/assets/stages/eastern-mind/` 10 entries; `docs/DREAM-SYSTEM-LSD-CORE.md` | Canon pano stages 6/8 real-backed; Nine Souls identity/skins; dream system | Shrine + tong-nou stages procedural/partial — real-asset finish owed |
| Urban Reign | Mentioned | `teardown/urban-reign/` 42 entries (animations/models/textured-models/textures/stages/motion/audio/ui); 31 `ur-char*.json` + index; `game/assets/stages/ur/` 18 entries; sam-ur-a1 model | 6 UR stages decoded shells wired; moveset JSONs in game | Stage textures 0/6 wired — held textures/textured-models first, PCSX2 HD-pack layout as UV cross-check, in-match proof. Per-move proof not yet claimed |
| WWF No Mercy / AKI (VPW2, Toukon, KoC2, WMXIX) | Mentioned; chimera-rom-nomercy private held | `teardown/wwf-no-mercy/` 29 entries, aki-n64, virtual-pro-wrestling-2, toukon-retsuden, king-of-colosseum-2, wmxix 31 + wwe-wrestlemania-xix 28; Bannon Dec 22: 499 No Mercy clips landed byte-exact (main 3381a72), 734/919 converted gate-pass, not match-wired there | 17 unique No Mercy arenas real AKI geometry (`game/assets/stages/no-mercy/` 17 + `nomercy/`); wrestling pose-clip fetch source | Cover/lock poses + count-out from held AKI/WMXIX animations before any hand-tooling; VPW Studio/AKI-Club decoded tables route; never a retail ROM in repo. Bannon VPW/AKI bone-map moves judged broken Dec 22 — retarget WWE-way or quarantine before WH use |
| Capcom vs SNK 2 announcer model | Reference (owner voice) | Announcer pack: 121 uploads = 104 unique clips / 91 unique lines, hash-deduped; originals + vocal-chain renders in repo; Sun Ra secret canon | 100% board item 1, every pool live-hooked; chain DEFAULT, settings toggle off = plain voice; ear verdict pending | To-record: CvS2 menu/system remainder, MK finish/mercy, Tekken name/win calls, KI combo ladder, wrestling calls (pin/submission/count partly filled Dec 21 batch), Sun Ra secret lines. Owner voice only |
| Mortal Kombat / Killer Instinct / KoF / Guilty Gear | Reference (announcer/systems) | X-ray KO beat `game/js/xray.js` (MK-style, anatomy layers); finisher gates `game/js/finisher.js` (Def Jam bank pattern); announcer to-record list names MK/KI/GG lines | X-ray + finisher wired as KO extension, anim-gate-safe | MK finish/mercy + KI escalating combo ladder (double→ultra, combo breaker, supreme victory) are announcer to-record + combo-counter UI juice; no MK/KI models/clips held or planned |
| Def Jam Fight for NY / Yakuza / Sleeping Dogs / Warriors / Nioh / Fight Club | Mentioned/teardown held | teardown dirs for each; def-jam-fight-for-ny repo; teardown-yakuza private | Finisher system from Def Jam teardown | Held-unwired beyond finisher; pull only against a named WH system |
| M-Endorphin (owner mod) | Owner repo, private | Dynamic-physics wrestling; registry 2,479 (Dec 21); queue53 landed Dec 21 main 939e4480, 12/15 pairs + 9/9 singles gate-pass | Physics layer design for WH grapple variance | Procedural bodies only there; animations/physics export to Bannon/WH on owner word; archive extraction 0/7,224 still open there |
| Game Pass Ultimate catalogue | Active to 2027-01-12 | Subscription, not files | — | Main-chat catalogue sweep for fighting/wrestling titles while subscribed; anything found enters this registry as a named row before any pull. Needs main session — named, not homework for owner |

## Model → WH character / attire registry (reskin candidates, fit evidence)

Rule restated: default attire is always the WH character's own
Tripo/original body. A foreign model is a candidate only where identity,
moveset base, or rig already ties it to that WH character. "Moves only"
rows must not become model imports.

| Source model | WH character | Attire slot | Fit evidence (file-stated) | State |
|---|---|---|---|---|
| Bass Armstrong DOA5 COS01 (bandana+glasses / plain) | Vain Abel Elias | Attires 5/6/7 (later, not Attire 1) | `docs/DOA-SF-INTAKE-2026-10-20.md`: converted GLBs 13/11 materials, 32-bone skin, T-pose refs verified; vainabel.json 42/44 moves `doa_source: bass-armstrong`, tekken_base Bass | Models converted/held in teardown; attire-slot wiring owed. Conflict flag: SOURCE-GAP law says "no Bass/Jeffry/Dural models, moves on made characters" — owner to confirm Bass attire exception stands |
| Jeffry McWild VF5 | Burger | Moves only | movesets-v2 vf-jeffry 115 moves, assignment recorded PR #1917 era | No model import per moves-only law |
| Dural VF5 | Zen (Still Soul) | Concept/moves only | `ROSTER.md` §8: Eleven/Twelve 2D concept → Dural chrome humanoid as 3D stand-in, X.COPY one super; Zen default is own Tripo spirit body | Conflict flag same as Bass: moves-only law vs roster stand-in text — owner call, default moves-only until resolved |
| Christie DOA | Made WH character (assignment in moveset library) | Moves only | doa-christie 132 moves; outfit zip clothing-pieces only in clips bank | No model import |
| King T7 | Pantera | Legacy/donor, moves base | Pantera throws 267/267 gated, owner approved perfect; pantera.glb + alt1 held | Wired; untouched standard |
| Jin Kazama T7/TMD | Rin | Legacy last attire | ROSTER §1: Mishima karate base, Demonio body is default vessel, jin-body/jin GLBs held | Held; extraction pending teardown note stands |
| Ling Xiaoyu | Saku Ra | Legacy attire | ROSTER §4: Baguazhang base, sha-body.glb legacy, Tripo main default | Held/wired as legacy |
| Eddy Gordo | Kai / King Tyrant vessel | Legacy attire | ROSTER §5: Capoeira base, kai-body.glb legacy, kai-soul-tex own body | Held/wired as legacy |
| Yoshimitsu | Jin (Blade Soul) / Phantom vessel | Legacy last attire | ROSTER §6: ninjutsu base, Phantom Tripo default | Held |
| Bryan Fury | Retsu | Legacy/donor | ROSTER §7: kickboxing base | Held |
| Paul Phoenix | Tou (base) / Gyou (conditional) | Legacy; Gyou only if he needs somebody | ROSTER §3/§9 owner conditions Dec 21; tou-body assembled legacy | Owner call open on Gyou |
| Julia Chang T7 | Zen | Attire 2 legacy body only | ROSTER §8: zen-body.glb NOT his body, Attire 2 legacy | Wired as legacy; hidden-from-select contradiction owner call |
| Lei Wulong T3/TMD | Byou legacy / Rave holder | Legacy | ROSTER §2 correction: Byou base is Wang Jinrei T6, Lei is Rave's alone | Wired per correction |
| Hwoarang | Tobi (holder) | Moves base | ROSTER §9: Hwoarang's holder is Tobi, Gyou is not Hwoarang | Wired |
| Steve Fox | Zui | Body donor | ROSTER §1: Steve body belongs to Zui, rin-body stand-in retired; steve-fox.glb held | Held |
| Kinpo / Phantom T8 shells | Kinpo / Phantom | Alternate attire candidates | kinpo-t8.glb, phantom-t8.glb in `game/assets/models/` beside kinpo/phantom mains | Held; reskin/gate proof owed before default-adjacent use |
| Sam (Urban Reign char) | Samura1 line | Alternate attire candidate | sam-ur-a1.glb + body variant held; 31 ur-char movesets | Held; per-move proof owed |
| SCVI / SF / DOA / VF roster models generally | Named WH hosts only | Moves/data first | 22 scvi + 12 sf + 6 doa + 9 vf moveset JSONs in game data | No model enters without a named WH host row added here first |
| Bloody Roar beast forms | Demonio / Deathfang (form-change) | System reference only | deathfang + deathfang-werewolf movesets already in game data | No source held; owner-confirmed copy needed before any candidate row |

Full Tekken donor→WH candidate list (54 rows) is PR #1983; rows above are
the non-Tekken and canon-critical subset so the two registries cross-check.

## Unnamed systems audit — heat/camera/effects/etc, named from files

Every row names the file that proves it exists in WH today. "Wired" here
means the module is in `game/js/` on main; match-proof status is the
board's (smooth match proof merged 816a7769, owner thumbs-up direction
Dec 22; fight-proven % still owner-judged).

| System (owner words) | WH name / file | Source game pattern | State / gap |
|---|---|---|---|
| Heat effects | Soul Urge — `game/js/soulurge.js`, `fx/soulurge-fx.js` | Tekken 8 Heat: Burst 2+3 armored, Engager on hit, Smash, Dash 1 pip, chip damage can't kill, gauge per round | Wired rules; aura/gauge presentation proof in match owed |
| Rage / comeback | `game/js/rage.js` | T7 Rage ≤25% HP, Rage Art 1+2 armored cinematic, Rage Drive 3+4, one tool per round; synthesized from fighter's own T3 strike data | Wired |
| Slow-mo KO | rage.js slow-mo finish; v-system V-Shift 0.3x slow-mo | T7 match-deciding KO slow motion; SFV V-Shift evade slow-mo | Wired |
| Camera effects | `fight-camera-math.js`, `scene.js` CameraRig, `camdirector.js`, `free-camera.js`, `photomode.js` | Tekken fight camera: level-following after floor break, FOV widen instead of wall clip, wall-break occlusion fade (PR #1975/#1977) | Wired + unit-tested math; cutscene director opt-in |
| Hit sparks | `hitfx.js`, `hitfx-nebula.js`, `fx/hit-effects.js` | Tekken hit stack: gold-white spark, red-orange counter, pale-blue block, debris sparks, shockwave ring, screen flash | Wired, canvas textures, dt-driven |
| Hitstop / shake / knockback feel | `hit-feel.js`, `hitstop-tekken-draft.js` | T3–T8 hitstop as move data; wired values KO/heavy 0.12s, throw 0.10s; shake tiered by weight | Wired + training tuner multipliers |
| KO effects | xray.js, finisher.js, rage slow-mo, announcer KO pools | MK X-ray anatomy reveal on Rage Art/Urge Smash KO (~1.9s); Def Jam two-gate finisher | Wired, anim-gate-safe |
| Particles | `gpu-particles.js`, `fx/particles.js`, `fx/decals.js`, `fx/fluid.js`, `fx/cloth.js` | Hit sparks, Soul aura by Nine-Soul color, break debris; CPU update + GPU point sprites (compute shader not claimed) | Wired, honest split stated in file |
| Lighting / post | `lighting-rig.js`, scene.js EffectComposer + UnrealBloom + OutputPass | T7 light/lightstatic split, T8 baked stage + dynamic character lights (no Lumen), SFV Enlighten SH-probe equivalent per-fighter rig | Wired |
| Arena break effects | `stagebreaks.js`, `destruction.js` | T7 floor/wall/balcony breaks, DOA Danger Zone knock-through, Voronoi shard fracture, no break banner | Wired; wall-break proof Dec 22 |
| Sound design | `audio.js`, `proc-audio.js`, `wh-audio.js`, `announcer.js`, `voice.js`, `music.js`, `jukebox*.js` | MetaSounds-style procedural hit/block/whoosh/soul params; Wwise-style event engine (postEvent ready, game loop not calling yet — stated in file); CvS2-model announcer, chain default | Announcer wired 104 clips; wh-audio loop hook is the named gap |
| UI juice | `ui-skin.js`, `menu-flow-t7.js`, `select-t7-layout.js`, `movelist-ui.js`, `labels3d.js`, `load-progress.js` | T8 character-select look decoded onto WH grid; T7 menu flow; health/urge/rage presentation | Menus 6/6 wired+proven; KI combo-ladder counter + rage-full callouts are to-record/UI gaps |
| Systems beyond effects | `combat-systems.js`, `special-style.js`, `tag-relay.js`, `team-battle.js`, `chrono-grapple.js`, `wrestling-systems.js`, `soul-systems.js`, `dream-system.js`, `devil-within-mode.js`, `creation-*`, `customization-*` | T8 Special Style, Tag, Devil Within, Urban Reign/Def Jam brawl, creation suite taxonomy (2K/Tekken parts) | Held/wired per board; each pull above maps to one of these, no orphan systems |

## What this lane pulled/wired, honestly

- No new binary was pulled: every reachable held item above was already in
  owner repos, and every not-held item needs either a main-chat session
  (Steam install access, Game Pass catalogue sweep, readable T8/2K install
  supply) or an owner assignment/verdict (unwired-15 hosts, Bass/Dural
  model-law conflict, Gyou-Paul, Zen select visibility, announcer ear
  verdict). Naming those exactly is the wiring this lane can land without
  sign-in homework or a pirated route.
- Landed: this registry + JSON manifest on main via PR, 0 deletions,
  cross-linked to PR #1983 (Tekken reskin detail) and PR #1970 (T8 pull).
- Next pulls ranked: (1) bake unwired-15 on owner host assignment;
  (2) UR stage textures 6/6 from held material + proof; (3) AKI/WMXIX
  cover/lock/count-out poses into wrestling systems; (4) Bass attire
  5/6/7 slot wiring if owner confirms exception; (5) T8 decoded
  meshes/clips/arenas via main-supplied route, Pantera-gated;
  (6) 2K paired banks + ring/crowd kit from held banks, then bf01 route;
  (7) announcer to-record batch (MK/KI/CvS2 remainder) on owner voice.

## Full systems audit expansion — owner Dec 22 18:09

Verbatim as handed to this lane: "expanded hit sparks auras lighting/effects
quality/engine mechanics camera logic AI logic animations Tekken7/8 missing.
Full systems audit registry every system source vs WH held/wired/missing
pull/wire top-level proof."

Quality bar named plainly: top-level = the Tekken 7/8 presentation stack
reproduced at WH scale (source-exact rules, canvas/procedural textures where
retail textures are not held), gated on screen in the smooth match proof —
never a claim from wiring counts alone. Effects quality gaps below are
presentation gaps, not missing systems, unless marked MISSING.

| System | Source (game/pattern) | WH held/wired (file proof) | Missing / quality gap | Pull/wire next |
|---|---|---|---|---|
| Hit sparks | T3–T8 star-burst, color by hit type | `hitfx.js` gold-white/red-orange counter/pale-blue block + debris + ring + flash | Canvas sprites, not retail T8 spark textures; per-move spark size table not source-exact | Held T7/T8 effect data if decoded; else tune tiers vs proof frames |
| Auras (Heat/Rage/Soul) | T8 Heat aura, T7 Rage aura | `gpu-particles.js` Soul aura by Nine-Soul color, `fx/soulurge-fx.js` | Aura mesh shell/rim shader not T8-grade; rage aura presentation proof owed | Rim/fresnel shell on fighter mesh + particles, gated in match |
| Lighting | T7 light/lightstatic, T8 baked+dynamic, SFV Enlighten probes | `lighting-rig.js` hemi/sky/fog ambient + key/rim/fill + per-fighter soul light | No baked lightmaps/GI, no volumetric; stage mood is ambient stand-in | Per-stage baked-look LUT/sky grades from held stage textures |
| Post effects | UE4/5 bloom, tonemap, DOF, motion blur | scene.js EffectComposer, UnrealBloom, OutputPass | No DOF/motion-blur/chromatic KO punch-in claimed | KO/rage-art post punch-in tied to xray/slow-mo |
| Engine mechanics: frame data | T7 mothead, T8 frame data 43/43 | `combat-core.js` frame-unit contact, MIN_ACTIVE 3f, T3 hit words; `frame-tables.js`, `t7-frame-data-loader.js` | T8 active windows wiki-grade (first frame only) | Held GRE mothead windows first |
| Engine: hit/hurt boxes | Tekken bone-sphere + spacing model | `hitbox.js` pure geometry, swept limb tests; `hitdetect.js`, `collision.js` | Contact proof per roster still gated by clean 16/84 | Re-gate 84 at 60Hz, Pantera standard |
| Engine: sim loop | 60fps fixed sim | `frame-step.js` FIXED_DT 1/120 capped drain, hitstop dt=0 freeze | Phone 30fps contact handled in combat-core; rollback netplay not claimed | `online.js`/`replay*.js` proof separate lane |
| Engine: input | Tekken 4-limb, tap/hold jump/crouch 200ms, chords, sidestep | `input.js` touch+keyboard unified, surge/vskill actions | Input buffer window table not T8-source-exact | Buffer from held frame data |
| Engine: physics | Gang Beasts/Human Fall Flat partial ragdoll feel; M-Endorphin layer | `physics.js` cannon-es props/debris visuals-only; `ragdoll.js` Rapier KO/launch/splat only, never always-on | Self-collision zero-penetration gate owed roster-wide | Collision gate on deformed mesh per frame |
| Engine: cloth/hair | DOA/SF secondary motion design | `cloth-hair.js` XPBD solver over `fx/cloth.js`, hair-spring/strands, springbones, cape-cloth | Per-garment material params not source-exact | Fit-first, solver on fitted material only |
| Camera logic | Tekken CameraRig, T8 stage camera | `fight-camera-math.js` level-follow + FOV-widen, `scene.js`, `camdirector.js` cutscenes, wall-break occlusion PR #1975/#1977 | Intro/outro/win camera choreography per stage not T8-grade | Stage-intros + transform-cinematic proof |
| AI logic | FightingICE reaction rule, Tekken CPU, VF/T6 ghost, Fire Pro logic | `ai.js` utility/MCTS personalities, `ai/` reaction-delay 15f→8f, frame-data punish math, cpu-logic-tables, cpu-personality, grapple-chains, reversal-logic, mcts-select; `ai-behavior.js` behavior tree + style pool; `ghost-ai.js` Soul Echoes histograms | Fire Pro CPU-logic parameters not yet wired in; ghost canon mapping proposed, owner approval owed; difficulty ladder proof owed | Fire Pro batch → ai/ params; ghost approval; sim-match training pool proof |
| Animations T7 missing | T7 graph 35 bases + 15 held decoded | 22,863 clips gated 35/35; unwired-15 source in GRE sha256-manifested, 0/15 baked | 15 hosts unassigned (owner), Julia throws empty, Armor King/Kuma throws not held, 9 reconciliation files | Owner assigns hosts → bake via t7_roster_batch, 60Hz gate |
| Animations T8 missing | T8 moves/Heat moves/arenas | Frame data 43/43, Soul Urge rules, anim/t8 3 entries | Meshes/clips/arenas 0 held; Heat Smash/Dash per-fighter clips synthesized from own data, not T8 clips | Community decoded or readable install via main, Pantera-gated |
| Sound mechanics | Wwise/MetaSounds, CvS2 announcer | `proc-audio.js` params, `wh-audio.js` event engine, announcer 104 clips chain default | wh-audio not called by game loop yet (file-stated); KI ladder lines to-record | Hook postEvent in fight loop + owner voice batch |
| UI mechanics | T8 select, T7 menus | `ui-skin.js`, `menu-flow-t7.js`, menus 6/6 proven | Combo-ladder counter, rage-full callouts, name-call announcer slots | UI juice + to-record lines together |

MISSING outright (no WH file claims it): T8 retail meshes/clips/arenas,
Bloody Roar anything, MK/KI models/clips, UFC/GTA files, DOA/VF/SF extracted
standalone fight clips, baked GI/lightmaps, rollback netplay proof. Every
other named system exists in `game/js/` on main; its gap is quality/proof,
named above, and percentages move only on the re-gate/match proof.
