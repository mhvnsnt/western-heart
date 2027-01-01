import assert from 'node:assert';
import { PROP_DEFS, PROP_IDS, RING, surfaceAt, stageWeapons, fieldEnabled,
  createFieldState, fieldInput, stepField, settleProp, propPose, infernoHeights,
  WEAPON_ANNOUNCER_SLOTS } from '../game/js/weapons-inferno-field.js';
import { PRESENTATION_SCOPE } from '../game/js/tekken-presentation.js';

const F = (x, z = 0, facing = 1) => ({ root: { position: { x, y: 0, z,
  set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; } } }, hp: 200, maxHp: 200, facing, state: 'idle', vx: 0 });
const run = (s, fighters, secs) => { let ev = []; for (let t = 0; t < secs; t += 1 / 60) ev = ev.concat(stepField(s, 1 / 60, fighters)); return ev; };

assert.deepEqual([...PROP_IDS].sort(), ['bat', 'chair', 'kendo', 'ladder', 'sledgehammer', 'table', 'thumbtacks']);
assert.equal(PRESENTATION_SCOPE.broadcastEntrances, false);
assert.equal(PRESENTATION_SCOPE.crowd, 'tekken-minimal');

/* stage-based availability: wrestling/backstage/cage/inferno carry
   weapons, other arenas none yet, core Tekken untouched */
assert.equal(stageWeapons({ stageId: 'nm-raw', stage: { id: 'nm-raw', ropes: true } }).mode, 'ring');
assert.equal(stageWeapons({ stageId: 'nm-boiler-room' }).mode, 'backstage');
assert.deepEqual(stageWeapons({ stageId: 'nm-boiler-room' }).props, ['sledgehammer', 'chair', 'bat']);
assert.equal(stageWeapons({ stageId: 'nm-cage', stage: { id: 'nm-cage', cage: true } }).mode, 'cage');
assert.deepEqual(stageWeapons({ stageId: 'nm-cage', stage: { cage: true }, opts: { cageWeapons: ['table'] } }).cageInside, ['table']);
assert.equal(stageWeapons({ stageId: 'shrine' }).weapons, false);
assert.equal(stageWeapons({ search: '?inferno=1' }).mode, 'inferno');
assert.deepEqual(fieldEnabled({}).weapons, false);

/* surface sensing: mat / apron / ringside */
assert.equal(surfaceAt(0, 0).kind, 'mat'); assert.equal(surfaceAt(0, 0).y, RING.matY);
assert.equal(surfaceAt(4.0, 0).kind, 'apron');
assert.equal(surfaceAt(5.2, 0).kind, 'ringside');
assert.equal(surfaceAt(0, 0, { ring: false }).kind, 'floor');

/* ring: chair on apron, pickup is a timed vulnerable action */
const s = createFieldState(5.2, { mode: 'ring' });
const chair = s.props.find((p) => p.id === 'chair');
assert.equal(chair.surface, 'apron');
const p1 = F(chair.x + 0.6, chair.z), p2 = F(chair.x + 2.0, chair.z, -1);
assert.equal(fieldInput(s, p1, p2, '1', 'd'), null); // inputs free: d+1 is a Tekken move
assert.equal(fieldInput(s, p1, p2, '1+2', 'f'), null); // only neutral 1+2 interacts
assert.equal(fieldInput(s, p1, p2, '1+2'), 'pickup');
let ev = run(s, [p1, p2], 0.6);
assert.ok(ev.some((e) => e.kind === 'pickup' && e.phase === 'done'));
assert.equal(chair.holder, p1);
assert.equal(fieldInput(s, p1, p2, '1', 'd'), null); // holding: directional moves still free
assert.equal(fieldInput(s, p1, p2, '1'), 'weapon-swing');
ev = run(s, [p1, p2], 0.3);
assert.ok(ev.some((e) => e.kind === 'weapon-hit' && e.damage === 8), JSON.stringify(ev));
assert.equal(p2.hp, 192);
assert.equal(fieldInput(s, p1, p2, '1'), null); // anti-spam swing recovery
run(s, [p1, p2], 0.6);
assert.equal(fieldInput(s, p1, p2, '4'), 'weapon-drop');
assert.ok(chair.cooldown > 0 && chair.surface, 'dropped chair rests on a sensed surface');
assert.equal(fieldInput(s, p1, p2, '1+2'), null); // re-pickup cooldown

/* under-ring retrieval: table stored, pull out at apron edge,
   carry it in, set it up flat on the mat — no floating/clipping */
const table = s.props.find((p) => p.id === 'table');
assert.equal(table.state, 'stored');
p1.root.position.set(1.6, 0, RING.apronHalf - 0.4); p2.root.position.set(-2, 0, 0);
assert.equal(fieldInput(s, p1, p2, '1+2'), 'retrieve');
ev = run(s, [p1, p2], 1.1);
assert.equal(table.state, 'ground'); assert.ok(['mat', 'apron'].includes(table.surface));
p1.root.position.set(table.x, 0, table.z);
assert.equal(fieldInput(s, p1, p2, '1+2'), 'pickup'); run(s, [p1, p2], 0.6);
assert.equal(table.state, 'carried');
p1.root.position.set(-0.6, 0, 0.6);
assert.equal(fieldInput(s, p1, p2, '1+2'), 'setup-table');
ev = run(s, [p1, p2], 1.3);
assert.equal(table.state, 'setup'); assert.equal(table.surface, 'mat');
assert.equal(table.y, RING.matY, 'table underside exactly on mat');
assert.ok(Math.abs(table.x) + propPose(table).hx <= RING.apronHalf + 0.001, 'footprint inside apron');
/* solid: fighter pushed out of set table, can stand on top */
p2.root.position.set(table.x, 0, table.z);
run(s, [p1, p2], 0.1);
assert.ok(Math.abs(p2.root.position.x - table.x) > propPose(table).hx
  || Math.abs(p2.root.position.z - table.z) > propPose(table).hz, 'no walking through table');
