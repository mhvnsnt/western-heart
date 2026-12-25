import assert from 'node:assert'; import fs from 'node:fs';
import {QUALITY_LOCK,validateQuality,lodForDistance,bakeGate} from '../js/quality-lock.js';
const d=JSON.parse(fs.readFileSync(new URL('../data/quality-lock-universal.json',import.meta.url)));
assert.equal(d.denominator,83); assert.equal(d.fighters.length,83);
assert.equal(d.summary.quality_lock_runtime,83);
assert.equal(d.summary.approved_bake_package,1);
assert.equal(d.summary.broken_fix_first_no_bake,31);
assert.equal(d.summary.unverified_audit_verdict_then_bake,49);
assert.equal(d.summary.verdict_then_bake,2);
assert.ok(d.fighters.every(f=>f.qualityLockRuntime));
assert.deepEqual(d.fighters.filter(f=>f.bakeAllowed).map(f=>f.id),['rin']);
assert.equal(bakeGate(d.fighters.find(f=>f.id==='rin')).bake,true);
assert.equal(bakeGate(d.fighters.find(f=>f.id==='zui')).bake,false);
// Rejected decimated proof must FAIL the gate (Rin 32180/4972983, Zui 28272/1992010)
assert.equal(validateQuality({id:'rin',srcTris:4972983,renderTris:32180,proof:true}).pass,false);
assert.equal(validateQuality({id:'zui',srcTris:1992010,renderTris:28272,proof:true}).pass,false);
assert.equal(validateQuality({id:'rin',srcTris:4972983,renderTris:4972983,textureMaxPx:4096}).pass,true);
assert.equal(lodForDistance(3),'LOD0_source_100pct');
console.log('quality-lock-universal PASS 83/83 lock, bake 1/83, broken fix-first 31/83');
