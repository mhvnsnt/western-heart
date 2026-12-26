/* Story/opening runtime gate — honest denominators, no invented lines,
   voice owed + never TTS, timing/camera lock untouched.
   — Muse Cape */
import assert from 'node:assert';
import { BESPOKE_NEXT_BATCH, RIN_STORY_FLOW, attachStoryOpening,
  createStoryCutscenePlayer, planOpening, planStoryFight, storyCoverage }
  from '../js/story-opening-runtime.js';
import { OPENING_REGISTRY, TIMING_CAMERA_LOCK } from '../js/opening-fight-scene.js';

const c = storyCoverage();
assert.equal(c.fighters, 83);
assert.equal(c.universalOpening, 83);
assert.equal(c.bespokeDone, 2, 'bespoke done stays Rin/Zui only');
assert.equal(c.bespokeRegisteredNextBatch, 13);
assert.equal(c.bespokeOwedAfterBatch, 68);
assert.equal(c.storyFightSlots, 25);
assert.equal(c.cutsceneSlots, 22);
assert.equal(c.cutscenesBuilt, 1);
assert.equal(TIMING_CAMERA_LOCK.proofSeconds, 166 / 12);

for (const e of BESPOKE_NEXT_BATCH) {
  assert.ok(OPENING_REGISTRY[e.id], `${e.id} in 83 registry`);
  assert.equal(e.bespokeDone, false, `${e.id} registered, not done`);
  assert.equal(e.voiceOwed, true); assert.equal(e.voice, null);
  assert.equal(e.neverTTS, true);
  assert.equal(e.render.pointSplat, false);
  assert.equal(e.render.cardImage, false);
  assert.equal(e.render.staticTPose, false);
  assert.ok(e.lineSource.includes('game/data/voices/'), 'line provenance held');
}
// Candidate lines never leak into spoken beats.
const plan = planOpening('rin', 'pantera');
assert.equal(plan.beats.length, 7);
assert.equal(plan.beats[1].line, null, 'pantera candidate is not a spoken beat');
assert.equal(plan.introStaging.p2.stage, 'registered');
assert.equal(plan.flow.before, 'round-1-control');
assert.equal(plan.timingCameraLock.locked, true);

const f1 = planStoryFight('zui');
assert.equal(f1.built, true);
const later = planStoryFight('phantom');
assert.equal(later.built, false);
assert.equal(later.dialogue, null, 'no invented canon dialogue');
assert.equal(later.voiceOwed, true);

const opts = attachStoryOpening({ mode: 'versus' }, { mode: 'versus', p1: 'rin', p2: 'zui' });
assert.ok(opts.openingFightScene);
const sopts = attachStoryOpening({ mode: 'story' }, { mode: 'story', p1: 'rin', p2: 'skull' });
assert.equal(sopts.storyCutscene.opponent, 'skull');
assert.ok(sopts.openingFightScene);

const player = createStoryCutscenePlayer();
player.skip();
assert.equal(player.update(0).control, true, 'skip lands on FIGHT control');
assert.equal(RIN_STORY_FLOW.secondPartOrder.length, 12);
console.log('story-opening-runtime PASS', JSON.stringify(c));
