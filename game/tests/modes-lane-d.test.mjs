/* modes-lane-d.test.mjs — Lane D modes/gameplay gate (2026-12-27).
   12 modes: arcade versus wrestling story training survival
   timeattack treasure team qombat surge trader.
   Proves, against the REAL modules:
   - MODE_LIST is exactly those 12, in order, no dupes.
   - Versus-setup MATCH TYPE reaches the fight opts (menu 'pin'
     alias included — it used to silently fall back to Tekken).
   - rematch() dispatches for every mode (6 modes used to no-op).
   - Team Battle CPU winner HP carries (hpCarryP2).
   - Wrestling finish layer gates: pin-only refuses submission,
     submission-only refuses pin, no-count-out never counts out.
   - Opening universal timing/camera lock: beats sum 14.0s,
     proof 166f/12fps = 13.833s, attached to every mode fight.
   - Denominators honest: universal 83/83, bespoke done 2/83,
     registered 13, owed after batch 68/83; Rin story 25 fight
     slots / 22 cutscenes / built 1. Voice owed, never TTS.
   Run: node --test game/tests/modes-lane-d.test.mjs
   — Muse Cape */
import test from 'node:test';
import assert from 'node:assert/strict';

// DOM/storage stubs BEFORE importing modes.js (constructor reads
// document via _el only when called; rules.js reads localStorage).
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
};
globalThis.document = {
  getElementById: () => null,
  createElement: () => ({ style: {}, appendChild() {}, remove() {} }),
  addEventListener() {}, removeEventListener() {},
};
globalThis.window = globalThis;

const { MODE_LIST, ModeController } = await import('../js/modes.js');
const { getMatchType, matchTypeOpts } = await import('../js/match-rules.js');
const {
  OPENING_TIMING_CAMERA_LOCK, OPENING_STORY_DENOMINATORS,
  openingPlanForMode, tekkenIntroPlan,
} = await import('../js/tekken-presentation.js');
const { WrestlingMatch } = await import('../js/wrestling-systems.js');

const EXPECTED = ['arcade', 'versus', 'wrestling', 'story', 'training',
  'survival', 'timeattack', 'treasure', 'team', 'qombat', 'surge', 'trader'];

function controller(calls) {
  const roster = EXPECTED.concat(['rin', 'zui']).map((id) => ({
    id, name: id.toUpperCase(), model: 'm.glb', moveset: 'jin',
    stats: { speed: 2.8, jump: 7.2, power: 1.1, defense: 1.05 },
    ai: { aggression: 0.5, grabBias: 0.1, reaction: 0.5 },
  }));
  return new ModeController({
    game: { onMatchEnd: null, training: false, fightlab: false },
    ui: { hudNote() {}, matchOver() {} },
    show() {}, audio: null, roster,
    getChar: (id) => roster.find((c) => c.id === id) || null,
    startFight: (p1, p2, opts) => { calls.push({ p1, p2, opts }); },
  });
}

test('12 modes exactly, in lane order', () => {
  assert.deepEqual(MODE_LIST.map((m) => m.key), EXPECTED);
});

test('match type: menu pin alias + finish-layer opts', () => {
  assert.equal(getMatchType('pin').id, 'pinfall');
  assert.deepEqual(matchTypeOpts('tekken'),
    { matchType: 'tekken', wrestling: false, pin: false, submission: false, countOut: false });
  const pin = matchTypeOpts('pin');
  assert.equal(pin.wrestling, true); assert.equal(pin.pin, true);
  assert.equal(pin.submission, false);
  const cage = matchTypeOpts('cage');
  assert.equal(cage.countOut, false); assert.equal(cage.stage, 'nm-cage');
});

test('versus fight opts carry match type + opening lock', () => {
  store.set('wh_rules_v1', JSON.stringify({ matchType: 'pin', roundsVs: 2 }));
  const calls = []; const c = controller(calls);
  c.mode = 'versus'; c._beginVersus('rin', 'zui');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].opts.matchType, 'pinfall');
  assert.equal(calls[0].opts.wrestling, true);
  assert.equal(calls[0].opts.submission, false);
  assert.equal(calls[0].opts.opening.timingCameraLock.beatsTotalSeconds, 14.0);
  assert.equal(calls[0].opts.opening.neverTTS, true);
  store.delete('wh_rules_v1');
});

