# Tekken 7+8 pull scope: movesets/anim/arena-methods/systems + reskin-only models — 2026-12-22

Base main `0c200a3` (PR #1981). Board/AGENT_COMMS/inventory/T8 registry read fresh via API; fresh clone flagged execution-risk, no repo code run this lane.

## Owner clarification verbatim (Dec 22 18:02 CST, as handed to this lane)

"pull movesets/animations/arena-building methods/systems/characters stuff; actual models only if reskinning into WH characters — model fitting identity/moveset/rig of WH character can come reskinned alternate attire. Registry model->WH character/attire candidates fit evidence, no random dumping. Document verbatim."

## Counts (denominators stated)

- T7 graph bases gated **50/50**, wired WH distinct **36/50**, unwired-15 baked 33,071 moves, clips 9,272/9,274 (2 quarantined: kzm `rotsm_534`, knm `motbin_429`).
- T8 frame data **43/43 chars, 6,676 moves** held; meshes/clips/arenas/readable install **0** (Xbox encrypted).
- Roster clean **19/83 = 22.9%**, crush/stretch **39** fighters, missing clips **12/83**.

## Reskin registry (model -> WH character/attire, fit evidence)

Machine-readable: `game/assets/anim/t8/RESKIN-ARENA-SYSTEMS-REGISTRY.json` (54 rows). Rule: a Tekken model is pulled only as a reskinned alternate attire for the WH character whose identity/moveset/rig it fits (roster `base:` field = fit evidence); unassigned sources stay moveset/animation/system pull only.

| source model | WH character/attire | fit evidence | status |
|---|---|---|---|
| King (T7/T8) | pantera | roster base King moveset king; Pantera approved standard | WIRED |
| Armor King (T7/T8) | yukihyo | base Armor King | WIRED |
| Jin (T7/T8) | demonio/rin | base Jin Kazama both | WIRED |
| Devil Jin (T7 baked dvj / T8) | demonio alternate attire candidate | identity fit Demon Soul/Jin base; owner assignment owed, not wired | OWNER-OWED |
| Kazuya (T7 kaz / T8) | diablo alternate candidate | Diablo base Heihachi Mishima-family; fit is family/devil identity only, owner decides | OWNER-OWED |
| Heihachi (T7/T8 DLC) | diablo | base Heihachi | WIRED |
| Jun Kazama (T8) | megami | base Jun Kazama file-stated | CANDIDATE-T8-ONLY |
| Asuka (T7/T8) | kinpo | base Asuka; missing stance/walk/light named | WIRED-BANK-OWED |
| Lili (T7/T8) | silvertongue | base Lili | WIRED |
| Xiaoyu (T7/T8) | sakura/star | base Xiaoyu/Christie moves Xiaoyu | WIRED |
| Nina (T7/T8) | awapop | base Nina | WIRED |
| Anna (T7/T8 DLC) | torch | base Anna | WIRED |
| Julia (T7) / Michelle-style | nightwolf | base Julia | WIRED |
| Zafina (T7/T8) | mariposa-monarch | base Zafina | WIRED |
| Alisa (T7/T8) | cyborgx (Cape Jones) | base Alisa; missing clips named | WIRED-BANK-OWED |
| Josie (T7) | waterfall | base Josie; missing clips | WIRED-BANK-OWED |
| Katarina (T7) | michiko | base Katarina; missing clips | WIRED-BANK-OWED |
| Lucky Chloe (T7) | ryusan | base Lucky Chloe | WIRED |
| Master Raven (T7) / Raven (T8) | pond | base Raven | WIRED |
| Kunimitsu (T7 knm baked / T8?) | koreshi candidate | Shadow Ninja identity fit only; owner assignment owed | OWNER-OWED |
| Yoshimitsu (T7/T8) | phantom | base Yoshimitsu | WIRED |
| Hwoarang (T7/T8) | tobi | base Hwoarang | WIRED |
| Steve (T7/T8) | zui | base Steve Fox | WIRED |
| Paul (T7/T8) | tou/gyou | base Paul Phoenix both | WIRED |
| Law (T7/T8) | buffalo-bill | base Marshall Law | WIRED |
| Lei (T7) | rave | base Lei Wulong | WIRED |
| Leroy (T7 nsb baked / T8) | baek-master-white(KEVIN) candidate only | Master Soul identity; Kevin base Kevin file-stated, do NOT assign without owner | OWNER-OWED |
| Lidia (T7 nsd baked / T8 DLC) | candidate unassigned | no WH base=Lidia in roster; assignment owed | OWNER-OWED |
| Claudio (T7 ita / T8) | candidate unassigned | no WH base=Claudio | OWNER-OWED |
| Eliza (T7 elz) | candidate unassigned | no WH base=Eliza | OWNER-OWED |
| Fahkumram (T7 nsc / T8 DLC) | candidate unassigned | no WH base=Fahkumram | OWNER-OWED |
| Feng (T7 fen / T8) | birodo pattern only | fighter_field=birodo file-stated, PATTERN UNCLEAR | OWNER-OWED |
| Geese (T7 mry) | candidate unassigned | no WH base=Geese | OWNER-OWED |
| Gigas (T7 crz) | kronos/brutus candidate only | Titan/Juggernaut size identity only | OWNER-OWED |
| Kazumi (T7 kzm) | megami alternate candidate only | Kazama-family; megami base Jun, owner decides | OWNER-OWED |
| Leo (T7 leo / T8) | candidate unassigned | no WH base=Leo | OWNER-OWED |
| Marduk (T7 mar / T8 DLC Armor King era) | jotei pattern only | fighter_field=jotei PATTERN UNCLEAR | OWNER-OWED |
| Noctis (T7 mrz) | candidate unassigned | no WH base=Noctis | OWNER-OWED |
| Eddy (T7/T8 DLC) | kai/kingtyrant/star | base Eddy/Christie capoeira | WIRED |
| Bryan (T7/T8) | retsu/skull | base Bryan Fury | WIRED |
| Dragunov (T7/T8) | slice | base Dragunov; missing clips | WIRED-BANK-OWED |
| Shaheen (T7/T8) | scimitar | base Shaheen; missing clips | WIRED-BANK-OWED |
| Lee (T7/T8) | purplerain | base Lee | WIRED |
| Lars (T7/T8) | chordz | base Lars | WIRED |
| Miguel (T7) | bruno | base Miguel | WIRED |
| Negan (T7) | negativo | base Negan | WIRED |
| Ganryu (T7) | thor | base Ganryu | WIRED |
| Bob (T7) | burger | base Bob; light missing | WIRED-BANK-OWED |
| Akuma (T7) | dio | base Akuma | WIRED |
| Jack-7/8 (T7/T8) | samura1 | base Jack-7 | WIRED |
| Kuma/Panda (T7/T8) | gashadokuro/aotsuki | base Kuma/Panda | WIRED |
| Roger Jr (T8 DLC) | menajerii | base Roger Jr file-stated | CANDIDATE-T8-ONLY |
| Victor/Reina/Azucena (T8 new) | unassigned | no WH base file-stated; moveset/system pull only until owner assigns reskin | OWNER-OWED |
| Miary Zo (T8 DLC) | unassigned | frame data held 122 moves; no WH base | OWNER-OWED |

## Arena-building methods + systems to pull (not models)

- Stage collision/dimensions vanilla-exact; walls/floors/barriers as separate actors; lighting variants layered over exact collision; wall/floor-break zones with debris occlusion (lane-2 pattern).
- FModel JSON export first (MI/skeleton paths), UModel glTF all-weights — 4-weight PSK limit causes neck seams (community guide).
- Systems: Heat engager/burst/dash from held frame data 43/43; tkdata.bin structure via TKMovesets2 1.3.2 / TKDataLoader 0.802; Item Prefab IP->BCI/CI/BI attire-slot structure.
- Sources: Nexus peek tutorial https://www.nexusmods.com/tekken8/mods/435 ; weights guide https://github-wiki-see.page/m/CDDTreborn/Tekken-8-Resources/wiki/T8-Extract-models-with-correct-weights-(gltf)-created-by-Amaso ; TKDataLoader https://github.com/umin135/Polaris_TKDataModLoader

## Still owner-owed / exact gaps

1. WH assignment for the 15 baked bases (claudio, devil-jin, eliza, fahkumram, feng/birodo, geese, gigas, kazumi, kazuya, kunimitsu, leo, leroy, lidia, marduk/jotei, noctis) — candidates above, none invented.
2. Missing generic banks: kinpo, waterfall, scimitar, cyborgx, michiko, bruno, slice, vainabel, zen (stance/walk/light), burger (light), megami (walkFwd), menajerii (light) — bake/bind own T7 graph dirs held; execution needs owner plain yes to run checkout scripts (clone execution-risk flag; precedent issue #1971).
3. Crush weight-cleanup 39 fighters to Pantera standard, 60Hz gate + eye-check — same execution yes.
4. Readable owned T8 install for meshes/clips/arenas; repo registry still says Standard/pass-later — main chat to confirm later pass purchase into repo before planning DLC extraction.
5. Owner eye verdict on unwired-15 reels.

## Unnamed systems audit (owner Dec 22 18:04 CST verbatim)

"also heat effects, camera effects, all different type stuff pull Tekken etc he can't name."

Code search via GitHub API returned incomplete/empty for these terms, so status below is named only from board/AGENT_COMMS file evidence — not claimed wired where no proof exists. Runtime wiring + proof-match segments need owner plain yes to run checkout scripts (clone execution-risk flag).

| system | Tekken reference | held evidence (named files) | wire next |
|---|---|---|---|
| Heat system (T8) | heat gauge, Heat Engager, Heat Burst, Heat Dash, Heat Smash, chip/grey health in Heat | frame data 43/43 held incl heat moves; no heat runtime proven in board/comms | wire gauge+engager triggers from frame-data flags; blue flame aura particles + sound sting; proof match segment |
| Rage (T7/T8) | rage art/drive at low HP, red aura, damage boost | no rage runtime named in board/comms | low-HP threshold, red aura/post tint, rage-art cinematic camera; named-move proof |
| Camera effects | fight camera tracking, wall-break follow, KO zoom/slow orbit, throw close-ups, FOV punch on engager/rage | camdirector.js + fight-camera-math.js held; wall-break occlusion fixed lane2; smooth proof eye-checked | add KO/engager/rage camera presets gated vs Pantera proof; no orbiting/handcuff defects |
| Hit sparks / impact VFX | contact sparks, counter-hit flash, block sparks, throw impact dust | throw contacts measured 86/86 Pantera + waves; spark runtime not named | spawn at measured contact frames/points from contacts.json; counter/block variants |
| Slow-mo / hitstop | KO slow-mo, counter-hit freeze frames, throw impact hitstop | not named in board/comms | timescale ramps on KO/counter only, 60Hz sim tick preserved; proof reel |
| KO effects | K.O. banner, slow-mo final blow, announcer KO call, screen flash/desaturate | announcer KO lines recorded 115 clips; menus/match flow proven 9/9 stages | wire banner+flash+announcer chain default; rematch flow exists |
| Particles | dust on knockdown/wall splat, debris shards, aura flames, stage ambient | destruction.js/stagebreaks.js 64-cell shards fade-from-break lane2 | dust/aura particle pools, perf gate |
| Lighting / post | stage lighting, rim light, bloom, vignette, color grade, heat/rage screen tint | arena 49/49 real-asset, UR textures 6/6, NM darkness fixed; post stack not named | post chain with settings toggle; eye-check vs before plate, flatter=regression |
| Sound design | hit/block/throw SFX layers, whoosh, wall break, crowd, announcer chain default | announcer 115 clips chain DEFAULT; match audio -14.7 LUFS proof | per-move SFX from contact frames; crowd swell on KO/rage |
| UI juice | health bar chip damage/grey health, heat gauge UI, round pips, damage numbers off, menu transitions | menus 6/6 proven, HUD names/bars stay | chip/grey-health bar, heat gauge, round/KO banners; menu-touch e2e green |
| Stage hazards/breaks | wall break, floor break, balcony, stage transition | wall-break fixed+proven past breach lane2 | floor/balcony breaks from T7/T8 stage method registry |
| Character select / versus juice | portrait zoom, versus splash, intro/outro animations | 84/84 selectable, portraits landed; intros not proven | intro/outro clips from baked graph stance/win poses |

## Full systems audit (owner Dec 22 18:09 CST verbatim)

"expanded hit sparks auras lighting/effects quality/engine mechanics camera logic AI logic animations Tekken7/8 missing."

| system | Tekken source | WH held/wired | missing pull/wire |
|---|---|---|---|
| AI logic | CPU opponent: difficulty tiers, reaction/punish logic, ghost/learning AI (T8 Super Ghost), arcade ladder AI | ladder/menus proven 6/6; AI quality not named in board | frame-data-driven punish/whiff logic, difficulty reaction windows, ghost recording of player tendencies; proof matches per tier |
| Engine mechanics | 60Hz deterministic sim, input buffer, frame advantage, crush properties (high/low crush), tracking/homing, wall splat/bound/tornado, counter-hit states, throw breaks, sidestep/sidewalk, backdash cancel | T7 graph 50/50 + frame data T8 43/43 held; contacts measured; deterministic tick contract documented engines lane | wire crush/tracking/CH properties from graph+frame data per move; 60Hz gate |
| Animation systems | stance/idle/walk/run, hit reactions, knockdown/getup, throw pairs, intro/outro, win poses, facial/eye, cloth/hair secondary motion | 32,135 baked graph clips; missing banks 12/83; clean 19/83 crush 39 | bake missing banks, crush weight cleanup, secondary motion; named reels eye-checked |
| Effects quality tiers | hit spark scale by damage/CH, aura quality, particle counts, post quality settings, performance scaling | not named; arena 49/49 | quality settings (low/med/high) with perf gate, never below Pantera proof look at high |
| Lighting/effects | stage key/rim lighting, character shading, heat/rage aura light, bloom/vignette/grade | UR textures 6/6, NM darkness fixed | post chain + aura lights, side-by-side vs before |
| Camera logic | tracking, wall proximity, KO/throw/engager presets, FOV, shake on heavy hits | camdirector+fight-camera-math held, wall-break occlusion fixed | presets + shake gated, facing==velocity |
| Hit sparks/auras | contact sparks, block/CH variants, heat blue aura, rage red aura, power crush armor glow | contacts measured per throw pair | spawn at contact frames; aura shaders |
| Sound/mechanics audio | hit layers by strength, block, throw, wall, crowd, announcer | announcer 115 chain default | per-contact SFX |
| Netcode/replay | rollback, input delay, replay recording, ghost data | OpenKumite contracts documented, not wired | deterministic tick+snapshot first, rollback later |
| Customization system | attire slots IP/BCI/CI/BI, color/material variants | attires.js held, reskin registry this PR | slot structure from T8 method, reskin attires only per registry |
