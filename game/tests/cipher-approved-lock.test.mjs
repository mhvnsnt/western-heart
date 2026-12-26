import assert from 'node:assert';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
// Cipher owner-approved fixed lock (2026-12-26): FAIL on any byte drift.
const reg = JSON.parse(readFileSync(new URL('../data/cipher-approved-lock-20261226.json', import.meta.url), 'utf8'));
assert.equal(reg.status, 'OWNER-APPROVED-FIXED-LOCKED');
const sha = p => createHash('sha256').update(readFileSync(new URL(p, import.meta.url))).digest('hex');
assert.equal(sha('../../' + reg.model.path), reg.model.sha256, 'Cipher approved model hash drift');
assert.equal(sha('../../' + reg.card.path), reg.card.sha256, 'Cipher approved card hash drift');
assert.equal(reg.headWeightsMaxDiff, 0);
for (const p of reg.proof) assert.ok(existsSync(new URL('../../' + p, import.meta.url)), 'missing proof ' + p);
console.log('cipher-approved-lock PASS status=OWNER-APPROVED-FIXED-LOCKED');
