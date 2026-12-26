/* Western Heart arena registry — one honest denominator for every arena.
   Pure data + derivation, no imports (testable without THREE).
   Owner laws (2026-12-25): real assets / PBR Tekken-8 method, flat
   procedural banned as final, ground circle liminal + underwater only,
   Void Grid = grey grid practice, Liminal Chamber interim Sketchfab
   CC-BY (Daisie) china-dragon reskin until Sparking! ZERO Map006
   extract (0/9 categories held) swaps in. — Muse Cape */

export const ARENA_DENOMINATOR = {
  // On main before this lane: 49 public arenas (stageCensus in stages.js).
  mainBefore: 49,
  // This lane wires 2 more into STAGES (stage select + fight flow).
  wiredThisLane: ['liminal-chamber', 'void-grid'],
  mainAfter: 51,
  privateExtra: ['t7-mishima-dojo'], // private-assets only, not in the 49/51
  // Rin story arenas still unmerged (#2117 base + #2124 v2 on top).
  // liminal-chamber is wired here from #2164's interim GLB; the other 6
  // stay in the #2117/#2124 chain until it lands green.
  rinStoryUnmerged: [
    'rin-atlantis', 'rin-amazon', 'rin-pirate-kraken',
    'rin-jellybean-hell', 'rin-inferno', 'rin-central-mountain',
  ],
  rinStoryWiredHere: ['liminal-chamber'],
  // Last-5 untextured No Mercy rooms: fixed + PBR in #2171 (Fringe),
  // not yet on main. Named here so the denominator never hides them.
  last5UntexturedOnMain: [
    'nm-boiler-room', 'nm-hallway', 'nm-locker-room',
    'nm-parking-lot', 'nm-lobby-glb',
  ],
  last5FixPr: 2171,
  tekken8ArenasHeld: 0,
  sparkingMap006: { categoriesIdentified: 9, categoriesHeld: 0, bytesHeld: 0 },
};

/* PBR/lighting state per arena class — honest, per PR, never rounded up.
   main-49 floors are procedural canvas until #2171 lands; #2124 carries
   Rin PBR sets on its unmerged chain; Liminal GLB embeds its textures. */
export function pbrStateFor(def) {
  if (def.id === 'liminal-chamber') return 'interim-glb-embedded-textures-ccby';
  if (def.id === 'void-grid') return 'practice-grid-no-pbr-claim';
  if (def.tier === 'WWF NO MERCY') return 'vertex-bake-only-on-main; named-group-pbr-in-#2171';
  return 'procedural-canvas-floor-on-main; real-pbr-floor-in-#2171';
}

/* Derive the registry row for one stage def: PBR, lighting, collision,
   spawn and camera read from the same def the fight flow uses. */
export function arenaRegistryRow(def) {
  return {
    id: def.id, name: def.name, tier: def.tier, builder: def.builder,
    assetClass: def.assetClass || 'unclassified',
    pbr: pbrStateFor(def),
    lighting: {
      sky: !!def.lighting?.sky, fog: !!def.lighting?.fog,
      hemi: !!def.lighting?.hemi, sun: !!def.lighting?.sun,
      rim: !!def.lighting?.rim, fill: !!def.lighting?.fill,
      grade: !!def.lighting?.grade, rig: !!def.lighting?.rig,
    },
    collision: { wallDistance: def.dims?.wallDistance ?? null,
      width: def.dims?.width ?? null, depth: def.dims?.depth ?? null,
      breakables: (def.breakables || []).length },
    spawn: def.spawns ? { p1: def.spawns.p1, p2: def.spawns.p2 } : null,
    camera: { camDist: def.camDist ?? null, camAngle: def.camAngle ?? null,
      camPos: def.camPos ?? null, interior: !!def.interior },
    groundCircle: !!def.groundCircle,
    credit: def.credit || null,
    interim: !!def.interim, practice: !!def.practice,
  };
}

export function buildArenaRegistry(stageDefs) {
  const rows = stageDefs.map(arenaRegistryRow);
  return {
    rows,
    total: rows.length,
    withCollision: rows.filter(r => r.collision.wallDistance != null).length,
    withSpawn: rows.filter(r => r.spawn).length,
    withLighting: rows.filter(r => r.lighting.sky && r.lighting.fog).length,
    groundCircles: rows.filter(r => r.groundCircle).map(r => r.id),
    denominator: ARENA_DENOMINATOR,
  };
}

export function assertArenaRegistry(stageDefs) {
  const reg = buildArenaRegistry(stageDefs);
  const ids = new Set(reg.rows.map(r => r.id));
  if (ids.size !== reg.rows.length) throw new Error('duplicate arena id in registry');
  for (const id of ARENA_DENOMINATOR.wiredThisLane)
    if (!ids.has(id)) throw new Error(`arena not wired into STAGES: ${id}`);
  const lim = reg.rows.find(r => r.id === 'liminal-chamber');
  if (!lim.interim || !/Daisie/.test(lim.credit || '') || !/CC-BY/.test(lim.credit || ''))
    throw new Error('liminal-chamber must stay interim with CC-BY Daisie credit');
  // Ground circle law: liminal + underwater (rin-atlantis, unmerged) only.
  for (const id of reg.groundCircles)
    if (id !== 'liminal-chamber' && id !== 'rin-atlantis')
      throw new Error(`ground circle banned outside liminal/underwater: ${id}`);
  if (ARENA_DENOMINATOR.sparkingMap006.bytesHeld !== 0)
    throw new Error('Map006 bytes claimed without extract');
  return reg;
}
