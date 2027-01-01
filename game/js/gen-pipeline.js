// gen-pipeline.js — Western Heart character-creation generation pipeline.
//
// Pure JS, no dependencies, ESM. Runs in the browser (game/js) and under
// `node --test`. This module is the state machine + catalog + coverage +
// roster-record export shape ONLY: it does not call any generator/rigger
// API, import GLBs, or touch the DOM. External steps (Hunyuan3D/Tripo/
// TRELLIS generation, texture paint, auto-rig) are represented as catalog
// entries and stage options that a UI/worker lane fills in with refs.
//
// Three creation modes, one stage spine:
//   A) "ai"      — image/text -> generated mesh -> texture paint -> rig
//   B) "statue"  — import a GLB, rig it yourself (anatomy all OFF = statue)
//   C) "classic" — classic CAW parts/slots (WWE 2K / No Mercy / WMXIX /
//                  Def Jam parts, Tekken 6/7/8 slots)
//
// Stages: input -> generate -> texture -> rig -> anatomy -> customize
//         -> validate -> export
//
// Honesty rules baked in:
//   - coverage() reports exact done/total denominators per stage; a stage
//     that does not apply to the mode reports 0/0 and is excluded from the
//     overall denominator instead of being silently counted as done.
//   - Anatomy coverage counts ENABLED toggles out of 8 (+1 reviewed item).
//     A reviewed all-OFF statue is stage-complete at 1/9 — complete is a
//     separate flag from the enabled count, never conflated.
//   - Catalog `held`/`wired` flags say what this lane actually has: the
//     classic-CAW counts are the repo's indexed/documented numbers; every
//     external generator/rigger is spec (held:false, wired:false) until a
//     lane actually integrates it.
//
// — Muse Cape

export const MODES = Object.freeze(['ai', 'statue', 'classic']);

export const STAGES = Object.freeze([
  'input',
  'generate',
  'texture',
  'rig',
  'anatomy',
  'customize',
  'validate',
  'export',
]);

const MODE_ALIASES = Object.freeze({
  ai: 'ai',
  'ai-generation': 'ai',
  generate: 'ai',
  generated: 'ai',
  statue: 'statue',
  'import-glb': 'statue',
  import: 'statue',
  glb: 'statue',
  classic: 'classic',
  'classic-caw': 'classic',
  caw: 'classic',
});

const STAGE_ALIASES = Object.freeze({
  input: 'input',
  generate: 'generate',
  generation: 'generate',
  texture: 'texture',
  paint: 'texture',
  rig: 'rig',
  rigging: 'rig',
  anatomy: 'anatomy',
  'anatomy-toggles': 'anatomy',
  customize: 'customize',
  'customize-classic': 'customize',
  classic: 'customize',
  validate: 'validate',
  'validate-gate': 'validate',
  gate: 'validate',
  export: 'export',
  'export-roster': 'export',
});

export const STATUSES = Object.freeze([
  'pending',
  'in-progress',
  'done',
  'skipped',
  'failed',
]);

// The 8 anatomy toggles. Every one can be OFF; all OFF (reviewed) is a
// statue — a solid figure with no aperture, cavity, teeth, tongue, eyes,
// organs, or morph targets.
export const ANATOMY_TOGGLES = Object.freeze([
  'mouthAperture',
  'oralCavity',
  'teethUpper',
  'teethLower',
  'tongue',
  'eyes',
  'organs',
  'morphs',
]);

const ANATOMY_ALIASES = Object.freeze({
  'mouth-aperture': 'mouthAperture',
  mouth_aperture: 'mouthAperture',
  'oral-cavity': 'oralCavity',
  oral_cavity: 'oralCavity',
  'teeth-upper': 'teethUpper',
  teeth_upper: 'teethUpper',
  upperTeeth: 'teethUpper',
  'teeth-lower': 'teethLower',
  teeth_lower: 'teethLower',
  lowerTeeth: 'teethLower',
  tongue: 'tongue',
  eyes: 'eyes',
  organs: 'organs',
  morphs: 'morphs',
  morphTargets: 'morphs',
});

// Tekken-style 16-slot customization spine (this module's slot vocabulary
// for the customize stage; per-game slot data lives in the repo docs).
export const TEKKEN_SLOTS = Object.freeze([
  'hair',
  'face',
  'makeupPaint',
  'headwear',
  'eyewear',
  'neck',
  'upperBody',
  'lowerBody',
  'feet',
  'gloves',
  'wrist',
  'waist',
  'back',
  'fullBody',
  'prop',
  'effect',
]);

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const key of Object.keys(value)) deepFreeze(value[key]);
    Object.freeze(value);
  }
  return value;
}

