# Western Heart — MUGEN 3D pull registry — 2026-12-22

**Repo:** `mhvnsnt/western-heart` · **Board:** `docs/PROGRESS-BOARD-2026-12-21.md`
**Registry:** `docs/mugen3d-registry-2026-12-22.json` (machine-readable twin)
**Builds on:** PR #1974 (merged) `docs/ENGINES-FIGHTINGENGINE-OPENKUMITE-2026-12-22.md`
+ `docs/engines-registry-2026-12-22.json`. That lane evaluated FightingEngine +
OpenKumite. This lane pulls **everything publicly available now** across the
3D MUGEN field, adds the reskin rule, the unnamed-effects-systems audit, and
the Dec 25 watch/pull + import-pilot prep. **No board percentage moves.**
Approved material untouched: Pantera throws/rig (APPROVED PERFECT floor),
announcer vocal chain DEFAULT ON + plain toggle + Sun Ra canon, arena
real-asset set. Legitimate routes only; no pirated/leaked route, no purchases,
no sign-in homework.

## Owner orders, verbatim as relayed 2026-12-22

> Western Heart mhvnsnt/western-heart lane: FightingEngine/MUGEN 3D. Owner
> Dec22 18:01 go get all MUGEN 3D stuff pull wire. FightingEngine aka 3D
> MUGEN by Hanmin Cho, fightingengine.com, free release announced Dec25 2026
> not out Dec22. Pull everything publicly available now (site, YouTube videos
> metadata/descriptions, docs, public discord info via web search/fetch),
> registry + watch/pull plan Dec25 + prep import pilot (Western Heart
> roster/moves/announcer/arena import format assumptions named as
> assumptions). Also other 3D MUGEN projects publicly available (RETKON etc)
> audit legitimate. Read repo engines PR1974. Land docs/registry PR merged
> main verified if possible, AGENT_COMMS/board update. No pirated/leaked
> route. Report exact held vs not-out.

> Owner clarification Dec22 18:02: pull movesets/animations/arena-building
> methods/systems/characters stuff; actual models only if reskinning into WH
> characters — model fitting identity/moveset/rig of WH character can come
> reskinned alternate attire. Registry model->WH character/attire candidates
> fit evidence, no random dumping. Document verbatim.

> Owner Dec22 18:04 also heat effects, camera effects, all different type
> stuff pull Tekken etc he can't name. Audit/pull/wire unnamed systems
> heat/rage, camera, hit sparks, slow-mo, KO effects, particles,
> lighting/post, sound design, UI juice registry named from files proof
> match.


**Coordination (owner 2026-12-22 18:40 CST: work alongside, no duplicate/
conflict):** parallel lanes landed while this lane ran — Tekken reskin/arena/
systems registry PR #1983 (`docs/TEKKEN-RESKIN-ARENA-SYSTEMS-2026-12-22.md`,
54 reskin candidates, unnamed + full-audit systems), all-games sweep PR #1984
(`docs/ALL-GAMES-SWEEP-2026-12-22.md`, 25-row per-game held/wired/gap), and
OpenKumite core wire PR #1985 (`game/js/kumite-core.js` + test 9/9,
`docs/OPENKUMITE-WIRE-2026-12-22.md`, `docs/SYSTEMS-AUDIT-2026-12-22.md`).
Those are canonical for Tekken/all-games/OpenKumite systems, reskin
candidates, and the 18:09 full systems audit. This lane does not re-audit
them; its unique slice is the FightingEngine/RETKON/EF-12/Ikemen GO public
inventory, Dec 25 watch/pull + import-pilot prep, and FightingEngine-model
reskin candidates. Section 5 below is a file-level cross-check that agrees
with #1983/#1984/#1985, kept so the owner 18:04/18:09 orders are answered
in this doc too — where any row differs, #1983/#1984/#1985 win.

