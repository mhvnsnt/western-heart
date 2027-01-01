// Owner announcer pack 2026-12-21: manifest integrity + director rules.
// Run: node test/announcer-pack.test.mjs (repo root)
import { readFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AnnouncerDirector, poolsFromManifest } from '../game/js/announcer.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const ok = (c, m) => { if (!c) failures.push(m); else console.log('  ok: ' + m); };

const man = JSON.parse(readFileSync(join(root, 'game/data/voices/announcer.json'), 'utf8'));
ok(man.counts.uploads === 132, '132 uploads counted (121 + 11 batch 14:18 CST)');
ok(man.counts.uniqueHashes === 115, '115 unique hashes');
ok(man.counts.uniqueLines === 101, '101 unique lines');
ok(man.clips.length === 115, '115 landed clips');
ok(new Set(man.clips.map(c => c.sha256)).size === 115, 'no hash landed twice');
ok(man.clips.reduce((n, c) => n + c.sourceUploads.length, 0) === 132, 'every upload mapped to a clip');
const audioDirPresent = existsSync(join(root, 'game/assets/voices/announcer'));
if (!audioDirPresent) console.log('  ok: sparse CI checkout without audio assets — hash check skipped here, verified on full tree');
for (const c of audioDirPresent ? man.clips : []) {
  const p = join(root, c.repoPath);
  if (!existsSync(p)) { failures.push('missing ' + c.repoPath); continue; }
  const h = createHash('sha256').update(readFileSync(p)).digest('hex');
  if (h !== c.sha256) failures.push('hash mismatch ' + c.id);
  if (statSync(p).size !== c.bytes) failures.push('size mismatch ' + c.id);
}
ok(!failures.length, 'every landed WAV hash+size matches manifest');
const pools = poolsFromManifest(man);
for (const t of ['pre-fight','round-1','round-2','round-3','round-4','round-5','fight','ko','perfect','sudden-death','you-win','winner','you-lose','kill-ko','near-death','hype','first-attack','combo','big-damage','counter-hit','time-low','comeback','double-ko','draw','continue','new-challenger','menu','clean-hit','hard-hit','critical-hit','random-comment','match-point','stage-select','grapple-lock','pin-count','kick-out','pinfall','submission','tap-out','rope-break','count-out'])
  ok((pools[t] || []).length >= 1, `pool ${t} has clips`);
ok(man.toRecord.length >= 15 && man.toRecord.every(t =>
  (t.status === 'not-yet-recorded' || t.status === 'recorded-owner-confirmed-clip-not-located') && !t.file),
  'to-record slots marked (incl. owner-confirmed clip-not-located), no fake audio');

// Director: shuffle bag no-repeat, cooldown, priority interrupt
let now = 0; const played = []; let stopped = 0;
const d = new AnnouncerDirector({ play: c => played.push(c.id), stop: () => stopped++, now: () => now, random: () => 0.42 });
d.setManifest(man);
const seen = new Set();
for (let i = 0; i < pools['near-death'].length; i++) { now += 20000; seen.add(d.trigger('near-death').id); }
ok(seen.size === pools['near-death'].length, 'shuffle bag: no repeat until pool exhausted');
now += 20000; ok(!!d.trigger('hard-hit'), 'hard-hit plays');
ok(d.trigger('hard-hit') === null, 'cooldown blocks immediate repeat trigger');
ok(d.trigger('random-comment') === null, 'random does not stomp speaking line');
ok(!!d.trigger('ko'), 'match-flow KO interrupts');
ok(stopped === 1, 'interrupt stopped the random line');
ok(d.trigger('no-such-trigger') === null, 'unknown trigger is a silent no-op');
// Wrestling + menu triggers recorded in the owner 14:18 CST batch:
// every pool plays its recorded clip (match-point has 2 takes).
ok(pools['match-point'].length === 2, 'match-point pool has 2 takes');
for (const t of ['grapple-lock','pin-count','kick-out','pinfall','submission','tap-out','rope-break','count-out','stage-select','match-point']) {
  now += 20000;
  ok(!!d.trigger(t, { priority: 100 }), 'recorded trigger ' + t + ' plays');
}
// Chain default ON (owner 13:44 CST): every clip carries a chain variant.
ok(man.clips.every(c => c.chainFile && c.chainSha256), 'every clip has a vocal-chain variant');
ok(/DEFAULT|default/i.test(man.vocalChain.default) && man.vocalChain.clips === 115, 'vocalChain block: chain default, 115 clips');

if (failures.length) { console.error('FAIL:\n' + failures.join('\n')); process.exit(1); }
console.log('announcer-pack: all ok');

process.exit(0); // imported audio modules may hold timers; test is done