// ---------------------------------------------------------------------------
// Catalog. cost: 'free' | 'freemium' | 'paid'.
// held: the repo holds the data/assets (indexed/documented counts).
// wired: this module (or the creation suite) actually executes it.
// External generators/riggers are spec until a lane integrates them —
// held:false, wired:false, heldStatus:'spec-external'.
// ---------------------------------------------------------------------------
export const PIPELINE_CATALOG = deepFreeze({
  modes: [
    {
      id: 'ai',
      name: 'AI generation',
      summary: 'Image/text prompt -> generated mesh -> texture paint -> rig -> anatomy -> classic customize.',
      stages: ['input', 'generate', 'texture', 'rig', 'anatomy', 'customize', 'validate', 'export'],
    },
    {
      id: 'statue',
      name: 'Statue mode',
      summary: 'Import a GLB and rig it yourself; anatomy toggles default OFF (solid statue).',
      stages: ['input', 'texture', 'rig', 'anatomy', 'customize', 'validate', 'export'],
    },
    {
      id: 'classic',
      name: 'Classic CAW',
      summary: 'Build from classic parts/slots: WWE 2K / No Mercy / WMXIX / Def Jam parts, Tekken 6/7/8 slots.',
      stages: ['input', 'rig', 'anatomy', 'customize', 'validate', 'export'],
    },
  ],
  stages: [...STAGES],
  generators: [
    {
      id: 'hunyuan3d-hy3dlab-hf',
      name: 'Hunyuan3D (hy3dlab free mirror on Hugging Face)',
      kind: 'image/text-to-3d',
      cost: 'free',
      held: false,
      heldStatus: 'spec-external',
      wired: false,
      notes: 'Free mirror route; no API call is made by this module.',
    },
    {
      id: 'tripo',
      name: 'Tripo',
      kind: 'image/text-to-3d',
      cost: 'freemium',
      held: false,
      heldStatus: 'spec-external',
      wired: false,
      notes: 'Also offers texture + auto-rig steps (see textureMethods/riggers).',
    },
    {
      id: 'trellis',
      name: 'TRELLIS',
      kind: 'image-to-3d',
      cost: 'free',
      held: false,
      heldStatus: 'spec-external',
      wired: false,
      notes: 'Open model; needs a GPU host lane before it is wired.',
    },
  ],
  textureMethods: [
    {
      id: 'texture-paint',
      name: 'Texture paint step (generated PBR paint over the mesh)',
      kind: 'paint',
      cost: 'free',
      held: false,
      heldStatus: 'spec-external',
      wired: false,
      notes: 'The dedicated paint pass after generation; provider chosen per generator.',
    },
    {
      id: 'hunyuan-texture-paint',
      name: 'Hunyuan3D texture paint (hy3dlab mirror)',
      kind: 'paint',
      cost: 'free',
      held: false,
      heldStatus: 'spec-external',
      wired: false,
      notes: 'Pairs with hunyuan3d-hy3dlab-hf generation.',
    },
    {
      id: 'tripo-texture',
      name: 'Tripo texture',
      kind: 'paint',
      cost: 'freemium',
      held: false,
      heldStatus: 'spec-external',
      wired: false,
      notes: 'Pairs with tripo generation.',
    },
    {
      id: 'manual-pbr',
      name: 'Manual PBR paint (artist-supplied textures)',
      kind: 'manual',
      cost: 'free',
      held: false,
      heldStatus: 'spec',
      wired: false,
      notes: 'Statue mode: bring your own texture set for the imported GLB.',
    },
    {
      id: 'classic-attire-texture',
      name: 'Classic attire textures (from CAW part data)',
      kind: 'classic',
      cost: 'free',
      held: true,
      heldStatus: 'indexed',
      wired: false,
      notes: 'Textures ride with classic parts; counted under customize, not texture stage.',
    },
    {
      id: 'none',
      name: 'No texture (untextured / vertex colour only)',
      kind: 'none',
      cost: 'free',
      held: true,
      heldStatus: 'spec',
      wired: true,
      notes: 'Explicit skip; counts as a reviewed texture decision.',
    },
  ],
  riggers: [
    {
      id: 'tripo-auto-rig',
      name: 'Tripo auto-rig',
      kind: 'auto',
      cost: 'freemium',
      held: false,
      heldStatus: 'spec-external',
      wired: false,
      notes: 'Auto skeleton + weights from the generated/imported mesh.',
    },
    {
      id: 'unirig',
      name: 'UniRig',
      kind: 'auto',
      cost: 'free',
      held: false,
      heldStatus: 'spec-external',
      wired: false,
      notes: 'Open auto-rigging model; needs a host lane before it is wired.',
    },
    {
      id: 'mixamo',
      name: 'Mixamo auto-rigger',
      kind: 'auto',
      cost: 'free',
      held: false,
      heldStatus: 'spec-external',
      wired: false,
      notes: 'Upload mesh, get rigged character back; account flow is external.',
    },
    {
      id: 'segment-weight-baseline',
      name: 'Segment-weight baseline (local)',
      kind: 'auto',
      cost: 'free',
      held: false,
      heldStatus: 'spec',
      wired: false,
      notes: 'Planned in-repo baseline: segment the mesh, assign weights by segment. Not implemented in this module.',
    },
    {
      id: 'manual',
      name: 'Manual rig (rig it yourself)',
      kind: 'manual',
      cost: 'free',
      held: true,
      heldStatus: 'spec',
      wired: true,
      notes: 'Statue mode default: artist rigs the imported GLB; this module records the result ref.',
    },
    {
      id: 'classic-preset',
      name: 'Classic preset skeleton',
      kind: 'preset',
      cost: 'free',
      held: true,
      heldStatus: 'indexed',
      wired: false,
      notes: 'Classic CAW parts arrive on a preset skeleton; selecting a classic source satisfies the rig stage.',
    },
  ],
  anatomy: [
    { id: 'mouthAperture', name: 'Mouth aperture', offMeaning: 'Mouth is solid/closed surface; it cannot open.' },
    { id: 'oralCavity', name: 'Oral cavity', offMeaning: 'No inside-of-mouth volume behind the lips.' },
    { id: 'teethUpper', name: 'Teeth (upper)', offMeaning: 'No upper teeth geometry.' },
    { id: 'teethLower', name: 'Teeth (lower)', offMeaning: 'No lower teeth geometry.' },
    { id: 'tongue', name: 'Tongue', offMeaning: 'No tongue geometry.' },
    { id: 'eyes', name: 'Eyes', offMeaning: 'No separate eyeballs; eye area is statue surface.' },
    { id: 'organs', name: 'Organs', offMeaning: 'No internal organ geometry.' },
    { id: 'morphs', name: 'Morphs', offMeaning: 'No morph targets / blendshapes.' },
  ],
  classicSources: [
    {
      id: 'wwe-2k',
      name: 'WWE 2K CAW',
      kind: 'classic-caw',
      cost: 'paid',
      held: true,
      heldStatus: 'documented',
      wired: false,
      counts: null,
      notes: 'Documented in repo customization/CHARACTER-CREATION.md; no count claimed here.',
    },
    {
      id: 'no-mercy',
      name: 'WWF No Mercy CAW',
      kind: 'classic-caw',
      cost: 'paid',
      held: true,
      heldStatus: 'indexed',
      wired: false,
      counts: { bodyParts: 220, attire: 2431, faces: 118 },
      notes: 'Repo-indexed: 220 body parts, 2,431 attire, 118 faces.',
    },
    {
      id: 'wrestlemania-xix',
      name: 'WWE WrestleMania XIX CAW',
      kind: 'classic-caw',
      cost: 'paid',
      held: true,
      heldStatus: 'indexed',
      wired: false,
      counts: { meshes: 1200 },
      notes: 'Repo-indexed: 1,200 meshes.',
    },
    {
      id: 'def-jam',
      name: 'Def Jam parts',
      kind: 'classic-parts',
      cost: 'paid',
      held: true,
      heldStatus: 'indexed-geometry-pending',
      wired: false,
      counts: { indexed: 22360, glbGeometryPending: 1218 },
      geometryHeld: false,
      notes: '22,360 indexed; 1,218 GLB geometry_pending — indexed is not geometry-held.',
    },
    {
      id: 'tekken-6',
      name: 'Tekken 6 customization slots',
      kind: 'classic-slots',
      cost: 'paid',
      held: true,
      heldStatus: 'documented',
      wired: false,
      counts: { spineSlots: 16 },
      notes: 'Uses the shared Tekken 16-slot spine (TEKKEN_SLOTS).',
    },
    {
      id: 'tekken-7',
      name: 'Tekken 7 customization slots',
      kind: 'classic-slots',
      cost: 'paid',
      held: true,
      heldStatus: 'documented',
      wired: false,
      counts: { spineSlots: 16 },
      notes: 'Uses the shared Tekken 16-slot spine (TEKKEN_SLOTS).',
    },
    {
      id: 'tekken-8',
      name: 'Tekken 8 customization slots',
      kind: 'classic-slots',
      cost: 'paid',
      held: true,
      heldStatus: 'documented',
      wired: false,
      counts: { spineSlots: 16 },
      notes: 'Uses the shared Tekken 16-slot spine (TEKKEN_SLOTS).',
    },
  ],
  tekkenSlots: [...TEKKEN_SLOTS],
});