> Owner Dec22 18:09 expanded hit sparks auras lighting/effects
> quality/engine mechanics camera logic AI logic animations Tekken7/8
> missing. Full systems audit registry every system source vs WH
> held/wired/missing pull/wire top-level proof.
>
> Owner Dec22 18:40 get everything wired all games into WH, see what told
> all other agents, work alongside no duplicate/conflict, post lane status
> complete alongside. Note landed PR1983 Tekken registry, PR1984 all-games,
> PR1985 OpenKumite core. Coordinate, don't duplicate.

## Exact held vs not-out (2026-12-22)

**Held now (this lane, public text/metadata only):** this registry + doc;
FightingEngine site text, 2 official-channel video descriptions, creator
devlog systems detail, forum/press/community metadata; RETKON / EF-12 /
Ikemen GO / OpenKumite / Rondos audit rows below; Western Heart unnamed-
systems file audit (section 5). **No engine binary, no model, no moveset
file, no arena file was downloaded** — for FightingEngine and RETKON there is
nothing legitimate to download yet, and EF-12/Ikemen pulls are gated below.

**Not out:** FightingEngine (free release announced **25 Dec 2026** in the
official video description; site itself only says "released for free soon");
RETKON alpha ("ALPHA BUILD IS COMING SOON", creator description). No
FightingEngine download, license text, source repo, or import-format spec is
public as of 2026-12-22. Discord: both official video descriptions carry a
"/ discord" line whose invite code does not survive public fetch/search
indexing, and no `discord.gg` invite for FightingEngine was found in public
search 2026-12-22 — recorded as **invite not publicly retrievable this lane**,
not guessed. Dec 25 plan re-checks the description/site live.

## 1. FightingEngine — everything public now

Creator: Hanmin Cho, aka Min / Yasa1, `@min2hound` (X), YouTube channel
`@TheFightingEngine` (5.18K subscribers, **2 videos** at last public crawl).
Site: https://fightingengine.com/ — full public text fetched 2026-12-22:
"This will be released for free soon. Just like MUGEN, it is yours to use
however you want. It runs on a native isolated engine. Create any kind of
characters of your own and build your own fighting game! First I wanted to
build faster environment for my Tekken AI project a year ago... and somehow
I wanted to build a 3D version of MUGEN next."

| Public item | URL | What it proves / claims |
|---|---|---|
| Site | https://fightingengine.com/ | Free-soon, native isolated engine, create any characters, Tekken-AI origin. No date, no download, no license on site |
| Video 1 "ITS FINALLY HERE..." | https://www.youtube.com/watch?v=Lko4SWLXVEU | Description verbatim: "Quick combo showcase of TAG BATTLE of FightingEngine, aka 3D MUGEN! FightingEngine will be released as FREE 3d fighting game engine on 25 December, 2026. Stay Tuned! / discord https://fightingengine.com" + tags BloodyRoar/soulcalibur/tekken/tekkentagtournament2. Footage (community summaries agree): Jin Kazama vs Link, Shenlong (human→tiger) and Yugo (wolf) tag combos to 34 hits / 176 damage, wireframe hitboxes, white grid stage |
| Video 2 "ZA WARUDO!" | https://www.youtube.com/watch?v=qB_F4kN1Zws | Description: "Another short combo showcase rendered on FightingEngine!" DIO/The World JoJo showcase; tags add mortalkombat/subzero. Proves a second crossover moveset (stand/time-stop style) rendered in-engine; still a combo showcase, not a build |
| Creator devlog | https://hanmincho.com/my-own-3d-fighting-game.html | Primary systems detail, section 2 |
| Forum thread (2026-11-03, updated 2026-11-29) | https://mugenmultiverse.forumotion.com/t18318-fighting-engine-3d-mugen-is-coming | Website feature list as relayed: 1 native engine + online netcode, 2 character/moveset management, 3 import characters from any game or add your own, 4 train your own AI, easy RL environment GPU compatible. Nov 29 post adds Video 2. Discord "found in the YouTube description" |
| Press | https://dashfight.com/news/3-d-fighters-might-be-getting-their-own-mugen-9378 (2026-11-06) | AI assistance disclosed; abandonment risk named; wait-and-see verdict. Risk row, not a feature source |
| Community write-up | https://www.patreon.com/Mugezen/posts/3d-mugen-by-cho-175275562 | Tekken 3 foundational inspiration, RL self-play description (reward/penalty, fast-forward, RAM reader — that RAM detail describes his Tekken AI setup, not proven FightingEngine API); author stays with 2D/2.5D MUGEN |
| Update #2 (Mugezen, 2026-11-21) | https://www.patreon.com/cw/Mugezen | "another update on the fighting engine that will be released for free in December. The author casually dropped a short pre-rendered …" — truncated in public index; consistent with Video 2 being pre-rendered showcase |
| Reaction/coverage videos | e.g. https://www.youtube.com/watch?v=uyFUN3ZXZnA , https://www.youtube.com/watch?v=FlL7FUOrKSg | Third-party, not creator sources; Jin vs Link / King footage variants. Registry keeps them as coverage only |