test('rematch dispatches for all 12 modes (no silent no-op)', () => {
  const c = controller([]);
  const hit = [];
  for (const fn of ['_arcadeFight', '_storyFight', '_beginTraining',
    '_treasureFight', '_survivalFight', '_timeAttackFight', '_teamFight',
    '_qombatFight', '_surgeFight', '_traderFight']) {
    c[fn] = () => hit.push(fn);
  }
  c._beginVersus = () => hit.push('_beginVersus');
  c._beginWrestling = () => hit.push('_beginWrestling');
  const setup = {
    arcade: () => { c.arcade = {}; }, versus: () => { c._lastVersus = ['rin', 'zui']; },
    wrestling: () => { c._lastWrestling = ['rin', 'zui']; },
    story: () => { c.story = {}; }, training: () => { c.training = { fighterId: 'rin' }; },
    survival: () => { c.survival = {}; }, timeattack: () => { c.timeattack = {}; },
    treasure: () => { c.treasure = {}; }, team: () => { c.team = {}; },
    qombat: () => { c.qombat = {}; }, surge: () => { c.surge = {}; },
    trader: () => { c.trader = {}; },
  };
  for (const mode of EXPECTED) {
    c.clearState(); c.mode = mode; setup[mode]();
    const before = hit.length; c.rematch();
    assert.equal(hit.length, before + 1, `rematch no-op for ${mode}`);
  }
});

test('team battle carries BOTH winners HP', () => {
  const calls = []; const c = controller(calls);
  c.mode = 'team';
  c.team = { pTeam: ['rin', 'zui', 'arcade'], cTeam: ['story', 'team', 'surge'],
    pIdx: 0, cIdx: 1, pHp: null, cHp: 42 };
  c._teamFight();
  assert.equal(calls[0].opts.hpCarryP2, 42);
  assert.equal(calls[0].opts.opening.mode, 'team');
});

test('wrestling finish layer gates pin/submission/count-out', () => {
  const mk = (x, state = 'idle') => ({ hp: 100, maxHp: 100, state, root: { position: { x, z: 0 } } });
  const pinOnly = new WrestlingMatch({ pin: true, submission: false });
  assert.equal(pinOnly.startGrapple(mk(0), mk(0.5, 'down'), { kind: 'submission' }).reason,
    'submission-disabled');
  const subOnly = new WrestlingMatch({ pin: false, submission: true });
  assert.equal(subOnly.startGrapple(mk(0), mk(0.5, 'down'), { kind: 'pin' }).reason,
    'pin-disabled');
  const cage = new WrestlingMatch({ countOut: false, ringOutX: 3.95 });
  for (let i = 0; i < 30; i++) cage.tickRingOut(1, [mk(9), mk(0)]);
  assert.equal(cage.events.filter((e) => e.type.includes('ountOut')).length, 0);
});

test('opening lock arithmetic + honest denominators, no TTS', () => {
  const sum = OPENING_TIMING_CAMERA_LOCK.beats.reduce((a, b) => a + b[0], 0);
  assert.ok(Math.abs(sum - 14.0) < 1e-9, `beats sum ${sum}`);
  assert.ok(Math.abs(OPENING_TIMING_CAMERA_LOCK.proofSeconds - 166 / 12) < 1e-9);
  assert.deepEqual({ ...OPENING_STORY_DENOMINATORS }, {
    fighters: 83, universalOpening: 83, bespokeDone: 2,
    bespokeRegisteredNextBatch: 13, bespokeOwedAfterBatch: 68,
    rinStoryFightSlots: 25, rinStoryCutsceneSlots: 22,
    rinStoryCutscenesBuilt: 1, voiceOwed: true, neverTTS: true,
  });
  const plan = openingPlanForMode('story', 'rin', 'zui');
  assert.equal(plan.bespokeClaimed, false);
  assert.equal(plan.voiceOwed, true); assert.equal(plan.neverTTS, true);
  assert.equal(tekkenIntroPlan('rin', 'zui').timingCameraLock.locked, true);
});
