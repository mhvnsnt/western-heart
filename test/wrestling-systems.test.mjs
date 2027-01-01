// Wrestling systems (owner item 4, 2026-12-21): pin 1-2-3 + kick-out,
// submission/tap-out via the existing ChronoGrapple chains, rope break,
// paired grapple entry, announcer trigger slots.
// Run: node test/wrestling-systems.test.mjs (repo root)
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WrestlingMatch, WRESTLING_ANNOUNCER, WRESTLING_POSES, poseForKind, SUBMISSION_CHAINS } from '../game/js/wrestling-systems.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const ok = (c, m) => { if (!c) failures.push(m); else console.log('  ok: ' + m); };
const DT = 1 / 120;
const fighter = (x, hp = 100, state = 'idle') => ({
  hp, maxHp: 100, state, root: { position: { x, y: 0, z: 0 } },
});
const run = (wm, seconds, inputs = {}) => {
  const evs = [];
  for (let t = 0; t < seconds && wm.active; t += DT) evs.push(...wm.tick(DT, inputs));
  return evs;
};

// --- paired grapple entry gates ---
{
  const wm = new WrestlingMatch();
  const atk = fighter(0), def = fighter(3, 20, 'down');
  ok(wm.startGrapple(atk, def).reason === 'out-of-range', 'grapple refuses out-of-range pair');
  def.root.position.x = 1;
  def.state = 'idle';
  ok(wm.startGrapple(atk, def).reason === 'defender-not-down', 'pin refuses a standing defender');
  def.state = 'down';
  ok(wm.startGrapple(atk, def).ok && wm.state === 'pin', 'paired grapple enters the pin');
  ok(atk._wrestlingPair === def && def._wrestlingPair === atk, 'pair is bound both ways');
  ok(wm.startGrapple(atk, def).reason === 'already-active', 'second grapple refused while active');
}

// --- pinfall: beaten defender, no struggle -> 1, 2, 3 ---
{
  const wm = new WrestlingMatch();
  const atk = fighter(0), def = fighter(1, 5, 'down');
  wm.startGrapple(atk, def);
  const evs = run(wm, 5, { struggle: 0 });
  const counts = evs.filter(e => e.type === 'pinCount').map(e => e.count);
  ok(JSON.stringify(counts) === '[1,2,3]', 'pin counts 1-2-3 in order: ' + counts);
  ok(evs.some(e => e.type === 'pinfall'), 'pinfall fires at 3');
  ok(wm.state === 'over' && wm.winner === atk && wm.result === 'pinfall', 'pinfall ends it, attacker wins');
  ok(atk._wrestlingPair === null && def._wrestlingPair === null, 'pair released after pinfall');
}

// --- kick-out: fresh defender mashing beats the count ---
{
  const wm = new WrestlingMatch();
  const atk = fighter(0), def = fighter(1, 100, 'down');
  wm.startGrapple(atk, def);
  const evs = run(wm, 5, { struggle: 1 });
  ok(evs.some(e => e.type === 'kickOut'), 'fresh defender kicks out');
  ok(!evs.some(e => e.type === 'pinfall'), 'no pinfall after kick-out');
  ok(wm.state === 'idle' && wm.result === 'kick-out', 'kick-out returns to neutral');
  ok(wm.startGrapple(atk, def).reason === 'break-immunity', 're-pin locked out briefly after kick-out');
}

// --- near fall: hurt defender mashing kicks out after 2 ---
{
  const wm = new WrestlingMatch();
  const atk = fighter(0), def = fighter(1, 45, 'down');
  wm.startGrapple(atk, def);
  const evs = run(wm, 5, { struggle: 1 });
  const ko = evs.find(e => e.type === 'kickOut');
  ok(!!ko && ko.count >= 2 && ko.nearFall === true, 'near-fall kick-out after the 2-count');
}

// --- rope break stops a pin and a submission ---
for (const kind of ['pin', 'submission']) {
  const wm = new WrestlingMatch({ ropeX: 8.4, ropeReach: 0.9 });
  const atk = fighter(7.6), def = fighter(8.2, 5, 'down'); // defender on the ropes
  ok(wm.startGrapple(atk, def, { kind, chain: 'armbar' }).ok, kind + ' grapple starts at the ropes');
  const evs = run(wm, 5, { struggle: 0 });
  ok(evs.some(e => e.type === 'ropeBreak'), 'rope break releases the ' + kind);
  ok(!evs.some(e => e.type === 'pinfall' || e.type === 'tapOut'), 'no finish through the ropes (' + kind + ')');
  ok(wm.result === 'rope-break' && wm.state === 'idle', 'rope break returns to neutral (' + kind + ')');
}

// --- submission: every existing chain taps through the match layer ---
for (const chain of SUBMISSION_CHAINS) {
  const wm = new WrestlingMatch();
  const atk = fighter(0), def = fighter(1, 30, 'down');
  ok(wm.startGrapple(atk, def, { kind: 'submission', chain }).ok, chain + ' submission starts');
  const evs = run(wm, 10, { struggle: 0 });
  ok(wm.events.some(e => e.type === 'submission'), chain + ' announces the submission');
  ok(evs.some(e => e.type === 'tapOut'), chain + ' taps out');
  ok(wm.state === 'over' && wm.winner === atk, chain + ' tap ends it, attacker wins');
}

// --- submission escape input ends the chain ---
{
  const wm = new WrestlingMatch();
  const atk = fighter(0), def = fighter(1, 90, 'down');
  wm.startGrapple(atk, def, { kind: 'submission', chain: 'armbar' });
  const evs = run(wm, 2, { escape: true });
  ok(evs.some(e => e.type === 'escape') && wm.result === 'escape', 'escape input breaks the submission');
}

