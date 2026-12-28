/* Western Heart arena registry — one honest denominator + systems row
   for every arena. Pure data + derivation, no THREE (testable in node).
   Owner laws: real assets / PBR Tekken-8 method, flat procedural banned
   as final, ground circle liminal + underwater only, Void Grid = grey
   grid practice, Liminal Chamber interim Sketchfab CC-BY (Daisie)
   china-dragon reskin until Sparking! ZERO Map006 extract (0/9
   categories held, 0 bytes) swaps in.
   Lane C Dec 27: this module was dead code (no importer) with stale
   pre-#2171 PBR state. stages.js now imports it, attaches
   def.systems = arenaRegistryRow(def) to every STAGES def and calls
   assertArenaRegistry() at load, so an arena missing collision /
   spawn / camera / lighting / PBR floor / round evolution fails
   loud at boot instead of shipping flat. Quality stays honest:
   clean 0/51, Tekken-8 quality 0/51, owner eye owed per arena
   (docs/ARENA-EYE-DEC27.md). — Muse Cape */
import { LIMINAL_CHAMBER } from './arenas-void-grid-liminal.js';
import { resolveStageLevels } from './stage-levels.js';
import { evolutionStateFor, dressingFor } from './arena-evolution.js';

export const ARENA_DENOMINATOR = {
  publicTotal: 51,
  // 13 explicit defs (canon 8 + Cape 2 + Sun Ra + Void Grid +
  // Liminal Chamber) + T3 retro 15 + Urban Reign 6 + No Mercy 17.
  composition: { explicit: 13, tekkenRetro: 15, urbanReign: 6, noMercy: 17 },
  wiredThisLane: ['liminal-chamber', 'void-grid'],
  privateExtra: ['t7-mishima-dojo'], // private-assets only, not in the 51
  rinStoryUnmerged: [
    'rin-atlantis', 'rin-amazon', 'rin-pirate-kraken',
    'rin-jellybean-hell', 'rin-inferno', 'rin-central-mountain',
  ],
  // Last-5 No Mercy rooms: named-group PBR landed on main via #2171
  // (Dec 25) + rest-19/exposure Dec 26-27; owner eye still owed.
  last5NoMercyRooms: [
    'nm-boiler-room', 'nm-hallway', 'nm-locker-room',
    'nm-parking-lot', 'nm-lobby-glb',
  ],
  tekken8ArenasHeld: 0,
  clean: 0, tekken8Quality: 0, ownerEyeOwed: 51,
  sparkingMap006: { categoriesIdentified: 9, categoriesHeld: 0, bytesHeld: 0 },
};

/* Floor kind -> real PBR set (Poly Haven CC0 diffuse/normal/rough).
   Mirrors makeFloorTexture() in stages.js; the gate test pins both
   maps together so a new floor kind cannot silently fall back to
   the concrete set / a flat tint. */
export const PBR_FLOOR_SETS = {
  stone: 'concrete', sand: 'sand', scorched: 'rock', metal: 'metal',
  dream: 'marble', dark: 'asphalt', wood: 'wood', brick: 'brick',
  fabric: 'fabric',
};

/* PBR state per arena class — current main, never rounded up. */
export function pbrStateFor(def) {
  if (def.id === 'liminal-chamber') return 'interim-glb-embedded-textures-ccby-china-reskin';
  if (def.id === 'void-grid') return 'practice-grid-no-pbr-claim';
  if (def.tier === 'WWF NO MERCY') return 'named-group-pbr-detail-over-vertex-bake';
  if (def.tier === 'TEKKEN RETRO') return 'real-tmd-atlas-shell+pbr-floor-graded-interim-floor-tim-owed';
  if (def.tier === 'URBAN REIGN') return 'decoded-ppk-gs-atlas+pbr-floor';
  return 'real-asset-builder+pbr-floor';
}

/* Camera the fight actually gets: scene.js defaults camDist 7 /
   camHeight 1.8 when a def declares neither; explicit camPos wins.
   Resolving it here means no arena ships with an unnamed camera. */
export function cameraFor(def) {
  return {
    profile: def.cage ? 'cage-broadcast-outside-above'
      : def.camPos ? 'explicit-interior-pose'
      : def.ropes ? 'ring-broadcast'
      : def.interior ? 'interior'
      : def.practice ? 'practice-default'
      : 'fight-default',
    camDist: def.camDist ?? 7,
    camHeight: def.camHeight ?? 1.8,
    camLookY: def.camLookY ?? null,
    camAngle: def.camAngle ?? 0,
    camPos: def.camPos ?? null, camTgt: def.camTgt ?? null,
    interior: !!def.interior,
    explicit: !!(def.camDist || def.camPos || def.camHeight),
  };
}

/* Round evolution the fight actually runs: stagebreaks.js adds a
   breakable wall at ±wallDistance to every stage unless noWallBreak
   (breaks persist the whole match, reset on new match), plus any
   declared floor/balcony breakables. Liminal Chamber additionally
   carries its door round states (closed -> ajar -> open-light),
   previously dead data in arenas-void-grid-liminal.js. Void Grid
   practice evolves nothing beyond the wall rule. */
export function roundEvolutionFor(def) {
  const levels = resolveStageLevels(def);
  return {
    wallBreak: !def.noWallBreak,
    breakables: (def.breakables || []).map((b) => b.type),
    levels: levels.map((l) => l.id),
    persistsWholeMatch: true, resetOnNewMatch: true,
    doorStates: def.id === 'liminal-chamber'
      ? LIMINAL_CHAMBER.roundStates.map((r) => ({ ...r })) : null,
    practice: !!def.practice,
    runtime: true,
    phases: [1, 2, 3].map((r) => evolutionStateFor(def, r).phase),
    rimScales: [1, 2, 3].map((r) => evolutionStateFor(def, r).rimScale),
  };
}

