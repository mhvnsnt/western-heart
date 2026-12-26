import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const reg = JSON.parse(readFileSync(new URL('../data/cards42-models-20261226.json', import.meta.url)));
const sha = (path) => createHash('sha256').update(readFileSync(new URL(path, import.meta.url))).digest('hex');

assert.equal(reg.rows.length, 42);
assert.equal(new Set(reg.rows.map((r) => r.id)).size, 42);
assert.ok(!reg.rows.some((r) => r.id === 'dio'));
assert.equal(reg.summary.sliceModelPerfect, 1);
assert.equal(reg.summary.cardKeepExact, 3);
assert.equal(reg.summary.cardRecaptureVerdictOwed, 38);
assert.equal(Object.values(reg.summary.modelCounts).reduce((a, b) => a + b, 0), 42);
assert.equal(reg.rows.find((r) => r.id === 'slice').modelStatus, 'owner-approved-perfect-locked');
assert.equal(reg.rows.find((r) => r.id === 'bf-cipher').keep, 'Cipher stretched mouth');
assert.equal(sha('../assets/portraits/slice.png'), reg.sliceCard.newSha256);
assert.equal(sha('../assets/portraits/slice-alt-old-broken.png'), reg.sliceCard.oldSha256);
assert.equal(sha('../assets/portraits/bf-cipher-alt-owner-keep.png'), reg.cipherKeep.cardSha256);
console.log('cards42-models PASS denominator=42 slice=perfect-locked keep=3 recapture=38');
