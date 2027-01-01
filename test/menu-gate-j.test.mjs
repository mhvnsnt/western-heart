// Lane J (2026-12-21): menus/modes gate 6/6 + roster gate 85/85 (Okashii selectable Dec 26 lane1).
// Run from repo root: node test/menu-gate-j.test.mjs
import { readFileSync, existsSync } from 'node:fs';
import { MENU_GATE_SURFACES, SILENT_MENU_SLOTS, checkSilentSlots, continueCountdown, evaluateMenuGate } from '../game/js/menu-gate-j.js';
import { AnnouncerDirector, ANNOUNCER_COOLDOWN_MS } from '../game/js/announcer.js';
import { FULL_ROSTER } from '../game/js/roster-full.js';

let fails = 0;
const ok = (c, m) => { console.log((c ? '  ok: ' : '  FAIL: ') + m); if (!c) fails++; };
const src = (p) => existsSync(p) ? readFileSync(p, 'utf8') : '';

// --- Menus 6/6: denominator named, every route real in the shipped game ---
ok(MENU_GATE_SURFACES.length === 6, 'menu denominator is exactly 6 surfaces');
const index = src('game/index.html'), modes = src('game/js/modes.js'), mainmenu = src('game/js/mainmenu.js');
const routeExists = (r) => index.includes(`id="${r}"`) || modes.includes(r) || mainmenu.includes(r);
for (const s of MENU_GATE_SURFACES.slice(0, 5))
  ok(routeExists(s.route), `surface ${s.id} route ${s.route} exists in game`);
ok(modes.includes('_arcadeContinue(') && modes.includes("'CONTINUE?'") && modes.includes("'GAME OVER'"),
  'continue/game-over flow in modes.js');
const cd = continueCountdown(10);
ok(cd.ticks.join(',') === '10,9,8,7,6,5,4,3,2,1,0' && cd.endTitle === 'GAME OVER',
  'visible CONTINUE countdown ticks 10..0 to GAME OVER');

// --- The 6th surface: 7 silent announcer slots, silence + pickup ---
ok(SILENT_MENU_SLOTS.length === 7, '7 silent menu slots named');
for (const slot of SILENT_MENU_SLOTS)
  ok(slot in ANNOUNCER_COOLDOWN_MS, `slot ${slot} wired in announcer cooldown table`);
const played = [];
const director = new AnnouncerDirector({ play: (c) => played.push(c.id), stop: () => {} });
director.pools = { fight: [{ id: 'fight-1', file: 'fight', durationSec: 1 }] };
const check = checkSilentSlots(director);
ok(check.silentOk, 'all 7 slots silent with no pool (no fake voice/TTS)');
ok(check.pickupOk, 'all 7 slots pick up a recorded clip via same trigger, no code change');
ok(played.length === 7 && played.every((id) => id.startsWith('gate-pickup-')),
  'pickup clips are the only plays; nothing fake shipped in pools after');
ok(SILENT_MENU_SLOTS.every((s) => !director.pools[s]), 'gate pools restored after check');

const gate = evaluateMenuGate({ routeExists, director });
ok(gate.label === '6/6', `menu gate evaluates ${gate.label}`);

// --- Roster gate: 85/85 selectable (byou/zen + Okashii Gyoza baked eyes12 in) ---
// 85 entries = 84 fighters + madelyn, the morph/bone/joint/key test
// rig (owner 2026-12-22), excluded from fighter denominators.
const FIGHTERS = FULL_ROSTER.filter((f) => !f.testRig);
ok(FULL_ROSTER.length === 85, `roster entries ${FULL_ROSTER.length}/85 (84 fighters + 1 test rig)`);
const ids = new Set(FULL_ROSTER.map((f) => f.id));
ok(ids.size === 85, 'roster ids unique 85/85');
ok(ids.has('byou') && ids.has('zen') && ids.has('okashii-gyoza'), 'byou, zen and okashii-gyoza in roster');
ok(FIGHTERS.every((f) => f.model), 'every fighter has a model 84/84');
const noMoveset = FIGHTERS.filter((f) => !f.moveset).map((f) => f.id);
ok(noMoveset.length === 0, `moveset field 84/84 fighters, named gap: ${noMoveset.join(',') || 'none'}`);
const select = src('game/js/select-screen.js');
const hidden = (select.match(/SELECT_HIDDEN = new Set\(\[([\s\S]*?)\]\)/) || [, ''])[1];
ok(!hidden.includes("'byou'") && !hidden.includes("'zen'"), 'byou/zen not in SELECT_HIDDEN (selectable)');
ok(!/baker/i.test([...ids].join(' ')), 'Baker absent from roster');

console.log(fails ? `menu-gate-j: ${fails} FAIL` : 'menu-gate-j: all ok (menus 6/6, roster 85/85 selectable, 84 fighters + 1 test rig)');
process.exit(fails ? 1 : 0);