export function arenaRegistryRow(def) {
  const wall = def.dims?.wallDistance ?? null;
  const spawn = def.spawns ? { p1: def.spawns.p1, p2: def.spawns.p2 } : null;
  return {
    id: def.id, name: def.name, tier: def.tier, builder: def.builder,
    assetClass: def.assetClass || 'unclassified',
    pbr: pbrStateFor(def),
    pbrFloorSet: PBR_FLOOR_SETS[def.floor?.kind] ?? null,
    floorKind: def.floor?.kind ?? null,
    lighting: {
      sky: !!def.lighting?.sky, fog: !!def.lighting?.fog,
      hemi: !!def.lighting?.hemi, sun: !!def.lighting?.sun,
      rim: !!def.lighting?.rim, fill: !!def.lighting?.fill,
      grade: !!def.lighting?.grade, rig: !!def.lighting?.rig,
    },
    collision: {
      wallDistance: wall,
      width: def.dims?.width ?? null, depth: def.dims?.depth ?? null,
      halfDepth: def.dims?.depth != null ? def.dims.depth / 2 : null,
      breakables: (def.breakables || []).length,
    },
    spawn,
    spawnMargin: spawn && wall != null
      ? Math.min(wall - Math.abs(spawn.p1), wall - Math.abs(spawn.p2)) : null,
    camera: cameraFor(def),
    roundEvolution: roundEvolutionFor(def),
    groundCircle: !!def.groundCircle,
    dressing: dressingFor(def),
    credit: def.credit || null,
    interim: !!def.interim, practice: !!def.practice,
    quality: { clean: false, tekken8: false, ownerEyeOwed: true },
  };
}

export function buildArenaRegistry(stageDefs) {
  const rows = stageDefs.map(arenaRegistryRow);
  const n = (f) => rows.filter(f).length;
  return {
    rows, total: rows.length,
    withCollision: n((r) => r.collision.wallDistance != null),
    withSpawn: n((r) => r.spawn && r.spawnMargin > 0),
    withCamera: n((r) => r.camera.camDist > 0 && r.camera.profile),
    withLighting: n((r) => r.lighting.sky && r.lighting.fog && r.lighting.hemi && r.lighting.sun),
    withPbrFloor: n((r) => r.pbrFloorSet),
    withRoundEvolution: n((r) => r.roundEvolution.levels.length > 0 && r.roundEvolution.runtime),
    withPbrDressing: n((r) => r.dressing),
    procedural: n((r) => r.assetClass === 'procedural' || r.assetClass === 'partial'),
    groundCircles: rows.filter((r) => r.groundCircle).map((r) => r.id),
    denominator: ARENA_DENOMINATOR,
  };
}

/* Fail-loud gate, called by stages.js at load on the public 51.
   Throws naming the arena + missing system; never substitutes. */
export function assertArenaRegistry(stageDefs, { expectTotal = ARENA_DENOMINATOR.publicTotal } = {}) {
  const reg = buildArenaRegistry(stageDefs);
  if (expectTotal != null && reg.total !== expectTotal)
    throw new Error(`arena denominator drift: ${reg.total}/${expectTotal} public arenas`);
  const ids = new Set(reg.rows.map((r) => r.id));
  if (ids.size !== reg.rows.length) throw new Error('duplicate arena id in registry');
  for (const id of ARENA_DENOMINATOR.wiredThisLane)
    if (!ids.has(id)) throw new Error(`arena not wired into STAGES: ${id}`);
  for (const r of reg.rows) {
    const miss = [];
    if (!(r.collision.wallDistance > 0) || !(r.collision.depth > 0)) miss.push('collision');
    if (!r.spawn || !(r.spawnMargin > 0)) miss.push('spawn-inside-walls');
    if (!(r.camera.camDist > 0) || !r.camera.profile) miss.push('camera');
    if (!(r.lighting.sky && r.lighting.fog && r.lighting.hemi && r.lighting.sun)) miss.push('lighting');
    if (!r.pbrFloorSet) miss.push(`pbr-floor(kind=${r.floorKind})`);
    if (!r.roundEvolution.levels.length) miss.push('round-evolution');
    if (r.assetClass === 'procedural' || r.assetClass === 'partial' || r.assetClass === 'unclassified')
      miss.push(`real-asset(assetClass=${r.assetClass})`);
    if (miss.length) throw new Error(`arena systems gate FAIL ${r.id}: missing ${miss.join(', ')}`);
  }
  const lim = reg.rows.find((r) => r.id === 'liminal-chamber');
  if (!lim.interim || !/Daisie/.test(lim.credit || '') || !/CC-BY/.test(lim.credit || ''))
    throw new Error('liminal-chamber must stay interim with CC-BY Daisie credit');
  if (!lim.roundEvolution.doorStates || lim.roundEvolution.doorStates.length !== 3)
    throw new Error('liminal-chamber door round states (closed/ajar/open-light) must stay wired');
  const vg = reg.rows.find((r) => r.id === 'void-grid');
  if (!vg.practice || vg.groundCircle) throw new Error('void-grid must stay practice, no ground circle');
  for (const id of reg.groundCircles)
    if (id !== 'liminal-chamber' && id !== 'rin-atlantis')
      throw new Error(`ground circle banned outside liminal/underwater: ${id}`);
  if (ARENA_DENOMINATOR.sparkingMap006.bytesHeld !== 0
      || ARENA_DENOMINATOR.sparkingMap006.categoriesHeld !== 0)
    throw new Error('Map006 bytes claimed without extract (0/9 held)');
  return reg;
}