const GENERATOR_IDS = new Set(PIPELINE_CATALOG.generators.map((g) => g.id));
const TEXTURE_IDS = new Set(PIPELINE_CATALOG.textureMethods.map((t) => t.id));
const RIGGER_IDS = new Set(PIPELINE_CATALOG.riggers.map((r) => r.id));
const CLASSIC_SOURCE_IDS = new Set(PIPELINE_CATALOG.classicSources.map((s) => s.id));
const INPUT_KINDS = new Set(['text', 'image', 'glb', 'classic-preset']);
const RIG_METHODS = new Set(['auto', 'manual', 'preset', 'static']);

// Allowed setStageOption keys per stage. Unknown keys throw, so UI typos
// fail loudly instead of silently dropping creation data.
const STAGE_KEYS = Object.freeze({
  input: ['name', 'kind', 'prompt', 'imageRef', 'glbRef', 'presetRef'],
  generate: ['generator', 'status', 'meshRef', 'seed'],
  texture: ['method', 'status', 'textureRef', 'resolution'],
  rig: ['method', 'rigger', 'status', 'skeletonRef', 'boneCount', 'static'],
  anatomy: [...ANATOMY_TOGGLES, 'reviewed'],
  customize: [
    'source',
    'sourceReviewed',
    'profile',
    'appearance',
    'appearanceReviewed',
    'attire',
    'attireReviewed',
    'moveset',
    'movesetRef',
    'movesetReviewed',
    'parts',
  ],
  validate: ['gate', 'notes'],
  export: ['format', 'recordRef'],
});

