// TEMPORARY diagnostic probe (do not merge): re-run the 7 failing
// test files and print assertion lines.
import { spawnSync } from 'node:child_process';
const files = ['arm-frame-normalization.test.mjs','attack-anim.test.mjs','portraits.test.mjs','roster-rig-fixes.test.mjs','t7-moves-0x64.test.mjs','t7-moves.test.mjs','t7-stance.test.mjs'];
for (const f of files) {
  const r = spawnSync(process.execPath, ['test/' + f], { encoding: 'utf8', timeout: 180000, maxBuffer: 64 * 1024 * 1024 });
  console.log('PROBE2 ' + f + ' status=' + r.status);
  const lines = ((r.stdout || '') + '\n' + (r.stderr || '')).split('\n')
    .filter(l => /✖|AssertionError|actual|expected|FAIL|Error|assert|not ok|missing|Missing/.test(l) && !/failed to load/.test(l));
  console.log(lines.slice(0, 40).join('\n'));
  console.log('--- end ' + f + ' ---');
}
process.exit(1);
