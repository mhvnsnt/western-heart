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
  ok(man.toRecord.some(s => s.trigger === t && !s.file && (s.status === 'not-yet-recorded' || s.status === 'recorded-owner-confirmed-clip-not-located')),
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
ok(modes.includes('_arcadeContinue('), 'modes.js arcade CONTINUE? flow exists');
ok(modes.includes("'CONTINUE?'") && modes.includes('this._arcadeFight()'), 'continue retries the same ladder rung');
ok(modes.includes('_continueTick') && modes.includes('COUNT_SEC'), 'continue countdown visible + ticking');
ok(modes.includes('_arcadeGameOver()') && modes.includes("'GAME OVER'"), 'game over after continue expires/give up');
ok(modes.includes("announcer.trigger('continue')") && modes.includes("announcer.trigger('continue-count'"),
  'continue + 10-count announcer clips wired in arcade');
ok(modes.includes("announcer.trigger('champion')") && modes.includes("announcer.trigger('game-over')"),
  'champion/game-over slots wired in mode-win screen');
ok(modes.includes('ARCADE_LADDER') && modes.includes('_arcadeNext()'), 'arcade ladder intact');

// ---- Lane B (2026-12-21): DRAW result, silent-slot pickup, rematch load ----
// Draw: tied match is 'draw' end to end, never YOU LOSE.
ok(src('game/js/game.js').includes("const result = this.wins.p1 === this.wins.p2 ? 'draw'"),
  'game.js tied wins produce draw result');
ok(src('game/js/game.js').includes('this.onMatchEnd(playerWon, result)'),
  'game.js passes result to onMatchEnd');
ok(src('game/js/main.js').includes("draw ? 'DRAW'"), 'main.js result screen reads DRAW');
ok(src('game/js/main.js').includes("announcer.trigger('draw')"),
  'main.js plays recorded draw announcer clip');
ok((pools['draw'] || []).length >= 1, 'draw announcer clip is recorded (not a silent slot)');
ok(modes.includes("wl.d = (wl.d || 0) + 1"), 'versus draw counts as draw, not loss');
ok(modes.includes('_arcadeContinue(result === \'draw\')'),
  'arcade draw offers CONTINUE at same rung');
ok(src('game/js/ui-wh-bridge.js').includes("draw ? 'DRAW'"), 'wh-ui bridge reads DRAW');

// Silent-slot pickup: when the owner records a slot (clip + pool entry
// land in the manifest), the SAME trigger plays it — no code change,
// no TTS. Simulated in memory only; nothing fake lands in the repo.
{
  const man2 = JSON.parse(JSON.stringify(man));
  man2.clips.push({ id: 'owner-final-round-test', trigger: 'final-round',
    file: 'assets/voices/announcer/final-round.wav', durationSec: 1 });
  man2.pools['final-round'] = ['owner-final-round-test'];
  const playedClips = [];
  const d2 = new AnnouncerDirector({ play: (c) => playedClips.push(c.id), stop: () => {}, now: () => 0, random: () => 0.5 });
  d2.setManifest(man2);
  const clip = d2.trigger('final-round');
  ok(!!clip && clip.id === 'owner-final-round-test', 'recorded final-round slot is picked up and plays');
  ok(playedClips.join() === 'owner-final-round-test', 'pickup plays the owner clip file');
  ok(d2.trigger('champion') === null, 'still-unrecorded slots stay silent after pickup');
}

// Rematch load: moveset tables memoized + concurrent with models.
ok(src('game/js/fighter.js').includes('let _realMovesetsP = null;'),
  'loadRealMovesets memoized (no per-rematch refetch)');
ok(src('game/js/movesets.js').includes('let _fighterMovesetsP = null;'),
  'loadFighterMovesets memoized (no per-rematch refetch)');
const main = src('game/js/main.js');
ok(main.includes('const movesetsP = Promise.all([loadRealMovesets(), MS.loadFighterMovesets()])'),
  'moveset tables load concurrently, not serially before models');
ok(main.includes('await Promise.all([dataP, movesetsP]);'),
  'fight still waits for tables+data before building fighters');
ok(main.includes('window.__whLoadTimings'), 'load phase timings exposed for profiling');

if (failures.length) { console.error('FAIL:\n' + failures.join('\n')); process.exit(1); }
console.log('match-flow-menus: all ok');
process.exit(0);

// Victory-music pageerror regression: jukebox wrapper must call bound pickTrack.
assert(!read('game/js/jukebox.js').includes('const prevPick = music.pickTrack;'), 'unbound pickTrack in jukebox wrapper');
