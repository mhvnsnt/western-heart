// Count-out system (lane F, 2026-12-21): outside-ring referee count,
// reset on re-entry, single + double count-out, announcer slot carried.
// Run: node test/wrestling-countout.test.mjs (repo root)
import { CountOut, WRESTLING_ANNOUNCER } from '../game/js/wrestling-systems.js';
const failures = [];
const ok = (c, m) => { if (!c) failures.push(m); else console.log('  ok: ' + m); };
const DT = 1 / 120;
const fighter = (x, hp = 100) => ({ hp, maxHp: 100, state: 'idle', root: { position: { x, y: 0, z: 0 } } });
const run = (co, pair, seconds) => { const evs = []; for (let t = 0; t < seconds && !co.over; t += DT) evs.push(...co.tick(DT, pair)); return evs; };

// inside fighters never count
{
  const co = new CountOut({ ropeX: 8.4 });
  const evs = run(co, [fighter(0), fighter(2)], 12);
  ok(evs.length === 0 && !co.over, 'no count while both inside the ring line');
}
// single count-out at 10, ticks 1..10 in order, slot carried
{
  const co = new CountOut({ ropeX: 8.4 });
  const inside = fighter(0), outside = fighter(9.5);
  const evs = run(co, [inside, outside], 12);
  const ticks = evs.filter((e) => e.type === 'countOutTick').map((e) => e.count);
  ok(JSON.stringify(ticks) === JSON.stringify([1,2,3,4,5,6,7,8,9,10]), 'count ticks 1..10 in order: ' + ticks.join(','));
  ok(co.over && co.result === 'count-out' && co.winner === inside && co.loser === outside, 'outside fighter loses by count-out, inside wins');
  const fin = evs.find((e) => e.type === 'countOut');
  ok(fin && fin.trigger === 'count-out' && fin.slot === 'to-record-count-out', 'count-out event carries announcer trigger + to-record slot');
  ok(WRESTLING_ANNOUNCER.countOut.slot === 'to-record-count-out', 'announcer map slot is the held to-record-count-out');
}
// re-entry resets the count
{
  const co = new CountOut({ ropeX: 8.4 });
  const a = fighter(0), b = fighter(9.5);
  run(co, [a, b], 5.5);
  ok(co.counts.get(b) === 5, 'count reaches 5 while outside'); // numeric counts: Lane B merged contract
  b.root.position.x = 1;
  const evs = co.tick(DT, [a, b]);
  ok(co.counts.get(b) === 0 && evs.some((e) => e.reset === true), 're-entry resets the count');
  b.root.position.x = 9.5;
  run(co, [a, b], 9);
  ok(!co.over, 'fresh count does not carry the old 5 (not over at 9 more seconds)');
  run(co, [a, b], 2);
  ok(co.over && co.loser === b, 'count-out lands after a full fresh 10');
}
// double count-out = draw
{
  const co = new CountOut({ ropeX: 8.4 });
  const evs = run(co, [fighter(-9.5), fighter(9.5)], 12);
  ok(co.over && co.result === 'double-count-out' && co.winner === null, 'both outside at 10 = double count-out, no winner');
  ok(evs.some((e) => e.type === 'doubleCountOut'), 'double count-out event fired');
}
// determinism
{
  const seq = () => { const co = new CountOut({ ropeX: 8.4 }); return run(co, [fighter(0), fighter(9.5)], 12).map((e) => e.type + ':' + e.count).join('|'); };
  ok(seq() === seq(), 'identical dt sequences give identical event sequences');
}
if (failures.length) { console.error('FAIL\n' + failures.map((f) => ' - ' + f).join('\n')); process.exit(1); }
console.log('PASS wrestling count-out');