// --- determinism: identical inputs, identical beats ---
{
  const once = () => {
    const wm = new WrestlingMatch();
    wm.startGrapple(fighter(0), fighter(1, 45, 'down'));
    run(wm, 5, { struggle: 1 });
    return JSON.stringify(wm.events.map(e => [e.type, e.count]));
  };
  ok(once() === once(), 'deterministic event sequence');
}

// --- announcer beats resolve to recorded pools (owner 14:18 CST batch
// filled every wrestling to-record slot; no slot remains to-record) ---
{
  const man = JSON.parse(readFileSync(join(root, 'game/data/voices/announcer.json'), 'utf8'));
  const slots = new Map((man.toRecord || []).map(t => [t.id, t]));
  for (const [beat, ann] of Object.entries(WRESTLING_ANNOUNCER)) {
    ok(!slots.has(ann.slot), beat + ' slot ' + ann.slot + ' filled (no longer to-record)');
    ok(((man.pools || {})[ann.trigger] || []).length >= 1,
      beat + ' -> trigger ' + ann.trigger + ' has a recorded pool');
  }
}

// --- cover/lock poses: held-source geometry, own clip slots ---
{
  ok(poseForKind('pin') === WRESTLING_POSES.cover, 'pin uses the cover pose');
  ok(poseForKind('submission') === WRESTLING_POSES.lock, 'submission uses the lock pose');
  const g = WRESTLING_POSES.cover.geometry;
  ok(g.chestSepMax === 0.40 && g.pelvisSepMax === 0.90 && g.kneeRaiseMin === 0.20 && g.handToLegMax === 0.40,
    'cover geometry = measured M-Endorphin NORMAL-PIN-COVER gate');
  ok(WRESTLING_POSES.cover.hands.right === 'defender-leg-hook', 'cover right hand hooks the leg');
  ok(WRESTLING_POSES.lock.hands.right === 'defender-collar' && WRESTLING_POSES.lock.hands.left === 'defender-elbow',
    'lock is collar-and-elbow');
  ok(WRESTLING_POSES.cover.state === 'wrestlingCover' && WRESTLING_POSES.lock.state === 'wrestlingLock',
    'pose states named for fighter.js');
}

// --- count-out: outside the ring, referee 10-count, pool fires ---
{
  const wm = new WrestlingMatch({ ropeX: 3.95, ringOutX: 3.95, ringOutZ: 3.95 });
  const inside = fighter(0), outside = fighter(4.6);
  const evs = [];
  for (let t = 0; t < 12 && wm.state !== 'over'; t += DT) evs.push(...wm.tickRingOut(DT, [inside, outside]));
  const counts = evs.filter(e => e.type === 'ringOutCount').map(e => e.count);
  ok(JSON.stringify(counts) === '[1,2,3,4,5,6,7,8,9,10]', 'referee counts 1..10: ' + counts);
  const co = evs.find(e => e.type === 'countOut');
  ok(!!co && co.winner === inside && co.loser === outside, 'count-out: inside fighter wins');
  ok(co.trigger === 'count-out', 'count-out fires the recorded announcer pool trigger');
  ok(wm.state === 'over' && wm.winner === inside && wm.result === 'count-out', 'count-out ends it');
}

// --- count-out reset: re-entering before 10 clears the count ---
{
  const wm = new WrestlingMatch({ ringOutX: 3.95 });
  const a = fighter(0), b = fighter(4.6);
  for (let t = 0; t < 5.5; t += DT) wm.tickRingOut(DT, [a, b]);
  ok(wm.ringOutCountOf(b) === 5, 'count reaches 5 outside');
  b.root.position.x = 1;
  const evs = wm.tickRingOut(DT, [a, b]);
  ok(evs.some(e => e.type === 'ringOutReset'), 're-entry resets the count');
  ok(wm.ringOutCountOf(b) === 0 && wm.state !== 'over', 'no count-out after re-entry');
  b.root.position.x = 4.6;
  for (let t = 0; t < 3.5; t += DT) wm.tickRingOut(DT, [a, b]);
  ok(wm.ringOutCountOf(b) === 3, 'count restarts from zero on next exit');
}

// --- double count-out: both outside to 10 is a draw ---
{
  const wm = new WrestlingMatch({ ringOutX: 3.95 });
  const a = fighter(-4.6), b = fighter(4.6);
  const evs = [];
  for (let t = 0; t < 12 && wm.state !== 'over'; t += DT) evs.push(...wm.tickRingOut(DT, [a, b]));
  ok(evs.some(e => e.type === 'doubleCountOut' && e.trigger === 'count-out'),
    'double count-out fires with count-out pool');
  ok(wm.result === 'double-count-out' && wm.winner === null, 'double count-out is a draw');
}

// --- count pauses during a pin; inside fighters never counted ---
{
  const wm = new WrestlingMatch({ ringOutX: 3.95 });
  const atk = fighter(0), def = fighter(1, 5, 'down');
  wm.startGrapple(atk, def);
  def.root.position.x = 9; // dragged outside mid-pin: referee owns the pin
  const evs = wm.tickRingOut(5, [atk, def]);
  ok(evs.length === 0 && wm.ringOutCountOf(def) === 0, 'count pauses while pin is active');
  const wm2 = new WrestlingMatch({ ringOutX: 3.95 });
  const evs2 = [];
  for (let t = 0; t < 12; t += DT) evs2.push(...wm2.tickRingOut(DT, [fighter(3.9), fighter(-3.9)]));
  ok(evs2.length === 0, 'fighters inside the ropes are never counted');
}

if (failures.length) { console.error('FAIL:\n' + failures.join('\n')); process.exit(1); }
console.log('wrestling-systems: all ok');