p2.root.position.set(table.x, propPose(table).height, table.z);
run(s, [p1, p2], 0.1);
assert.ok(p2._whSupportY > 0.7, 'standing on table top');
/* slam through it */
p2.root.position.set(table.x, 0, table.z); p2.state = 'down';
ev = run(s, [p1, p2], 0.1);
assert.ok(ev.some((e) => e.kind === 'table-slam')); assert.equal(table.state, 'broken');
assert.equal(table.y, RING.matY, 'broken table rests flat on mat');

/* corner lean */
const s3 = createFieldState(5.2, { mode: 'backstage', props: ['table', 'ladder', 'chair'] });
const t3 = s3.props.find((p) => p.id === 'table');
const a = F(2.8, 2.8), b = F(0, 0, -1);
t3.x = 2.8; t3.z = 2.8; settleProp(s3, t3);
assert.equal(fieldInput(s3, a, b, '1+2'), 'pickup'); run(s3, [a, b], 0.6);
assert.equal(fieldInput(s3, a, b, '1+2'), 'lean-table');
run(s3, [a, b], 1.1);
assert.equal(t3.lean, true); assert.equal(t3.state, 'setup');

/* ladder: setup standing, climb rung by rung, dive */
const lad = s3.props.find((p) => p.id === 'ladder');
a.root.position.set(lad.x, 0, lad.z);
assert.equal(fieldInput(s3, a, b, '1+2'), 'pickup'); run(s3, [a, b], 0.6);
a.root.position.set(0.4, 0, -0.6);
assert.equal(fieldInput(s3, a, b, '1+2'), 'setup-ladder');
run(s3, [a, b], 1.2);
assert.equal(lad.state, 'setup'); assert.ok(propPose(lad).height > 2.3);
assert.equal(fieldInput(s3, a, b, '1+2'), 'climb-ladder');
run(s3, [a, b], 1.8);
assert.ok(a.root.position.y > 1.9, `climbed ${a.root.position.y}`);
assert.equal(fieldInput(s3, a, b, '3', 'f'), 'ladder-dive');

/* anti-spam interrupt: hit during setup cancels it */
const s4 = createFieldState(5.2, { mode: 'backstage', props: ['chair'] });
const c4 = s4.props[0]; const f1 = F(c4.x, c4.z), f2 = F(c4.x + 1, c4.z, -1);
assert.equal(fieldInput(s4, f1, f2, '1+2'), 'pickup');
f1.hp -= 5; // opponent keeps you away from the weapon
ev = run(s4, [f1, f2], 0.8);
assert.ok(ev.some((e) => e.kind === 'weapon-interrupted'));
assert.equal(c4.setup, false);

/* cage: selected inside, rest outside, bring one in */
const s5 = createFieldState(4.6, { mode: 'cage', cageInside: ['chair'] });
assert.equal(s5.props.find((p) => p.id === 'chair').state, 'ground');
assert.equal(s5.props.find((p) => p.id === 'table').state, 'stored');
const g1 = F(3.6, 1.6), g2 = F(-2, 0, -1);
const storedNear = s5.props.filter((p) => p.state === 'stored');
assert.ok(storedNear.length >= 5);
assert.equal(fieldInput(s5, g1, g2, '1+2'), 'cage-retrieve');
run(s5, [g1, g2], 1.3);
assert.ok(s5.props.some((p) => p.state === 'ground' && Math.abs(p.x) < RING.cageHalf), 'weapon brought into cage');

/* thrown prop lands on sensed surface, ropes stop it */
const s6 = createFieldState(5.2, { mode: 'ring' });
const bat = s6.props.find((p) => p.id === 'bat');
const h1 = F(0.5, 0), h2 = F(-2, 0, -1);
bat.x = 0.5; bat.z = 0; settleProp(s6, bat);
assert.equal(fieldInput(s6, h1, h2, '1+2'), 'pickup'); run(s6, [h1, h2], 0.6);
assert.equal(fieldInput(s6, h1, h2, '3'), 'weapon-throw');
ev = run(s6, [h1, h2], 1.5);
assert.equal(bat.state, 'ground');
assert.ok(Math.abs(bat.x) <= RING.postHalf, `ropes kept bat in ring x=${bat.x}`);
assert.equal(bat.y, surfaceAt(bat.x, bat.z).y);

/* Inferno: impact feeds fire, flaming table factor */
const s7 = createFieldState(5.2, { mode: 'inferno' }); s7.infernoOn = true;
const i1 = F(0), i2 = F(1, 0, -1); run(s7, [i1, i2], 0.1);
i2.hp -= 5; run(s7, [i1, i2], 0.1); const hSmall = Math.max(...infernoHeights(s7));
i2.hp -= 60; run(s7, [i1, i2], 0.1); const hBig = Math.max(...infernoHeights(s7));
assert.ok(hBig > hSmall, `impact-scaled flame ${hSmall} -> ${hBig}`);
assert.ok(WEAPON_ANNOUNCER_SLOTS.infernoKo && WEAPON_ANNOUNCER_SLOTS.tableSlam);
console.log('weapons-surface PASS', { hSmall: +hSmall.toFixed(2), hBig: +hBig.toFixed(2) });