Claims vs verified is unchanged from PR #1974 and still stands: automatic
moves/frame-data/hitbox extraction and open-source remain **second-hand
comment claims, weakest sourced, unproven**; import-any-game method, netcode
protocol, RL API, character/moveset format are **not public**. What this lane
adds: the complete public inventory above (2 official videos only), the
discord-invite gap, and the systems pull in section 2.

## 2. Systems/methods pulled from the devlog (wire as methods, not assets)

From https://hanmincho.com/my-own-3d-fighting-game.html (fetched full text
2026-12-22). These are **methods Western Heart can wire into its own JS**
regardless of whether FightingEngine ships; each names its WH landing spot.

1. **Hitboxes vs pushboxes separated** — attack contact volumes distinct
   from body-separation volumes. WH: `game/js/hitbox.js` + `hitdetect.js`
   audit point; gate = debug view over Pantera throws (PR #1974 wire order).
2. **Frame advantage + hit levels + directional evasion** — punish = fastest
   move connects inside recovery; +frames counter-hit; highs duckable;
   sidestep+crouch; evasion direction matters (Finga PP evadable clockwise,
   not counterclockwise). WH: frame-data tables already held (T7 graph +
   T8 43/43); directional-evade property is the new per-move field to add.
3. **Reaction branches** — follow-up input inside an N-frame window branches
   the same move to a second timeline with different hit properties/reaction.
   WH: moveset graph branch nodes; fits held T7 graph structure.
4. **Air-combo catch-height blending (formula published)** —
   `offset = max(0, catchHeight − clipStartHeight)`,
   `weight = clamp(1 − elapsed / (0.758 × duration), 0, 1)`,
   `visualHeight = animatedHipHeight + offset × weight`; pose blend after
   root-motion deltas are read, so smoothing adds no false movement.
   WH already holds `game/js/air-reaction-blend.js` — **proof-match task:
   diff its math against this published formula**, adopt the 75.8% fade only
   if the eye-check over juggle reels improves; no blind overwrite.
5. **Occlusion fading** — wall between camera and fight turns transparent.
   WH: stage-break occlusion was fixed lane 2 Dec 22 (camera-lane fade);
   this is the same method family — keep WH implementation, cite as match.
6. **Weapon system** — core moveset kept, chosen weapon overrides selected
   basics + adds moves; greatsword = homing to cover sidestep weakness, axe =
   more mix-up damage; WoW-talent-build inspiration. WH mapping: alternate-
   attire/weapon variant layer over a fighter's own moveset (owner reskin
   rule, section 4) — design reference only until a format exists.
7. **Character identity design** — clear strengths/weaknesses, low/mid
   mix-up risky on block and one-direction evadable, counterplay loop.
   WH: roster design audit reference (Finga is his original character).
8. **Animation method** — mocap refined with keyframe edits, clip trimming,
   blending parts of different motions. WH: same family as held bank work;
   no new tool claimed.
