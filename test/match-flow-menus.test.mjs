// Lane A (2026-12-21): playable match + menus/modes wiring.
// Announcer to-record slots are triggered at their real places and stay
// silent (no fake voice) until the owner records them; the old menus.js
// voice.announce hook no longer doubles the announcer director; arcade
// ladder loss offers CONTINUE? at the same rung before GAME OVER.
// Run: node test/match-flow-menus.test.mjs (repo root)
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AnnouncerDirector, poolsFromManifest } from '../game/js/announcer.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const ok = (c, m) => { if (!c) failures.push(m); else console.log('  ok: ' + m); };
const src = (p) => readFileSync(join(root, p), 'utf8');

const man = JSON.parse(src('game/data/voices/announcer.json'));
const pools = poolsFromManifest(man);
const SLOTS = ['final-round', 'game-over', 'champion', 'character-select', 'versus'];
const RECORDED = ['stage-select', 'match-point']; // owner 14:18 CST batch
for (const t of SLOTS) {
  ok(Array.isArray(man.pools[t]), `manifest documents empty pool ${t}`);
  ok((pools[t] || []).length === 0, `pool ${t} has no fake clips`);
  ok(man.toRecord.some(s => s.trigger === t && s.status === 'not-yet-recorded' && !s.file),
    `to-record slot exists for ${t}`);
}

// Triggering a to-record slot: silent null, no load()->trigger() loop.
let played = 0;
const d = new AnnouncerDirector({ play: () => played++, stop: () => {}, now: () => 0, random: () => 0.5 });
d.setManifest(man);
for (const t of SLOTS) ok(d.trigger(t) === null, `trigger('${t}') silent until recorded`);
ok(played === 0, 'no fake voice played for to-record slots');
for (const t of RECORDED) ok(!!d.trigger(t, { priority: 100 }), `trigger('${t}') plays recorded clip (14:18 CST batch)`);
ok((pools['match-point'] || []).length === 2, 'match-point pool has 2 takes');
ok(!!d.trigger('fight'), 'recorded fight call still plays');

// Wiring at the real places.
ok(src('game/js/game.js').includes("announcer.trigger('final-round')"), 'game.js triggers final-round slot');
ok(src('game/js/game.js').includes("'FINAL ROUND'"), 'game.js banners FINAL ROUND');
ok(src('game/js/game.js').includes("announcer.trigger('match-point'"), 'game.js triggers match-point slot');
ok(src('game/js/main.js').includes("announcer.trigger('character-select')"), 'main.js triggers character-select slot');
ok(src('game/js/main.js').includes("announcer.trigger('stage-select')"), 'main.js triggers stage-select slot');
ok(src('game/js/menus.js').includes("announcer.trigger('versus')"), 'menus.js triggers versus slot on VS screen');
ok(!src('game/js/menus.js').includes('voice.announce('), 'menus.js no longer doubles announcer via voice.announce');
const modes = src('game/js/modes.js');
ok(modes.includes('_arcadeContinue()'), 'modes.js arcade CONTINUE? flow exists');
ok(modes.includes("'CONTINUE?'") && modes.includes('this._arcadeFight()'), 'continue retries the same ladder rung');
ok(modes.includes('_arcadeGameOver()') && modes.includes("'GAME OVER'"), 'game over after continue expires/give up');
ok(modes.includes("announcer.trigger('continue')") && modes.includes("announcer.trigger('continue-count'"),
  'continue + 10-count announcer clips wired in arcade');
ok(modes.includes("announcer.trigger('champion')") && modes.includes("announcer.trigger('game-over')"),
  'champion/game-over slots wired in mode-win screen');
ok(modes.includes('ARCADE_LADDER') && modes.includes('_arcadeNext()'), 'arcade ladder intact');

if (failures.length) { console.error('FAIL:\n' + failures.join('\n')); process.exit(1); }
console.log('match-flow-menus: all ok');
process.exit(0);

// Victory-music pageerror regression: jukebox wrapper must call bound pickTrack.
assert(!read('game/js/jukebox.js').includes('const prevPick = music.pickTrack;'), 'unbound pickTrack in jukebox wrapper');
