// — Muse Cape
import assert from 'node:assert/strict';
import {
  AUTOMATION_STAGES,
  COMMUNITY_CONVERSION_ROUTES,
  FIGHTINGENGINE_CONVERSION_TOOLS,
  assertConversionPlan,
  buildConversionPlan,
  summarizeConversionRoutes,
} from '../js/community-conversion-pipeline.js';

const summary = summarizeConversionRoutes();
assert.equal(summary.total, 13);
assert.deepEqual(summary.byAvailability, { 'tool-only': 5, held: 5, downloadable: 3 });
assert.equal(summary.automaticStages, 8);
assert.equal(summary.totalStages, 9);
assert.equal(AUTOMATION_STAGES[0].id, 'source-bytes');
assert.equal(AUTOMATION_STAGES[0].automatic, false);
assert.ok(FIGHTINGENGINE_CONVERSION_TOOLS.includes('Runtime/bin/retarget_bridge.exe'));
assert.ok(FIGHTINGENGINE_CONVERSION_TOOLS.includes('Runtime/engine/tools/prepare_blender_character_pack.pyc'));
assert.ok(FIGHTINGENGINE_CONVERSION_TOOLS.includes('Runtime/engine/tools/collect_stage.pyc'));
assert.ok(FIGHTINGENGINE_CONVERSION_TOOLS.includes('Runtime/bin/headless_match.exe'));

const pantera = buildConversionPlan({ routeId: 'tekken8', westernHeartHost: 'pantera', sourceName: 'King' });
assert.equal(assertConversionPlan(pantera), true);
assert.equal(pantera.readyToConvert, false);
assert.match(pantera.blocker, /readable owned PC install/);
assert.match(pantera.route.held, /meshes\/clips\/rigs\/arenas\/facial\/voice bytes 0/);
assert.equal(pantera.law.genericFallbackMove, 'banned');
assert.equal(pantera.law.missingSourceByte, 'UNMAPPED-explicit');

const tekken7 = buildConversionPlan({ routeId: 'tekken7', westernHeartHost: 'pantera', sourceName: 'King' });
assert.equal(tekken7.readyToConvert, true);

for (const route of COMMUNITY_CONVERSION_ROUTES) {
  assert.ok(route.extractors.length > 0, `${route.id} extractor missing`);
  assert.ok(route.converts.length > 0, `${route.id} converts missing`);
  assert.ok(route.blocker.length > 0, `${route.id} blocker missing`);
}

assert.throws(
  () => buildConversionPlan({ routeId: 'nope', westernHeartHost: 'pantera', sourceName: 'King' }),
  /unknown routeId/,
);

console.log(`community-conversion-pipeline PASS routes=${summary.total} automatic=${summary.automaticStages}/${summary.totalStages} feTools=${summary.fightingEngineTools}`);
