// gen-pipeline.test.mjs — node --test gen-pipeline.test.mjs
// — Muse Cape
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  ANATOMY_TOGGLES,
  MODES,
  PIPELINE_CATALOG,
  STAGES,
  TEKKEN_SLOTS,
  advanceStage,
  coverage,
  createCreation,
  isStatueAnatomy,
  setStageOption,
  toCustomizationJson,
  toRosterRecord,
  validateCreation,
} from './gen-pipeline.js';

test('three modes, eight stages in spine order', () => {
  assert.deepEqual(MODES, ['ai', 'statue', 'classic']);
  assert.deepEqual(STAGES, [
    'input',
    'generate',
    'texture',
    'rig',
    'anatomy',
    'customize',
    'validate',
    'export',
  ]);
  for (const mode of MODES) {
    const state = createCreation(mode);
    assert.equal(state.mode, mode);
    assert.equal(state.stage, 'input');
  }
});

test('mode aliases resolve; unknown mode/stage/option throw', () => {
  assert.equal(createCreation('ai-generation').mode, 'ai');
  assert.equal(createCreation('import-glb').mode, 'statue');
  assert.equal(createCreation('classic-caw').mode, 'classic');
  assert.throws(() => createCreation('photogrammetry'), /Unknown creation mode/);

  const state = createCreation('ai');
  assert.throws(() => setStageOption(state, 'sculpt', 'x', 1), /Unknown pipeline stage/);
  assert.throws(() => setStageOption(state, 'generate', 'generatr', 'tripo'), /Unknown generate option/);
  assert.throws(() => setStageOption(state, 'generate', 'generator', 'midjourney'), /Unknown generator/);
  assert.throws(() => setStageOption(state, 'rig', 'rigger', 'magic'), /Unknown rigger/);
  assert.throws(() => setStageOption(state, 'customize', 'source', 'sims'), /Unknown classic source/);
  assert.throws(() => setStageOption(state, 'anatomy', 'eyes', 'yes'), /must be a boolean/);
});

test('catalog: generators/riggers carry cost + held status, external = spec', () => {
  const byId = Object.fromEntries(PIPELINE_CATALOG.generators.map((g) => [g.id, g]));
  assert.equal(byId['hunyuan3d-hy3dlab-hf'].cost, 'free');
  assert.equal(byId.trellis.cost, 'free');
  assert.equal(byId.tripo.cost, 'freemium');
  for (const generator of PIPELINE_CATALOG.generators) {
    assert.equal(generator.held, false, `${generator.id} must not claim held`);
    assert.equal(generator.wired, false, `${generator.id} must not claim wired`);
  }

  const riggers = Object.fromEntries(PIPELINE_CATALOG.riggers.map((r) => [r.id, r]));
  for (const id of ['tripo-auto-rig', 'unirig', 'mixamo', 'segment-weight-baseline', 'manual']) {
    assert.ok(riggers[id], `missing rigger ${id}`);
    assert.ok(['free', 'freemium', 'paid'].includes(riggers[id].cost));
  }
  assert.equal(riggers.unirig.cost, 'free');
  assert.equal(riggers.mixamo.cost, 'free');
  assert.equal(riggers['segment-weight-baseline'].wired, false);

  const texture = Object.fromEntries(PIPELINE_CATALOG.textureMethods.map((t) => [t.id, t]));
  assert.ok(texture['texture-paint'], 'texture paint step must be in the catalog');
});

test('catalog: classic sources carry the repo denominators exactly', () => {
  const byId = Object.fromEntries(PIPELINE_CATALOG.classicSources.map((s) => [s.id, s]));
  assert.deepEqual(byId['no-mercy'].counts, { bodyParts: 220, attire: 2431, faces: 118 });
  assert.deepEqual(byId['wrestlemania-xix'].counts, { meshes: 1200 });
  assert.deepEqual(byId['def-jam'].counts, { indexed: 22360, glbGeometryPending: 1218 });
  assert.equal(byId['def-jam'].geometryHeld, false, 'indexed is not geometry-held');
  for (const id of ['tekken-6', 'tekken-7', 'tekken-8']) {
    assert.equal(byId[id].counts.spineSlots, 16);
  }
  assert.equal(TEKKEN_SLOTS.length, 16);
  assert.equal(PIPELINE_CATALOG.tekkenSlots.length, 16);
  assert.ok(byId['wwe-2k'], 'WWE 2K source present');
  assert.equal(byId['wwe-2k'].counts, null, 'no invented WWE 2K count');
});

test('catalog: anatomy lists all 8 toggles with OFF meaning', () => {
  assert.deepEqual(
    PIPELINE_CATALOG.anatomy.map((a) => a.id),
    [...ANATOMY_TOGGLES],
  );
  assert.equal(ANATOMY_TOGGLES.length, 8);
  for (const entry of PIPELINE_CATALOG.anatomy) {
    assert.ok(entry.offMeaning.length > 0);
  }
});

