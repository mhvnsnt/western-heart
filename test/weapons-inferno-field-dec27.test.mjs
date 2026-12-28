import assert from 'node:assert';
import { PROP_DEFS, PROP_IDS, fieldEnabled, createFieldState, fieldInput, stepField, infernoHeights, WEAPON_ANNOUNCER_SLOTS } from '../game/js/weapons-inferno-field.js';
import { PRESENTATION_SCOPE } from '../game/js/tekken-presentation.js';

const F = (x, z = 0, facing = 1) => ({ root: { position: { x, y: 0, z } }, hp: 200, maxHp: 200, facing, state: 'idle', vx: 0 });
assert.deepEqual([...PROP_IDS].sort(), ['bat', 'chair', 'kendo', 'ladder', 'sledgehammer', 'table', 'thumbtacks']);
for (const id of PROP_IDS) assert.match(PROP_DEFS[id].file, /^assets\/weapons\/.+\.glb$/, id);
assert.equal(PRESENTATION_SCOPE.broadcastEntrances, false);
assert.equal(PRESENTATION_SCOPE.crowd, 'tekken-minimal');
assert.deepEqual(fieldEnabled({}), { weapons: false, inferno: false }); // normal Tekken untouched
assert.deepEqual(fieldEnabled({ search: '?inferno=1' }), { weapons: true, inferno: true });
assert.equal(fieldEnabled({ wrestlingRules: true }).weapons, true);

const s = createFieldState(3.95); s.infernoOn = true;
const p1 = F(-3.25, 1.6), p2 = F(-1.9, 1.6, -1);
assert.equal(fieldInput(s, p1, p2, '1+2'), 'pickup-chair');       // Tekken 1+2 context
assert.equal(fieldInput(s, p1, p2, '1'), 'weapon-swing');          // 1 swing
let ev = stepField(s, 0.2, [p1, p2]);
assert.ok(ev.some((e) => e.kind === 'weapon-hit' && e.damage === 8), JSON.stringify(ev));
assert.equal(p2.hp, 192);
assert.equal(fieldInput(s, p1, p2, '2'), 'weapon-overhead');       // 2 overhead x1.5
ev = stepField(s, 0.2, [p1, p2]); assert.equal(p2.hp, 180);
assert.equal(fieldInput(s, p1, p2, '4'), 'weapon-drop');           // 4 drop
assert.equal(fieldInput(s, p1, p2, '1+2'), 'pickup-chair');
assert.equal(fieldInput(s, p1, p2, '3'), 'weapon-throw');          // 3 toss
for (let i = 0; i < 30; i++) ev = stepField(s, 1 / 60, [p1, p2]);
assert.ok(p2.hp < 180, 'thrown chair connects');
// table setup + slam, tacks pour + slam, ladder climb/dive
const t = s.props.find((p) => p.id === 'table'); p1.root.position.x = t.x; p1.root.position.z = t.z;
assert.equal(fieldInput(s, p1, p2, '1+2'), 'setup-table');
p2.root.position.x = t.x; p2.root.position.z = t.z; p2.state = 'down';
ev = stepField(s, 1 / 60, [p1, p2]); assert.ok(ev.some((e) => e.kind === 'table-slam'));
const tk = s.props.find((p) => p.id === 'thumbtacks'); p1.root.position.x = tk.x; p1.root.position.z = tk.z; p2.state = 'idle';
assert.equal(fieldInput(s, p1, p2, '1+2'), 'pour-thumbtacks'); assert.ok(s.tacksArea);
p2.root.position.x = s.tacksArea.x; p2.root.position.z = s.tacksArea.z; p2.state = 'down';
ev = stepField(s, 1 / 60, [p1, p2]); assert.ok(ev.some((e) => e.kind === 'thumbtack-slam'));
const lad = s.props.find((p) => p.id === 'ladder'); p1.root.position.x = lad.x; p1.root.position.z = lad.z;
assert.equal(fieldInput(s, p1, p2, '1+2'), 'climb-ladder');
for (let i = 0; i < 90; i++) stepField(s, 1 / 60, [p1, p2]);
assert.ok(p1.root.position.y > 1.6, 'climbed ladder');
assert.equal(fieldInput(s, p1, p2, '3', 'f'), 'ladder-dive');     // f+3 dive
// Inferno: impact feeds fire, bigger impact = taller flame
const s2 = createFieldState(3.95); s2.infernoOn = true;
const a = F(0), b = F(1, 0, -1); stepField(s2, 1 / 60, [a, b]);
b.hp -= 5; stepField(s2, 1 / 60, [a, b]); const hSmall = Math.max(...infernoHeights(s2));
b.hp -= 60; stepField(s2, 1 / 60, [a, b]); const hBig = Math.max(...infernoHeights(s2));
assert.ok(hBig > hSmall, `impact-scaled flame ${hSmall} -> ${hBig}`);
assert.ok(WEAPON_ANNOUNCER_SLOTS.infernoKo && WEAPON_ANNOUNCER_SLOTS.tableSlam);
console.log('weapons-inferno-field PASS', { hSmall: +hSmall.toFixed(2), hBig: +hBig.toFixed(2), p2hp: p2.hp });
