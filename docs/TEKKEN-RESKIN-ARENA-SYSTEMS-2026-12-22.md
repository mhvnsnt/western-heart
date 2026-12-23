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
