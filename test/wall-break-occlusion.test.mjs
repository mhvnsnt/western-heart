// Wall-break occlusion + menu-touch timeouts (2026-12-22 lane 2).
// Smooth-match proof defect: after the wall break (~frame 1,125)
// breach debris/glow covered the fighters and the shipped cut had to
// end before the break. Root causes measured in code:
//  1. Fighters' bound extends +4.5 past the wall (stagebreaks
//     WALL_EXTEND) but the fight camera clamped its center to the
//     authored wallDistance (Octagonal Shrine 8.4 - 1.2 = 7.2), so
//     the camera stayed behind the breach looking through debris.
//  2. Breach glow plane stayed visible at opacity 0.22 forever;
//     chunks/shards faded only in their last 0.6 s after settling
//     opaque in the camera lane.
// Menu-touch e2e timeouts (CI run 51015772233 + current main):
//  3. Rematch click: PRESS START title (.t7f-screen) stayed active
//     over the result screen — main show() never cleared .t7f-screen
//     and ?quick= autostart never skipped the title (06-result.png
//     shows the title covering the result).
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  fightCameraCenterX, fightCameraWallDistance, debrisFadeOpacity,
  occlusionOpacityCap, pointSegmentDistance,
} from '../game/js/fight-camera-math.js';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = (p) => readFileSync(join(root, p), 'utf8');
let fail = 0; const ok = (c, m) => { console.log((c ? '  ok: ' : 'FAIL: ') + m); if (!c) fail++; };

// 1. Camera bound follows the extended arena limit, never narrower.
ok(fightCameraWallDistance(8.4, 8.4) === 8.4, 'unbroken wall: bound = authored wallDistance');
ok(fightCameraWallDistance(8.4, 12.9) === 12.9, 'wall broken (+4.5): bound = extended limit 12.9');
ok(fightCameraWallDistance(8.4, 5) === 8.4, 'limit narrower than wall never shrinks the bound');
ok(fightCameraWallDistance(8.4, null) === 8.4, 'no limit reported: authored wall');
ok(fightCameraWallDistance(undefined, undefined) === 8.4, 'defaults to Tekken-standard 8.4');
// The measured defect: fighters at the breach fight around x=11;
// old clamp pinned camera center at 7.2, new bound lets it follow.
ok(fightCameraCenterX(11, 8.4, 1.2) === 7.2, 'old clamp reproduces the 7.2 pin');
ok(fightCameraCenterX(11, fightCameraWallDistance(8.4, 12.9), 1.2) === 11,
  'extended bound: camera center follows fighters past the breach');
ok(Math.abs(fightCameraCenterX(20, fightCameraWallDistance(8.4, 12.9), 1.2) - 11.7) < 1e-9,
  'extended bound still clamps at limit - margin');

// 2. Debris fade clears the camera lane.
ok(debrisFadeOpacity(2) === 1, 'fresh debris opaque');
ok(debrisFadeOpacity(0.6) === 0.5, 'half faded at 0.6 s life (was still opaque)');
ok(debrisFadeOpacity(0) === 0 && debrisFadeOpacity(-1) === 0, 'dead debris invisible');
ok(debrisFadeOpacity(1.4, 1.4) === 1 && debrisFadeOpacity(0.7, 1.4) === 0.5,
  'glow fade window 1.4 s');
const breaks = src('game/js/stagebreaks.js');
ok(breaks.includes('debrisFadeOpacity(d.life)'), 'debris uses the fade');
ok(breaks.includes('debrisFadeOpacity(minLife, 1.8)'), 'shards use the fade');
ok(breaks.includes('def._glowT = 1.4') && breaks.includes('def._glow.visible = false'),
  'breach glow fades out and hides (not permanent)');
ok(!breaks.includes('life / 0.6') && !breaks.includes('minLife / 0.6'),
  'old 0.6 s fade gone');
// Camera-lane occlusion cap + smaller shards (re-capture frames
// f00975/f01005: wall-sized slabs covered Tobi after the break).
ok(occlusionOpacityCap(0) < 0.15, 'debris on camera lane fades to ghost');
ok(occlusionOpacityCap(1.4) === 1 && occlusionOpacityCap(3) === 1,
  'debris outside lane keeps life fade');
ok(pointSegmentDistance(0, 1, 0, 0, 0, 7, 0, 0, 0) === 1,
  'point-segment distance exact');
ok(breaks.includes('occlusionOpacityCap') && breaks.includes('laneCap'),
  'stagebreaks applies camera-lane cap to debris + shards');
ok(breaks.includes('cells: 64'), 'wall shards smaller (64 cells, was 26 slabs)');
const sceneSrc = src('game/js/scene.js');
const stagesSrc = src('game/js/stages.js');
ok(stagesSrc.includes('userData.occluder = true'), 'shrine pillars flagged occluder');
ok(sceneSrc.includes('_occluders') && sceneSrc.includes('occlusionOpacityCap(d, 1.7)'),
  'arena fades stage props in camera lane (pillar covered fighters f01575/f01600)');

// Wiring: break extension reaches fighter clamp + game + camera.
const game = src('game/js/game.js');
ok(game.includes('this.stageBreaks.update(dt)'),
  'fight tick integrates stage-break debris (was never called: debris froze opaque forever)');
ok(game.includes('this.arena.setArenaLimit(v)'), 'stage fx pushes extended limit to the camera');
ok(game.includes('this._arenaLimit = v'), 'stage fx keeps game._arenaLimit current');
const scene = src('game/js/scene.js');
ok(scene.includes('fightCameraWallDistance(') && scene.includes('this._arenaLimit'),
  'scene camera clamps against current arena limit');
ok(scene.includes('setArenaLimit(v)'), 'arena exposes setArenaLimit');

// 3. Title can no longer cover fight/result/rematch.
const main = src('game/js/main.js');
ok(main.includes("querySelectorAll('.t7f-screen.active')"),
  'show() clears Tekken-flow screens (title cannot cover result)');
const flow = src('game/js/menu-flow-t7.js');
ok(flow.includes("!_params.has('quick')") && flow.includes("!_params.has('demo')"),
  'autostart ?quick=/?demo= skips PRESS START title');
// Flow tap root (CI diag 2026-12-22): pad A button covered
// #confirm-fighter centre (301,815 at 390x844). Footer reserve.
// game-unit-tests CI sparse checkout has no game/*.css / ui_sources
// (workflow edit needs workflow scope); assert when present, log skip.
if (existsSync(join(root, 'game/menu-flow-t7.css'))) {
  const flowCss = src('game/menu-flow-t7.css');
  ok(flowCss.includes('#screen-select .hints-bar{margin-bottom:172px}'),
    'select footer reserves pad height (confirm tappable)');
  ok(flowCss.includes('#screen-stage .select-footer{margin-bottom:172px}'),
    'stage footer reserves pad height (FIGHT tappable)');
} else console.log('  skip: menu-flow-t7.css not in sparse checkout');
if (existsSync(join(root, 'game/ui_sources.json'))) {
  ok(src('game/ui_sources.json').includes('"game/js/menu-flow-t7.js"'),
    'menu-flow-t7.js listed in ui_sources (ui-sources gate)');
} else console.log('  skip: ui_sources.json not in sparse checkout');

if (fail) { console.error(fail + ' failures'); process.exit(1); }
console.log('wall-break-occlusion: all ok');
