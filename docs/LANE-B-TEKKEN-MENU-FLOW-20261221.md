# Lane B — Tekken 7 screen/menu flow for Western Heart (2026-12-21)

PARTIAL headline: flow screens 26/26 present after this lane (19 before);
remaining shortfalls: (1) cover/lock pose CLIPS still need the held
Bannon/M-Endorphin pair-clip pull — pose contract + state names landed,
no clip faked; (2) online submenus route to the existing online hub
actions — live netplay still needs the signaling server (existing lane);
(3) 15 announcer lines wait on the owner's voice only (package ready,
docs/LANE-B-ANNOUNCER-15-TO-RECORD.md). Nothing else noted-missing.

## Census sources (held first, then community)
Held repo: game/index.html screens, game/js/mainmenu.js SUBMENUS,
game/js/menus.js (VS screen, pause), game/js/modes.js (arcade continue),
game/ui_sources.json (T7 layout citations), docs/PROGRESS-BOARD-2026-12-21.md,
docs/WRESTLING-SYSTEMS-20261221.md, docs/ANNOUNCER-PACK-20261221.md.
Community/web: PowerPyx Tekken 7 review + trophy guide (Story/Online
Ranked-Player-Tournament/Offline Arcade-Treasure-VS-Practice/Customization),
DashFight all-modes (Offline + Online + My Replays & Tips + Customization),
Tekken Wiki Treasure Battle, Bandai Namco ver.5.10 notes (VS screen,
Game Options, character/costume select).

## Flow (26 screens, game/js/menu-flow-data.js FLOW_SCREENS)
Title/Press-Start (NEW) → Main Menu → Story/Episodes · Offline
(Arcade/Treasure/VS/Practice) · Online (Ranked Warm-Up/Match List NEW,
Player Quick/Search/Create NEW, Tournament Quick/Search/Create NEW) ·
Customization hub (NEW) · Gallery · Jukebox · My Replays & Tips (NEW) ·
Options/How-to · Character Select → Stage Select → VS Screen → Loading →
Fight HUD (joystick+A/B/X/Y) → Pause (+Restart/Character/Stage exits NEW) →
Result (Rematch/Change Fighter/Change Stage NEW/Replays/Menu) ·
Continue/Game Over · Match Type in Versus Setup (NEW).
Practice Settings screen NEW. Daily + Tournament forge panels replaced
with live routes. WH extras kept: team, survival, time attack, surge
gauntlet, Qombat, Trader, Heart & Mind, creation suite, daily, rank
hall, side games, Gungaku, moveset editor, free camera, clothing.

## Match types + count-out
Default = TEKKEN (KO/rounds/health). PIN / SUBMISSION / WRESTLING are
selectable match types in Versus Setup (rules.js matchType, default
'tekken'). CountOut arbiter in wrestling-systems.js: outside count
1..limit, re-entry resets, double count-out draw, count-out announcer
slot per count. Pose contract WRESTLING_POSES names cover/lock poses
bound to the held _wrestlingPair contract.

## Proof
proof/laneB-menu-flow-20261221/*.png (7 new screens, viewed);
test/menu-flow-t7.test.mjs all ok; test/wrestling-systems.test.mjs all ok.
