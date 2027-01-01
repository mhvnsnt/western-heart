// Lane B: Tekken menu flow census + match types + count-out.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FLOW_SCREENS, WH_EXTRAS_KEPT, MATCH_TYPES, ANNOUNCER_15 } from '../game/js/menu-flow-data.js';
import { CountOut, wrestlingPoseFor } from '../game/js/wrestling-systems.js';
import { RULE_DEFAULTS } from '../game/js/rules.js';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = (p) => readFileSync(join(root, p), 'utf8');
let fail = 0; const ok = (c, m) => { console.log((c ? '  ok: ' : 'FAIL: ') + m); if (!c) fail++; };
ok(FLOW_SCREENS.length === 26, `census 26 screens (${FLOW_SCREENS.length})`);
ok(new Set(FLOW_SCREENS.map(s => s.id)).size === 26, 'screen ids unique');
ok(WH_EXTRAS_KEPT.length >= 15, 'WH extras kept additive');
ok(MATCH_TYPES[0].id === 'tekken' && RULE_DEFAULTS.matchType === 'tekken', 'default match = Tekken KO/rounds/health');
ok(MATCH_TYPES.map(m => m.id).join() === 'tekken,pin,submission,wrestling', 'pin/submission = match types only');
ok(ANNOUNCER_15.length === 15, '15 to-record lines packaged');
const flow = src('game/js/menu-flow-t7.js');
for (const id of ['screen-title','screen-customization','screen-practice-settings','screen-online-ranked','screen-online-player','screen-online-tournament','screen-replays-tips'])
  ok(flow.includes(id), `flow builds ${id}`);
ok(flow.includes('t7f-abxy') && flow.includes('t7f-stick'), 'joystick + A/B/X/Y menu pad');
ok(flow.includes('CHANGE STAGE'), 'result change-stage exit');
ok(src('game/js/versus-setup.js').includes('MATCH TYPE'), 'versus setup match type row');
ok(src('game/index.html').includes('menu-flow-t7'), 'index loads flow css+js');
ok(!/baker/i.test(flow), 'Baker absent');
// Count-out: outside counts, re-entry resets, limit finishes, double = draw.
const a = { root: { position: { x: 0, z: 0 } } }, b = { root: { position: { x: 9.5, z: 0 } } };
const co = new CountOut({ limit: 3 });
co.tick(1, [a, b]); ok(co.counts.get(b) === 1, 'count 1 outside');
b.root.position.x = 0; co.tick(1, [a, b]); ok(co.counts.get(b) === 0, 're-entry resets');
b.root.position.x = 9.5; co.tick(3, [a, b]);
ok(co.over && co.result === 'count-out' && co.winner === a, 'count-out finish, inside fighter wins');
ok(co.events.every(e => e.trigger === 'count-out'), 'count-out announcer slot per count');
const co2 = new CountOut({ limit: 2 }); a.root.position.x = 9.5;
co2.tick(2, [a, b]); ok(co2.result === 'double-count-out' && !co2.winner, 'double count-out draw');
ok(wrestlingPoseFor('pin') === 'pin-cover', 'cover pose contract named');
if (fail) { console.error(fail + ' failures'); process.exit(1); }
console.log('menu-flow-t7: all ok');