9. **Rigging/clothing** — Blender + Unreal Engine 5 learning studies.
   Note: UE5 appears in his character work; whether the shipped engine is
   UE-based or native is **not stated** — "native isolated engine" is the
   site's words. Assumption flagged in section 6, not resolved.
10. **Arena-building method (camera-first stage dressing)** — landmark placed
    realistically fell outside the gameplay camera; fix = arrange/elevate the
    stage for the gameplay view, sketch camera composition first, check from
    gameplay camera. WH: direct method for arena dressing passes over the
    49-stage set; gate = gameplay-camera frame, not orbit view.
11. **Shorter combos / focused systems / breathing room visuals** vs Tekken 8
    direction; N64-texture atmosphere. Design reference; WH combo length is
    owner canon, not changed by this.

## 3. Other 3D MUGEN projects — legitimate audit

| Project | State 2026-12-22 | License / route | WH use |
|---|---|---|---|
| **RETKON** (Yung Bart Simpson channel) — videos: Arcade Mode https://www.youtube.com/watch?v=OUzxXwb1VLQ , Brawl Mode https://www.youtube.com/watch?v=SCC23s3l7rA , Devlog Parts 1–3 (channel https://www.youtube.com/channel/UCpjkxx7Lzg4TWYWesIaGIww) | **Not out.** "ALPHA BUILD IS COMING SOON FOR YALL TO PLAY AND MOD THIS"; earlier "boutta release this on gofile, mediafire". Workflow per creator: AI-assisted porting ("fighters are rigged to every fighters attacks", Tony Hawk/Def Jam/Mortal Kombat stages), Blender decomp route named as the slow alternative | No license, no source, no download link public. Fan project built on copyrighted rosters | **Watch only.** No pull until creator posts a build; even then models/moves are third-party IP dumps — section 4 reskin rule + license gate apply, default = do not import. Method value: AI-rig-to-attacks workflow claim, unproven |
| **Project EF-12 / EF-12: Fighting Game Maker** (Quad Arrow, Masahiro Onoguchi) — https://store.steampowered.com/app/263600/ | **Out since 2013** (the original "3D MUGEN"), Steam Creator's Edition + free demo (arcade, 2 characters, editing limited) | Store page verbatim: "We permit the usage of EF-12 for the commercial use. We don't ask any revenue share for your own game created from our EF-12 development kit." Spreadsheet-driven everything (characters/abilities/stages/UI/AI), model import (Softimage/Maya era), zip-folder character sharing, Fool Viewer preview | **Legitimate pull candidate, gated:** free demo route only (no purchase without owner money word). Value = spreadsheet moveset/AI authoring method + character-package folder convention as import-format reference for Dec 25 comparison. Not a WH engine swap |
| **Ikemen GO** — https://github.com/ikemen-engine/Ikemen-GO | **Out**, v1.0.0 (2026-09-12 per public index), MUGEN 1.1-compatible 2D engine, rollback netplay, **3D glTF stage support**, Lua/ZSS scripting | **MIT** engine, CC-BY 3.0 bundled motif/screenpack, FFmpeg LGPL dynamically linked | Systems reference: rollback + 3D-stage-in-2D-engine pattern, character/stage package conventions. 2D fighters — **not** a 3D moveset source; do not present as 3D MUGEN |
| **OpenKumite** — https://github.com/openkumite/openkumite | Out, MIT v0.11.0, audited PR #1974 | MIT, own-disc conversion only | Wire order already landed PR #1974 (deterministic tick/checksum, snapshot replay, hitbox volumes, rollback later). Unchanged |
| **Rondos Marvel vs DC browser game** — https://rondosgames.com/ (via forum thread) | Playable in browser per forum post, built in <2 weeks | Fan game, no license/engine release | Coverage row only. Not an engine, not pulled; IP roster |
| **Original M.U.G.E.N** (Elecbyte) | Freeware, closed, 2D | Freeware terms | Historical baseline only |

## 4. Reskin rule + model → WH character/attire candidates

