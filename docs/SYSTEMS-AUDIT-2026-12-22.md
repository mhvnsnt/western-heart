# Western Heart — full systems audit — 2026-12-22 (owner 18:09 CST)

Owner verbatim as relayed: "expanded hit sparks auras lighting/effects
quality/engine mechanics camera logic AI logic animations Tekken7/8
missing. Full systems audit registry every system source vs WH
held/wired/missing pull/wire top-level proof."

Sources: OpenKumite v0.11.0 MIT (pulled/audited), WH held files (read via
API this lane), board denominators. Status words: **wired** (in game
path), **held** (in repo, integration/verdict owed), **wired-here**
(kumite-core, game.js integration next gate), **event-only**,
**missing** (named, route given). No percentage moves.

| System | Top-level source | WH held/wired | Missing / next |
|---|---|---|---|
| Hit sparks | Tekken hit-condition presentation; OpenKumite contact events | `hitfx.js`, `fx/hit-effects.js`, `hitfx-nebula.js` (three-nebula MIT, replaced prototype spheres per owner bug 2026-10-22) | kumite-core `hit-spark` event consumer wiring; eye verdict vs T8 spark density |
| Auras (heat/rage/soul) | T8 Heat aura, T7 Rage glow, WH Soul Urge | `gpu-particles.js` soul-aura preset, `fx/soulurge-fx.js`, `rage.js` | Heat aura event wired-here; presentation consumer + color/quality verdict owed |
| Lighting / post | T7/T8 stage lighting, OpenKumite arena-supplies-lighting | `scene.js` renderer/composer + stage lighting, arena 49/49 real-asset | `lighting-flash` event consumer; post chain (bloom/vignette) audit vs T8 not claimed |
| Effects quality | nebula GPU emitters, GPU particles | hitfx-nebula + gpu-particles (CPU state, GPU point sprites; compute update honestly not claimed) | quality tiers per device, owner eye verdict |
| Engine mechanics: deterministic tick | OpenKumite `kumite_sim` 60Hz | `frame-step.js` fixed-step guard, `combat-core.js` frame contact | kumite-core tick wired-here; game.js integration 0/1 |
| Hit/hurt/push | OpenKumite volumes, hit≠push (PIPELINE-LAW) | `hitbox.js` capsules, `collision.js` | per-frame AABB volumes wired-here from frame data |
| Rollback / replay / online | OpenKumite `kumite_net` driver | `replay.js` resolved-call log, `online.js` lobbies | rollback+checksum+input-replay wired-here; WebRTC transport missing, after integration |
| Heat / Rage | T8 Heat, T7 Rage art/drive | `rage.js` wired; Heat was missing (0 search hits) | Heat wired-here; art/drive presentation unchanged |
| Hitstop / slow-mo / KO | Tekken freeze table, KO slow-mo | live table hit 6f/block 4f, `chrono-grapple.js` | wired-here in tick + events |
| Camera logic | Tekken CameraRig, FE occlusion dolly (public), OpenKumite camera director/replay shots | `fight-camera-math.js` (level-follow, dolly), `camdirector.js` cutscene/photo, `free-camera.js`, `photomode.js` | shake/FOV-punch event consumers; replay-shot director missing |
| AI logic | Tekken ghost battle, behavior trees, RL (FE claim, not out) | `ai.js` personalities, `ai-behavior.js` BT+strategy/execution, `ghost-ai.js` Soul Echoes, `ai/` cpu-logic-tables/personality/mcts/reaction-delay/reversal | deterministic pad interface lets AI drive kumite-core; RL training missing (FE Dec25 audit) |
| Animations T7 | T7 graph bases | 50/50 distinct source characters gated, 33,071 graph moves, clips 9,272/9,274, throw pairs 106 | unwired-15 WH assignment owner-owed; roster dynamic-clean 19/83 |
| Animations T8 | T8 frame data | frame data 43/43 | meshes/clips 0 — readable owned T8 install owed; never claim pulled |
| Movesets/templates | WWE copy-moveset template layer (PIPELINE-LAW) | template registry, Pantera `t7-grappler-jaguar-mask` exact | reskin candidates in openkumite-wire registry; fit evidence per character before any model |
| Arena building | OpenKumite arena-supplies pattern, T7 stages | 49/49 real-asset, `destruction.js`, stage breaks/variants | validateArenaDef contract wired-here; in-game capture of last 5 owed (board) |
| Sound / announcer | Tekken announcer, WH Sun Ra canon | announcer 100%, chain DEFAULT, `audio.js`/`wh-audio.js`/`proc-audio.js` | sound-cue event consumers |
| UI juice / HUD | T7/T8 HUD | menus 100%, HUD names/bars | ui-juice health-chip event consumer |
| Physics/cloth/softbody | industry solvers | `physics.js`, `cloth-hair.js`, `softbody.js`, `femfx-adapter.js`, `ragdoll.js` | not in this lane's scope; no claim changed |

**Counts:** systems audited 19/19 rows above; wired-here this lane 6/14
effect systems + arena/move contracts; missing named: Heat presentation,
WebRTC transport, replay-shot camera, RL training, T8 meshes/clips,
game.js integration. Ranked next: 1 game.js integration gate (Pantera vs
Tobi checksum side-by-side), 2 event consumers (sparks/aura/camera/
sound/UI), 3 unwired-15 assignment + reskin fit evidence, 4 Dec25
FightingEngine pull, 5 T8 readable-install route.
