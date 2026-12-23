// TEMPORARY diagnostic probe (do not merge): run every test file as a
// child process and report ALL failures in one CI run, because the
// workflow loop stops at the first failure (set -e) and hides the rest.
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
const files = readdirSync('test').filter(f => f.endsWith('.test.mjs') && !f.startsWith('aaa-')).sort();
const failed = [];
for (const f of files) {
  const r = spawnSync(process.execPath, ['test/' + f], { encoding: 'utf8', timeout: 180000, maxBuffer: 64 * 1024 * 1024 });
  const ok = r.status === 0;
  console.log((ok ? 'PROBE-PASS ' : 'PROBE-FAIL ') + f + ' status=' + r.status);
  if (!ok) {
    failed.push(f);
    const tail = ((r.stdout || '') + '\n' + (r.stderr || '')).split('\n').slice(-25).join('\n');
    console.log('--- tail ' + f + ' ---\n' + tail + '\n--- end ' + f + ' ---');
  }
}
console.log('PROBE SUMMARY: ' + (files.length - failed.length) + '/' + files.length + ' pass; failed: ' + failed.join(', '));
process.exit(failed.length ? 1 : 0);
