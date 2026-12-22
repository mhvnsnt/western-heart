// Wrestling completion (owner item 4, 2026-12-21): real menu
// entry with wrestling rules, cover/lock pose states, and the
// ring-out count-out wired to the recorded announcer pool.
// Text-wiring gate (same pattern as match-flow-menus.test.mjs):
// the behaviour itself is asserted in wrestling-systems.test.mjs.
// Run: node test/wrestling-completion.test.mjs (repo root)
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const ok = (c, m) => { if (!c) failures.push(m); else console.log('  ok: ' + m); };
const src = (p) => readFileSync(join(root, p), 'utf8');

const modes = src('game/js/modes.js');
ok(modes.includes("key: 'wrestling'"), 'MODE_LIST carries WRESTLING');
ok(modes.includes('_beginWrestling(') && modes.includes('wrestling: true'),
  'wrestling mode starts the fight with wrestling rules on');
ok(modes.includes('roundsToWin: 1'), 'wrestling is one fall');
ok(modes.includes('_wrestlingEnd(') && modes.includes('wrestlingWL'),
  'wrestling result screen + record wired');
ok(modes.includes("this.mode === 'wrestling' && this._lastWrestling"),
  'wrestling rematch replays the pair');
ok(modes.includes('_wrestlingEnd(playerWon, result)') && modes.includes('wl.d = (wl.d || 0) + 1'),
  'double count-out draw counts as draw, not loss (lane B DRAW rule)');

const main = src('game/js/main.js');
ok(main.includes("a === 'mode-wrestling'") && main.includes("startMode('wrestling')"),
  'main.js routes mode-wrestling to the mode controller');
ok(main.includes("opts.mode !== 'wrestling'"),
  'wrestling routes through stage select like versus');

ok(src('game/js/mainmenu.js').includes("action: 'mode-wrestling'"),
  'main-menu Versus submenu carries the WRESTLING card');
ok(src('game/js/menus.js').includes("'mode-wrestling'"),
  'classic menu carries the WRESTLING button');

const game = src('game/js/game.js');
ok(game.includes('tickRingOut(dt, [this.p1, this.p2])'),
  'game ticks the ring-out referee count');
ok(game.includes("ev.type === 'countOut'") && game.includes("'COUNT OUT!'"),
  'count-out finish named in the round flow');
ok(game.includes('_applyWrestlingPose(') && game.includes('poseForKind('),
  'game feeds cover/lock pose targets from defender bones');
ok(game.includes('stage.ropes') && game.includes('ringOutX'),
  'ring stages use the real rope line for break + count-out');

const fighter = src('game/js/fighter.js');
ok(fighter.includes("case 'wrestlingCover':") && fighter.includes("case 'wrestlingLock':"),
  'fighter animates cover/lock pose states');
ok(fighter.includes('_wrestlingPose') && fighter.includes("this._ik(['RightArm', 'RightForeArm']"),
  'pose hands land via the existing IK solver');

const man = JSON.parse(src('game/data/voices/announcer.json'));
ok(((man.pools || {})['count-out'] || []).length >= 1,
  'recorded count-out announcer pool exists (owner 14:18 CST)');

if (failures.length) { console.error('FAIL:\n' + failures.join('\n')); process.exit(1); }
console.log('wrestling-completion: all ok');