test('fresh AI creation: honest denominators, nothing done yet', () => {
  const report = coverage(createCreation('ai'));
  assert.deepEqual(
    Object.fromEntries(Object.entries(report.stages).map(([k, v]) => [k, `${v.done}/${v.total}`])),
    {
      input: '0/3',
      generate: '0/3',
      texture: '0/3',
      rig: '0/3',
      anatomy: '0/9',
      customize: '0/5',
      validate: '0/6',
      export: '1/2', // format preset, record not generated
    },
  );
  assert.equal(report.overall.done, 1);
  assert.equal(report.overall.total, 34);
  assert.equal(report.complete, false);
  assert.equal(report.exported, false);
});

test('statue/classic: non-applicable stages are 0/0 and leave the denominator', () => {
  const statue = coverage(createCreation('statue'));
  assert.equal(statue.stages.generate.applicable, false);
  assert.equal(statue.stages.generate.total, 0);
  assert.equal(statue.stages.generate.ratio, null);
  assert.equal(statue.stages.texture.required, false);
  // input kind preset (glb) + rig method/rigger preset (manual)
  assert.equal(statue.stages.input.done, 1);
  assert.equal(statue.stages.rig.done, 1);

  const classic = coverage(createCreation('classic'));
  assert.equal(classic.stages.generate.applicable, false);
  assert.equal(classic.stages.texture.applicable, false);
  assert.equal(classic.overall.total, 3 + 3 + 9 + 5 + 6 + 2);
});

test('statue anatomy: reviewed all-OFF is complete at 1/9, still a statue', () => {
  const state = createCreation('statue', { name: 'Bronze Figure' });
  setStageOption(state, 'anatomy', { reviewed: true });
  const report = coverage(state);
  assert.equal(report.stages.anatomy.done, 1);
  assert.equal(report.stages.anatomy.total, 9);
  assert.equal(report.stages.anatomy.complete, true);
  assert.equal(isStatueAnatomy(state), true);

  setStageOption(state, 'anatomy', 'eyes', true);
  assert.equal(coverage(state).stages.anatomy.done, 2);
  assert.equal(isStatueAnatomy(state), false);
});

test('anatomy kebab aliases map to camel toggles', () => {
  const state = createCreation('ai');
  setStageOption(state, 'anatomy', { 'mouth-aperture': true, 'teeth-upper': true, reviewed: true });
  assert.equal(state.anatomy.mouthAperture, true);
  assert.equal(state.anatomy.teethUpper, true);
  assert.equal(coverage(state).stages.anatomy.done, 3);
});

test('full AI flow validates and exports a roster record', () => {
  const state = createCreation('ai', { name: 'Generated Fighter' });
  setStageOption(state, 'input', { kind: 'image', imageRef: 'refs/fighter.png' });
  setStageOption(state, 'generate', { generator: 'hunyuan3d-hy3dlab-hf', status: 'done', meshRef: 'meshes/fighter.glb' });
  setStageOption(state, 'texture', { method: 'texture-paint', status: 'done', textureRef: 'textures/fighter.png' });
  setStageOption(state, 'rig', { method: 'auto', rigger: 'unirig', status: 'done', skeletonRef: 'rigs/fighter.json', boneCount: 65 });
  setStageOption(state, 'anatomy', {
    reviewed: true,
    mouthAperture: true,
    oralCavity: true,
    teethUpper: true,
    teethLower: true,
    tongue: true,
    eyes: true,
    morphs: true,
    // organs stays OFF
  });
  setStageOption(state, 'customize', {
    source: 'tekken-8',
    profile: { hometown: 'Parts Unknown' },
    appearance: { heightClass: 'heavyweight' },
    attire: { slots: { hair: 'mohawk-01', upperBody: 'jacket-02' } },
    movesetRef: 'movesets/generated-fighter',
  });

  const report = coverage(state);
  assert.equal(report.stages.anatomy.done, 8); // reviewed + 7 on, organs off
  assert.equal(report.stages.validate.done, 6);
  assert.equal(report.complete, true);
  assert.equal(validateCreation(state).passed, true);

  const record = toRosterRecord(state);
  assert.equal(record.schema, 'western-heart.roster-record');
  assert.equal(record.name, 'Generated Fighter');
  assert.equal(record.mode, 'ai');
  assert.equal(record.profile.hometown, 'Parts Unknown');
  assert.equal(record.appearance.anatomy.organs, false);
  assert.equal(record.appearance.statue, false);
  assert.equal(record.attire.slots.hair, 'mohawk-01');
  assert.deepEqual(record.moveset, { assigned: true, ref: 'movesets/generated-fighter' });
  assert.equal(record.mesh.generator, 'hunyuan3d-hy3dlab-hf');
  assert.equal(record.rig.rigger, 'unirig');
  assert.equal(record.validation.passed, true);
  assert.equal(record.creation.coverage.stages.export.done, 2);
  assert.equal(coverage(state).exported, true);
});