let creationCounter = 0;

export function normalizeMode(mode) {
  const normalized = MODE_ALIASES[String(mode ?? '').trim().toLowerCase()];
  if (!normalized) {
    throw new TypeError(
      `Unknown creation mode: ${JSON.stringify(mode)}. Expected one of: ${MODES.join(', ')} (aliases: ai-generation, import-glb, classic-caw).`,
    );
  }
  return normalized;
}

export function normalizeStage(stage) {
  const normalized = STAGE_ALIASES[String(stage ?? '').trim().toLowerCase()];
  if (!normalized) {
    throw new TypeError(
      `Unknown pipeline stage: ${JSON.stringify(stage)}. Expected one of: ${STAGES.join(', ')}.`,
    );
  }
  return normalized;
}

function assertState(state) {
  if (!state || typeof state !== 'object' || !MODES.includes(state.mode)) {
    throw new TypeError('Expected a creation state from createCreation(mode).');
  }
  return state;
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNonEmptyObject(value) {
  return Boolean(value) && typeof value === 'object' && Object.keys(value).length > 0;
}

/**
 * Start a character creation in one of the three modes.
 * options: { id, name } — id defaults to a deterministic counter id.
 */
export function createCreation(mode, options = {}) {
  const normalizedMode = normalizeMode(mode);
  creationCounter += 1;
  const state = {
    schema: 'western-heart.char-creation',
    schemaVersion: 1,
    id: options.id ?? `creation-${normalizedMode}-${creationCounter}`,
    mode: normalizedMode,
    stage: 'input',
    input: {
      name: options.name ?? '',
      kind: normalizedMode === 'statue' ? 'glb' : normalizedMode === 'classic' ? 'classic-preset' : null,
      prompt: '',
      imageRef: null,
      glbRef: null,
      presetRef: null,
    },
    generate: { generator: null, status: 'pending', meshRef: null, seed: null },
    texture: { method: null, status: 'pending', textureRef: null, resolution: null },
    rig: {
      method: normalizedMode === 'statue' ? 'manual' : normalizedMode === 'classic' ? 'preset' : null,
      rigger: normalizedMode === 'statue' ? 'manual' : normalizedMode === 'classic' ? 'classic-preset' : null,
      status: 'pending',
      skeletonRef: null,
      boneCount: null,
      static: false,
    },
    anatomy: {
      reviewed: false,
      mouthAperture: false,
      oralCavity: false,
      teethUpper: false,
      teethLower: false,
      tongue: false,
      eyes: false,
      organs: false,
      morphs: false,
    },
    customize: {
      source: null,
      sourceReviewed: false,
      profile: {},
      appearance: {},
      appearanceReviewed: false,
      attire: { slots: {} },
      attireReviewed: false,
      moveset: null,
      movesetRef: null,
      movesetReviewed: false,
      parts: {},
    },
    validate: { gate: 'creation-gate', notes: '', passed: false, checks: {} },
    export: { format: 'western-heart-roster-record', recordRef: null, generated: false },
    history: [{ stage: 'input', action: 'create', mode: normalizedMode }],
  };
  return state;
}

function validateStageValue(stage, key, value) {
  if (value === null || value === undefined) return;
  if (key === 'status' && !STATUSES.includes(value)) {
    throw new TypeError(`Invalid ${stage}.status: ${JSON.stringify(value)}. Expected: ${STATUSES.join(', ')}.`);
  }
  if (stage === 'input' && key === 'kind' && !INPUT_KINDS.has(value)) {
    throw new TypeError(`Invalid input.kind: ${JSON.stringify(value)}. Expected: ${[...INPUT_KINDS].join(', ')}.`);
  }
  if (stage === 'generate' && key === 'generator' && !GENERATOR_IDS.has(value)) {
    throw new TypeError(`Unknown generator: ${JSON.stringify(value)}. Expected: ${[...GENERATOR_IDS].join(', ')}.`);
  }
  if (stage === 'texture' && key === 'method' && !TEXTURE_IDS.has(value)) {
    throw new TypeError(`Unknown texture method: ${JSON.stringify(value)}. Expected: ${[...TEXTURE_IDS].join(', ')}.`);
  }
  if (stage === 'rig' && key === 'method' && !RIG_METHODS.has(value)) {
    throw new TypeError(`Invalid rig.method: ${JSON.stringify(value)}. Expected: ${[...RIG_METHODS].join(', ')}.`);
  }
  if (stage === 'rig' && key === 'rigger' && !RIGGER_IDS.has(value)) {
    throw new TypeError(`Unknown rigger: ${JSON.stringify(value)}. Expected: ${[...RIGGER_IDS].join(', ')}.`);
  }
  if (stage === 'customize' && key === 'source' && !CLASSIC_SOURCE_IDS.has(value)) {
    throw new TypeError(`Unknown classic source: ${JSON.stringify(value)}. Expected: ${[...CLASSIC_SOURCE_IDS].join(', ')}.`);
  }
  if (stage === 'anatomy' && typeof value !== 'boolean') {
    throw new TypeError(`anatomy.${key} must be a boolean (OFF = statue), got ${JSON.stringify(value)}.`);
  }
  if (
    stage === 'customize' &&
    ['sourceReviewed', 'appearanceReviewed', 'attireReviewed', 'movesetReviewed'].includes(key) &&
    typeof value !== 'boolean'
  ) {
    throw new TypeError(`customize.${key} must be a boolean, got ${JSON.stringify(value)}.`);
  }
  if (stage === 'customize' && ['profile', 'appearance', 'attire', 'parts'].includes(key) && !isNonEmptyObject(value) && !(value && typeof value === 'object')) {
    throw new TypeError(`customize.${key} must be an object.`);
  }
}

/**
 * Set one stage option, or several at once:
 *   setStageOption(state, 'generate', 'generator', 'tripo')
 *   setStageOption(state, 'anatomy', { eyes: true, reviewed: true })
 * Anatomy keys accept kebab/snake aliases ('mouth-aperture').
 * Nested customize objects (profile/appearance/attire/parts) merge shallowly;
 * attire.slots merges one level deeper. Returns the state.
 */
export function setStageOption(state, stage, keyOrOptions, value) {
  assertState(state);
  const normalizedStage = normalizeStage(stage);
  const entries =
    keyOrOptions && typeof keyOrOptions === 'object'
      ? Object.entries(keyOrOptions)
      : [[keyOrOptions, value]];

  for (const [rawKey, entryValue] of entries) {
    let key = rawKey;
    if (normalizedStage === 'anatomy' && ANATOMY_ALIASES[key]) key = ANATOMY_ALIASES[key];
    if (!STAGE_KEYS[normalizedStage].includes(key)) {
      throw new TypeError(
        `Unknown ${normalizedStage} option: ${JSON.stringify(rawKey)}. Expected: ${STAGE_KEYS[normalizedStage].join(', ')}.`,
      );
    }
    validateStageValue(normalizedStage, key, entryValue);

    if (normalizedStage === 'customize' && ['profile', 'appearance', 'parts'].includes(key)) {
      state.customize[key] = { ...state.customize[key], ...(entryValue ?? {}) };
    } else if (normalizedStage === 'customize' && key === 'attire') {
      const attire = entryValue ?? {};
      state.customize.attire = {
        ...state.customize.attire,
        ...attire,
        slots: { ...state.customize.attire.slots, ...(attire.slots ?? {}) },
      };
    } else {
      state[normalizedStage][key] = entryValue;
    }
    state.history.push({ stage: normalizedStage, action: 'set', key });
  }
  return state;
}

/** Move the state machine to a stage (no completeness check). */
export function setStage(state, stage) {
  assertState(state);
  state.stage = normalizeStage(stage);
  state.history.push({ stage: state.stage, action: 'enter' });
  return state;
}

/**
 * Advance to the next stage. Throws if the current required stage is
 * incomplete, unless { force: true }. Non-applicable stages for the mode
 * (e.g. generate in statue/classic) are skipped over.
 */
export function advanceStage(state, options = {}) {
  assertState(state);
  const report = coverage(state);
  const current = report.stages[state.stage];
  if (current.applicable && current.required && !current.complete && !options.force) {
    throw new Error(
      `Stage "${state.stage}" is incomplete (${current.done}/${current.total}; missing: ${current.missing.join(', ') || 'stage review'}). Pass { force: true } to advance anyway.`,
    );
  }
  const index = STAGES.indexOf(state.stage);
  for (let i = index + 1; i < STAGES.length; i += 1) {
    if (report.stages[STAGES[i]].applicable) {
      return setStage(state, STAGES[i]);
    }
  }
  return state; // already at the last applicable stage (export)
}

// --- coverage ---------------------------------------------------------------

function item(id, done) {
  return { id, done: Boolean(done) };
}

function summarize(items, { applicable = true, required = true, complete } = {}) {
  const total = applicable ? items.length : 0;
  const done = applicable ? items.filter((entry) => entry.done).length : 0;
  return {
    done,
    total,
    ratio: total === 0 ? null : done / total,
    applicable,
    required,
    complete: applicable ? (complete ?? done === total) : true,
    missing: applicable ? items.filter((entry) => !entry.done).map((entry) => entry.id) : [],
    items: applicable ? items : [],
  };
}

function inputKindMatchesMode(state) {
  if (state.mode === 'ai') return state.input.kind === 'text' || state.input.kind === 'image';
  if (state.mode === 'statue') return state.input.kind === 'glb';
  return state.input.kind === 'classic-preset';
}

function inputPayloadPresent(state) {
  if (state.mode === 'ai') return isNonEmptyString(state.input.prompt) || isNonEmptyString(state.input.imageRef);
  if (state.mode === 'statue') return isNonEmptyString(state.input.glbRef);
  return isNonEmptyString(state.input.presetRef) || Boolean(state.customize.source);
}

function meshOrPresetPresent(state) {
  if (state.mode === 'ai') return isNonEmptyString(state.generate.meshRef);
  if (state.mode === 'statue') return isNonEmptyString(state.input.glbRef);
  return Boolean(state.customize.source) || isNonEmptyString(state.input.presetRef);
}

function textureItems(state) {
  const skipped = state.texture.status === 'skipped' || state.texture.method === 'none';
  return [
    item('method', Boolean(state.texture.method)),
    item('status', state.texture.status === 'done' || skipped),
    item('textureRef', isNonEmptyString(state.texture.textureRef) || skipped),
  ];
}

function rigItems(state) {
  const isStatic = state.rig.static === true || state.rig.method === 'static';
  const presetSatisfied = state.mode === 'classic' && Boolean(state.customize.source);
  return [
    item('methodOrRigger', Boolean(state.rig.method || state.rig.rigger)),
    item('status', state.rig.status === 'done' || isStatic || presetSatisfied),
    item('skeletonRef', isNonEmptyString(state.rig.skeletonRef) || isStatic || presetSatisfied),
  ];
}

function customizeItems(state) {
  const c = state.customize;
  return [
    // Classic mode must actually pick a source; other modes may review-none.
    item('source', state.mode === 'classic' ? Boolean(c.source) : Boolean(c.source) || c.sourceReviewed),
    item('profile', isNonEmptyObject(c.profile) || isNonEmptyString(state.input.name)),
    item('appearance', isNonEmptyObject(c.appearance) || c.appearanceReviewed),
    item('attire', isNonEmptyObject(c.attire?.slots) || c.attireReviewed),
    item('moveset', Boolean(c.moveset) || isNonEmptyString(c.movesetRef) || c.movesetReviewed),
  ];
}

/**
 * Honest per-stage denominators for a creation state.
 * Returns { mode, stages: { <stage>: {done,total,ratio,applicable,required,
 * complete,missing,items} }, overall: {done,total,ratio}, complete, exported }.
 * `complete` means every required stage is complete (export excluded);
 * `exported` tracks whether toRosterRecord() has run.
 */
export function coverage(state) {
  assertState(state);
  const stages = {};

  stages.input = summarize([
    item('name', isNonEmptyString(state.input.name)),
    item('kind', inputKindMatchesMode(state)),
    item('payload', inputPayloadPresent(state)),
  ]);

  stages.generate = summarize(
    [
      item('generator', Boolean(state.generate.generator)),
      item('status', state.generate.status === 'done'),
      item('meshRef', isNonEmptyString(state.generate.meshRef)),
    ],
    { applicable: state.mode === 'ai' },
  );

  stages.texture = summarize(textureItems(state), {
    applicable: state.mode !== 'classic', // classic textures ride with attire
    required: state.mode === 'ai', // statue may skip texture entirely
  });

  stages.rig = summarize(rigItems(state));

  const anatomyItems = [
    item('reviewed', state.anatomy.reviewed),
    ...ANATOMY_TOGGLES.map((toggle) => item(toggle, state.anatomy[toggle] === true)),
  ];
  // Denominator 9 = reviewed + 8 toggles. A reviewed all-OFF statue is
  // complete at 1/9: enabled-count and completeness stay separate.
  stages.anatomy = summarize(anatomyItems, { complete: state.anatomy.reviewed === true });

  stages.customize = summarize(customizeItems(state));

  const textureOk =
    state.mode === 'classic' ||
    stages.texture.complete ||
    (state.mode === 'statue' && !['in-progress', 'failed'].includes(state.texture.status));
  const checks = {
    inputComplete: stages.input.complete,
    meshOrPresetPresent: meshOrPresetPresent(state),
    rigOrStatic: stages.rig.complete,
    anatomyReviewed: state.anatomy.reviewed === true,
    customizeComplete: stages.customize.complete,
    textureOk,
  };
  stages.validate = summarize(
    Object.entries(checks).map(([id, done]) => item(id, done)),
    { complete: Object.values(checks).every(Boolean) },
  );
  stages.validate.checks = checks;

  stages.export = summarize(
    [item('format', isNonEmptyString(state.export.format)), item('generated', state.export.generated === true)],
    { required: false },
  );

  const applicable = STAGES.map((stage) => stages[stage]).filter((stage) => stage.applicable);
  const overallDone = applicable.reduce((sum, stage) => sum + stage.done, 0);
  const overallTotal = applicable.reduce((sum, stage) => sum + stage.total, 0);
  const complete = STAGES.filter((stage) => stage !== 'export').every(
    (stage) => !stages[stage].applicable || !stages[stage].required || stages[stage].complete,
  );

  return {
    mode: state.mode,
    stages,
    overall: {
      done: overallDone,
      total: overallTotal,
      ratio: overallTotal === 0 ? null : overallDone / overallTotal,
    },
    complete,
    exported: state.export.generated === true,
  };
}

/**
 * Run the validate gate: records checks/passed on the state and returns
 * { passed, checks, missing } where missing lists failed check ids.
 */
export function validateCreation(state) {
  assertState(state);
  const report = coverage(state);
  const checks = report.stages.validate.checks;
  const missing = Object.entries(checks)
    .filter(([, done]) => !done)
    .map(([id]) => id);
  state.validate.checks = { ...checks };
  state.validate.passed = missing.length === 0;
  state.history.push({ stage: 'validate', action: state.validate.passed ? 'pass' : 'fail' });
  return { passed: state.validate.passed, checks: { ...checks }, missing };
}

export function isStatueAnatomy(state) {
  assertState(state);
  return ANATOMY_TOGGLES.every((toggle) => state.anatomy[toggle] !== true);
}

// --- export -----------------------------------------------------------------

function normalizeMoveset(state) {
  const { moveset, movesetRef } = state.customize;
  if (moveset && typeof moveset === 'object') return { assigned: true, ...moveset };
  if (isNonEmptyString(moveset)) return { assigned: true, ref: moveset };
  if (isNonEmptyString(movesetRef)) return { assigned: true, ref: movesetRef };
  return { assigned: false, ref: null };
}

/**
 * Export a roster record compatible-ish with the customization JSON shape:
 * top-level profile / appearance / attire / moveset keys carry the classic
 * customization payload, with creation provenance alongside. The existing
 * creation suite's profile.js / toCustomizationJson remains the single
 * serialization path for the final customization JSON — feed it
 * toCustomizationJson(state) (or the record's four keys), do not fork it.
 */
export function toRosterRecord(state) {
  assertState(state);
  const validation = validateCreation(state);
  state.export.generated = true;
  state.export.recordRef = state.id;
  const report = coverage(state);
  const anatomy = Object.fromEntries(ANATOMY_TOGGLES.map((toggle) => [toggle, state.anatomy[toggle] === true]));

  return {
    schema: 'western-heart.roster-record',
    schemaVersion: 1,
    id: state.id,
    name: state.input.name || state.customize.profile.name || '',
    mode: state.mode,
    profile: { name: state.input.name || '', ...state.customize.profile },
    appearance: {
      ...state.customize.appearance,
      anatomy,
      anatomyReviewed: state.anatomy.reviewed === true,
      statue: isStatueAnatomy(state),
    },
    attire: {
      source: state.customize.source,
      slots: { ...state.customize.attire.slots },
      parts: { ...state.customize.parts },
    },
    moveset: normalizeMoveset(state),
    mesh: {
      ref: state.mode === 'ai' ? state.generate.meshRef : state.mode === 'statue' ? state.input.glbRef : state.input.presetRef,
      sourceKind: state.input.kind,
      generator: state.mode === 'ai' ? state.generate.generator : null,
      textureMethod: state.texture.method,
      textureRef: state.texture.textureRef,
    },
    rig: {
      method: state.rig.method,
      rigger: state.rig.rigger,
      skeletonRef: state.rig.skeletonRef,
      boneCount: state.rig.boneCount,
      static: state.rig.static === true || state.rig.method === 'static',
    },
    creation: {
      pipeline: 'gen-pipeline',
      classicSource: state.customize.source,
      coverage: {
        overall: report.overall,
        stages: Object.fromEntries(
          STAGES.map((stage) => [
            stage,
            {
              done: report.stages[stage].done,
              total: report.stages[stage].total,
              applicable: report.stages[stage].applicable,
              complete: report.stages[stage].complete,
            },
          ]),
        ),
      },
      complete: report.complete,
    },
    validation: {
      gate: state.validate.gate,
      passed: validation.passed,
      checks: validation.checks,
      missing: validation.missing,
    },
  };
}

/**
 * The four customization keys only — the hand-off shape for the existing
 * profile.js / toCustomizationJson serialization path.
 */
export function toCustomizationJson(state) {
  const record = toRosterRecord(state);
  return {
    profile: record.profile,
    appearance: record.appearance,
    attire: record.attire,
    moveset: record.moveset,
  };
}

export default {
  MODES,
  STAGES,
  STATUSES,
  ANATOMY_TOGGLES,
  TEKKEN_SLOTS,
  PIPELINE_CATALOG,
  normalizeMode,
  normalizeStage,
  createCreation,
  setStageOption,
  setStage,
  advanceStage,
  coverage,
  validateCreation,
  isStatueAnatomy,
  toRosterRecord,
  toCustomizationJson,
};
