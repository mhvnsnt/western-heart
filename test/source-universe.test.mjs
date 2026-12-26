// Source-universe rest-of-list systems (PR #2018). Clean-room, WH-original.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as S from '../game/js/source-universe.js';
let n = 0; const t = (name, f) => { f(); n++; };

t('AKI grapple grammar: weak/strong/direction/spirit gate', () => {
  assert.equal(S.akiGrappleSlot({ strength: 'weak', direction: 'up' }).slot, 'weak-up');
  assert.equal(S.akiGrappleSlot({ strength: 'strong', direction: 'left' }).spiritCost, 5);
  assert.equal(S.akiGrappleSlot({ strength: 'special', spirit: 50 }), null);
  assert.equal(S.akiGrappleSlot({ strength: 'special', direction: 'down', spirit: 100 }).slot, 'special-down');
  assert.equal(S.akiGrappleSlot({ foeState: 'downed', direction: 'right' }).slot, 'ground-right');
  assert.equal(S.akiGrappleSlot({ direction: 'diagonal' }), null);
  assert.ok(S.akiReversalWindow({ defenderSpirit: 100 }) > S.akiReversalWindow({}));
  const limbs = S.applyLimbDamage({}, 'legL', 80);
  assert.equal(S.akiSubmissionReady(limbs, 'legL'), true);
  assert.equal(S.applyLimbDamage(limbs, 'legL', 80).legL, 100);
});
t('procedural: two-bone IK reaches, clamps, look-at, spring, impulse', () => {
  const ik = S.twoBoneIK(1, 1, 1, 1);
  const ex = Math.cos(ik.shoulder) + Math.cos(ik.shoulder + ik.elbow);
  const ey = Math.sin(ik.shoulder) + Math.sin(ik.shoulder + ik.elbow);
  assert.ok(Math.abs(ex - 1) < 1e-6 && Math.abs(ey - 1) < 1e-6);
  assert.equal(S.twoBoneIK(1, 1, 5, 0).clamped, true);
  assert.ok(Math.abs(S.lookAtYaw(0, { x: 0, z: 0 }, { x: 0, z: 5 }, 1)) < 1e-9);
  assert.ok(S.springStep(0, 0, 1, 50, 5, 0.016).pos > 0);
  const imp = S.hitImpulse({ x: 0, z: 0 }, { x: 3, z: 4 }, 10);
  assert.ok(Math.abs(Math.hypot(imp.x, imp.z) - 10) < 1e-9);
  assert.equal(S.breathingOffset(0), 0);
});
t('CC0/CMU registries: held paths + licenses named', () => {
  assert.ok(S.CC0_HELD.length >= 7 && S.CC0_HELD.every(e => e.license === 'CC0' && e.path));
  assert.equal(S.CMU_FIGHTING_HELD.length, 16);
  assert.ok(S.CMU_FIGHTING_HELD.every(e => e.path.endsWith('.bvh')));
});
t('heat grammar: prop x style, gauge/dist gates, style switch', () => {
  assert.equal(S.heatAction({ prop: 'chair', style: 'beast', gauge: 1, dist: 1 }).id, 'heat-beast-chair');
  assert.equal(S.heatAction({ prop: 'chair', gauge: 0, dist: 1 }), null);
  assert.equal(S.heatAction({ prop: 'moon', gauge: 1, dist: 1 }), null);
  assert.equal(S.styleSwitch('brawler', 'rush'), 'rush');
  assert.equal(S.styleSwitch('brawler', 'legend', ['brawler']), 'brawler');
});
t('announcer spot-calls respect cooldown; entrance beats', () => {
  const q = S.spotCallQueue([{ frame: 0, call: 'a' }, { frame: 60, call: 'b' }, { frame: 200, call: 'c' }]);
  assert.deepEqual(q.map(e => e.call), ['a', 'c']);
  assert.ok(S.entrancePlan('x').beats.includes('announce'));
});
t('SoulCalibur/VF/BloodyRoar/Sifu/GodHand shapes', () => {
  assert.equal(S.eightWayRun(0, 0), 'forward');
  assert.equal(S.eightWayRun(Math.PI, 0), 'back');
  assert.equal(S.ringOut({ x: 6, z: 0 }, 5), true);
  assert.equal(S.guardImpact({ timingFrames: 4 }).result, 'repel');
  assert.equal(S.frameAdvantage({ startup: 10, active: 2, recovery: 12, blockstun: 8 }), -6);
  assert.deepEqual(S.punishableBy(-6, [{ id: 'jab', startup: 5 }, { id: 'heavy', startup: 12 }]), ['jab']);
  assert.equal(S.formTransform({ gauge: 100 }).form, 'beast');
  assert.equal(S.formTransform({ gauge: 10 }).changed, false);
  assert.equal(S.postureHit(95, { blocked: true, power: 10 }).broken, true);
  assert.equal(S.postureHit(95, { parried: true }).attackerStunned, true);
  const cat = { jab: { family: 'punch', frames: 12, cancelInto: ['kick'] }, kick: { family: 'kick', frames: 18 } };
  assert.equal(S.buildComboChain(['jab', 'kick'], cat).ok, true);
  assert.equal(S.buildComboChain(['kick', 'jab'], cat).ok, false);
});
t('Ikemen trigger evaluator + rollback ring resimulates deterministically', () => {
  assert.equal(S.evalTrigger({ all: [{ var: 'hp', op: '<=', value: 50 }, { var: 'gauge', op: '>=', value: 1 }] }, { hp: 40, gauge: 2 }), true);
  assert.equal(S.evalTrigger({ any: [{ var: 'hp', op: '==', value: 0 }] }, { hp: 5 }), false);
  const ring = new S.RollbackRing(16);
  for (let f = 0; f <= 5; f++) ring.save(f, { x: f });
  assert.equal(ring.rollbackTo(3, (s) => ({ x: s.x + 10 })), 2);
  assert.equal(ring.load(5).x, 23);
  assert.equal(ring.rollbackTo(99, s => s), -1);
  assert.equal(S.checksumState({ a: 1 }), S.checksumState({ a: 1 }));
});
t('Skyrim/Persona/Nemesis/Spore shapes', () => {
  assert.ok(S.skillByUse({ level: 1, xp: 0 }, 20).level >= 2);
  assert.equal(S.confidantAvailable({ mon: ['evening'] }, 'mon', 'evening'), true);
  const r1 = S.generateRival(42, 'Rival'); const r2 = S.generateRival(42, 'Rival');
  assert.deepEqual(r1, r2); assert.notEqual(r1.strength, r1.weakness);
  assert.equal(S.rivalAfterBout(r1, false).promoted, true);
  const d = S.deriveFromParts([{ category: 'head' }, { category: 'torso' }, { category: 'arms', power: 3 }, { category: 'legs', speed: 2 }]);
  assert.equal(d.complete, true); assert.equal(d.stats.power, 8);
});
t('P2 native adds', () => {
  assert.equal(S.armorBreak(10, 15).broken, true);
  assert.equal(S.teamUpAttack({ partnersAlive: 2, gauge: 60, dist: 2 }).id, 'team-up');
  assert.equal(S.arena4pScore([{ id: 'a', kos: 3, falls: 1 }, { id: 'b', kos: 1, falls: 0 }])[0].id, 'a');
  assert.equal(S.weaponDuelStance('sideways'), 'mid');
  assert.equal(S.freeRoamGrapplePosition(1, 1), 'elevated');
  assert.equal(S.sidestepWeapon('left').evade, 'left');
  assert.equal(S.dojoDrill(9).mastered, true);
  assert.equal(S.crowdWave(1, 0).spawn, 4);
  assert.deepEqual(S.validateCreatedFighter({ name: 'x' }), ['parts', 'moves']);
});
t('registry covers whole PR2018 list with honest statuses', () => {
  const reg = JSON.parse(readFileSync(fileURLToPath(new URL('../docs/source-universe-registry.json', import.meta.url)), 'utf8'));
  assert.ok(reg.rows.length >= 40, `rows=${reg.rows.length}`);
  const by = {}; for (const r of reg.rows) by[r.status] = (by[r.status] || 0) + 1;
  assert.ok(by['system-wired'] >= 25 && by.held >= 3 && by.blocked >= 5 && by['other-lane'] >= 3, JSON.stringify(by));
  for (const r of reg.rows) assert.ok(r.detail && r.detail.length > 10, r.source);
});
console.log(`source-universe: ${n} tests passed`);