test('statue flow: import GLB, rig yourself, texture skipped, gate passes', () => {
  const state = createCreation('statue', { name: 'Marble Champion' });
  setStageOption(state, 'input', 'glbRef', 'imports/marble.glb');
  setStageOption(state, 'texture', { method: 'none', status: 'skipped' });
  setStageOption(state, 'rig', { status: 'done', skeletonRef: 'rigs/marble.json' });
  setStageOption(state, 'anatomy', { reviewed: true }); // all OFF = statue
  setStageOption(state, 'customize', {
    sourceReviewed: true,
    appearanceReviewed: true,
    attireReviewed: true,
    movesetReviewed: true,
  });

  const report = coverage(state);
  assert.equal(report.stages.texture.done, 3);
  assert.equal(report.complete, true);
  assert.equal(validateCreation(state).passed, true);

  const record = toRosterRecord(state);
  assert.equal(record.appearance.statue, true);
  assert.equal(record.mesh.ref, 'imports/marble.glb');
  assert.equal(record.mesh.generator, null);
  assert.equal(record.rig.rigger, 'manual');
  assert.deepEqual(record.moveset, { assigned: false, ref: null });
});

test('classic flow: source satisfies preset rig; Def Jam parts selectable', () => {
  const state = createCreation('classic', { name: 'Classic Brawler' });
  setStageOption(state, 'customize', {
    source: 'def-jam',
    profile: { style: 'brawler' },
    appearance: { build: 'stocky' },
    attire: { slots: { upperBody: 'defjam-tee-01' } },
    parts: { head: 'defjam-head-01' },
    moveset: { ref: 'movesets/brawler', base: 'def-jam' },
  });

  const report = coverage(state);
  assert.equal(report.stages.input.done, 3); // name + kind + source as payload
  assert.equal(report.stages.rig.done, 3); // preset skeleton via source
  assert.equal(report.stages.customize.done, 5);
  assert.equal(report.complete, false); // anatomy not reviewed yet

  setStageOption(state, 'anatomy', { reviewed: true, eyes: true, mouthAperture: true });
  assert.equal(coverage(state).complete, true);
  assert.equal(validateCreation(state).passed, true);

  const record = toRosterRecord(state);
  assert.equal(record.attire.source, 'def-jam');
  assert.equal(record.attire.parts.head, 'defjam-head-01');
  assert.equal(record.moveset.assigned, true);
  assert.equal(record.moveset.base, 'def-jam');
});

test('validate gate names exactly what is missing', () => {
  const state = createCreation('ai');
  const result = validateCreation(state);
  assert.equal(result.passed, false);
  assert.deepEqual(result.missing.sort(), [
    'anatomyReviewed',
    'customizeComplete',
    'inputComplete',
    'meshOrPresetPresent',
    'rigOrStatic',
    'textureOk',
  ]);
  assert.equal(state.validate.passed, false);
});

test('advanceStage gates on completeness and skips non-applicable stages', () => {
  const ai = createCreation('ai', { name: 'Walker' });
  assert.throws(() => advanceStage(ai), /Stage "input" is incomplete/);
  setStageOption(ai, 'input', { kind: 'text', prompt: 'a masked luchador' });
  advanceStage(ai);
  assert.equal(ai.stage, 'generate');
  advanceStage(ai, { force: true });
  assert.equal(ai.stage, 'texture');

  const statue = createCreation('statue', { name: 'Still' });
  setStageOption(statue, 'input', 'glbRef', 'imports/still.glb');
  advanceStage(statue);
  assert.equal(statue.stage, 'texture', 'generate is skipped in statue mode');
});

test('customize objects merge instead of clobbering', () => {
  const state = createCreation('classic', { name: 'Merger' });
  setStageOption(state, 'customize', 'profile', { hometown: 'A' });
  setStageOption(state, 'customize', 'profile', { weightClass: 'cruiserweight' });
  setStageOption(state, 'customize', 'attire', { slots: { hair: 'h1' } });
  setStageOption(state, 'customize', 'attire', { slots: { feet: 'f1' } });
  assert.deepEqual(state.customize.profile, { hometown: 'A', weightClass: 'cruiserweight' });
  assert.deepEqual(state.customize.attire.slots, { hair: 'h1', feet: 'f1' });
});

test('toCustomizationJson hands off exactly the four customization keys', () => {
  const state = createCreation('classic', { name: 'Handoff' });
  setStageOption(state, 'customize', {
    source: 'no-mercy',
    profile: { style: 'technical' },
    appearance: { build: 'lean' },
    attire: { slots: { upperBody: 'nm-attire-01' } },
    movesetRef: 'movesets/handoff',
  });
  const json = toCustomizationJson(state);
  assert.deepEqual(Object.keys(json).sort(), ['appearance', 'attire', 'moveset', 'profile']);
  assert.equal(json.profile.name, 'Handoff');
  assert.equal(json.attire.source, 'no-mercy');
  assert.equal(json.moveset.ref, 'movesets/handoff');
});

test('ids are deterministic per creation and overridable', () => {
  const a = createCreation('ai');
  const b = createCreation('ai');
  assert.notEqual(a.id, b.id);
  assert.match(a.id, /^creation-ai-\d+$/);
  assert.equal(createCreation('statue', { id: 'my-statue' }).id, 'my-statue');
});