**Rule (owner 18:02, verbatim above):** pull movesets/animations/arena
methods/systems/character stuff; **actual models only if reskinning into WH
characters** — a model fitting the identity/moveset/rig of a WH character can
come in as a reskinned alternate attire. No random dumping. Every candidate
below is **candidate-only, nothing pulled**, and must pass, in order:
(1) legitimate source + license that permits the use, (2) identity/moveset/rig
fit evidence, (3) reskin into the WH character (name/identity stays WH),
(4) dynamic-clean gate at Pantera standard, (5) owner eye verdict.
Fit evidence uses `game/js/roster-full.js` on main (id / base / moveset /
model read 2026-12-22).

| Source model (seen in) | WH character / attire candidate | Fit evidence | Blocker |
|---|---|---|---|
| Jin Kazama (FightingEngine Video 1) | **RIN** (`rin`, base Jin Kazama, moveset demonio) or **DEMONIO** (`demonio`, base Jin Kazama) alternate attire | Same base identity already canon in WH; karate moveset/rig family held (T7 jin graph gated) | Model itself is Bandai Namco IP; only a legitimately-sourced, license-clean equivalent could ever enter — default route is WH's own held Jin-base material, not this model |
| King (coverage footage variants) | **PANTERA** (`pantera`, base King, moveset king, model pantera-leoman) alternate attire; **YUKIHYŌ** (`yukihyo`, base Armor King, moveset king) | Grappler identity + king moveset already WH canon; Pantera rig is the locked clean floor — any attire must match it, never replace it | Same IP blocker; Pantera approved material untouched |
| Shenlong tiger form (Video 1) | **PANTERA** beast-form attire study / **YUKIHYŌ** snow-leopard attire study | Big-cat beast identity matches leoman/snow-leopard canon; transformation presentation reference | Bloody Roar IP; transformation moveset not held; study only |
| Yugo wolf form (Video 1) | **MENAJERII** (`menajerii`, base Roger Jr.) beast attire study | Animal-fighter slot exists in roster | Bloody Roar IP; no moveset fit evidence beyond beast identity — weakest candidate, listed to be struck unless owner directs |
| Link (Video 1) | **SCIMITAR** (`scimitar`, Desert Blade, base Shaheen) sword-weapon attire study | Blade-weapon identity; FightingEngine weapon-system method (section 2.6) maps to attire-weapon override | Nintendo IP; sword moveset not WH-held; study only |
| DIO / The World (Video 2) | **DIO** (`dio`, Raging Demon, base Akuma) attire study; stand presentation → **ZEN** Oversoul mode (`zen`, spirit entity docks at head) | WH already has a DIO-named fighter and a stand-like Oversoul form in canon — identity fit is real | JoJo IP; time-stop/stand moveset is a systems study (slow-mo, section 5), not a model pull |
| Finga (devlog original character) | No WH mapping claimed | Creator's original; low/mid mix-up design reference only | Not public, not licensed; do not map without owner direction |
| RETKON roster (Naruto/Tekken/MK/Def Jam etc.) | **None** | No identity/moveset/rig fit evidence per model; AI-ported dumps | Struck by the no-random-dumping rule until a specific model is named with fit evidence + license |

## 5. Unnamed systems audit — heat/camera/effects/etc, named from WH files

Owner 18:04 (verbatim above): pull the stuff he can't name. Audit method:
`game/js/` file tree on main (192 entries read 2026-12-22) + module headers
read for the key systems. **Proof-match column = the WH file that already
holds it**; "gap" = no file found, wire order given. Nothing here claims a
system is match-proven — proof still needs the owner-judged match cut.

