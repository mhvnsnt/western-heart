/* Tekken fight-feel completion (Dec 28) — tracking/homing, wall
   pushback transfer, tech/wakeup, KO slow-mo, whiff recovery.
   Pure module tests + wiring assertions read as text (game.js /
   fighter.js are never executed headless here). */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  trackingClass, lateralTolerance, sidestepEvades, pushbackFor,
  wakeupForStick, wakeupForPress, WAKEUP_OPTIONS, KO_SLOWMO,
  koSlowmoScale, whiffRecovery, isWhiffPunishable, FIGHT_FEEL_SYSTEMS,
} from '../game/js/tekken-fight-feel.js';

// --- tracking / homing: linear whiffs a step, homing catches both ---
assert.equal(trackingClass({}), 'linear');
assert.equal(trackingClass({ homing: true }), 'homing');
assert.equal(trackingClass({ tracking: true }), 'tracking');
assert.equal(trackingClass({ t8: { homing: true } }), 'homing');
assert.equal(trackingClass({ note: 'homing move' }), 'homing');
assert.equal(sidestepEvades({}, 0.9), true, 'linear whiffs sidestep');
assert.equal(sidestepEvades({}, 0.7), false, 'linear still hits on-axis');
assert.equal(sidestepEvades({ tracking: true }, 0.9), false, 'tracking catches step');
assert.equal(sidestepEvades({ tracking: true }, 1.2), true, 'tracking still whiffs wide');
assert.equal(sidestepEvades({ homing: true }, 1.2), false, 'homing catches both sides');
assert.equal(sidestepEvades({ homing: true }, 1.8), true, 'homing has a limit');
// weak-side tracking still whiffs to its weak side only
assert.equal(sidestepEvades({ tracking: true, weakSide: 'SSL' }, 0.9, 'SSL'), true);
assert.equal(sidestepEvades({ tracking: true, weakSide: 'SSL' }, 0.9, 'SSR'), false);
assert.ok(lateralTolerance({ homing: true }) > lateralTolerance({ tracking: true }));
assert.ok(lateralTolerance({ tracking: true }) > lateralTolerance({}));

// --- pushback: block = knock/2, wall transfers spacing to attacker ---
assert.deepEqual(pushbackFor({ knock: 4 }, { blocked: true }), { defender: 2, attacker: 0 });
assert.deepEqual(pushbackFor({ knock: 4 }, { blocked: false }), { defender: 4, attacker: 0 });
assert.deepEqual(pushbackFor({ knock: 4, pushback: 3 }, { blocked: true }), { defender: 3, attacker: 0 });
const wall = pushbackFor({ knock: 4 }, { blocked: true, defenderAtWall: true });
assert.ok(Math.abs(wall.defender + wall.attacker - 2) < 1e-9, 'spacing conserved at wall');
assert.ok(wall.attacker > wall.defender, 'attacker takes the refused pushback');

// --- tech / wakeup options ---
assert.equal(wakeupForStick('n').option, 'stand');
assert.equal(wakeupForStick('b').option, 'back_roll');
assert.equal(wakeupForStick('d/b').option, 'back_roll');
assert.equal(wakeupForStick('u').option, 'side_roll');
assert.equal(wakeupForStick('d').option, 'side_roll');
assert.ok(wakeupForStick('u').dz > 0 && wakeupForStick('d').dz < 0, 'side roll follows stick side');
assert.ok(wakeupForStick('b').dx < 0, 'back roll travels away');
assert.ok(wakeupForStick('b').invulnSec > 0, 'tech roll invulnerable while rolling');
assert.equal(wakeupForStick('n').invulnSec, 0, 'stand has no invuln');
assert.equal(wakeupForPress('3').option, 'rise_kick_low');
assert.equal(wakeupForPress('4').option, 'rise_kick_mid');
assert.equal(wakeupForPress('1'), null);
for (const k of ['stand', 'back_roll', 'side_roll', 'rise_kick_low', 'rise_kick_mid'])
  assert.ok(WAKEUP_OPTIONS[k], `wakeup option ${k} exists`);

// --- KO slow-mo ---
assert.ok(KO_SLOWMO.scale > 0 && KO_SLOWMO.scale < 0.5, 'deep slow-mo');
assert.ok(KO_SLOWMO.duration >= 0.5 && KO_SLOWMO.duration <= 1.2, 'brief beat');
assert.equal(koSlowmoScale(0.4), KO_SLOWMO.scale);
assert.equal(koSlowmoScale(0), 1);

// --- whiff recovery: full recovery, punish window = recovery frames ---
const w = whiffRecovery({ recovery: 0.5 });
assert.equal(w.recoveryFrames, 30);
assert.equal(isWhiffPunishable({ recovery: 0.5 }, 12), true, 'i12 punishes -30 whiff');
assert.equal(isWhiffPunishable({ recovery: 0.5 }, 31), false, 'i31 too slow');
assert.equal(whiffRecovery({}).recoveryFrames, 0);

// --- full Tekken fight list denominator ---
assert.equal(FIGHT_FEEL_SYSTEMS.length, 21);
for (const s of ['hit-reaction', 'block-reaction', 'pushback', 'guard-stun', 'spark',
  'hitstop', 'collision', 'tracking', 'whiff-recovery', 'juggle', 'wall', 'ground',
  'tech', 'wakeup', 'throw-break', 'chip', 'rage', 'sound', 'camera-shake', 'slowmo', 'ko'])
  assert.ok(FIGHT_FEEL_SYSTEMS.includes(s), `system ${s} in denominator`);

// --- wiring is live in game.js / fighter.js (text assertions) ---
const game = readFileSync(new URL('../game/js/game.js', import.meta.url), 'utf8');
const fighter = readFileSync(new URL('../game/js/fighter.js', import.meta.url), 'utf8');
assert.ok(game.includes("from './tekken-fight-feel.js'"), 'game imports fight-feel');
assert.ok(game.includes('lateralTolerance(hb.move'), 'tracking wired into contact');
assert.ok(game.includes('reachConnected'), 'tracking path joins contact');
assert.ok(game.includes('pushbackFor(hb.move, { blocked: true, defenderAtWall: true })'), 'wall pushback transfer wired');
assert.ok(game.includes('this._koSlowMo = KO_SLOWMO.duration'), 'KO slow-mo fires on killing blow');
assert.ok(game.includes('whiffRecovery(attacker.attack)'), 'whiff marking wired');
assert.ok(game.includes("type: 'whiff'"), 'whiff event emitted');
assert.ok(fighter.includes("from './tekken-fight-feel.js'"), 'fighter imports fight-feel');
assert.ok(fighter.includes('wakeupForStick(this._stickDir)'), 'tech/wakeup wired at knockdown rise');
assert.ok(fighter.includes('_wakeupOption'), 'wakeup option recorded');
// pre-existing systems this lane must not regress (spot anchors)
assert.ok(fighter.includes('stunFromAdvantage'), 'guard/hit stun from frame advantage kept');
assert.ok(fighter.includes('_wallSplatArmed'), 'wall splat kept');
assert.ok(fighter.includes('tryThrowBreak'), 'throw break kept');
assert.ok(game.includes('reactionFor(hb.move'), 'hit reaction table kept');
assert.ok(game.includes("this.hitfx.spawn('block'"), 'block spark kept');

console.log('tekken-fight-feel-dec28 PASS', {
  systems: FIGHT_FEEL_SYSTEMS.length,
  lateral: [lateralTolerance({}), lateralTolerance({ tracking: true }), lateralTolerance({ homing: true })],
  koSlowmo: KO_SLOWMO,
});