| System (plain name) | Tekken/etc source | WH proof-match file | State / wire order |
|---|---|---|---|
| **Heat** (T8) → WH name **Soul Urge** (owner-locked 2026-10-22) | Tekken 8 Heat Engager/Dash/Smash hit conditions | `game/js/soulurge.js` (10,840 B; rename table + T8 file grounding in header) | Held as module; match-proof owed. Effects layer (aura/flame) pairs with gpu-particles Soul aura preset |
| **Rage / Rage Art / Rage Drive** | T7 (≤25% HP, once/round), T6/TTT2 teardowns | `game/js/rage.js` (8,450 B) | Held; cinematic armored super = camera + slow-mo + KO-effect chain below |
| **V-System** (V-Skill/Trigger/Reversal) | Street Fighter V, Tekken-ified over Nine-Soul meter | `game/js/v-system.js` | Held, owner-approved 2026-10-22 |
| **Special Style** (one-button strings) | Tekken 8 | `game/js/special-style.js` | Held, owner-approved learning tool |
| **Finisher / Blazin'** | Def Jam: Fight for NY (own bank, meter + danger-zone gates) | `game/js/finisher.js` | Held; WH mapping Nine-Soul full + HP<25% |
| **Hit sparks / hit effects** | Tekken hit-condition stack (damage+reaction+particles) | `game/js/hitfx.js` (11,609 B), `hitfx-nebula.js`, `game/js/fx/` | Held; replaces prototype impact spheres per header |
| **Hitstop / hit-freeze** | Tekken move-data hitstop; live FX table hit 6f / block 4f / wall-splat 14f / counter +3f | `game/js/hit-feel.js` (tuner multipliers over wired values, applied in game.js/fighter.js); `hitstop-tekken-draft.js` is **DRAFT ONLY — NOT WIRED, owner approval owed before import** (its own header) | Live table held; draft decision owed by owner — named here so it is not silently wired |
| **Camera shake / fight camera** | Tekken fight camera | `game/js/fight-camera-math.js`, hit-feel shake params; `camdirector.js` (cutscene/photo orbit, MIT camera-controls vendored, fight camera untouched); `free-camera.js`, `photomode.js` | Held; wall-break camera fix landed lane 2 Dec 22 |
| **Slow-mo** (KO / Rage Art / time-stop) | Tekken KO slow-mo, JoJo Za Warudo showcase | No dedicated slow-mo module in `game/js/` tree | **Gap.** Wire order: timescale system in match core (sim tick stays deterministic per PR #1974; slow-mo = presentation timescale + audio pitch), gated on KO + Rage Art + DIO study; never desyncs rollback contract |
| **KO effects** (flash, zoom, announcer, slow-mo chain) | Tekken/MK KO presentation | Announcer side held (`announcer.js`, `announcer-events.js`, chain DEFAULT); visual KO chain not a named module | **Gap (visual half).** Wire with slow-mo above as one KO-presentation piece, eye-checked in match cut |
| **Particles / auras** | Tekken hit particles, Heat aura | `game/js/gpu-particles.js` (typed-array state, THREE.Points sprites; presets hit sparks + Soul aura; full GPU compute explicitly not claimed) | Held honestly-scoped; compute upgrade later, not claimed |
| **Lighting / post** | T7 UE4 two-unit stage lighting (dynamic + baked lightmaps) | `game/js/lighting-rig.js` (12,257 B, teardown audit in header), `material-runtime.js`, `dome-params.js` | Held; post chain (bloom/vignette/grade) not a named module — **gap row**: add only gated against arena eye verdict, never flattening approved stages |
| **Sound design** (impact layers, whoosh, KO sting) | Tekken hit-condition audio, MetaSounds pattern | `game/js/audio.js`, `wh-audio.js`, `proc-audio.js` (procedural parameter sets rendered via Web Audio), `music.js`, `jukebox.js` | Held; announcer chain is the locked layer on top |
| **UI juice** (health-bar drain/ghost, combo counter pop, timer, versus) | Tekken/CvS2 HUD | `game/js/ui-screen.js`, `ui-skin.js`, `select-cards.js`, `movelist-ui.js`, `labels3d.js` | Held as modules; juice specifics (ghost-drain timing, counter scale-pop) not separately gated — proof = match cut eye-check |
| **Stage break / destruction / wall-splat** | Tekken wall/floor break | `game/js/stagebreaks.js`, `destruction.js`, `stage-variants.js` | Held; wall-break proof lane 2 Dec 22 |
| **Occlusion fading** | FightingEngine devlog + Tekken camera practice | Lane 2 camera-lane occlusion fade (board item 5) | Held; method match section 2.5 |
| **Air-juggle reaction blending** | FightingEngine published formula | `game/js/air-reaction-blend.js` | Held; diff vs 75.8% formula = named task section 2.4 |
| **Transform cinematic** | Tekken Devil forms / WH forms | `game/js/transform-cinematic.js`, roster forms (demonio/zen) | Held |
| **X-ray / internal view** | Mortal Kombat X-ray | `game/js/xray.js` | Held as module; match use owner verdict owed |
| **Cloth/hair secondary motion** | Tekken cloth/hair physics | `cape-cloth.js`, `cloth-hair.js`, `hair-spring.js`, `springbones.js`, `softbody.js` | Held; clean-model gate applies |
| **Replay / ghost** | Tekken replay + AI ghost | `replay.js`, `replay-codec.js`, `ghost-ai.js` | Held; deterministic replay contract PR #1974 |

**Pull/wire order for the gaps (ranked):** (1) slow-mo + KO visual chain as
one gated piece; (2) hitstop draft owner decision, then wire or strike;
(3) air-blend formula diff; (4) post chain only with arena eye gate;
(5) UI-juice specifics gated in the next match cut. Everything else is
already held as named modules — the pull is proof-matching them in a match,
not re-buying/re-building them.

## 6. Dec 25 watch/pull plan + import pilot prep

Watch/pull (extends PR #1974 plan, same rules): fightingengine.com +
`@TheFightingEngine` + `@min2hound` + video-description discord link on
2026-12-25; pull only the creator's free release as published; record URL /
bytes / sha256 in the registry before running; scan + isolated first run;
license/source audit verbatim before any import (free-to-use ≠ open-source;
no license shipped = evaluation only); no sign-in homework, no purchases, no
pirated/leaked mirror if the release slips — record the slip plainly and
re-check weekly. RETKON alpha watched the same way, separately.

Import pilot prep — **format assumptions, named as assumptions** (none is
public fact): A1 character package is a folder/zip per fighter (MUGEN/EF-12
convention); A2 model format is glTF/FBX-class with a named humanoid skeleton
(UE5 appears in devlog character work; engine base unstated); A3 animations
are clip files with root motion; A4 moveset/frame-data/hitbox data is a
readable table (spreadsheet/JSON class, EF-12 precedent); A5 stage format
carries floor/walls/lighting/music hooks; A6 announcer/audio trigger hooks
exist. Pilot order when/if it ships: (1) format audit against A1–A6, each
assumption marked confirmed/refuted from the release itself; (2) extraction-
claim test against held T7/T8 frame data number-for-number; (3) Pantera
pilot pack (rig + one throw + stance/walk) eye-checked vs approved reel,
WH build unchanged; (4) only on pass: roster packs gated dynamic-clean,
moves from held frame data (never re-extracted by an unproven tool),
announcer chain-default clips mapped to triggers with plain toggle + Sun Ra
canon intact, one arena stage side-by-side. Reskin rule (section 4) governs
every model in both directions.

## Ranked next steps

1. **Dec 25 FightingEngine pull** per section 6 — license first, Pantera
   pilot only, assumptions A1–A6 confirmed/refuted from the release.
2. **Slow-mo + KO visual chain** wired as one gated piece (biggest unnamed-
   systems gap), deterministic sim untouched.
3. **Hitstop draft decision** (owner) — wire `hitstop-tekken-draft.js` or
   strike it; it must not sit half-wired.
4. **Air-blend formula diff** vs the published 75.8% catch-height fade.
5. **EF-12 free demo** method pull (spreadsheet authoring + package
   convention) if owner wants the reference before Dec 25; no purchase.
6. RETKON watch only; Ikemen GO/OpenKumite systems per PR #1974 order.
   Roster-clean and unwired-15 continue on their own routes; no percentage
   moves on this doc.
