/* ============================================================
   WESTERN HEART — Stage system (Lane E: ARENAS)
   • Registry of every playable stage: 8 canon Eastern Mind lands
     (per CANON.md: Tong-Nou, the Five Lands, Phantom Marketplace,
     plus the Shrine of the Blade) + 15 Tekken 3 retro arenas built
     from REAL teardown geometry (teardown/tekken3/stages/<letter>/).
   • Every stage: collision bounds (wallDistance), spawn points,
     lighting rig, floor, backdrop. Builders return an update hook
     for animated elements (flicker, drift, ripple).
   • + 6 Urban Reign arenas from REAL decoded stage PPKs (Lane 4
     follow-ons): game/assets/stages/ur/stageNNN.obj, builder 'urstage',
     tier 'URBAN REIGN'. stage020 NOT registered (VMD undecodable in-VM).
   • Tekken 3 panoramas are TEXTURED: per-stage atlases
     (game/assets/stages/t3/stg_<letter>_atlas.png) decoded from the
     real stage texture ARCs (BNS 36-50) by the texture-atlas pipeline
     (docs/arenas/t3-texture-pipeline/). TMD per-packet RGB rides as
     vertex colors. If an atlas fails to load, the failure is LOUD
     (stageAssetError banner + console.error); no tint cover.
   ============================================================ */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
// Unified lighting rig (worker 27): stage light rigs, character key/fill/rim
// separation, soul glow, grade hooks. See game/js/lighting-rig.js for the
// T7/SFV/DOA6/T8 teardown audit.
import { buildStageLightRig } from './lighting-rig.js';
// Lane 5: stage level geometry (pure data) + persistent asset cache.
// stage-levels.js owns NOTHING about break state — that is the combat
// lane's stagebreaks.js; it only derives level destinations from defs.
export { resolveStageLevels, levelAfterBreak, composeLevel, WALL_BREAK_EXTEND } from './stage-levels.js';
import { getCachedBuffer, putCachedBuffer } from './asset-cache.js';
// Split hosting (owner decision 2026-10-26: Pages shell + GLBs on R2).
// Stage GLBs load through the same candidate order as fighters
// (remote base first, jsDelivr fallback) — see asset-config.js.
import { loadGlbCandidates, resolveAssetCandidates } from './asset-config.js';
// Lane C Dec 27: arena systems registry (was dead code) — every def
// gets def.systems (collision/spawn/camera/lighting/PBR/round
// evolution) and the public 51 pass assertArenaRegistry at load.
import { arenaRegistryRow, assertArenaRegistry } from './arena-registry.js';
import { evolutionStateFor, dressingFor } from './arena-evolution.js';

/* ---------------- minimal OBJ loader ----------------
   Tekken 3 panoramas use v / vt / f (triangles, 1-indexed, faces as
   v/vt). Textured panoramas additionally carry TMD vertex colors on
   the v lines (v x y z r g b) — parsed when present, ignored by old
   tint-only shells. No materials, no groups — a tiny parser beats
   vendoring all of OBJLoader for this. */
export function parseStageOBJ(text) {
  const pos = [], uv = [], col = [], outP = [], outU = [], outC = [], outI = [];
  let hasColor = false;
  for (const line of text.split('\n')) {
    const c = line.charAt(0);
    if (c === 'v' && line.charAt(1) === ' ') {
      const p = line.split(/\s+/); pos.push(+p[1], +p[2], +p[3]);
      if (p.length >= 7 && p[4] !== '') { // v x y z r g b (TMD vertex colors)
        col.push(+p[4], +p[5], +p[6]); hasColor = true;
      } else {
        col.push(1, 1, 1);
      }
    } else if (c === 'v' && line.charAt(1) === 't') {
      const p = line.split(/\s+/); uv.push(+p[1], +p[2]);
    } else if (c === 'f') {
      const p = line.trim().split(/\s+/);
      for (let i = 1; i < p.length; i++) {
        const [vi, vti] = p[i].split('/').map(Number);
        outI.push(vi - 1); // source vertex index (lane I: UR atlas draw ranges)
        outP.push(pos[(vi - 1) * 3], pos[(vi - 1) * 3 + 1], pos[(vi - 1) * 3 + 2]);
        outC.push(col[(vi - 1) * 3], col[(vi - 1) * 3 + 1], col[(vi - 1) * 3 + 2]);
        if (vti && uv.length) outU.push(uv[(vti - 1) * 2], uv[(vti - 1) * 2 + 1]);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(outP, 3));
  g.setAttribute('srcIndex', new THREE.Float32BufferAttribute(outI, 1));
  if (outU.length === outP.length / 3 * 2)
    g.setAttribute('uv', new THREE.Float32BufferAttribute(outU, 2));
  if (hasColor && outC.length === outP.length)
    g.setAttribute('color', new THREE.Float32BufferAttribute(outC, 3));
  g.computeVertexNormals();
  return g;
}
const _objCache = {};
export async function fetchStageOBJ(path) {
  if (_objCache[path]) return _objCache[path].clone();
  // Lane 5: persistent cache first — a warmed stage OBJ must not be
  // re-downloaded every session. Cache misses fall through to the
  // exact network path below; a corrupt/empty cache entry is ignored.
  const cached = await getCachedBuffer(path);
  if (cached) {
    try {
      const geo = parseStageOBJ(new TextDecoder().decode(cached));
      _objCache[path] = geo;
      return geo.clone();
    } catch { /* fall through to network */ }
  }
  const res = await fetch(path);
  if (!res.ok) throw new Error(`stage OBJ missing: ${path}`);
  const buf = await res.arrayBuffer();
  // Parse BEFORE caching (texture-gate lane): unchecked bytes in the
  // persistent cache are how a stale copy outlives its fix.
  const geo = parseStageOBJ(new TextDecoder().decode(buf));
  putCachedBuffer(path, buf);
  _objCache[path] = geo;
  return geo.clone();
}

/* Lane 5: screen-to-screen stage preload (geometry side only).
   Warms every fetchable asset a stage def names — its OBJ panorama,
   its GLB (fetched + cached, NOT parsed: parsing stays the builder's
   job at fight start), its texture atlas / pano — so the stage is
   already on disk when FIGHT is pressed. Never throws: a missing
   asset lands in `failed` and is reported LOUD (console.error);
   the builder then fails loud on screen — nothing procedural covers it. In-flight calls for one stage share one promise.
   Callers: main.js startFight (non-blocking, in parallel with the
   fighter loads) and the stage screen's show path. Reports the
   warmed fraction to load-progress.js when it is present, so the
   bar reflects real stage bytes instead of freezing on fighters. */
const _stagePreloadInflight = new Map();
export async function preloadStage(stageId) {
  const def = typeof stageId === 'string' ? getStage(stageId) : stageId;
  if (!def || !def.id) return { stage: null, warmed: [], failed: [] };
  if (_stagePreloadInflight.has(def.id)) return _stagePreloadInflight.get(def.id);
  const run = (async () => {
    const warmed = [], failed = [];
    const warm = async (kind, fn) => {
      try { await fn(); warmed.push(kind); }
      catch (e) { failed.push(kind); console.error(`[WH][STAGE-ASSET-ERROR] preload stage=${def.id} kind=${kind} :: ${e.message || e}`); }
    };
    const warmFetch = async (url, cacheBytes = true) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      const buf = await res.arrayBuffer();
      // GLB preload must NOT write unchecked bytes to the persistent
      // cache: the builder's loadGlbCandidates() texture-gates every
      // candidate, and a pre-poisoned cache entry would be the stale
      // copy it has to reject. Warming still fills the HTTP cache.
      if (cacheBytes) putCachedBuffer(url, buf);
    };
    await Promise.all([
      def.obj ? warm('obj', () => fetchStageOBJ(def.obj)) : Promise.resolve(),
      def.glb ? warm('glb', () => warmFetch(resolveAssetCandidates(def.glb)[0], false)) : Promise.resolve(),
      def.map ? warm('map', () => warmFetch(def.map)) : Promise.resolve(),
      def.pano ? warm('pano', () => warmFetch(def.pano)) : Promise.resolve(),
    ]);
    const out = { stage: def.id, warmed, failed };
    if (typeof window !== 'undefined') {
      window.__whStagePreload = out;
      const total = warmed.length + failed.length;
      if (total && typeof window.__whStageProgress === 'function') {
        window.__whStageProgress(def.id, warmed.length / total);
      }
    }
    return out;
  })();
  _stagePreloadInflight.set(def.id, run);
  run.finally(() => { if (_stagePreloadInflight.get(def.id) === run) _stagePreloadInflight.delete(def.id); });
  return run;
}

/* ---------------- shared procedural textures ---------------- */
function _canvas(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function makeSkyTexture(stops) {
  const t = _canvas(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    for (const [at, col] of stops) g.addColorStop(at, col);
    ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}
// Real PBR surface sets (Poly Haven CC0, 1k diffuse/normal/roughness),
// shared by every arena: game/assets/stages/pbr/<set>-{diffuse,detail,
// normal,rough}.jpg. Lane 4 (Muse Fringe, Dec 25 2026) replaces the
// procedural canvas floor (flat procedural shapes are banned as a
// quality route) and the untextured No Mercy vertex-color-only look.
// 'detail' variants are desaturated/lifted diffuse used as detail maps
// where the authored vertex-color bake already carries the albedo.
const _pbrCache = new Map();
function loadPbrTexture(path, srgb, repeat) {
  const key = `${path}|${repeat}`;
  if (_pbrCache.has(key)) return _pbrCache.get(key);
  const t = new THREE.TextureLoader().load(path, undefined, undefined,
    (e) => console.error(`[WH][PBR] texture failed: ${path}`, e));
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 8;
  _pbrCache.set(key, t);
  return t;
}
export function pbrMaterial(set, { detail = false, repeat = 1, tint = '#ffffff',
    tintLift = 0, roughness = 1, metalness = 0, vertexColors = false,
    normalScale = 0.9 } = {}) {
  const base = `assets/stages/pbr/${set}`;
  let color = new THREE.Color(tint);
  if (tintLift) color = color.lerp(new THREE.Color(0xffffff), tintLift);
  return new THREE.MeshStandardMaterial({
    map: loadPbrTexture(`${base}-${detail ? 'detail' : 'diffuse'}.jpg`, true, repeat),
    normalMap: loadPbrTexture(`${base}-normal.jpg`, false, repeat),
    roughnessMap: loadPbrTexture(`${base}-rough.jpg`, false, repeat),
    color, roughness, metalness, vertexColors, fog: true,
    normalScale: new THREE.Vector2(normalScale, normalScale),
  });
}
// Floor/platform for all 49 arenas: real PBR set per floor kind. The
// stage tint is lifted toward white so it grades the real diffuse
// instead of crushing it to the old canvas-floor darkness.
export function makeFloorTexture(kind, tint, repeat) {
  const set = { stone: 'concrete', sand: 'sand', scorched: 'rock',
    metal: 'metal', dream: 'marble', dark: 'asphalt', wood: 'wood',
    brick: 'brick', fabric: 'fabric' }[kind] || 'concrete';
  return pbrMaterial(set, { repeat, tint, tintLift: 0.84,
    roughness: kind === 'metal' ? 0.55 : 0.95,
    metalness: kind === 'metal' ? 0.65 : 0.0 });
}
// No Mercy named-group surface class. Node names carry an arena prefix
// (0x75d_Backstage_Boiler_Room_Orange_Tank): strip leading arena tokens
// or every boiler-room piece classifies as 'boiler' metal, every
// parking-lot piece as asphalt, etc.
const _NM_STOP = new Set(['backstage','boiler','parking','locker','hallway',
  'lobby','bar','lounge','arena','raw','smackdown','royal','rumble',
  'wrestlemania','king','of','the','ring','summerslam','survivor','series',
  'backlash','armageddon','no','mercy','cage','match','room','lot']);
export function nmSurfaceClass(name) {
  const toks = (name || '').toLowerCase().split('_')
    .filter((t) => t && !t.startsWith('0x'));
  while (toks.length && _NM_STOP.has(toks[0])) toks.shift();
  const n = toks.join('_');
  if (n.includes('brick')) return 'brick';
  if (/curtain|ring_mat|floormat|carpet|apron|canvas/.test(n)) return 'fabric';
  if (/road|asphalt|street/.test(n)) return 'asphalt';
  if (/wood|cabinet|bench|table|chair|shelf|crate|wardrobe|counter|dart|bottle/.test(n)) return 'wood';
  // Dec 26 wrestling lane: walls/ceilings/floors/pillars were falling
  // through to metal (diamond-plate walls in hallway/locker captures).
  if (/wall|ceiling|floor|pillar|column|concrete|plaster/.test(n)) return 'concrete';
  if (/scaffold|barricade|locker|tank|pipe|metal|steel|tron|shutter|railing|truss|cage|car_|_car|door|frame|light|sign|box|chest|machine|boiler|beam|fence|gate/.test(n)) return 'metal';
  return 'concrete';
}
const _nmMatCache = new Map();
function nmPbrMaterial(cls) {
  if (_nmMatCache.has(cls)) return _nmMatCache.get(cls);
  // Detail-map PBR over the authored vertex bake: detail diffuse +
  // real normal/roughness, lit by the stage rig. Repeat 2 matches the
  // GLBs' tiling UVs at fight scale.
  const rep = { concrete: 4, brick: 4, asphalt: 6, fabric: 3, wood: 3,
    metal: 3, marble: 4, rock: 4, sand: 4 }[cls] || 2;
  const m = pbrMaterial(cls, { detail: true, repeat: rep, vertexColors: true,
    roughness: cls === 'metal' ? 0.6 : 0.92,
    metalness: cls === 'metal' ? 0.55 : 0.0 });
  _nmMatCache.set(cls, m);
  return m;
}
export function makeWoodTexture() {
  return _canvas(256, (ctx, s) => {
    ctx.fillStyle = '#241610'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 46; i++) {
      const x = Math.random() * s;
      ctx.fillStyle = `rgba(${10 + Math.random() * 24},${6 + Math.random() * 12},4,0.55)`;
      ctx.fillRect(x, 0, 2 + Math.random() * 5, s);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    for (let x = 0; x < s; x += 64) ctx.fillRect(x, 0, 2, s);
  });
}
// Eyeball texture for the Phantom Marketplace's Eyeball Mountains.
export function makeEyeTexture() {
  return _canvas(256, (ctx, s) => {
    ctx.fillStyle = '#e8e0d0'; ctx.fillRect(0, 0, s, s);
    const g = ctx.createRadialGradient(s / 2, s / 2, 8, s / 2, s / 2, 90);
    g.addColorStop(0, '#101018'); g.addColorStop(0.35, '#3a1a5a');
    g.addColorStop(0.55, '#7a3ac0'); g.addColorStop(0.75, '#c0c0b8'); g.addColorStop(1, 'rgba(232,224,208,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s / 2, s / 2, 90, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(160,30,30,0.5)'; ctx.lineWidth = 3; // veins
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(s / 2 + Math.cos(a) * 60, s / 2 + Math.sin(a) * 60);
      ctx.lineTo(s / 2 + Math.cos(a) * 120, s / 2 + Math.sin(a) * 120); ctx.stroke();
    }
  });
}
// Veined dark sky for the Octagonal Shrine (inside of Tong-Nou's head).
export function makeVeinSkyTexture() {
  return _canvas(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#060608'); g.addColorStop(0.7, '#0d0a14'); g.addColorStop(1, '#1a0f18');
    ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(150,40,50,0.18)'; ctx.lineWidth = 1;
    for (let i = 0; i < 34; i++) {
      ctx.beginPath();
      let x = Math.random() * s, y = 0; ctx.moveTo(x, y);
      for (let k = 0; k < 8; k++) { x += (Math.random() - 0.5) * 60; y += s / 8; ctx.lineTo(x, y); }
      ctx.stroke();
    }
  });
}


/* ---------------- FAIL-LOUD (lane 2, 2026-12-21) ----------------
   Owner law: a missing stage asset is a LOUD error, never a silent
   procedural substitute presented as the game. Every builder asset
   failure routes here: console.error + on-screen banner naming the
   stage, the asset kind and the exact path + a machine-readable
   record on window.__whStageAssetErrors for gates/proof. The real
   geometry that DID load still renders; nothing procedural is
   invented to cover the hole. */
export const STAGE_ASSET_ERRORS = [];
export function stageAssetError(def, kind, path, err) {
  const rec = { stage: def && def.id, kind, path,
    message: String((err && err.message) || err || 'load failed'),
    at: new Date().toISOString() };
  STAGE_ASSET_ERRORS.push(rec);
  console.error(`[WH][STAGE-ASSET-ERROR] stage=${rec.stage} kind=${kind} path=${path} :: ${rec.message}`);
  if (typeof window !== 'undefined') {
    window.__whStageAssetErrors = STAGE_ASSET_ERRORS;
    try { window.dispatchEvent(new CustomEvent('wh-stage-asset-error', { detail: rec })); } catch {}
    try {
      let el = document.getElementById('wh-stage-asset-error');
      if (!el) {
        el = document.createElement('div');
        el.id = 'wh-stage-asset-error';
        el.setAttribute('role', 'alert');
        el.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99999;' +
          'background:#7a0d0d;color:#fff;font:600 13px/1.45 system-ui,sans-serif;' +
          'padding:8px 12px;white-space:pre-wrap;pointer-events:none';
        document.body.appendChild(el);
      }
      el.textContent = STAGE_ASSET_ERRORS.map(r =>
        `STAGE ASSET MISSING — ${r.stage} ${r.kind}: ${r.path} (${r.message})`).join('\n');
    } catch {}
  }
  return rec;
}
export function clearStageAssetErrors() {
  STAGE_ASSET_ERRORS.length = 0;
  if (typeof document !== 'undefined') {
    const el = document.getElementById('wh-stage-asset-error');
    if (el) el.remove();
  }
}

/* ---------------- stage registry ----------------
   dims.wallDistance: fighters clamp at ±wallDistance (Tekken standard
   8.4 for a 16.8-wide arena). spawns: P1/P2 round-start X. */
export const STAGES = [
  {
    id: 'shrine', name: 'SHRINE OF THE BLADE', tier: 'CANON LANDS',
    universe: 'Octagonal Shrine (Central Mountain)', element: 'Earth',
    description: 'Stone temple courtyard at dusk. Paper lanterns cast warm light against cold stone. Phantom home stage.',
    dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
    spawns: { p1: -3.5, p2: 3.5 },
    lighting: {
      sky: [[0.0, '#120e33'], [0.45, '#3a2358'], [0.72, '#a34a3c'], [0.88, '#ff7a3c'], [1.0, '#2a1626']],
      fog: ['#1a1428', 20, 65],
      hemi: ['#6a6aaa', '#2a2038', 1.9],
      sun: ['#ff9a5c', 2.6, [-11, 6.5, 5]],
      rim: ['#5a6ab0', 0.65, [8, 6, -7]],
      fill: ['#ffe0c0', 1.0, [0, 4, 10]],
      // Lighting rig (worker 27): Earth land — lantern gold motes (bible:
      // "dust motes in lantern beams"), warm character key, lifted grade.
      rig: {
        charKey: ['#ffe9d2', 20, 7], rimBoost: 1.15,
        motes: { color: '#FFC85C', count: 200, size: 0.06, opacity: 0.55 },
      },
      grade: { exposure: 1.5, bloom: 0.7 },
    },
    floor: { kind: 'stone', tint: '#a89a90', repeat: 30, platformTint: '#b5a498', platformRepeat: 7 },
    swatch: ['#120e33', '#ff7a3c'],
    builder: 'shrine',
    hidePlatform: true, // Dec 26: PBR ground is the floor; tinted disc removed
    pano: 'assets/stages/eastern-mind/shrine/pano.png', // held Eastern Mind bitmap, wired Dec 26 (was unwired)
    associatedFighters: ['phantom', 'diablo'],
    // Stage-break lane (Tekken floor break): cracked crypt seal at center —
    // a heavy slam shatters it and the fight drops to the crypt below.
    breakables: [{ type: 'floor', x: 0, z: 0, r: 2.6, depth: 6 }],
  },
  {
    id: 'tong-nou', name: 'TONG-NOU', tier: 'CANON LANDS',
    universe: 'The Head Itself', element: 'Void',
    description: 'The Purifier. A giant green head floats in the dark, and the trial happens inside its gaze. Its eyes follow the fighters.',
    dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
    spawns: { p1: -3.5, p2: 3.5 },
    lighting: {
      sky: [[0.0, '#020402'], [0.6, '#041004'], [0.85, '#0a2a12'], [1.0, '#031008']],
      fog: ['#030a05', 18, 60],
      hemi: ['#6d8570', '#050a06', 1.55],
      sun: ['#c4e4c8', 1.35, [-6, 8, 4]],
      rim: ['#3ae060', 1.1, [6, 5, -6]],
      fill: ['#d8ecd8', 0.5, [0, 4, 10]],
      // Lighting rig (worker 27): the Void — sparse soul-lights in darkness
      // (bible: "like plankton in a night ocean"), darker grade, high bloom.
      rig: {
        charKey: ['#c8ffd8', 18, 7], rimBoost: 1.2,
        motes: { color: '#9fd8ff', count: 90, size: 0.05, opacity: 0.5 },
      },
      grade: { exposure: 1.35, bloom: 0.85 },
    },
    floor: { kind: 'stone', tint: '#7d8478', repeat: 24, platformTint: '#868e82', platformRepeat: 6 },
    swatch: ['#031008', '#3ae060'],
    builder: 'tongnou',
    hidePlatform: true, // Dec 26: PBR ground is the floor; tinted disc removed
    pano: 'assets/stages/eastern-mind/tong-nou/pano.png', // held Eastern Mind bitmap, wired Dec 26 (was unwired)
    associatedFighters: ['diablo'],
  },
  {
    id: 'tree-of-life', name: 'TREE OF LIFE', tier: 'CANON LANDS',
    universe: 'Tree of Life (Ming-ken)', element: 'Wood',
    description: 'Land of Life. A colossal tree holds glowing souls like fruit; the Sha-mo Desert stretches to the horizon. Where souls begin.',
    dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
    spawns: { p1: -3.5, p2: 3.5 },
    lighting: {
      sky: [[0.0, '#0a1a2a'], [0.5, '#1a3a4a'], [0.8, '#c08040'], [1.0, '#5a3a20']],
      fog: ['#2a2018', 22, 70],
      hemi: ['#7a9aba', '#4a3a22', 1.7],
      sun: ['#ffca7a', 2.4, [-10, 7, 6]],
      rim: ['#4a7a5a', 0.6, [8, 6, -7]],
      fill: ['#ffe8c0', 0.9, [0, 4, 10]],
      // Lighting rig (worker 27): Wood land — pollen-light motes (bible:
      // "humid luminosity, pollen-light motes"), dawn-warm character key.
      rig: {
        charKey: ['#ffe0b0', 20, 7], rimBoost: 1.1,
        motes: { color: '#FFD76A', count: 260, size: 0.05, opacity: 0.5 },
      },
      grade: { exposure: 1.5, bloom: 0.7 },
    },
    floor: { kind: 'sand', tint: '#b89a72', repeat: 26, platformTint: '#c4a87e', platformRepeat: 6 },
    swatch: ['#0a1a2a', '#ffca7a'],
    builder: 'treelife',
    hidePlatform: true, // Dec 26: PBR ground is the floor; tinted disc removed
    pano: 'assets/stages/eastern-mind/tree-of-life/pano-wh.png', // WH canon pass: Sato DNA + Wood palette/soul-gold (see docs/research/eastern-mind-ai-pass.md)
    music: { land: 'life', palette: 'jungle greens + soul-gold', em: 'stage.intro.tree-of-life' },
    panoCropTop: 0.1, panoTint: '#b8b8b8',
    associatedFighters: ['saku-ra'],
  },
  {
    id: 'plains-of-chi-u', name: 'PLAINS OF CHI-U', tier: 'CANON LANDS',
    universe: 'Plains of Chi-U (Shi-chieng)', element: 'Fire',
    description: 'Land of Time. Scorched plains under a burning sky. The Fire Tower of Time burns and never collapses. Confrontation lives here.',
    dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
    spawns: { p1: -3.5, p2: 3.5 },
    lighting: {
      sky: [[0.0, '#1a0608'], [0.45, '#5a1410'], [0.75, '#c03a18'], [1.0, '#2a0a08']],
      fog: ['#2a0d08', 18, 60],
      hemi: ['#a87052', '#2a0f08', 1.55],
      sun: ['#ff6a2a', 2.8, [-11, 5, 5]],
      rim: ['#ff3a1a', 0.7, [8, 6, -7]],
      fill: ['#ffc0a0', 0.9, [0, 4, 10]],
      // Lighting rig (worker 27): Fire land — floating cinders (bible:
      // "heat shimmer, floating cinders"), ember character key, hot grade.
      rig: {
        charKey: ['#ffc0a0', 22, 7], rimBoost: 1.1,
        motes: { color: '#E85D1F', count: 240, size: 0.06, opacity: 0.55 },
      },
      grade: { exposure: 1.32, bloom: 0.65 },
    },
    floor: { kind: 'scorched', tint: '#8a7663', repeat: 24, platformTint: '#8a6c5c', platformRepeat: 6 },
    swatch: ['#1a0608', '#ff6a2a'],
    builder: 'chiu',
    hidePlatform: true, // Dec 26: PBR ground is the floor; tinted disc removed
    pano: 'assets/stages/eastern-mind/plains-of-chi-u/pano-wh.png', panoTint: '#cbb0a0',
    music: { land: 'time', palette: 'ember red + burning gold', em: 'stage.intro.plains-of-chi-u' },
    associatedFighters: ['michiko'],
    // Stage-break lane: scorched weak crust off-center — heavy slams break
    // through to the ember hollow below.
    breakables: [{ type: 'floor', x: 2.5, z: 0.5, r: 2.4, depth: 6 }],
  },
  {
    id: 'octagonal-shrine', name: 'OCTAGONAL SHRINE PAR-FANG', tier: 'CANON LANDS',
    universe: 'Central Mountain - The Source', element: 'Earth',
    description: 'Eight-sided, ancient, still. The sky above is the inside of the head - dark, vast, veined. The trial is inscribed in stone here.',
    dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
    spawns: { p1: -3.5, p2: 3.5 },
    lighting: {
      sky: 'veins',
      fog: ['#0a0810', 20, 62],
      hemi: ['#5c5c82', '#141018', 1.95],
      sun: ['#c0a080', 2.05, [-8, 9, 4]],
      rim: ['#6a5a8a', 0.6, [8, 6, -7]],
      fill: ['#d0c0b0', 0.7, [0, 4, 10]],
      // Lighting rig (worker 27): the Source — stillness; Moonface Pale
      // motes (Malakor thread), restrained grade ("absolute quiet").
      rig: {
        charKey: ['#f4e8d8', 18, 7], rimBoost: 1.0,
        motes: { color: '#C9B8E8', count: 120, size: 0.045, opacity: 0.45 },
      },
      grade: { exposure: 1.4, bloom: 0.7 },
    },
    floor: { kind: 'stone', tint: '#a49eb2', repeat: 26, platformTint: '#b2acc0', platformRepeat: 6, octagon: true },
    swatch: ['#0a0810', '#c0a080'],
    builder: 'parfang',
    hidePlatform: true, // Dec 26: PBR ground is the floor; tinted disc removed
    pano: 'assets/stages/eastern-mind/octagonal-shrine/pano-wh.png', // WH canon pass: Sato DNA + Earth palette/octagon geometry
    music: { land: 'source', palette: 'lantern gold + vermilion', em: 'stage.intro.octagonal-shrine' },
    associatedFighters: ['pantera'],
  },
  {
    id: 'helix-palace', name: 'HELIX PALACE', tier: 'CANON LANDS',
    universe: 'Helix Palace (Yui-wang)', element: 'Metal',
    description: 'Land of Desire. A spiraling palace with five glowing rooms - Greed, Appetite, Immortality, Sexual Desire, Destruction. Everything reflects.',
    dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
    spawns: { p1: -3.5, p2: 3.5 },
    lighting: {
      sky: [[0.0, '#0a0a18'], [0.5, '#1a1a3a'], [0.8, '#3a2a5a'], [1.0, '#140a20']],
      fog: ['#141020', 18, 58],
      hemi: ['#6a6ab0', '#1a1428', 1.25],
      sun: ['#c0d0ff', 1.35, [-9, 8, 5]],
      rim: ['#ff6ad0', 0.7, [8, 6, -7]],
      fill: ['#e0d0ff', 0.9, [0, 4, 10]],
      // Lighting rig (worker 27): Metal land — refracted light motes
      // (bible: "refracted light beams, floating dust as prisms"), cool key.
      rig: {
        charKey: ['#e8f0ff', 20, 7], rimBoost: 1.25,
        motes: { color: '#EAF6FF', count: 200, size: 0.05, opacity: 0.5 },
      },
      grade: { exposure: 1.12, bloom: 0.6 },
    },
    floor: { kind: 'metal', tint: '#a0a8b8', repeat: 20, platformTint: '#b0b8c8', platformRepeat: 5 },
    swatch: ['#0a0a18', '#ff6ad0'],
    builder: 'helix',
    // pano-wh retired from this def Dec 26: the real Pink Narwhal club
    // GLB is the set; the pano cylinder clashed with its walls.
    music: { land: 'desire', palette: 'mirror silver + deep violet', em: 'stage.intro.helix-palace' },
    glb: 'assets/stages/pink-narwhal/pink-narwhal.glb',
    hidePlatform: true,
    associatedFighters: ['purple-rain'],
    // Stage-break lane (T7 balcony break): the palace balcony edge — a heavy
    // hit there shatters the railing and drops the fight one level.
    breakables: [{ type: 'balcony', x: 5.5, z: 0, r: 2.2, w: 4.5, depth: 6 }],
  },
  {
    id: 'palace-of-dreaming', name: 'PALACE OF DREAMING', tier: 'CANON LANDS',
    universe: 'Palace of Dreaming (Mon-chien)', element: 'Water',
    description: 'Land of Dreaming. A palace that will not stay still - walls ripple, and the floor reflects a sky that is not there. Change is the only law.',
    dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
    spawns: { p1: -3.5, p2: 3.5 },
    lighting: {
      sky: [[0.0, '#0a1030'], [0.45, '#1a2a60'], [0.75, '#3a5ac0'], [0.9, '#7ab0e0'], [1.0, '#0a1030']],
      fog: ['#101838', 20, 64],
      hemi: ['#5a7ac0', '#1a2040', 1.8],
      sun: ['#9ac0ff', 2.0, [-9, 7, 6]],
      rim: ['#4ae0ff', 0.8, [8, 6, -7]],
      fill: ['#c0e0ff', 0.9, [0, 4, 10]],
      // Lighting rig (worker 27): Water land — bioluminescent drift
      // (bible: "bioluminescent drift... underwater while breathing air").
      rig: {
        charKey: ['#c8f0ff', 20, 7], rimBoost: 1.2,
        motes: { color: '#4FD8E8', count: 220, size: 0.055, opacity: 0.5 },
      },
      grade: { exposure: 1.28, bloom: 0.7 },
    },
    floor: { kind: 'dream', tint: '#a8b2d4', repeat: 18, platformTint: '#b6c0de', platformRepeat: 5 },
    swatch: ['#0a1030', '#4ae0ff'],
    builder: 'dreaming',
    hidePlatform: true, // Dec 26: PBR ground is the floor; tinted disc removed
    pano: 'assets/stages/eastern-mind/palace-of-dreaming/pano-wh.png', panoTint: '#93a5c9',
    introVideo: '../teardown/eastern-mind/stage-3-palace-of-dreaming/video/W_RMEYE.mp4', // the land's own room film
    music: { land: 'dreaming', palette: 'indigo + ripple cyan', em: 'stage.intro.palace-of-dreaming' },
    associatedFighters: ['waterfall'],
  },
  {
    id: 'phantom-marketplace', name: 'PHANTOM MARKETPLACE', tier: 'CANON LANDS',
    universe: 'The Liminal Bazaar', element: 'Spirit',
    description: 'A liminal bazaar under the Eyeball Mountains, where the Trader buys and sells elemental forces. An audience of eyeball mountains.',
    dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
    spawns: { p1: -3.5, p2: 3.5 },
    lighting: {
      sky: [[0.0, '#0c0a20'], [0.5, '#241a4a'], [0.78, '#6a3a7a'], [1.0, '#180f28']],
      fog: ['#160f28', 20, 62],
      hemi: ['#7a6aba', '#241a38', 1.7],
      sun: ['#ffaa6a', 2.0, [-10, 6, 6]],
      rim: ['#b06ae0', 0.7, [8, 6, -7]],
      fill: ['#ffd0a0', 0.8, [0, 4, 10]],
      // Lighting rig (worker 27): liminal bazaar — Malakor-thread primary
      // zone. Nostalgia Haze motes, Trader-gold character key.
      rig: {
        charKey: ['#ffd76a', 20, 7], rimBoost: 1.2,
        motes: { color: '#8A6FB8', count: 200, size: 0.055, opacity: 0.5 },
      },
      grade: { exposure: 1.5, bloom: 0.8 },
    },
    floor: { kind: 'stone', tint: '#8d7d94', repeat: 26, platformTint: '#9a8aa2', platformRepeat: 6 },
    swatch: ['#0c0a20', '#b06ae0'],
    builder: 'marketplace',
    hidePlatform: true, // Dec 26: PBR ground is the floor; tinted disc removed
    pano: 'assets/stages/eastern-mind/phantom-marketplace/pano-wh.png', // WH canon pass: Sato DNA + Trader gold/Malakor thread
    music: { land: 'liminal', palette: 'trader gold + sigil violet', em: 'stage.intro.phantom-marketplace' },
    associatedFighters: ['skull'],
  },
  /* ---------------- CAPE JONES ARENAS (2026-10-24 owner directives 20:35 + 20:38 CDT) ----------------
     Two Cape Jones show arenas, tier 'CAPE JONES', wired into stage select
     by the STAGE_TIERS loop in main.js (no main.js change needed).
     Stage ids are coordinated with the music-wiring lane: 'cape-jones-arena'
     is the id the Cape Jones music pool already tags (PR #1037 library:
     Ghost Surf Rock + 7 interchange tracks); 'cape-jones-halloween-beach'
     is the new id the music lane must tag with the same rotation set.
     Neither def names an obj/glb/pano/map asset in v1, so Lane 5's
     preloadStage warms nothing and fight-load has no arena-asset 404
     surface. The v1 set is built by the builders below in the established
     canon-stage style (buildBase sky/floor/lighting + set dressing);
     the REAL-ASSET upgrades are tracked per element in
     docs/arenas/cape-jones-arenas.md and are NOT claimed as shipped here:
     house GLB = cape-jones living_room.blend export (pending),
     beach prop GLBs = open-source beach pack (pending download).
     When a real GLB lands, a follow-up PR adds the glb field and switches
     the builder to the GLB-with-fallback pattern (buildHelix precedent).
     No breakables are declared on either def, so Lane 5's stage-levels.js
     gives both the generic treatment (upper + wall-broken 8.4 -> 12.9)
     once PR #1061 merges. ARENA COLOR/LOCK: the beach sky stops, fog and
     grade below are LOCKED — dark purple, lean-colored, heavy/thick/dirty
     purple, thick atmosphere. Do not brighten or clean them up; any later
     change needs the user explicitly saying so. */
  {
    id: 'cape-jones-arena', name: 'CAPE JONES ARENA', tier: 'CAPE JONES',
    universe: "Cape Jones's house (home turf)", element: 'Spirit',
    description: "Cape Jones's home turf — the living room from his show, where he flies in through the TV. CRT portal glows, LED wash hums, recliner stays empty.",
    dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
    spawns: { p1: -3.5, p2: 3.5 },
    lighting: {
      sky: [[0.0, '#0a0812'], [0.5, '#1c1226'], [0.8, '#3a2030'], [1.0, '#120a14']],
      fog: ['#120a14', 18, 60],
      hemi: ['#9a8a76', '#241a12', 1.95],
      sun: ['#ffc890', 2.0, [-8, 7, 5]],
      rim: ['#7a6ac0', 0.5, [8, 6, -7]],
      fill: ['#ffe0c0', 1.25, [0, 4, 10]],
      rig: {
        charKey: ['#ffe0b8', 20, 7], rimBoost: 1.1,
        motes: { color: '#FFC85C', count: 120, size: 0.05, opacity: 0.5 },
      },
      grade: { exposure: 1.65, bloom: 0.5 },
    },
    floor: { kind: 'wood', tint: '#9a7854', repeat: 90, platformTint: '#a88762', platformRepeat: 5 },
    swatch: ['#1c1226', '#ffc890'],
    builder: 'capehouse',
    hidePlatform: true, // Dec 26: PBR ground is the floor; tinted disc removed
    associatedFighters: ['cyborgx'],
    // Music coordination (music lane owns game/data/music-library.json):
    // pool id the Ghost Surf Rock rotation set is tagged with.
    musicStageId: 'cape-jones-arena',
    // House-reading caveat (correctable): the directive says the arena is
    // "like / set at Cape Jones's house". This def plays the fight in the
    // house set at standard WH bounds; the canon room scale in
    // stages/cape-house/STAGE-SPEC.md is 7.0 x 6.0 m (show-room scale).
    // If the user corrects the reading to literal room bounds, dims is a
    // one-line change — the set dressing does not move.
    glb: 'assets/stages/cape-house/living-room.glb', // held living-room set, wired Dec 26 (was pending)
    source: { show: 'Cape Jones 3D show', spec: 'stages/cape-house/STAGE-SPEC.md', blend: 'mhvnsnt/cape-jones:3d-assets/living_room.blend' },
  },
  {
    id: 'cape-jones-halloween-beach', name: 'HALLOWEEN BEACH', tier: 'CAPE JONES',
    universe: 'Cape Jones show location (Halloween beach)', element: 'Spirit',
    description: 'A Halloween beach under a dark purple lean-colored sky. Hooded figures watch from the dunes, eyes float over the surf, jack-o-lanterns grin from the sand. Spooky-fun, Scooby-Doo mystery — not grimdark. A Cape Jones show location.',
    dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
    spawns: { p1: -3.5, p2: 3.5 },
    lighting: {
      // LOCKED SKY (arena color/lock law): dark purple, lean-colored,
      // heavy, thick, dirty purple. Every stop is dark and muted; the
      // lightest stop (#4a2444) is still murky. Never brighten this.
      sky: [[0.0, '#0d0716'], [0.45, '#241038'], [0.72, '#3d1c4e'], [0.88, '#4a2444'], [1.0, '#160a1e']],
      fog: ['#1c0f2a', 14, 55],
      hemi: ['#4a3560', '#140a1c', 1.2],
      sun: ['#9a7aaa', 1.1, [-8, 9, 4]],
      rim: ['#5a4a9a', 0.7, [8, 6, -7]],
      fill: ['#8a6a9a', 0.85, [0, 4, 10]], // set fill only; locked sky/fog/grade untouched
      rig: {
        charKey: ['#c0a0d0', 16, 7], rimBoost: 1.1,
        motes: { color: '#8A5AC0', count: 120, size: 0.05, opacity: 0.5 },
      },
      grade: { exposure: 1.1, bloom: 0.6 },
    },
    floor: { kind: 'sand', tint: '#8d7488', repeat: 26, platformTint: '#9a8296', platformRepeat: 6 },
    swatch: ['#241038', '#ff8a3a'],
    builder: 'capebeach',
    hidePlatform: true, // Dec 26: PBR ground is the floor; tinted disc removed
    associatedFighters: ['cyborgx'],
    // Music coordination: NEW id the music lane must tag with the same
    // Ghost Surf Rock rotation set (Ghost Surf Rock first, interchange
    // tracks rotating around it) + modes ['battle'] for fight rotation.
    musicStageId: 'cape-jones-halloween-beach',
    source: { reference: 'Malakor dark fantasy (TikTok visual reference: hooded figures, floating eyes, medieval mysticism, cosmic horror, deep purple + blue palettes, alchemical/occult symbols)', pack: 'reodesuxz Low Poly Beach Lifeguard & Boardwalk Pack (itch.io, GLB, free for commercial use, no attribution required)' },
  },
];

/* ---------------- Tekken 3 retro stages ----------------
   Real teardown geometry + real teardown textures: panorama shells
   from T3 TMD records (teardown/tekken3/stages/{letter}/) with
   texture atlases decoded from the stage texture ARCs (BNS 36-50)
   by docs/arenas/t3-texture-pipeline/. TMD per-packet RGB rides as
   vertex colors; panoTint remains as the no-texture fallback.
   Home-fighter attribution from each stage.json. */
const T3_RETRO = [
  // letter, name, fighters, palette notes, panoTint, floor kind/tint, sky, fog, sun, hemi
  ['a', 'PAUL / BRYAN', 'Paul, Bryan', '#7a5a3a', 'stone', '#a89a90',
   [[0.0,'#1a1430'],[0.5,'#3a2a50'],[0.8,'#c06a3a'],[1.0,'#2a1626']], '#1a1428', '#ff9a5c', '#5a5a8a'],
  ['b', 'LAW / KUMA / PANDA', 'Law, Kuma, Panda', '#5a3a6a', 'stone', '#8a7a9a',
   [[0.0,'#0a0a24'],[0.5,'#1a1a44'],[0.8,'#c03a8a'],[1.0,'#160a20']], '#120a20', '#ff6aca', '#5a5aba'],
  ['c', 'YOSHIMITSU / MOKUJIN', 'Yoshimitsu, Mokujin', '#3a6a4a', 'stone', '#8a9a8a',
   [[0.0,'#0a1a14'],[0.5,'#1a3a2a'],[0.8,'#7aca9a'],[1.0,'#0c1410']], '#0c1410', '#9ae0ba', '#4a6a5a'],
  ['d', 'XIAOYU', 'Xiaoyu', '#c07a9a', 'stone', '#c0a0b0',
   [[0.0,'#1a2a5a'],[0.5,'#3a5aca'],[0.8,'#ff9aca'],[1.0,'#2a1a3a']], '#1a1430', '#ffb0d0', '#6a7aca'],
  ['e', 'HWOARANG', 'Hwoarang', '#6a6a3a', 'scorched', '#9a8a5a',
   [[0.0,'#1a1008'],[0.5,'#4a2a14'],[0.8,'#e08a3a'],[1.0,'#241208']], '#201408', '#ff9a4a', '#8a6a4a'],
  ['f', 'LEI', 'Lei', '#3a6a5a', 'stone', '#7a9a8a',
   [[0.0,'#0a1420'],[0.5,'#14324a'],[0.8,'#3aca8a'],[1.0,'#0c1820']], '#0c1620', '#6ae0aa', '#4a6a7a'],
  ['g', 'OGRE', 'Ogre, True Ogre', '#6a4a3a', 'stone', '#9a8a7a',
   [[0.0,'#140c08'],[0.5,'#3a2014'],[0.8,'#c05a2a'],[1.0,'#1c100a']], '#181008', '#ff7a3a', '#6a5040'],
  ['i', 'JIN', 'Jin', '#9abaca', 'stone', '#bacae0',
   [[0.0,'#1a2a3a'],[0.5,'#3a5a7a'],[0.8,'#badef0'],[1.0,'#203040']], '#182430', '#c0e0ff', '#6a8aaa'],
  ['j', 'NINA / ANNA / GUN JACK', 'Nina, Anna, Gun Jack', '#4a3a6a', 'stone', '#8a7a9a',
   [[0.0,'#0c0a1c'],[0.5,'#241a44'],[0.8,'#7a5aca'],[1.0,'#120c20']], '#100c20', '#a07aea', '#5a4a8a'],
  ['k', 'EDDY / TIGER', 'Eddy, Tiger', '#c0a05a', 'sand', '#d0b070',
   [[0.0,'#1a3a5a'],[0.5,'#2a7a9a'],[0.8,'#7adaca'],[1.0,'#1a3a3a']], '#142a30', '#ffe08a', '#5a9aba'],
  ['l', 'KING', 'King', '#8a2a2a', 'stone', '#b08a7a',
   [[0.0,'#1c0a0a'],[0.5,'#4a1414'],[0.8,'#e04a2a'],[1.0,'#200c0c']], '#180c0c', '#ff8a4a', '#8a4a4a'],
  ['m', 'JULIA / HEIHACHI', 'Julia, Heihachi', '#2a5a3a', 'stone', '#7a9a7a',
   [[0.0,'#0a140c'],[0.5,'#1a3a20'],[0.8,'#5aca6a'],[1.0,'#0c140c']], '#0c140c', '#8ae09a', '#4a6a4a'],
  ['n', 'XIAOYU / JIN', 'Xiaoyu, Jin (alt)', '#6a3a8a', 'stone', '#9a7aba',
   [[0.0,'#120a24'],[0.5,'#2a1a54'],[0.8,'#9a5ae0'],[1.0,'#160f28']], '#120e24', '#b07aea', '#5a4a9a'],
  ['t', 'GON', 'Gon', '#3a7a3a', 'stone', '#8aaa7a',
   [[0.0,'#0a1a0c'],[0.5,'#1a4a20'],[0.8,'#8ae05a'],[1.0,'#0c1c0c']], '#0c180c', '#aae07a', '#4a7a4a'],
  ['u', 'DOCTOR B.', 'Doctor B.', '#7a9aba', 'metal', '#a0b0c0',
   [[0.0,'#0c1420'],[0.5,'#1a2a44'],[0.8,'#5a9ae0'],[1.0,'#0e1626']], '#0e1624', '#9ac0ff', '#5a6a8a'],
];
for (const [letter, label, fighters, panoTint, floorKind, floorTint, sky, fogC, sunC, hemiC] of T3_RETRO) {
  STAGES.push({
    id: `t3-${letter}`,
    name: `T3 RETRO: ${label}`,
    tier: 'TEKKEN RETRO',
    universe: 'Tekken 3 (legacy)',
    element: 'Retro',
    description: `Real Tekken 3 panorama (${fighters}) — real TMD geometry with the decoded texture atlas.`,
    dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
    spawns: { p1: -3.5, p2: 3.5 },
    lighting: {
      sky, fog: [fogC, 18, 60],
      hemi: [hemiC, '#1a1420', 1.6],
      sun: [sunC, 2.2, [-10, 7, 5]],
      rim: [sunC, 0.6, [8, 6, -7]],
      fill: ['#ffe0c0', 0.8, [0, 4, 10]],
    },
    // FIX (Muse Fringe, Dec 26): no tinted octagon platform disc under a
    // real backdrop — that disc + tinted ground plane was the flat
    // "colored floor" filling half the frame. Far ground keeps the real
    // PBR floor set (PR #2171 route) graded per stage by floorTint
    // (Dec 27: neutral #8a8a8a + repeat 26 read as one flat colored
    // plane in the T3 contact sheet; repeat 14 lets the real PBR
    // features read at fight scale) until the per-stage T3 floor
    // TIM is extracted from the stage ARC (named follow-up; the
    // panorama packets do not carry the floor texture).
    floor: { kind: floorKind, tint: floorTint, repeat: 14, platformTint: floorTint, platformRepeat: 6 },
    hidePlatform: true,
    swatch: [sky[0][1], sunC],
    builder: 't3retro',
    obj: `assets/stages/t3/stg_${letter}_panorama.obj`,
    map: `assets/stages/t3/stg_${letter}_atlas.png`,
    panoTint,
    homeFighters: fighters,
  });
}


/* ---------------- WWF NO MERCY ARENAS ----------------
   DEDUPED (lane 2, 2026-12-21): the 17 arenas were registered TWICE —
   an OBJ tier (tier 'WRESTLING', ids nm-arena-…, nm-backstage-…, nm-lobby,
   game/assets/stages/no-mercy/ OBJ files) and a GLB tier (tier 'WWF NO MERCY',
   ids nm-…, game/assets/stages/nomercy/ GLB files) — the same arena twice in
   stage select. The GLB tier is canonical (real AKI geometry + ring
   ropes/posts, per-arena dims/camera/interior tuning) and is the only
   registration now: one entry per arena. The OBJ files stay in the repo
   (nothing deleted); buildNoMercy's def.obj path stays for any future
   OBJ-only arena. No code referenced the retired OBJ-tier ids. */

/* ---------------- URBAN REIGN ARENAS (Lane 4 follow-ons, 2026-11-08) ----
   6 real arena shells from teardown/urban-reign/stages/ (stage003/004/028/
   029/030/031.ppk), decoded with the Redux Editor's meshes.load and exported
   to game/assets/stages/ur/stageNNN.obj (vertices + UVs + decoded vertex
   colors, metres). stage020.ppk is NOT here: its only VMD fails read_mesh
   (command-walk reads past EOF) in every in-VM reader — the named route is
   the Editor on Windows. Names are PROPOSED labels (the PPK ids) — Jay
   names these arenas; the measured source place per arena is in
   UR-STAGE-MISSION-DECODE.md, NOT in the game strings (UR stage names stay
   in the teardown). Textures wired 2026-12-21: original PPK atlas + per-draw face groups (docs/ARENA-ROSTER-FINISH-20261221.md). Restored 2026-12-21 after lanes E/F (b4349b5) dropped the map wiring. */
const URBAN_REIGN = [
  // ppk, PROPOSED label, verts, tris, panoTint, mean vertex color,
  // urView [shellScale, shellZ, exposureTint] — Dec 26 rest-19 fix:
  // the decoded brawler rooms sit ON the fight plane (truck/cart/
  // pillar at origin filled the frame, camera inside geometry).
  // Scale up + push the real shell behind the fight plane so the
  // room reads as the arena backdrop and the fight space is clear;
  // 030/031 vertex bake is blown, so their material tint pulls down.
  ['stage003', 'UR Arena 003', 57621, 36953, '#ffffff', '#cbcac9', [1.3, -10, 0.82]],
  ['stage004', 'UR Arena 004', 38747, 22769, '#ffffff', '#847a72', [1.35, -9, 1.2]],
  ['stage028', 'UR Arena 028', 26759, 16117, '#ffffff', '#7e746e', [1.4, -9.5, 1.05]],
  ['stage029', 'UR Arena 029', 77032, 49442, '#ffffff', '#9e9e9b', [1.25, -10, 1.05]],
  ['stage030', 'UR Arena 030', 34873, 20757, '#ffffff', '#999791', [1.3, -10, 0.72]],
  ['stage031', 'UR Arena 031', 46941, 28017, '#ececed', '#ececed', [1.3, -10, 0.64]],
];
for (const [ppk, label, verts, tris, tint, meanHex, urView] of URBAN_REIGN) {
  STAGES.push({
    id: `ur-${ppk}`,
    name: label,
    tier: 'URBAN REIGN',
    universe: 'Urban Reign (legacy)',
    element: 'Retro',
    description: `Real Urban Reign arena — decoded stage geometry (${verts} verts, ${tris} tris) from ${ppk}.ppk. PROPOSED name — Jay names this arena. Real decoded textures wired via GS atlas (lane I).`,
    dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
    spawns: { p1: -3.5, p2: 3.5 },
    lighting: {
      sky: [[0.0, '#0a0a18'], [0.55, '#1a2a3a'], [0.85, '#7ab0d0'], [1.0, '#0a0a18']],
      fog: ['#0a0a18', 34, 120],
      hemi: ['#8a8aa8', '#1a1420', 1.5],
      sun: ['#ffe0c0', 2.2, [-10, 8, 5]],
      rim: ['#ffe0c0', 0.6, [8, 6, -7]],
      fill: ['#ffe0c0', 0.8, [0, 4, 10]],
    },
    floor: { kind: 'stone', tint: '#5a5a5a', repeat: 26, platformTint: '#5a5a5a', platformRepeat: 6 },
    swatch: [meanHex, '#ffe0c0'],
    builder: 'urstage',
    urView,
    obj: `assets/stages/ur/${ppk}.obj`,
    map: `assets/stages/ur/${ppk}_atlas.png`,
    panoTint: tint,
    hidePlatform: true, // the decoded stage carries its own floor at y=0
  });
}

/* ---- SUN RĀ — THE STARING SKY (boss stage; Kevin's home base) ---- */
STAGES.push({
  id: 'sunra',
  name: 'SUN RĀ — THE STARING SKY',
  tier: 'BOSS STAGES',
  universe: "God Molecule fever-dream (Sun Rā's arena)",
  element: 'Curse',
  description: "Mars floats in the sky — cobalt head, bleeding eyes that never blink — with Mercury→Neptune+Pluto on inclined orbits around him. Fever-dream floor zoned by the four lands; Central Mountain is Kevin's home turf. Malakor-occult sigils ring the arena.",
  dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
  spawns: { p1: -3.5, p2: 3.5 },
  lighting: {
    sky: [[0.0, '#020208'], [0.5, '#0a0a24'], [0.78, '#1a1040'], [0.9, '#4a1030'], [1.0, '#0a0512']],
    fog: ['#0a0818', 25, 95],
    hemi: ['#4a4aa8', '#0a0512', 1.95],
    sun: ['#ff4a3a', 2.0, [-10, 8, 6]],
    rim: ['#4a6aff', 0.8, [8, 7, -8]],
    fill: ['#8a7aff', 0.7, [0, 5, 12]],
  },
  floor: { kind: 'dark', tint: '#8a8aa8', repeat: 40, platformTint: '#6a6a8a', platformRepeat: 8 },
  swatch: ['#050510', '#ff3a2a'],
  builder: 'sunra',
  homeFighters: 'Sun Rā, Kevin',
  associatedFighters: ['sun-ra', 'baek'],
  // God Molecule canon: per-land musical palettes + continuous music across
  // reality transitions ("the cut carries the story"). Consumed by audio.js
  // when the per-land palette wiring lands (follow-up).
  music: { land: 'dreaming', palette: 'fluid ambient textures', continuous: true },
});

/* ---------------- WWF NO MERCY arenas ----------------
   Real N64 arena geometry: teardown/wwf-no-mercy/arenas/*.obj
   (AkiModel assemblies) converted to GLB by
   tools/stage-arena-pull/convert_nomercy.py — vertex colors from
   the .vc sidecars, fighting surface at y=0, uniform 0.007 scale.
   Template pieces (ring posts, turnbuckles, apron skirts, cage
   walls, announce table) ship in the ROM without placement data
   and are omitted; the builder re-adds procedural posts+ropes. */
const NM_ARENAS = [
  // nm-raw, RAW IS WAR, arena_raw.glb
  ['nm-raw', 'RAW IS WAR', 'arena_raw', true, '',
   14, 14, 5.2, -2.8, 2.8,
   '#ff6a5a', '#0a0508', '#3a0a10', '#140608', '#7a4a4a',
   `The real No Mercy RAW arena: titan tron, ramp, crowd bowl, ring. Template pieces (posts, ropes, aprons) omitted — ropes rebuilt procedurally.`],
  // nm-smackdown, SMACKDOWN, arena_smackdown.glb
  ['nm-smackdown', 'SMACKDOWN', 'arena_smackdown', true, '',
   14, 14, 5.2, -2.8, 2.8,
   '#6a9aff', '#04060e', '#0a1a3a', '#060a14', '#4a5a7a',
   `The real No Mercy SmackDown arena: blue stage set, oval tron, crowd bowl, ring.`],
  // nm-royal-rumble, ROYAL RUMBLE, arena_royal_rumble.glb
  ['nm-royal-rumble', 'ROYAL RUMBLE', 'arena_royal_rumble', true, '',
   14, 14, 5.2, -2.8, 2.8,
   '#b07aea', '#0a0612', '#2a1040', '#0c0816', '#5a4a7a',
   `The real No Mercy Royal Rumble arena.`],
  // nm-wrestlemania, WRESTLEMANIA, arena_wrestlemania.glb
  ['nm-wrestlemania', 'WRESTLEMANIA', 'arena_wrestlemania', true, '',
   14, 14, 5.2, -2.8, 2.8,
   '#ffca5a', '#0c0804', '#3a2408', '#100a06', '#7a6a4a',
   `The real No Mercy WrestleMania arena: grand stage, gold trim.`],
  // nm-king-of-the-ring, KING OF THE RING, arena_king_of_the_ring.glb
  ['nm-king-of-the-ring', 'KING OF THE RING', 'arena_king_of_the_ring', true, '',
   14, 14, 5.2, -2.8, 2.8,
   '#ff8a6a', '#0c0408', '#40101a', '#12060a', '#7a4a5a',
   `The real No Mercy King of the Ring arena.`],
  // nm-summerslam, SUMMERSLAM, arena_summerslam.glb
  ['nm-summerslam', 'SUMMERSLAM', 'arena_summerslam', true, '',
   14, 14, 5.2, -2.8, 2.8,
   '#ff9a3a', '#0c0804', '#402408', '#120c06', '#7a6a4a',
   `The real No Mercy SummerSlam arena.`],
  // nm-survivor-series, SURVIVOR SERIES, arena_survivor_series.glb
  ['nm-survivor-series', 'SURVIVOR SERIES', 'arena_survivor_series', true, '',
   14, 14, 5.2, -2.8, 2.8,
   '#5a7aff', '#04060c', '#0a1430', '#060a12', '#4a5a7a',
   `The real No Mercy Survivor Series arena.`],
  // nm-backlash, BACKLASH, arena_backlash.glb
  ['nm-backlash', 'BACKLASH', 'arena_backlash', true, '',
   14, 14, 5.2, -2.8, 2.8,
   '#ff4a4a', '#0a0404', '#380a0a', '#120606', '#7a4a4a',
   `The real No Mercy Backlash arena.`],
  // nm-armageddon, ARMAGEDDON, arena_armageddon.glb
  ['nm-armageddon', 'ARMAGEDDON', 'arena_armageddon', true, '',
   14, 14, 5.2, -2.8, 2.8,
   '#9aaa8a', '#060806', '#1a2416', '#0a0c08', '#5a6a5a',
   `The real No Mercy Armageddon arena.`],
  // nm-no-mercy, NO MERCY, arena_no_mercy.glb
  ['nm-no-mercy', 'NO MERCY', 'arena_no_mercy', true, '',
   14, 14, 5.2, -2.8, 2.8,
   '#a06aea', '#080410', '#200a3a', '#0c0616', '#5a4a7a',
   `The real No Mercy PPV arena: purple truss, No Mercy tron.`],
  // nm-cage, STEEL CAGE, arena_cage.glb
  ['nm-cage', 'STEEL CAGE', 'arena_cage', true, 'cage',
   12, 12, 4.6, -2.5, 2.5,
   '#aab0c0', '#060608', '#1a1a22', '#0a0a0e', '#5a5a6a',
   `The real No Mercy cage-match arena. Cage wall pieces ship as ROM templates (no placement data) — pending the arena-code RE lane.`],
  // nm-bar, BACKSTAGE: BAR, backstage_bar_lounge.glb
  ['nm-bar', 'BACKSTAGE: BAR', 'backstage_bar_lounge', false, '',
   6, 8, 2.8, -2, 2,
   '#ffca8a', '#0a0604', '#241408', '#0e0a06', '#6a5a4a',
   `Real No Mercy backstage bar/lounge: bottles, counter, chairs. Falls-count-anywhere energy.`],
  // nm-boiler-room, BACKSTAGE: BOILER ROOM, backstage_boiler_room.glb
  ['nm-boiler-room', 'BACKSTAGE: BOILER ROOM', 'backstage_boiler_room', false, '',
   10, 6, 4.5, -2.5, 2.5,
   '#ff9a5a', '#080604', '#201410', '#0c0806', '#6a5a4a',
   `Real No Mercy boiler room: pipes, tanks, industrial gloom.`],
  // nm-hallway, BACKSTAGE: HALLWAY, backstage_hallway.glb
  ['nm-hallway', 'BACKSTAGE: HALLWAY', 'backstage_hallway', false, '',
   5, 15, 2.2, -2, 2,
   '#c0c8d8', '#060608', '#14161c', '#0a0a0c', '#5a5e6a',
   `Real No Mercy backstage hallway: long corridor brawl.`],
  // nm-locker-room, BACKSTAGE: LOCKER ROOM, backstage_locker_room.glb
  ['nm-locker-room', 'BACKSTAGE: LOCKER ROOM', 'backstage_locker_room', false, '',
   10, 7, 4.5, -2.5, 2.5,
   '#ffd8a0', '#080604', '#1c140c', '#0c0806', '#6a5e4a',
   `Real No Mercy locker room: lockers, benches, chairs, whiteboard.`],
  // nm-parking-lot, BACKSTAGE: PARKING LOT, backstage_parking_lot.glb
  ['nm-parking-lot', 'BACKSTAGE: PARKING LOT', 'backstage_parking_lot', false, '',
   15, 14, 6.5, -3, 3,
   '#9ab0d0', '#04060a', '#101820', '#080a0e', '#5a6a7a',
   `Real No Mercy parking lot: cars, open asphalt, room to brawl.`],
  // nm-lobby-glb, LOBBY, lobby.glb
  ['nm-lobby-glb', 'LOBBY', 'lobby', false, '',
   11, 11, 5, -3, 3,
   '#d0b89a', '#080604', '#1a140e', '#0c0806', '#6a5e4a',
   `Real No Mercy lobby/gorilla position: the area just behind the curtain.`],
];
// Dec 26 wrestling lane exposure gate (measured on Dec 26 captures,
// target mean luminance 55-85, blown <0.5%): rings were 43-61 mean,
// parking 14.8, bar/lobby/boiler 25-30, hallway/locker blown.
const NM_EXPOSURE = {
  'nm-raw': 1.42, 'nm-smackdown': 1.42, 'nm-royal-rumble': 1.42,
  'nm-wrestlemania': 1.28, 'nm-king-of-the-ring': 1.38, 'nm-summerslam': 1.34,
  'nm-survivor-series': 1.46, 'nm-backlash': 1.46, 'nm-armageddon': 1.38,
  'nm-no-mercy': 1.5, 'nm-cage': 1.36, 'nm-bar': 2.2,
  'nm-boiler-room': 2.1, 'nm-hallway': 1.75, 'nm-locker-room': 1.5,
  'nm-parking-lot': 2.0, 'nm-lobby-glb': 2.2,
};
for (const [sid, nmName, glb, ropes, cageFlag, w, d, wall, s1, s2, sunC, sky0, sky1, fogC, hemiC, nmDesc] of NM_ARENAS) {
  STAGES.push({
    id: sid, name: nmName, tier: 'WWF NO MERCY',
    universe: 'WWF No Mercy (N64)', element: 'Wrestling',
    description: nmDesc + ' Extracted from the No Mercy ROM (Rev-A).',
    dims: { width: w, depth: d, wallDistance: wall },
    spawns: { p1: s1, p2: s2 },
    lighting: {
      sky: [[0.0, sky0], [0.6, sky1], [1.0, sky0]],
      fog: [fogC, 20, 70],
      hemi: [hemiC, '#0a0a0c', 1.5],
      sun: [sunC, 2.0, [-10, 7, 5]],
      rim: [sunC, 0.5, [8, 6, -7]],
      fill: ['#ffe0c0', 0.7, [0, 4, 10]],
      grade: { exposure: NM_EXPOSURE[sid] || 1.45, bloom: 0.45 },
    },
    floor: { kind: 'dark', tint: '#1c1c22', repeat: 30, platformTint: '#22222a', platformRepeat: 6 },
    swatch: [sky1, sunC],
    builder: 'nomercy',
    glb: `assets/stages/nomercy/${glb}.glb`,
    hidePlatform: true, // the GLB carries its own fighting surface
    ropes,
    cage: cageFlag === 'cage',
    associatedFighters: [],
  });
}
/* Per-stage camera + interior lighting: the cage camera sits INSIDE the
   walls; backstage rooms are small enclosed spaces needing their own
   camera distance and warm interior lights. */
for (const [sid, camDist, interior, camAngle] of [
  ['nm-cage', 10.4, false, 0], ['nm-bar', 7.5, true, 0],
  ['nm-boiler-room', 8.5, true, 0], ['nm-hallway', 7.5, true, 0],
  ['nm-locker-room', 8.5, true, 0], ['nm-parking-lot', 7, false, 32],
  ['nm-lobby-glb', 8.5, true, 28],
]) {
  const s = STAGES.find((x) => x.id === sid);
  if (s) { s.camDist = camDist; if (interior) s.interior = true; if (camAngle) s.camAngle = camAngle; }
}
// Dec 26 wrestling lane camera sightlines: ring arenas get a broadcast
// pose (pulled back + raised, camHeight/camLookY read in scene.js) so
// apron, floor, barricade and crowd tiers read and foreground ropes sit
// below fighter waist height instead of cutting the frame in thirds.
// The cage camera sits OUTSIDE and ABOVE the front wall (owner Dec 26
// 23:06: "U removed the cage from the cage arena" — the front wall is
// NEVER faded/ghosted/removed; the fight reads THROUGH the chainlink
// and over the top beam, like a broadcast steel-cage shot).
for (const s of STAGES) {
  if (s.tier === 'WWF NO MERCY' && s.ropes && !s.cage) {
    s.camDist = 9.6; s.camHeight = 3.6; s.camLookY = 0.65;
  }
  if (s.id === 'nm-cage') { s.camHeight = 5.2; s.camLookY = 0.8; }
  if (s.id === 'cape-jones-arena') { s.camDist = 10.5; s.camHeight = 3.2; s.camLookY = 1.0; }
}
// Explicit elevated poses for backstage areas (the default fighting
// camera sits inside pillars/walls/clutter at eye level; poses are
// framed on each room's held GLB bounds, sightline to fight plane).
for (const [sid, pos, tgt] of [
  ['nm-bar', [3.4, 2.3, 5.0], [0, 0.6, -0.5]],
  ['nm-boiler-room', [4.4, 2.7, 5.8], [0, 0.5, 0]],
  ['nm-hallway', [0, 1.9, 6.4], [0, 1.0, -3]],
  ['nm-locker-room', [4.4, 2.5, 5.6], [0, 0.5, 0]],
  ['nm-parking-lot', [9, 5.0, 11], [0, 0.4, 0]],
  ['nm-lobby-glb', [-5.2, 3.2, 6.2], [0.5, 0.5, 0]],
]) {
  const s = STAGES.find((x) => x.id === sid);
  if (s) { s.camPos = pos; s.camTgt = tgt; }
}

/* Thumbnails: rendered own-eyes shots, one per stage
   (tools/stage-arena-pull/render_gallery.py). The select screen shows the
   thumbnail and falls back to the palette swatch when the file is absent. */
/* ---- VOID GRID (practice) + LIMINAL CHAMBER (interim) ----
   Owner 2026-12-25 rename law (game/js/arenas-void-grid-liminal.js):
   grey void + grid floor = VOID GRID practice arena, never "liminal".
   LIMINAL CHAMBER = hyperbolic-time-chamber-modeled Rin story arena;
   interim real GLB (Sketchfab CC-BY, Daisie, china-dragon dome reskin,
   PR #2164) fieldable in stage select / fight flow now; Sparking! ZERO
   Map006 extract (0/9 categories held) is the ultimate swap-in.
   Flat procedural liminal builder is owner-rejected/banned.
   Ground circle: liminal + underwater only (owner). — Muse Cape */
STAGES.push({
  id: 'void-grid', name: 'VOID GRID', tier: 'PRACTICE',
  universe: 'Practice Arena', element: 'Void',
  description: 'Grey void, grid floor. Practice/training fights. Renamed from the Opening proof data label "liminal" (owner 2026-12-25).',
  dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
  spawns: { p1: -3.5, p2: 3.5 },
  lighting: {
    sky: [[0.0, '#101014'], [0.6, '#1c1c22'], [1.0, '#0a0a0e']],
    fog: ['#14141a', 22, 70],
    hemi: ['#9a9ab0', '#22222c', 1.6],
    sun: ['#ffffff', 2.2, [-8, 10, 6]],
    rim: ['#8a8aff', 0.6, [8, 6, -7]],
    fill: ['#ffffff', 0.9, [0, 4, 10]],
    grade: { exposure: 1.15, bloom: 0.35 },
  },
  floor: { kind: 'dark', tint: '#2e2e38', repeat: 30, platformTint: '#34343e', platformRepeat: 6 },
  hidePlatform: true, // grid floor is the identity; tinted disc removed Dec 26
  swatch: ['#14141a', '#8a8aff'],
  builder: 'voidgrid', practice: true, groundCircle: false,
  associatedFighters: [],
});
STAGES.push({
  id: 'liminal-chamber', name: 'LIMINAL CHAMBER', tier: 'RIN STORY',
  universe: 'Between Lives', element: 'Void',
  description: 'Endless white liminal void, entrance building with hourglasses, tiled platform, one door, horizon that never arrives. Rin fights Byou, Tou and Sha here. Interim hyperbolic model until the Sparking! ZERO Map006 extract lands.',
  dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
  spawns: { p1: -3.5, p2: 3.5 },
  lighting: {
    sky: [[0.0, '#dfe7ee'], [0.55, '#ccd8e2'], [0.85, '#b9c9d6'], [1.0, '#e8eef4']],
    fog: ['#ccd8e2', 30, 110],
    hemi: ['#ffffff', '#aebfcc', 1.15],
    sun: ['#ffffff', 1.0, [-8, 10, 6]],
    rim: ['#bcd2e8', 0.7, [8, 6, -7]],
    fill: ['#ffffff', 1.1, [0, 4, 10]],
    rig: { charKey: ['#ffffff', 20, 7], rimBoost: 1.15,
      motes: { color: '#ffffff', count: 120, size: 0.04, opacity: 0.35 } },
    grade: { exposure: 0.92, bloom: 0.3 },
  },
  floor: { kind: 'stone', tint: '#d8e0e8', repeat: 40, platformTint: '#e2eaf0', platformRepeat: 8 },
  swatch: ['#e8edf2', '#ffffff'],
  builder: 'glbstage',
  glb: 'assets/stages/liminal-chamber/liminal-chamber-china-reskin.glb',
  // Source bbox ~79x80 footprint / 28 high (arenas-void-grid-liminal.js);
  // provisional interim framing, in-engine camera verdict owed.
  glbScale: 0.17, glbRotY: 0, glbOffset: [-1.1, 0, -6.5], // Dec 26: chamber behind fight plane, camera was inside the building
  hidePlatform: true, groundCircle: true, camDist: 9,
  interim: true, storyFights: [1, 2, 3],
  credit: 'Hyperbolic Time Chamber (Dragon Ball Z) by Daisie on Sketchfab, CC-BY; china-dragon dome reskin owner 2026-12-25. See assets/stages/liminal-chamber/CREDIT.md',
  source: { game: 'Dragon Ball: Sparking! ZERO (ultimate)', stageId: 'Map006',
    extractedBytesHeld: 0, interimModel: 'Sketchfab CC-BY Daisie china-reskin GLB (PR #2164)' },
  associatedFighters: ['rin', 'zui', 'pantera'],
});

/* ---- TEKKEN 7: MISHIMA DOJO (community Blender port of the T7 stage) ----
   Source: teardown/tekken7/arenas/mishima-dojo_2024-map.rar ->
   Mishima_Dojo_Final_2_17_24.blend (T7_DM_ENV_s0* / T7_SM_ENV_s0* meshes,
   i.e. a rip of T7 stage s0). Converted by tools/stage-arena-pull/convert_mishima_dojo.py
   (decimated 1.7M -> ~60k tris, no textures: the .rar shipped none).
   Origin/license log: docs/tech/T78-FULL-INTEGRATION.md (Mishima Dojo section). */
// PRIVATE BUILDS ONLY: this is Bandai Namco geometry, so the GLB is not shipped
// in this public repo or on the public Pages site. It lives in the private repo
// mhvnsnt/game-reverse-engineering (tekken7/stages/mishima-dojo/). A private
// build copies it to game/assets/stages/t7-mishima-dojo/ and sets
// globalThis.__WH_PRIVATE_ASSETS = true before boot.
if (globalThis.__WH_PRIVATE_ASSETS) STAGES.push({
  id: 't7-mishima-dojo', name: 'MISHIMA DOJO', tier: 'TEKKEN 7',
  universe: 'Tekken 7', element: 'Wood',
  description: 'Real Tekken 7 Mishima Dojo geometry: wood panels, floor relief, guardian statues, bonfires and the mountain skyline.',
  dims: { width: 16.8, depth: 6.0, wallDistance: 8.4 },
  spawns: { p1: -3.5, p2: 3.5 },
  lighting: {
    sky: [[0.0, '#05060c'], [0.6, '#10142a'], [0.9, '#2a2030'], [1.0, '#0a0608']],
    fog: ['#0c0a10', 30, 120],
    hemi: ['#8a7a6a', '#2a1a10', 1.6],
    sun: ['#ffd0a0', 2.0, [-8, 10, 6]],
    rim: ['#6a7aff', 0.6, [8, 6, -7]],
    fill: ['#ffb070', 0.9, [0, 4, 10]],
    grade: { exposure: 1.2, bloom: 0.5 },
  },
  floor: { kind: 'dark', tint: '#3a2a1a', repeat: 24, platformTint: '#5a3e24', platformRepeat: 6 },
  swatch: ['#10142a', '#ffb070'],
  builder: 't7glb',
  glb: 'assets/stages/t7-mishima-dojo/mishima-dojo.glb',
  glbScale: 0.8, glbRotY: 0,
  hidePlatform: true,
  source: { game: 'Tekken 7', stage: 'Mishima Dojo (s0)', file: 'teardown/tekken7/arenas/mishima-dojo_2024-map.rar' },
});


/* ---- LANE E ARENA COMPLETION TABLE (2026-12-21) ----
   Measured census classification for every public stage, in code so
   select/HUD/gates read the same truth as docs/LANE-E-*.md:
   asset: real-glB | real-obj-atlas | real-obj-vertex | real-pano |
          partial | procedural
   crowd: held ROM sprite rows fit ONLY the 11 No Mercy ring arenas.
          The 6 backstage rooms have no crowd in the source game
          (bar/boiler/hallway/locker/parking/lobby brawls) — adding
          arena crowd there would invent a crowd the source never
          had, so crowd:false is the finished state, not a gap.
          Canon/Cape/T3/UR/SunRa stages have no held crowd source
          that fits their setting; crowd:false, named in the census.
   UR textures (lane I, 2026-12-21): DONE 6/6. The PPKs hold no TIM2;
   the real format is GS upload/TEX0 descriptors (held
   ur_tex_extract.py crack). tools/ur-stage-textures/build_ur_atlas.py
   decodes every draw's texture from the held PPKs (CLAMP dims, own-
   upload VRAM sample), packs stageNNN_atlas.png + cells JSON; builder
   samples fract(uv) inside the per-draw cell. Fail-loud if missing. */
const STAGE_COMPLETION = {
  'shrine': ['real-pano', false], 'tong-nou': ['real-pano', false],
  'tree-of-life': ['real-pano', false], 'plains-of-chi-u': ['real-pano', false],
  'octagonal-shrine': ['real-pano', false], 'helix-palace': ['real-glB', false],
  'palace-of-dreaming': ['real-pano', false], 'phantom-marketplace': ['real-pano', false],
  'cape-jones-arena': ['real-glB', false], 'cape-jones-halloween-beach': ['real-glB', false],
  'sunra': ['real-glB', false],
  'void-grid': ['practice-grid', false],
  'liminal-chamber': ['real-glB-interim-ccby', false],
};
for (const s of STAGES) {
  if (s.tier === 'TEKKEN RETRO') STAGE_COMPLETION[s.id] = ['real-obj-atlas', false];
  if (s.tier === 'URBAN REIGN') {
    STAGE_COMPLETION[s.id] = ['real-obj-atlas', false];
    s.atlas = `assets/stages/ur/${s.id.replace('ur-', '')}_atlas.png`;
    s.atlasCells = `assets/stages/ur/${s.id.replace('ur-', '')}_atlas.json`;
    s.texturesReady = true; // lane I: atlas + cells ship in this commit
  }
  if (s.tier === 'WWF NO MERCY') STAGE_COMPLETION[s.id] = ['real-glB', !!s.ropes];
  if (s.tier === 'TEKKEN 7') STAGE_COMPLETION[s.id] = ['real-glB', false];
  const c = STAGE_COMPLETION[s.id];
  if (!c) throw new Error(`stage completion unclassified: ${s.id}`);
  s.assetClass = c[0]; s.crowd = c[1];
}
// Lane C Dec 27 arena systems gate: attach the systems row the fight
// flow/HUD/gates read, then fail loud at load if any of the public 51
// lacks collision, in-wall spawns, a resolved camera, sky/fog/hemi/sun
// lighting, a real PBR floor set, round evolution, or a real-asset
// class (no procedural flat ships). Private T7 extra is rowed too but
// stays outside the 51 denominator. — Muse Cape
for (const s of STAGES) s.systems = arenaRegistryRow(s);
export const ARENA_SYSTEMS = assertArenaRegistry(
  STAGES.filter((s) => s.tier !== 'TEKKEN 7'));
export function stageCensus() {
  const pub = STAGES.filter((s) => s.tier !== 'TEKKEN 7');
  const by = (k) => pub.filter((s) => s.assetClass === k).length;
  return {
    total: pub.length,
    realBacked: pub.length - by('procedural') - by('partial'),
    procedural: by('procedural'), partial: by('partial'),
    crowd: pub.filter((s) => s.crowd).length,
    lighting: pub.filter((s) => s.lighting && s.lighting.sky && s.lighting.fog).length,
    urTextures: pub.filter((s) => s.tier === 'URBAN REIGN' && s.texturesReady).length,
    urTotal: pub.filter((s) => s.tier === 'URBAN REIGN').length,
  };
}

for (const s of STAGES) s.thumb = `assets/stages/thumbs/${s.id}.png`;

export function getStage(id) {
  return STAGES.find((s) => s.id === id) || STAGES[0];
}
export function randomStageId() {
  return STAGES[(Math.random() * STAGES.length) | 0].id;
}

/* ---------------- builders ----------------
   Each builder fills `g` (a THREE.Group) and returns an array of
   per-frame update functions: (dt, t) => void. `api` carries
   { isMobile, hex } helpers. */
function _hex(c) { return new THREE.Color(c); }

function buildBase(g, def, api) {
  const updaters = [];
  const L = def.lighting;
  // sky
  const skyTex = L.sky === 'veins' ? makeVeinSkyTexture() : makeSkyTexture(L.sky);
  // real teardown panorama backdrop (Eastern Mind bitmaps, etc.): a cylinder
  // wearing the original game's background art, behind the procedural sky.
  if (def.pano) {
    try {
      const panoTex = new THREE.TextureLoader().load(def.pano, undefined, undefined,
        (e) => stageAssetError(def, 'pano', def.pano, e));
      panoTex.colorSpace = THREE.SRGBColorSpace;
      // The teardown panos are 580px-wide 2D backdrops: repeat 3x around so
      // the art reads at a sane scale instead of one stretched wrap.
      panoTex.wrapS = THREE.RepeatWrapping;
      // panoCropTop: fraction of the bitmap's top edge to drop (v=1 is the top row).
      panoTex.repeat.set(3, 1 - (def.panoCropTop || 0));
      // Rest-19 fix (Muse Fringe, Dec 26): r19/h13 keeps the held pano
      // art at its authored aspect (segment 39.8m/13m ~= image 2.9:1);
      // r30/h10 stretched it 2.2x horizontally into a smeared band.
      const pano = new THREE.Mesh(
        new THREE.CylinderGeometry(19, 19, 13, 48, 1, true),
        new THREE.MeshBasicMaterial({ map: panoTex, side: THREE.BackSide, fog: false,
          ...(def.panoTint ? { color: _hex(def.panoTint) } : {}) })
      );
      pano.position.y = 4.2; g.add(pano);
    } catch (e) {
      stageAssetError(def, 'pano', def.pano, e);
    }
  }
  // ground far plane
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    makeFloorTexture(def.floor.kind, def.floor.tint, def.floor.repeat)
  );
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05;
  ground.receiveShadow = true; g.add(ground);
  // fighting platform (16.8 wide arena, octagonal option for Par-fang).
  // Stages with real geometry floors (No Mercy GLBs) skip it: it would
  // z-fight the model's own fighting surface at y=0.
  if (!def.hidePlatform) {
    const platGeo = def.floor.octagon
      ? new THREE.CylinderGeometry(9.2, 9.6, 0.5, 8)
      : new THREE.CylinderGeometry(9.2, 9.6, 0.5, 8);
    const plat = new THREE.Mesh(platGeo,
      makeFloorTexture(def.floor.kind, def.floor.platformTint, def.floor.platformRepeat));
    plat.position.y = -0.25; plat.rotation.y = Math.PI / 8;
    plat.receiveShadow = true; g.add(plat);
  }
  // Real PBR perimeter dressing (Dec 27 arena lane): segmented curb
  // blocks outside the fight depth on open-air explicit arenas, wearing
  // the arena's own CC0 PBR floor set (diffuse/normal/rough) at a darker
  // grade — geometry that catches rim light and shadow, not a flat
  // tint or a ground circle. Interiors/rings/T3/UR/Void Grid excluded
  // by dressingFor(); their held geometry owns the perimeter.
  if (dressingFor(def)) {
    const curbMat = makeFloorTexture(def.floor.kind, def.floor.tint, 2);
    const wall = def.dims.wallDistance, z = -(def.dims.depth / 2 + 0.55);
    const seg = new THREE.BoxGeometry(1.28, 0.22, 0.42);
    for (let x = -wall + 0.7; x <= wall - 0.6; x += 1.4) {
      const b = new THREE.Mesh(seg, curbMat);
      b.position.set(x, 0.11, z); b.castShadow = true; b.receiveShadow = true;
      b.userData.arenaDressing = 'pbr-perimeter-curb'; g.add(b);
    }
    for (const sx of [-1, 1]) for (let zz = z + 0.7; zz <= -0.7; zz += 1.4) {
      const b = new THREE.Mesh(seg, curbMat);
      b.rotation.y = Math.PI / 2;
      b.position.set(sx * (wall + 0.55), 0.11, zz);
      b.castShadow = true; b.receiveShadow = true;
      b.userData.arenaDressing = 'pbr-perimeter-curb'; g.add(b);
    }
  }
  // lights — unified rig (T7 light/lightstatic split: hemi+sky+fog is the
  // baked-ambient half; key/rim/fill + accent points are the dynamic half).
  // Also adds atmosphere motes (bible: "darkness is a material").
  const { updaters: rigUpdaters, lights } = buildStageLightRig(g, def, api);
  updaters.push(...rigUpdaters);
  // Round evolution runtime (arena-evolution.js): rim/fill pressure
  // rises opening -> escalation -> deciding, lerped in the updater so
  // the change reads as the arena waking up, not a pop. Liminal's door
  // light is the one added light (closed 0 / ajar / open-light).
  const evo = { state: evolutionStateFor(def, 1),
    rimBase: lights.rim.intensity, fillBase: lights.fill.intensity,
    doorLight: null };
  if (def.id === 'liminal-chamber') {
    evo.doorLight = new THREE.PointLight(0xffffff, 0, 30, 2);
    evo.doorLight.position.set(0, 3.4, -8.5); g.add(evo.doorLight);
  }
  g.userData.arenaEvolution = evo.state;
  g.userData.setRoundEvolution = (round) => {
    evo.state = evolutionStateFor(def, round);
    g.userData.arenaEvolution = evo.state;
    return evo.state;
  };
  updaters.push((dt) => {
    const k = Math.min(1, dt * 1.6);
    lights.rim.intensity += (evo.rimBase * evo.state.rimScale - lights.rim.intensity) * k;
    lights.fill.intensity += (evo.fillBase * evo.state.fillScale - lights.fill.intensity) * k;
    if (evo.doorLight)
      evo.doorLight.intensity += (evo.state.doorLight - evo.doorLight.intensity) * k;
  });
  return { updaters, skyTex, fog: new THREE.Fog(_hex(L.fog[0]), L.fog[1], L.fog[2]) };
}

/* ---- SHRINE OF THE BLADE (moved from scene.js, unchanged visuals) ---- */
function buildShrine(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  const lanterns = [];
  // ember trim ring
  const trim = new THREE.Mesh(new THREE.TorusGeometry(8.9, 0.09, 12, 8),
    new THREE.MeshBasicMaterial({ color: 0xff7a3c }));
  trim.rotation.x = Math.PI / 2; trim.rotation.z = Math.PI / 8; trim.position.y = 0.02; trim.userData.nearClip = true; g.add(trim);
  // dark wood temple panels
  const woodMat = pbrMaterial('wood', { repeat: 3, tint: '#a8876a', roughness: 0.9 }); // real PBR wood, not canvas grain
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 10, r = 13.5;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.4, 0.5), woodMat);
    panel.position.set(Math.cos(a) * r, 1.7, Math.sin(a) * r);
    panel.lookAt(0, 1.7, 0); panel.receiveShadow = true; g.add(panel);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.5, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x17100a, roughness: 0.9 }));
    beam.position.set(Math.cos(a) * r, 3.65, Math.sin(a) * r);
    beam.lookAt(0, 3.65, 0); g.add(beam);
  }
  // paper lanterns
  const postMat = new THREE.MeshStandardMaterial({ color: 0x1c120a, roughness: 0.8 });
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xff9a3c, emissiveIntensity: 0.85, roughness: 0.9 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 5;
    const px = Math.cos(a) * 11.4, pz = Math.sin(a) * 11.4;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 3.0, 8), postMat);
    post.position.set(px, 1.5, pz); post.castShadow = true; g.add(post);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.62, 12), paperMat);
    lantern.position.set(px, 3.2, pz); g.add(lantern);
    const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 12), postMat);
    capT.position.set(px, 3.55, pz); g.add(capT);
    const capB = capT.clone(); capB.position.y = 2.85; g.add(capB);
    const light = new THREE.PointLight(0xff9a4d, 7, 20, 2);
    light.position.set(px, 3.2, pz); g.add(light);
    lanterns.push({ light, base: 7, phase: Math.random() * 10 });
  }
  // toro stone lanterns
  const stoneMat = pbrMaterial('concrete', { repeat: 2, tint: '#9a9aa2', roughness: 0.95 });
  const fireMat = new THREE.MeshStandardMaterial({ color: 0xffc27a, emissive: 0xff8a2a, emissiveIntensity: 2.2 });
  const toroAt = (x, z, ry, withLight) => {
    const tg = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 0.9), stoneMat); base.position.y = 0.12; tg.add(base);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.1, 8), stoneMat); pillar.position.y = 0.8; tg.add(pillar);
    const mid = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.18, 0.8), stoneMat); mid.position.y = 1.44; tg.add(mid);
    const firebox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.62), stoneMat); firebox.position.y = 1.78; tg.add(firebox);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.2, 0.66), fireMat); glow.position.y = 1.78; tg.add(glow);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.5, 4), stoneMat); roof.position.y = 2.28; roof.rotation.y = Math.PI / 4; tg.add(roof);
    tg.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    if (withLight) {
      const light = new THREE.PointLight(0xff8a3a, 6, 9, 2);
      light.position.y = 1.78; tg.add(light);
      lanterns.push({ light, base: 6, phase: Math.random() * 10 });
    }
    tg.position.set(x, 0, z); tg.rotation.y = ry; g.add(tg);
  };
  toroAt(-9.4, -2.6, 0.4, true); toroAt(9.4, 2.6, -2.7, false);
  toroAt(-9.4, 2.6, -0.4, false); toroAt(9.4, -2.6, 2.7, true);
  // distant mountains: removed Dec 26 — held pano is the backdrop, cone stand-ins banned.
  // falling maple leaves (instanced)
  const N = api.isMobile ? 60 : 90;
  const leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.16),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0.95 }), N);
  leaves.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  leaves.frustumCulled = false;
  const colors = [0xd43a1a, 0xe86a1e, 0xc9202a, 0xf0a030];
  const leafData = [];
  const dummy = new THREE.Object3D(); const col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    leafData.push({ x: (Math.random() - 0.5) * 26, y: Math.random() * 9, z: (Math.random() - 0.5) * 18,
      fall: 0.35 + Math.random() * 0.45, sway: Math.random() * 10, swayAmp: 0.4 + Math.random() * 0.8,
      rot: Math.random() * Math.PI * 2, rotV: (Math.random() - 0.5) * 3 });
    dummy.position.set(0, -99, 0); dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
    col.setHex(colors[(Math.random() * colors.length) | 0]); leaves.setColorAt(i, col);
  }
  g.add(leaves);
  updaters.push((dt, t) => {
    for (const ln of lanterns) {
      const f = 0.8 + Math.sin(t * 9 + ln.phase) * 0.12 + Math.sin(t * 21 + ln.phase) * 0.08;
      ln.light.intensity = ln.base * f;
    }
    for (let i = 0; i < leafData.length; i++) {
      const L = leafData[i];
      L.y -= L.fall * dt; L.sway += dt * 1.6; L.rot += L.rotV * dt;
      if (L.y < 0) { L.y = 8 + Math.random() * 2; L.x = (Math.random() - 0.5) * 26; }
      dummy.position.set(L.x + Math.sin(L.sway) * L.swayAmp, L.y, L.z + Math.cos(L.sway * 0.7) * L.swayAmp * 0.5);
      dummy.rotation.set(L.rot, L.rot * 0.7, L.rot * 0.4);
      dummy.updateMatrix(); leaves.setMatrixAt(i, dummy.matrix);
    }
    leaves.instanceMatrix.needsUpdate = true;
  });
  return { updaters, skyTex, fog };
}

/* ---- TONG-NOU: the giant green head in the dark ---- */
function buildTongNou(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  const headTex = _canvas(512, (ctx, s) => {
    ctx.fillStyle = '#1a5a2a'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 4000; i++) {
      const v = 20 + Math.random() * 50;
      ctx.fillStyle = `rgba(${v * 0.4},${v},${v * 0.5},${Math.random() * 0.5})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, 3, 3);
    }
    ctx.strokeStyle = 'rgba(120,220,140,0.4)'; ctx.lineWidth = 3;
    for (let i = 0; i < 30; i++) {
      ctx.beginPath(); let x = Math.random() * s, y = 0; ctx.moveTo(x, y);
      for (let k = 0; k < 8; k++) { x += (Math.random() - 0.5) * 80; y += s / 8; ctx.lineTo(x, y); }
      ctx.stroke();
    }
  });
  const head = new THREE.Mesh(new THREE.SphereGeometry(18, 32, 24),
    new THREE.MeshStandardMaterial({ map: headTex, roughness: 0.7, emissive: 0x0a3a14, emissiveIntensity: 1.05 }));
  head.position.set(0, 19, -42); g.add(head);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xaaffaa });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(1.3, 16, 12), eyeMat);
  const eyeR = eyeL.clone();
  eyeL.position.set(-6, 21, -25); eyeR.position.set(6, 21, -25);
  g.add(eyeL, eyeR);
  const eyeLight = new THREE.PointLight(0x5aff7a, 30, 60, 2);
  eyeLight.position.set(0, 19, -23); g.add(eyeLight);
  const N = api.isMobile ? 50 : 120;
  const motes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0x9affaa, transparent: true, opacity: 0.85 }), N);
  motes.frustumCulled = false;
  const moteData = []; const dummy = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    moteData.push({ x: (Math.random() - 0.5) * 40, y: Math.random() * 12, z: (Math.random() - 0.5) * 30,
      sp: 0.2 + Math.random() * 0.5, ph: Math.random() * 10 });
    dummy.position.set(0, -99, 0); dummy.updateMatrix(); motes.setMatrixAt(i, dummy.matrix);
  }
  g.add(motes);
  updaters.push((dt, t, fA, fB) => {
    if (fA && fB) {
      const mid = (fA.root.position.x + fB.root.position.x) / 2;
      eyeL.position.x = -6 + mid * 0.2; eyeR.position.x = 6 + mid * 0.2;
    }
    const pulse = 0.75 + Math.sin(t * 1.7) * 0.25;
    eyeMat.color.setRGB(0.55 * pulse + 0.2, 1.0 * pulse, 0.55 * pulse + 0.2);
    eyeLight.intensity = 30 * pulse;
    for (let i = 0; i < moteData.length; i++) {
      const m = moteData[i];
      m.y += m.sp * dt; if (m.y > 13) m.y = 0;
      dummy.position.set(m.x + Math.sin(t * 0.6 + m.ph) * 1.2, m.y, m.z);
      dummy.updateMatrix(); motes.setMatrixAt(i, dummy.matrix);
    }
    motes.instanceMatrix.needsUpdate = true;
  });
  return { updaters, skyTex, fog };
}

/* ---- TREE OF LIFE (Ming-ken): colossal tree + soul fruit + Sha-mo Desert ---- */
function buildTreeLife(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  // Real PBR bark on the trunk, set back-left so it frames instead of
  // filling the shot; sphere canopy + sphere dunes removed Dec 26
  // (primitive stand-ins — the held pano carries the canopy/desert).
  const barkMat = pbrMaterial('wood', { repeat: 4, tint: '#7a5c3e', roughness: 1 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.4, 18, 12), barkMat);
  trunk.position.set(-7.5, 8, -15); trunk.castShadow = true; g.add(trunk);
  const N = api.isMobile ? 24 : 48;
  const fruits = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xffb83a, emissiveIntensity: 2.4 }), N);
  fruits.frustumCulled = false;
  const fruitData = []; const dummy = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2, r = 1.5 + Math.random() * 3;
    fruitData.push({ x: -7.5 + Math.cos(a) * r, y: 11 + Math.random() * 6, z: -15 + Math.sin(a) * r, ph: Math.random() * 10 });
  }
  g.add(fruits);
  const fruitLight = new THREE.PointLight(0xffc86a, 20, 40, 2);
  fruitLight.position.set(-7.5, 14, -15); g.add(fruitLight);
  updaters.push((dt, t) => {
    for (let i = 0; i < fruitData.length; i++) {
      const f = fruitData[i];
      dummy.position.set(f.x, f.y + Math.sin(t * 1.2 + f.ph) * 0.4, f.z);
      dummy.updateMatrix(); fruits.setMatrixAt(i, dummy.matrix);
    }
    fruits.instanceMatrix.needsUpdate = true;
    fruitLight.intensity = 20 * (0.8 + Math.sin(t * 2.1) * 0.2);
  });
  return { updaters, skyTex, fog };
}

/* ---- PLAINS OF CHI-U: scorched plains + the Fire Tower of Time ---- */
function buildChiU(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  const towerMat = pbrMaterial('rock', { repeat: 3, tint: '#4a3630', roughness: 0.95 });
  const tower = new THREE.Mesh(new THREE.BoxGeometry(4, 26, 4), towerMat);
  tower.position.set(9, 12, -20); tower.castShadow = true; g.add(tower);
  const winMat = new THREE.MeshBasicMaterial({ color: 0xd95f1e });
  for (let i = 0; i < 6; i++) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.7), winMat);
    w.position.set(9, 4 + i * 3.6, -17.95); g.add(w);
  }
  const fireLight = new THREE.PointLight(0xff5a1a, 60, 55, 2);
  fireLight.position.set(9, 14, -18); g.add(fireLight);
  const N = api.isMobile ? 40 : 80;
  const embers = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.12),
    new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.9, side: THREE.DoubleSide }), N);
  embers.frustumCulled = false;
  const emberData = []; const dummy = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    emberData.push({ x: (Math.random() - 0.5) * 30, y: Math.random() * 10, z: (Math.random() - 0.5) * 20,
      sp: 0.8 + Math.random() * 1.6, ph: Math.random() * 10 });
    dummy.position.set(0, -99, 0); dummy.updateMatrix(); embers.setMatrixAt(i, dummy.matrix);
  }
  g.add(embers);
  updaters.push((dt, t) => {
    const fl = 0.75 + Math.sin(t * 11) * 0.15 + Math.sin(t * 23 + 1) * 0.1;
    fireLight.intensity = 60 * fl;
    for (let i = 0; i < emberData.length; i++) {
      const e = emberData[i];
      e.y += e.sp * dt; if (e.y > 12) { e.y = 0; e.x = (Math.random() - 0.5) * 30; }
      dummy.position.set(e.x + Math.sin(t * 2 + e.ph) * 0.8, e.y, e.z);
      dummy.rotation.set(0, t * 2 + e.ph, 0);
      dummy.updateMatrix(); embers.setMatrixAt(i, dummy.matrix);
    }
    embers.instanceMatrix.needsUpdate = true;
  });
  return { updaters, skyTex, fog };
}

/* ---- OCTAGONAL SHRINE PAR-FANG: eight-sided, ancient, still ---- */
function buildParFang(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  const pilMat = pbrMaterial('concrete', { repeat: 2, tint: '#8d8698', roughness: 0.9 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xc0a060, emissive: 0x6a4a1a, emissiveIntensity: 0.8, roughness: 0.6 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8, r = 12.5;
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.2, 7, 1.2), pilMat.clone());
    p.position.set(Math.cos(a) * r, 3.5, Math.sin(a) * r);
    p.castShadow = true; p.receiveShadow = true;
    // Occlusion-fade candidate: after a wall break the fight/camera
    // move past the authored wall into the pillar ring (r=12.5) and a
    // front pillar covered both fighters (2026-12-22 frames
    // f01575/f01600). Arena fades flagged props in the camera lane.
    p.userData.occluder = true; g.add(p);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 1.6), capMat.clone());
    cap.userData.occluder = true;
    cap.position.set(Math.cos(a) * r, 7.2, Math.sin(a) * r); g.add(cap);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(7.6, 0.07, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0xc0a060 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.03; ring.userData.nearClip = true; g.add(ring);
  const N = api.isMobile ? 30 : 60;
  const dust = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 4),
    new THREE.MeshBasicMaterial({ color: 0xa09ab0, transparent: true, opacity: 0.5 }), N);
  dust.frustumCulled = false;
  const dustData = []; const dummy = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    dustData.push({ x: (Math.random() - 0.5) * 24, y: Math.random() * 8, z: (Math.random() - 0.5) * 16, ph: Math.random() * 10 });
    dummy.position.set(0, -99, 0); dummy.updateMatrix(); dust.setMatrixAt(i, dummy.matrix);
  }
  g.add(dust);
  updaters.push((dt, t) => {
    for (let i = 0; i < dustData.length; i++) {
      const d = dustData[i];
      dummy.position.set(d.x + Math.sin(t * 0.3 + d.ph) * 2, d.y + Math.sin(t * 0.2 + d.ph) * 0.5, d.z);
      dummy.updateMatrix(); dust.setMatrixAt(i, dummy.matrix);
    }
    dust.instanceMatrix.needsUpdate = true;
  });
  return { updaters, skyTex, fog };
}

/* ---- HELIX PALACE: Pink Narwhal club interior (teardown-sourced detail pass) ----
   Arena upgrade pipeline, Stage 3: the real geometry is the Pink Narwhal club map (SmutBase Virt-A-Mate scene,
   converted by tools/stage-arena-pull/convert_pinknarwhal.py). The five canon
   desire rooms ride as glowing pods marking the club's five zones. */
async function buildHelix(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  let detailed = false;
  if (def.glb) {
    try {
      const gltf = await loadGlbCandidates(new GLTFLoader(), def.glb);
      const club = gltf.scene;
      club.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true; o.receiveShadow = true;
          if (o.material && o.geometry.getAttribute('color'))
            o.material.vertexColors = true;
        }
      });
      g.add(club);
      detailed = true;
    } catch (e) {
      // FAIL-LOUD: no procedural blockout stands in for the real club GLB.
      stageAssetError(def, 'glb', def.glb, e);
    }
  }
  // Five desire rooms (canon): Greed, Appetite, Immortality, Sexual Desire,
  // Destruction. With the club interior they mark the five zones — VIP west,
  // bar east, stage center-back, pole stage, DJ booth.
  const rooms = detailed ? [
    [0xffd24a, -7.5, 3.0, -9], [0xff6a2a, 7.5, 3.0, -9], [0xf0f0ff, 0, 3.6, -12],
    [0xff4a9a, 1.2, 3.0, -9.5], [0x8a2ae0, 5.8, 3.0, -10],
  ] : [
    [0xffd24a, -9, 2.2, -7], [0xff6a2a, 9, 2.2, -7], [0xf0f0ff, 0, 2.6, -11],
    [0xff4a9a, -6, 2.2, 8], [0x8a2ae0, 6, 2.2, 8],
  ];
  // Desire-room sphere pods removed Dec 26 (floating primitives over a
  // real club set); the five zone lights stay, marking the rooms.
  const roomMats = [];
  for (const [color, x, y, z] of rooms) {
    const halo = new THREE.PointLight(color, 6, 14, 2);
    halo.position.set(x, y, z); g.add(halo);
    roomMats.push({ halo, ph: Math.random() * 10 });
  }
  updaters.push((dt, t) => {
    for (const r of roomMats) {
      const p = 0.7 + Math.sin(t * 2.4 + r.ph) * 0.3;
      r.halo.intensity = 6 * p;
    }
  });
  return { updaters, skyTex, fog };
}

/* ---- PALACE OF DREAMING: rippling walls, mirror floor, a sky that isn't there ---- */
function buildDreaming(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  // Translucent slab walls removed Dec 26 (floating primitives); the
  // held pano palace gate + drifting orbs carry the land.
  const N = api.isMobile ? 16 : 32;
  const orbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0x9ae0ff, transparent: true, opacity: 0.7 }), N);
  orbs.frustumCulled = false;
  const orbData = []; const dummy = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    orbData.push({ x: (Math.random() - 0.5) * 26, y: 1 + Math.random() * 7, z: (Math.random() - 0.5) * 18, ph: Math.random() * 10 });
    dummy.position.set(0, -99, 0); dummy.updateMatrix(); orbs.setMatrixAt(i, dummy.matrix);
  }
  g.add(orbs);
  updaters.push((dt, t) => {
    for (let i = 0; i < orbData.length; i++) {
      const o = orbData[i];
      dummy.position.set(o.x + Math.sin(t * 0.7 + o.ph) * 1.5, o.y + Math.sin(t * 1.1 + o.ph) * 0.8, o.z);
      const s = 0.7 + Math.sin(t * 2 + o.ph) * 0.3;
      dummy.scale.set(s, s, s); dummy.updateMatrix(); orbs.setMatrixAt(i, dummy.matrix);
    }
    dummy.scale.set(1, 1, 1);
    orbs.instanceMatrix.needsUpdate = true;
  });
  return { updaters, skyTex, fog };
}

/* ---- PHANTOM MARKETPLACE: bazaar stalls under the Eyeball Mountains ---- */
function buildMarketplace(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  // Cone eyeball-mountains + box stalls removed Dec 26: the held pano
  // already carries the bazaar, umbrellas and eyeball mountains at
  // authored quality; primitives in front only read as stand-ins.
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffc86a });
  for (let i = 0; i <= 12; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), bulbMat);
    const k = i / 12;
    b.position.set(-11 + 22 * k, 4.2 - Math.sin(k * Math.PI) * 1.2, -4);
    g.add(b);
  }
  const bLight = new THREE.PointLight(0xffaa5a, 18, 30, 2);
  bLight.position.set(0, 4, -4); g.add(bLight);
  const stallLight = new THREE.PointLight(0xffc080, 12, 25, 2);
  stallLight.position.set(0, 3, 1); g.add(stallLight);
  updaters.push((dt, t) => {
    bLight.intensity = 18 * (0.85 + Math.sin(t * 7) * 0.1 + Math.sin(t * 13) * 0.05);
  });
  return { updaters, skyTex, fog };
}

/* ---- TEKKEN RETRO: real T3 panorama shell + decoded texture atlas ---- */
async function buildT3Retro(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  try {
    const geo = await fetchStageOBJ(def.obj);
    // FIX (Muse Fringe, Dec 26): PSX/TMD Y is DOWN. Held OBJ walls span
    // y=0 (floor edge) to y=-861 (top) at z=-1199. Scaling +0.015 on Y
    // and lifting +6 floated the floor edge at y=+6 and buried the top
    // of the backdrop under the procedural floor — only an upside-down
    // band of atlas squares showed. Flip Y (up) and Z (forward); the
    // pair is a 180-degree X rotation, so winding/normals stay correct.
    geo.scale(0.015, -0.015, -0.015); // T3 units (~±1200) -> game units
    let mat = null;
    if (def.map) {
      try {
        const tex = await new THREE.TextureLoader().loadAsync(def.map);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        // Original textures over the TMD vertex modulation (r/128).
        // FIX (Muse Fringe, Dec 26): the texture is already shaded;
        // a lit Standard material re-lit the bake into dark/beige
        // squares (same root as the No Mercy unlit fix). Unlit basic
        // material = PSX modulation model. alphaTest now cuts real
        // alpha (exporter writes 0 for PSX colour 0x0000).
        mat = new THREE.MeshBasicMaterial({
          map: tex, vertexColors: !!geo.getAttribute('color'),
          alphaTest: 0.5, side: THREE.DoubleSide, fog: true,
        });
      } catch (e) {
        stageAssetError(def, 'atlas', def.map, e);
      }
    }
    if (!mat) { // atlas missing (already reported loud): real shell, vertex colors only
      mat = new THREE.MeshBasicMaterial({
        vertexColors: !!geo.getAttribute('color'),
        side: THREE.DoubleSide, fog: true,
      });
    }
    const shell = new THREE.Mesh(geo, mat);
    // After the Y flip the panorama floor edge (OBJ y=0) sits on the
    // fighting plane and the backdrop stands 0..~12.9 m tall.
    shell.position.y = 0;
    shell.receiveShadow = true;
    g.add(shell);
  } catch (e) {
    stageAssetError(def, 'obj', def.obj, e);
  }
  // lane 4: white ground-ring edge marker removed (owner defect)
  return { updaters, skyTex, fog };
}


/* ---- CROWD (lane 2, 2026-12-21): held No Mercy crowd sprites ----
   The ROM's own animated crowd: 2-frame sprite rows decoded in
   teardown/wwf-no-mercy/textures/rom-corrected/misc/ (Crowd_Front_*,
   Crowd_Middle_*, Crowd_Back_Row_*, Upper_Level_Crowd_Balcony_*),
   copied verbatim to game/assets/stages/nomercy/crowd/. Ring arenas
   (def.ropes) get three sprite rows around the bowl, frame-flipping
   like the N64 original. Held pieces only — no procedural crowd.
   A missing sprite is fail-loud like every other stage asset. */
const CROWD_ROWS = [
  // Lane I seating fix: rows were r15-19/y3.1-6.3 floating over a dark
  // void (viewed 06-nm-raw-crowd.png). Seated tiers behind the barricade
  // (ring mat edge 3.64, barricades ~5.2): front row just past the
  // barricade at head height, each tier up/back, against the bowl wall
  // buildCrowd adds. Heights ~1.1 m of seated crowd per tier.
  { r: 10.5, y: 1.55, h: 1.1, files: ['crowd-front-1', 'crowd-front-2', 'crowd-front-3', 'crowd-front-4', 'crowd-front-5', 'crowd-front-6', 'crowd-front-7'] },
  { r: 12.3, y: 2.75, h: 1.1, files: ['crowd-middle-1-left', 'crowd-middle-1-right', 'crowd-middle-2-left', 'crowd-middle-2-right'] },
  { r: 14.1, y: 3.95, h: 1.05, files: ['crowd-back-row-1', 'crowd-back-row-2', 'crowd-back-row-3'] },
  // Dec 26: fourth upper tier (same held back-row sprites, darker) so
  // the bowl reads tiered instead of a 2-row ribbon over black void.
  { r: 15.1, y: 5.1, h: 1.0, files: ['crowd-back-row-2', 'crowd-back-row-3', 'crowd-back-row-1'] },
];
function buildCrowd(g, def, updaters) {
  // Dark bowl wall behind the top tier so the crowd reads seated in an
  // arena bowl, not floating in sky. Colour is the stage's own fog
  // colour (no sky/lighting/colour values changed); backdrop cylinder
  // in the same family as the pano cylinder in buildBase.
  // Bowl wall with an entrance gap at the back (-z, cylinder theta=pi)
  // so the held entrance stage/ramp reads through it instead of being
  // walled off behind crowd + bowl (Dec 26 sightline fix).
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(15.9, 15.9, 9.5, 48, 1, true, Math.PI + 0.28, Math.PI * 2 - 0.56),
    new THREE.MeshBasicMaterial({ color: _hex(def.lighting.fog[0]), side: THREE.BackSide, fog: true }));
  bowl.position.y = 3.4; g.add(bowl);
  const loader = new THREE.TextureLoader();
  const mats = [];
  CROWD_ROWS.forEach((row, rowIdx) => {
    const segs = 16;
    for (let i = 0; i < segs; i++) {
      // Entrance aisle: segment 12 sits at the back (-z); leaving it
      // open in every tier keeps the ramp/entrance sightline clear.
      if (i === 12) continue;
      const name = row.files[i % row.files.length];
      const frames = [1, 2].map(f => {
        const path = `assets/stages/nomercy/crowd/${name}-frame-${f}.png`;
        const t = loader.load(path, undefined, undefined,
          (e) => stageAssetError(def, 'crowd', path, e));
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = THREE.RepeatWrapping;
        t.repeat.set(7 + ((i * 3 + rowIdx) % 5), 1); // varied density per segment, human scale
        t.magFilter = THREE.NearestFilter;
        return t;
      });
      // Per-segment tint/scale/offset variation + distance darkening
      // by tier: the repeated identical strip read as wallpaper.
      const shade = (1.02 - rowIdx * 0.13) * (0.82 + ((i * 37 + rowIdx * 11) % 10) / 10 * 0.3);
      const mat = new THREE.MeshBasicMaterial({
        map: frames[0], transparent: true, alphaTest: 0.35,
        side: THREE.DoubleSide, fog: true,
        color: new THREE.Color(shade, shade, shade * 1.02),
      });
      mats.push({ mat, frames, phase: (i % 4) * 0.13 });
      const a = (i / segs) * Math.PI * 2;
      const w = (2 * Math.PI * row.r) / segs * 1.02;
      const hh = row.h * (0.94 + ((i * 13 + rowIdx * 7) % 5) * 0.03);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), mat);
      const yy = row.y + (((i * 17 + rowIdx * 5) % 5) - 2) * 0.035;
      m.position.set(Math.cos(a) * row.r, yy, Math.sin(a) * row.r);
      m.lookAt(0, yy, 0);
      g.add(m);
    }
  });
  updaters.push((dt, t) => {
    for (const c of mats) {
      const f = Math.floor((t + c.phase) * 2.4) % 2;
      if (c.mat.map !== c.frames[f]) { c.mat.map = c.frames[f]; c.mat.needsUpdate = true; }
    }
  });
  return mats.length;
}

/* ---- WWF NO MERCY: real N64 arena GLB + procedural ropes ----
   The GLB carries vertex-colored arena geometry with the fighting surface
   at y=0. The ROM never stored ropes (procedural at runtime) and its ring
   posts/turnbuckles/aprons are placement-less templates, so the builder
   re-adds simple posts + 3 ropes per side for ring arenas. Backstage
   arenas (rooms, lot) skip ropes. */
/* ---- NO MERCY ASSEMBLY PLACEMENT (lane I, 2026-12-21) ----
   Viewed defect (06-nm-raw-crowd.png): red shards, no clean mat.
   Measured cause: the GLB pieces are stored in AkiModel local frames —
   ring mat/floormats/barricades at the origin, but the whole entrance
   stage set (trons, curtains, scaffolds, ramp) ALSO at the origin,
   overlapping the ring (RAW bounds x±7.3 z-3.9..4.7, stage curtain at
   z=1.4). The ROM instances these in code; no placement data is in the
   ROM (teardown ARENAS.md caveat 2). Placement here is the arena-code
   step, from held geometry only:
   - keep: ring mat, outside floormats, world barricades (origin frame)
   - stage set: translated behind the ring to z-=16 (beyond the crowd
     bowl wall at r15.6, tron tops above the crowd)
   - ramp pieces: z-=9.5, bridging stage to ring aisle
   - over-ring scaffolding/rafter signs: hidden (stored at mat level
     y0.6-0.8 slicing through fighters; lifted they read as floating
     slabs in the viewed proof — rig placement is not held data)
   - barricade template polygons: hidden (world barricades already
     ring the apron; templates sat inside the ring as shards)
   No sky/lighting/colour values changed. */
function assembleNoMercyRing(arena) {
  arena.traverse((o) => {
    if (!o.isMesh) return;
    const n = (o.name || '').toLowerCase();
    if (n.includes('ring_mat') || n.includes('outside_floormats')) return;
    if (n.endsWith('_barricades')) {
      // Some arenas' _Barricades group is world-frame (RAW), others'
      // is a stage-frame curtain slab (SmackDown: y-2.7..4.0, viewed
      // as a white wall through the ring). Keep only ring-scale pieces.
      o.geometry.computeBoundingBox();
      const b = o.geometry.boundingBox;
      if (b.max.y <= 0.2 && Math.abs(b.min.x) <= 5.3 && Math.abs(b.max.x) <= 5.3 &&
          Math.abs(b.min.z) <= 5.3 && Math.abs(b.max.z) <= 5.3) return;
      o.position.z -= 14.5; return;
    }
    if (n.includes('scaffolding_piece') || n.includes('rafter_sign')) { o.visible = false; return; } // stored at mat level; lifted slabs read as floating junk (viewed), rig placement is arena-code data not held
    if (n.includes('barricade_polygon')) { o.visible = false; return; }
    if (n.includes('ramp')) { o.position.z -= 9.5; return; }
    o.position.z -= 14.5;
  });
}

async function buildNoMercy(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  if (def.glb) {
    // GLB arena family (arena-pull lane): real N64 arena GLB + ring furniture.
      try {
        const gltf = await loadGlbCandidates(new GLTFLoader(), def.glb);
        const arena = gltf.scene;
        // No Mercy darkness fix (2026-12-21, restored after lanes E/F
        // b4349b5 dropped it): N64 vertex colors ARE the final lighting
        // bake. The lit Standard material re-lit that bake under the
        // dark arena rig and double-darkened it (measured proof
        // luminance 16 -> 69). Unlit basic presents the authored
        // colors exactly, like the ROM and the OBJ path below.
        // ROOT FIX (Muse Fringe, Dec 25 2026): nmMat was created but
        // NEVER ASSIGNED, so meshes kept the GLTF lit Standard material
        // and the interior PointLights re-lit the authored vertex bake
        // into blown beige (owner eye-check, Dec 23/25). The GLBs also
        // shipped COLOR_0 as raw sRGB bytes in a linear slot (exporter
        // fix in tools/stage-arena-pull/convert_nomercy.py; all 17 GLBs
        // re-exported). Now every named piece gets its real PBR detail
        // set (concrete/brick/metal/wood/fabric/asphalt) over the bake;
        // pieces without vertex colors keep the unlit fallback.
        const nmMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true });
        arena.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true; o.receiveShadow = true;
            o.material = o.geometry.getAttribute('color')
              ? nmPbrMaterial(nmSurfaceClass(o.name)) : nmMat;
          }
        });
        if (def.ropes) assembleNoMercyRing(arena);
        g.add(arena);
      } catch (e) {
        stageAssetError(def, 'glb', def.glb, e);
      }
      if (def.interior) {
        // Enclosed backstage rooms: warm ceiling practicals. Intensity
        // is per room from the Dec 26 measured captures: hallway/locker
        // were blown (lamp cluster clipped), bar/lobby/boiler near-black.
        const li = { 'nm-bar': 11, 'nm-boiler-room': 10, 'nm-hallway': 6,
          'nm-locker-room': 5, 'nm-lobby-glb': 11 }[def.id] ?? 4;
        for (const [lx, lz] of [[-2.5, -1.5], [2.5, 1.5], [0, 0]]) {
          const pl = new THREE.PointLight(0xffd9a0, li, 18, 2);
          pl.position.set(lx, 2.7, lz); g.add(pl);
        }
      }
      if (def.id === 'nm-parking-lot') {
        // Night lot: sodium practicals + moon key. The authored bake is
        // near-black (14.8 mean, 76% near-black measured); builder light
        // is the honest fix, no invented ROM light claimed.
        for (const [lx, lz] of [[-6, -5], [6, 5], [0, 0], [-6, 6], [7, -6]]) {
          const pl = new THREE.PointLight(0xffa040, 42, 34, 2);
          pl.position.set(lx, 6.5, lz); g.add(pl);
        }
        const moon = new THREE.DirectionalLight(0xbfd4ff, 1.6);
        moon.position.set(-8, 14, 6); g.add(moon);
      }
      if (def.cage) {
        // Procedural steel-cage walls: the ROM's cage pieces are placement-less
        // templates (no arena-code positions yet), so the builder stands in
        // chain-link panels around the ring. Swapped for real geometry when the
        // arena-code RE lane lands.
        const linkTex = (() => {
          const c = document.createElement('canvas'); c.width = c.height = 128;
          const x = c.getContext('2d');
          x.clearRect(0, 0, 128, 128);
          // Owner Dec 26 23:06 cage correction: the 24x12 repeat +
          // 2px wire aliased to invisibility and the front wall was
          // ghosted, so the cage read REMOVED. Now: ~16cm diamonds
          // (repeat 10x5 over the 9.4x4.2m wall), each wire drawn
          // as a dark edge under a bright steel core so it reads
          // against both the pale canvas and the dark crowd, while
          // the open diamonds keep the fighters readable through it.
          const wire = (style, width) => {
            x.strokeStyle = style; x.lineWidth = width;
            for (let i = -128; i < 256; i += 16) {
              x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke();
              x.beginPath(); x.moveTo(i + 128, 0); x.lineTo(i, 128); x.stroke();
            }
          };
          wire('rgba(16,20,28,0.9)', 3.4);
          wire('rgba(205,216,230,1)', 1.7);
          const t = new THREE.CanvasTexture(c);
          t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 5);
          t.anisotropy = 8;
          return t;
        })();
        const wallMat = new THREE.MeshStandardMaterial({
          map: linkTex, transparent: true, opacity: 1, side: THREE.DoubleSide,
          roughness: 0.35, metalness: 0.35, alphaTest: 0.18,
          emissive: new THREE.Color(0x4d5866), emissiveMap: linkTex,
          emissiveIntensity: 0.5,
        });
        const C = 4.7, CH = 4.2; // half-width, height
        for (const [w, h, px, pz, ry, side] of [
          [C * 2, CH, 0, -C, 0, 'back'], [C * 2, CH, 0, C, 0, 'front'],
          [C * 2, CH, -C, 0, Math.PI / 2, 'left'], [C * 2, CH, C, 0, Math.PI / 2, 'right']]) {
          // ALL FOUR walls stay visible, front included — no occluder
          // flag, no ghost cutaway, ever (owner Dec 26 23:06). Broadcast-cage
          // handling (Dec 27 research): broadcast camera outside, the
          // NEAREST wall's chainlink eases to a 0.6 floor in scene.js
          // (cageWallOpacity) so fighters read through it while the
          // cage still reads as a cage; frame stays opaque; close
          // camera inside eases nothing. Per-wall material clone so
          // only the near wall eases.
          const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat.clone());
          wall.name = `steel-cage-wall-${side}`;
          wall.userData.cageWall = side;
          wall.userData.cageHalf = C;
          wall.position.set(px, CH / 2, pz); wall.rotation.y = ry;
          wall.castShadow = false; wall.receiveShadow = false;
          g.add(wall);
        }
        // Plain light steel: the metal PBR set renders near-black here
        // (no env map in this rig), which read as black bars.
        const frameMat = new THREE.MeshStandardMaterial({ color: 0x8f99a8,
          roughness: 0.42, metalness: 0.35, emissive: new THREE.Color(0x1c2129) });
        // Top frame as four edge beams + corner posts (the old solid
        // slab lid was a flat procedural cap over the whole cage).
        for (const [bw, bd, px, pz] of [[C * 2 + 0.34, 0.26, 0, -C], [C * 2 + 0.34, 0.26, 0, C],
            [0.26, C * 2 + 0.34, -C, 0], [0.26, C * 2 + 0.34, C, 0]]) {
          const beam = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.26, bd), frameMat);
          beam.name = 'steel-cage-top-beam';
          beam.position.set(px, CH + 0.13, pz); g.add(beam);
          const sill = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.2, bd), frameMat);
          sill.name = 'steel-cage-sill';
          sill.position.set(px, 0.1, pz); g.add(sill);
          // Mid-height panel rail on every wall: panel structure reads
          // even where the mesh is backlit (real cage panels are framed).
          const rail = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.09, bd === 0.26 ? 0.09 : bd), frameMat);
          rail.name = 'steel-cage-mid-rail';
          rail.position.set(px, CH / 2, pz); g.add(rail);
        }
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, CH + 0.26, 12), frameMat);
          post.name = 'steel-cage-corner-post';
          post.position.set(sx * C, (CH + 0.26) / 2, sz * C); post.castShadow = true; g.add(post);
        }
        // Vertical panel mullions (quarter points, every wall).
        for (const f of [-0.5, 0.5]) {
          for (const [px, pz] of [[f * C * 2, -C], [f * C * 2, C], [-C, f * C * 2], [C, f * C * 2]]) {
            const mull = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, CH, 8), frameMat);
            mull.name = 'steel-cage-panel-mullion';
            mull.position.set(px, CH / 2, pz); g.add(mull);
          }
        }
        // The cage assembly ships no center mat (its "Ring_Mat" label is a tiny
        // mislabeled quad; the true mat geometry isn't in the ROM dump), so the
        // builder lays a procedural mat. The ROM's dark apron ring surrounds it.
        const mat = new THREE.Mesh(
          new THREE.PlaneGeometry(7.3, 7.3),
          pbrMaterial('fabric', { detail: true, repeat: 3, tint: '#b8c2d4', roughness: 0.95 })
        );
        mat.rotation.x = -Math.PI / 2; mat.position.y = 0.012;
        mat.receiveShadow = true; g.add(mat);
      }
      if (def.ropes) {
        // Clean mat (lane I): the held Ring_Mat polygon is an apron
        // frame — its top faces cover only ~8.6 of 53 m2, leaving the
        // centre open (the shard floor in the viewed RAW proof). Lay
        // the mat surface the ROM draws at runtime (same family as the
        // procedural ropes/posts/cage mat), colour sampled from the
        // held mat vertex colours (mean 0.47/0.41/0.32).
        // Dec 26 ring kit: neutral canvas PBR (fabric set) instead of
        // the flat per-show hue plane; the show colour lives in the
        // apron border, ropes and turnbuckle pads only.
        const SHOW = {
          'nm-raw': ['#c02828', '#8a1a1a'], 'nm-smackdown': ['#2850c0', '#1a2a6a'],
          'nm-royal-rumble': ['#7a3ac0', '#3a1a6a'], 'nm-wrestlemania': ['#c09a28', '#6a4a10'],
          'nm-king-of-the-ring': ['#a02838', '#5a1420'], 'nm-summerslam': ['#c06a18', '#6a3410'],
          'nm-survivor-series': ['#2848a8', '#14245a'], 'nm-backlash': ['#b02020', '#5a1010'],
          'nm-armageddon': ['#5a6a3a', '#2c341c'], 'nm-no-mercy': ['#6a3ac0', '#32186a'],
          'nm-cage': ['#3a3f4a', '#22262e'],
        }[def.id] || ['#c02828', '#6a1a1a'];
        const apron = new THREE.Mesh(
          new THREE.PlaneGeometry(8.7, 8.7),
          pbrMaterial('fabric', { detail: true, repeat: 4, tint: SHOW[1], roughness: 0.92 }));
        apron.rotation.x = -Math.PI / 2; apron.position.y = 0.006;
        apron.receiveShadow = true; g.add(apron);
        const cleanMat = new THREE.Mesh(
          new THREE.PlaneGeometry(7.28, 7.28),
          pbrMaterial('fabric', { detail: true, repeat: 3, tint: '#ddd6c8', roughness: 0.95 }));
        cleanMat.rotation.x = -Math.PI / 2; cleanMat.position.y = 0.012;
        cleanMat.receiveShadow = true; g.add(cleanMat);
        // Truss key spot pool over the ring (light only, held rig):
        // contact shadow + readable canvas instead of a flat wash.
        const spot = new THREE.SpotLight(0xfff2e0, 170, 30, 0.62, 0.45, 1.6);
        spot.position.set(0, 10.5, 2.5);
        spot.target.position.set(0, 0, 0);
        spot.castShadow = !api.isMobile;
        if (spot.shadow) { spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004; }
        g.add(spot); g.add(spot.target);
        // Entrance wash: held stage set sits behind the crowd gap at
        // z~-14.5; a show-colour practical makes tron/ramp read
        // instead of a black void above the far ropes.
        const wash = new THREE.PointLight(new THREE.Color(SHOW[0]), 160, 30, 1.8);
        wash.position.set(0, 5.5, -12.5); g.add(wash);
        // ring mat is ±3.64 m; posts just outside, ropes at 3 heights
        const postMat = pbrMaterial('metal', { repeat: 1, tint: '#6a6f7a', roughness: 0.45, metalness: 0.75 });
        const ropeMat = new THREE.MeshStandardMaterial({ color: SHOW[0], roughness: 0.75 });
        const padMat = pbrMaterial('fabric', { detail: true, repeat: 1, tint: SHOW[0], roughness: 0.9 });
        const H = 3.95, heights = [0.55, 0.9, 1.25];
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.5, 10), postMat);
          post.position.set(sx * H, 0.75, sz * H); post.castShadow = true; g.add(post);
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), postMat);
          cap.position.set(sx * H, 1.52, sz * H); g.add(cap);
          // Turnbuckle pads at each rope height, facing ring centre.
          for (const y of heights) {
            const pad = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.14), padMat);
            pad.position.set(sx * (H - 0.1), y, sz * (H - 0.1));
            pad.lookAt(0, y, 0); pad.castShadow = true; g.add(pad);
          }
        }
        for (const y of heights) {
          for (const [x1, z1, x2, z2] of [[-H, -H, H, -H], [H, -H, H, H], [H, H, -H, H], [-H, H, -H, -H]]) {
            const len = Math.hypot(x2 - x1, z2 - z1);
            const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, len, 8), ropeMat);
            rope.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
            rope.rotation.z = Math.PI / 2; rope.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
            g.add(rope);
          }
        }
      }
      if (def.crowd) buildCrowd(g, def, updaters); // held ROM crowd sprites, ring arenas only (lane E fit table below)
      // lane 4: white ground-ring edge marker removed (owner defect)
  } else if (def.obj) {
    /* WWF No Mercy arenas (teardown-integration 2026-10-19): real assembled
       arena geometry from teardown/wwf-no-mercy/arenas/ (AkiModel pieces grouped
       by assemble_arenas.py), vertex colors merged from the .vc sidecars into
       the OBJ v-lines (game/assets/stages/no-mercy/). AkiModel units: floor
       plane sits at y=0, bowl spans ~+-2700 -> scale 0.012 puts the ring at
       fight scale and the bowl walls ~32 units out. */
      try {
        const geo = await fetchStageOBJ(def.obj);
        geo.scale(0.012, 0.012, 0.012);
        const mat = new THREE.MeshBasicMaterial({
          vertexColors: !!geo.getAttribute('color'),
          color: _hex(def.panoTint),
          side: THREE.DoubleSide, fog: true,
        });
        const shell = new THREE.Mesh(geo, mat);
        g.add(shell);
      } catch (e) {
        stageAssetError(def, 'obj', def.obj, e);
      }
  }
  return { updaters, skyTex, fog };
}


/* ---- URBAN REIGN: real decoded stage geometry (Lane 4 follow-ons) ----
   The 6 decodable stage PPKs (003/004/028/029/030/031) export their stage
   VMD through the Redux Editor's meshes.load to OBJ (game/assets/stages/ur/).
   Units are metres (world space) — NO scale, unlike the T3 (0.015) and
   No Mercy (0.012) shells. Vertex colors are the VMD's decoded colors;
   original PPK texture atlas wired via def.map (2026-12-21, restored
   after lanes E/F dropped it). stage020's VMD fails read_mesh in-VM and is NOT
   registered. See UR-STAGE-MISSION-DECODE.md. */
async function buildURStage(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  try {
    const geo = await fetchStageOBJ(def.obj);
    let mat = null;
    if (def.texturesReady && def.atlas) {
      try {
        const [tex, meta] = await Promise.all([
          new THREE.TextureLoader().loadAsync(def.atlas),
          fetch(def.atlasCells).then((r) => {
            if (!r.ok) throw new Error(`atlas cells missing: ${def.atlasCells}`);
            return r.json();
          }),
        ]);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        // Per-vertex atlas cell from the draw table (OBJ vertex order ==
        // VMD draw order, verified in build_ur_atlas.py). UVs tile past
        // 0..1, so the shader samples fract(uv) inside the cell; a plain
        // atlas UV remap would smear across integer boundaries.
        const src = geo.getAttribute('srcIndex');
        const cellOf = new Float32Array(meta.vertices).fill(-1);
        for (const [start, count, cell] of meta.draws)
          for (let i = start; i < start + count; i++) cellOf[i] = cell;
        const aCell = new Float32Array(src.count * 4);
        for (let i = 0; i < src.count; i++) {
          const c = meta.cells[cellOf[src.getX(i)]];
          if (!c) throw new Error(`UR atlas: vertex ${src.getX(i)} has no cell`);
          aCell[i * 4] = c.x / meta.atlas_w;
          aCell[i * 4 + 1] = 1 - (c.y + c.h) / meta.atlas_h; // PNG top-left -> UV bottom-left
          aCell[i * 4 + 2] = c.w / meta.atlas_w;
          aCell[i * 4 + 3] = c.h / meta.atlas_h;
        }
        geo.setAttribute('aCell', new THREE.Float32BufferAttribute(aCell, 4));
        mat = new THREE.MeshBasicMaterial({
          map: tex, vertexColors: !!geo.getAttribute('color'),
          color: new THREE.Color(def.urView ? def.urView[2] : 1, def.urView ? def.urView[2] : 1, def.urView ? def.urView[2] : 1),
          side: THREE.DoubleSide, fog: true, alphaTest: 0.5,
        });
        mat.onBeforeCompile = (sh) => {
          sh.vertexShader = sh.vertexShader
            .replace('#include <common>', '#include <common>\nattribute vec4 aCell; varying vec4 vCell;')
            .replace('#include <uv_vertex>', '#include <uv_vertex>\nvCell = aCell;');
          sh.fragmentShader = sh.fragmentShader
            .replace('#include <common>', '#include <common>\nvarying vec4 vCell;')
            .replace('#include <map_fragment>',
              'vec2 cellUv = vCell.xy + fract(vMapUv) * vCell.zw;\n' +
              'diffuseColor *= texture2D(map, cellUv);');
        };
      } catch (e) {
        stageAssetError(def, 'atlas', def.atlas, e);
      }
    }
    // Lit fallback only if the atlas failed loud above: unlit
    // vertex-color basic rendered as a flat white void in proof
    // (2026-12-21 eye-check). Standard shading gives depth.
    if (!mat) mat = new THREE.MeshStandardMaterial({
      vertexColors: !!geo.getAttribute('color'),
      color: _hex(def.panoTint), roughness: 0.95, metalness: 0,
      side: THREE.DoubleSide, fog: true,
    });
    // Fight-space clearing (Dec 26): drop shell triangles on the
    // camera side of the room (local z>2) — foreground floor streaks
    // and props between camera and fighters. Backdrop stays whole.
    {
      const pos = geo.getAttribute('position');
      const keep = [];
      for (let f = 0; f < pos.count; f += 3) {
        const cz = (pos.getZ(f) + pos.getZ(f + 1) + pos.getZ(f + 2)) / 3;
        const cy = (pos.getY(f) + pos.getY(f + 1) + pos.getY(f + 2)) / 3;
        // floor/foreground only: tall props (truck, gate) stay whole
        if (!(cz > 6 || (cz > 2 && cy < 0.35))) keep.push(f, f + 1, f + 2);
      }
      const clipped = new THREE.BufferGeometry();
      for (const name of Object.keys(geo.attributes)) {
        const attr = geo.getAttribute(name);
        const arr = new Float32Array(keep.length * attr.itemSize);
        keep.forEach((vi, i) => {
          for (let k = 0; k < attr.itemSize; k++) arr[i * attr.itemSize + k] = attr.array[vi * attr.itemSize + k];
        });
        clipped.setAttribute(name, new THREE.BufferAttribute(arr, attr.itemSize));
      }
      geo.dispose();
      var shellGeo = clipped;
    }
    const shell = new THREE.Mesh(shellGeo, mat);
    if (def.urView) {
      shell.scale.setScalar(def.urView[0]);
      shell.position.z = def.urView[1];
      shell.position.y = -0.08; // shell floor under PBR ground: no streak z-fight
    }
    g.add(shell);
  } catch (e) {
    stageAssetError(def, 'obj', def.obj, e);
  }
  // lane 4: white ground-ring edge marker removed (owner defect)
  return { updaters, skyTex, fog };
}

/* ---- TEKKEN 7 GLB stage (Mishima Dojo): untextured rip, normals rebuilt ---- */
async function buildT7Glb(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  try {
    const gltf = await loadGlbCandidates(new GLTFLoader(), def.glb);
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      // exported without normals to fit phones; rebuild them here
      if (!o.geometry.getAttribute('normal')) o.geometry.computeVertexNormals();
      o.castShadow = !api.isMobile; o.receiveShadow = true;
    });
    gltf.scene.scale.setScalar(def.glbScale || 1); gltf.scene.rotation.y = def.glbRotY || 0;
    g.add(gltf.scene);
    for (const [x, z] of [[-2.4, -10.4], [2.4, -10.4], [-8, 0], [8, 0]]) {
      const pl = new THREE.PointLight(0xff9a4a, 12, 18, 2); pl.position.set(x, 2, z); g.add(pl);
    }
  } catch (e) {
    stageAssetError(def, 'glb', def.glb, e);
  }
  return { updaters, skyTex, fog };
}

/* ---- CAPE JONES ARENA: the house set (home turf) ----
   v1 set dressing in the canon-stage style. Source of truth is
   stages/cape-house/STAGE-SPEC.md: variant 1 living-room, closed walls
   (wall-splat walls), furniture pushed to the edges for fight space.
   The CRT TV is the portal prop; the recliner stays EMPTY per the
   canon .blend constraint (SCENE-CANON.md: recliner stays empty until
   the light-flicker gag rig lands) — no figure is ever seated there.
   Real geometry upgrade: cape-jones living_room.blend export to
   stages/cape-house/living-room.glb (pending; see design doc). */
async function buildCapeHouse(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  const wallMat = pbrMaterial('wood', { repeat: 6, tint: '#846c80', roughness: 0.95 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(30, 7, 0.6), wallMat);
  backWall.position.set(0, 3.5, -9); g.add(backWall);
  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7, 14), wallMat);
    side.position.set(sx * 12, 3.5, -2); g.add(side);
  }
  // Real held living-room set (sofa/table/bookcase/lamps), scaled to
  // fight-room width and pushed behind the fight plane. Box sofa/
  // table/recliner stand-ins removed Dec 26. Fail-loud if missing.
  if (def.glb) {
    try {
      const gltf = await loadGlbCandidates(new GLTFLoader(), def.glb);
      gltf.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      gltf.scene.scale.setScalar(3.1);
      gltf.scene.position.set(0, 0, -8.6);
      g.add(gltf.scene);
    } catch (e) { stageAssetError(def, 'glb', def.glb, e); }
  }
  // CRT TV portal prop (cape-jones tools/crt-tv/ reference): dark shell,
  // glowing screen that flickers — the way in through the TV.
  const tvMat = new THREE.MeshStandardMaterial({ color: 0x1a1a20, roughness: 0.6 });
  const tv = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 1.4), tvMat);
  tv.position.set(7.2, 1.4, -7.6); g.add(tv);
  const screenMat = new THREE.MeshBasicMaterial({ color: 0x9a7aff });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.5), screenMat);
  screen.position.set(7.2, 1.45, -6.88); g.add(screen);
  const tvLight = new THREE.PointLight(0x9a7aff, 14, 16, 2);
  tvLight.position.set(7.2, 1.6, -6); g.add(tvLight);
  // LED wash strip along the back wall (canon living-room LED wash).
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x7a4aff });
  const led = new THREE.Mesh(new THREE.BoxGeometry(20, 0.12, 0.12), ledMat);
  led.position.set(0, 5.6, -8.65); g.add(led);
  const ledLight = new THREE.PointLight(0x7a4aff, 10, 22, 2);
  ledLight.position.set(0, 4.5, -6); g.add(ledLight);
  updaters.push((dt, t) => {
    const fl = 0.8 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.08;
    tvLight.intensity = 14 * fl;
    screenMat.color.setHex(0x9a7aff).multiplyScalar(fl);
    ledLight.intensity = 10 * (0.85 + Math.sin(t * 1.4) * 0.15);
  });
  return { updaters, skyTex, fog };
}

/* ---- HALLOWEEN BEACH: Malakor-style, Scooby-Doo spooky-fun ----
   Dark purple lean-colored sky comes from the def (LOCKED). Set: surf
   water at the back, dunes, palm silhouettes, surfboards stuck in the
   sand, a sandcastle, grinning jack-o-lanterns, hooded Malakor figures
   watching from the dunes, floating eyes drifting over the surf, and a
   sigil ring on the sand. Spooky-fun mystery, NOT grimdark: bright surf
   accents + grinning lanterns carry the fun against the dark sky.
   Real-asset upgrade: open-source beach prop GLBs (see design doc);
   the eye texture is the game's own makeEyeTexture (marketplace eyes). */
async function buildCapeBeach(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x1a1440, roughness: 0.25, metalness: 0.1 });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(90, 16), waterMat);
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.02, -20); g.add(water);
  const foamMat = new THREE.MeshBasicMaterial({ color: 0x8a7ac0, transparent: true, opacity: 0.5 });
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(90, 0.8), foamMat);
  foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.04, -12.2); g.add(foam);
  // Real held beach prop GLBs (reodesuxz pack, in repo since Dec 21,
  // unwired until Dec 26) replace the box surfboards, cylinder castle,
  // sphere dunes and cone palms. Fail-loud per prop.
  const beachProps = [
    ['lifeguard-tower', -9.5, -8.5, 0.5, 1.15],
    ['beach-umbrella', 7, -6.5, -0.4, 1.3],
    ['stocked-surfboard-rack', -5, -6.8, 0.25, 1.2],
    ['longboard-surfboard', 4.2, -5.5, -0.3, 1.1],
    ['sand-castle', 9, -3.8, 0.3, 2.0],
  ];
  await Promise.all(beachProps.map(async ([name, x, z, ry, sc]) => {
    const path = `assets/stages/cape-beach/${name}.glb`;
    try {
      const gltf = await loadGlbCandidates(new GLTFLoader(), path);
      gltf.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      gltf.scene.scale.setScalar(sc);
      gltf.scene.position.set(x, 0, z);
      gltf.scene.rotation.y = ry;
      g.add(gltf.scene);
    } catch (e) { stageAssetError(def, 'glb', path, e); }
  }));
  // Jack-o-lanterns: grinning orange, flickering — the Halloween fun.
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xff7a1a, emissive: 0xff5a00, emissiveIntensity: 1.4, roughness: 0.8 });
  const lamps = [];
  for (const [x, z] of [[-4, -5], [3, -6.5], [10, -3.5]]) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), lampMat);
    lamp.position.set(x, 0.45, z); g.add(lamp); lamps.push(lamp);
  }
  const lampLight = new THREE.PointLight(0xff7a1a, 16, 18, 2);
  lampLight.position.set(3, 1.2, -5); g.add(lampLight);
  // Hooded Malakor figures: dark silhouettes watching from the dunes.
  const hoodMat = new THREE.MeshStandardMaterial({ color: 0x120a1e, roughness: 1 });
  for (const [x, z, s] of [[-17, -13, 1.2], [18, -14, 1.0], [0, -17, 1.4]]) {
    const robe = new THREE.Mesh(new THREE.ConeGeometry(1.0 * s, 3.2 * s, 8), hoodMat);
    robe.position.set(x, 1.6 * s, z); g.add(robe);
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.5 * s, 10, 8), hoodMat);
    hood.position.set(x, 3.3 * s, z); g.add(hood);
  }
  // Floating eyes over the surf (game's own eye texture).
  const eyeTex = makeEyeTexture();
  const eyeMat = new THREE.MeshStandardMaterial({ map: eyeTex, roughness: 0.25 });
  const eyes = [];
  for (const [x, y, z] of [[-8, 5, -14], [6, 6.5, -16], [14, 4.5, -13]]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 12), eyeMat);
    e.position.set(x, y, z); g.add(e); eyes.push({ m: e, x, y, z, ph: Math.random() * 10 });
  }
  // Alchemical/occult sigil ring on the sand (Malakor reference).
  const sigil = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.08, 8, 48),
    new THREE.MeshBasicMaterial({ color: 0x8a5ac0 }));
  sigil.rotation.x = Math.PI / 2; sigil.position.set(0, 0.06, 1.5); g.add(sigil);
  // Bats: spooky-fun, flapping over the beach.
  const batMat = new THREE.MeshBasicMaterial({ color: 0x0d0716, side: THREE.DoubleSide });
  const batN = api.isMobile ? 3 : 6;
  const bats = [];
  for (let i = 0; i < batN; i++) {
    const bat = new THREE.Group();
    for (const sx of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), batMat);
      wing.position.x = sx * 0.35; bat.add(wing);
    }
    bat.position.set(-12 + i * 5, 7 + (i % 3), -10 - (i % 2) * 3);
    g.add(bat); bats.push({ g: bat, ph: Math.random() * 10 });
  }
  updaters.push((dt, t) => {
    foam.position.z = -12.2 + Math.sin(t * 0.7) * 0.35;
    lampLight.intensity = 16 * (0.85 + Math.sin(t * 9) * 0.1 + Math.sin(t * 17) * 0.05);
    for (const e of eyes) {
      e.m.position.set(e.x + Math.sin(t * 0.5 + e.ph) * 1.2, e.y + Math.sin(t * 0.8 + e.ph) * 0.4, e.z);
    }
    for (const b of bats) {
      b.g.position.y += Math.sin(t * 2 + b.ph) * 0.002;
      b.g.children.forEach((w, wi) => { w.rotation.y = (wi === 0 ? 1 : -1) * (0.3 + Math.sin(t * 10 + b.ph) * 0.5); });
    }
  });
  return { updaters, skyTex, fog };
}

/* ---- Generic real-GLB stage (Liminal Chamber interim) ----
   Loads def.glb (embedded PBR textures ride in the GLB), applies
   scale/rot/offset, ground circle ONLY when def.groundCircle
   (owner: liminal + underwater only). No procedural set dressing. */
async function buildGlbStage(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  try {
    const gltf = await loadGlbCandidates(new GLTFLoader(), def.glb);
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      if (!o.geometry.getAttribute('normal')) o.geometry.computeVertexNormals();
      o.castShadow = !api.isMobile; o.receiveShadow = true;
    });
    gltf.scene.scale.setScalar(def.glbScale || 1);
    gltf.scene.rotation.y = def.glbRotY || 0;
    if (def.glbOffset) gltf.scene.position.set(...def.glbOffset);
    g.add(gltf.scene);
  } catch (e) {
    stageAssetError(def, 'glb', def.glb, e);
  }
  if (def.groundCircle) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.07, 8, 64),
      new THREE.MeshBasicMaterial({ color: 0xffffff }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.03;
    ring.userData.nearClip = true; g.add(ring);
  }
  return { updaters, skyTex, fog };
}

/* ---- VOID GRID practice arena: grey void + grid floor (its identity).
   Practice only; never presented as a story arena or as "liminal". */
function buildVoidGrid(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  const grid = new THREE.GridHelper(33.6, 42, 0xc4c4ff, 0x767694);
  grid.position.y = 0.02; g.add(grid);
  return { updaters, skyTex, fog };
}

const BUILDERS = {
  shrine: buildShrine, tongnou: buildTongNou, treelife: buildTreeLife,
  chiu: buildChiU, parfang: buildParFang, helix: buildHelix,
  dreaming: buildDreaming, marketplace: buildMarketplace, t3retro: buildT3Retro,
  sunra: buildSunRa, nomercy: buildNoMercy, t7glb: buildT7Glb,
  urstage: buildURStage,
  capehouse: buildCapeHouse, capebeach: buildCapeBeach,
  glbstage: buildGlbStage, voidgrid: buildVoidGrid,
};

/* Build a stage into a fresh group. Returns { group, update, def, skyTex, fog }.
   update(dt, t, fighterA, fighterB) drives animated elements. */
export async function buildStage(def, api) {
  const g = new THREE.Group();
  g.name = `stage-${def.id}`;
  const builder = BUILDERS[def.builder];
  if (!builder) {
    stageAssetError(def, 'builder', String(def.builder), new Error('unknown stage builder'));
    throw new Error(`[WH] stage ${def.id}: unknown builder '${def.builder}'`);
  }
  clearStageAssetErrors();
  const { updaters, skyTex, fog } = await builder(g, def, api);
  return {
    group: g, def, skyTex, fog,
    setRoundEvolution(round) {
      return g.userData.setRoundEvolution
        ? g.userData.setRoundEvolution(round) : null;
    },
    update(dt, t, fA, fB) { for (const u of updaters) u(dt, t, fA, fB); },
  };
}

/* Deep-dispose a stage group so switching stages doesn't leak GPU memory. */
export function disposeStage(group) {
  group.traverse((o) => {
    if (o.isMesh || o.isInstancedMesh) {
      if (o.geometry) o.geometry.dispose();
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (!m) continue;
        for (const k of ['map', 'emissiveMap', 'normalMap']) if (m[k]) m[k].dispose();
        m.dispose();
      }
    }
  });
}

/* Tier order for the stage-select screen. */
export const STAGE_TIERS = ['CANON LANDS', 'CAPE JONES', 'TEKKEN RETRO', 'WWF NO MERCY', 'URBAN REIGN', 'BOSS STAGES', 'RIN STORY', 'PRACTICE'];

/* ---------------- SUN RĀ — THE STARING SKY ----------------
   Boss stage. Kevin's home base (he takes Baek's roster slot; can fight
   anywhere, but THIS is home).

   RESEARCH (game/assets/stages/sunra/README.md):
   - GOD MOLECULE bible: four-land taxonomy — Life=Wood/organic-techno/growth,
     Time=Fire/driving-percussion/urgency, Desire=Metal/sharp-synthetic/appetite,
     Dreaming=Water/fluid-ambient/memory; Central Mountain = Kevin's trickster
     hub (barter-only, absurd exchange rates). Mars: cobalt/electric blue,
     glowing white eyes, forehead symbol = living portal/organ. Reality
     transitions = datamosh-style bridges + continuous music ("the cut carries
     the story").
   - TONG-NOU / EASTERN MIND: Osamu Sato surrealist fever-dream; living-island
     heads; reality-shift mechanics; death-as-transition.
   - MALAKOR (@obruxomalakor, TikTok): occult grimoire/mystery aesthetic —
     arcane sigils, ritual rings, infernal iconography ("AVEH Belzebub").
   - Planets: REAL relative diameters (NASA fact sheets, km): Mercury 4879,
     Venus 12104, Earth 12756, Mars 6792, Jupiter 142984, Saturn 120536,
     Uranus 51118, Neptune 49528, Pluto 2376 (owner: the 9th is Pluto).
     Textures: NASA/USGS public-domain cylindrical maps (sources in README).
   - Mars head: decimated Tripo pull (spiky_sun_creature_3d_model, 1M verts
     -> ~50k), full-res stays in tripo-downloads/.
   --------------------------------------------------------------- */

const SUNRA_PLANETS = [
  // name, diameterKm (NASA), texture, orbitRadius, periodSec, inclinationDeg, spinRate
  { name: 'mercury', d: 4879, tex: 'mercury.jpg', orbit: 11, period: 44, incl: 7.0, spin: 0.10 },
  { name: 'venus', d: 12104, tex: 'venus.jpg', orbit: 14, period: 58, incl: -4.0, spin: 0.05 },
  { name: 'earth', d: 12756, tex: 'earth.jpg', orbit: 17, period: 72, incl: 2.5, spin: 0.20 },
  { name: 'mars', d: 6792, tex: 'mars.jpg', orbit: 20, period: 86, incl: -6.5, spin: 0.19 },
  { name: 'jupiter', d: 142984, tex: 'jupiter.jpg', orbit: 25, period: 112, incl: 3.2, spin: 0.45 },
  { name: 'saturn', d: 120536, tex: 'saturn.jpg', orbit: 30, period: 132, incl: -8.0, spin: 0.42, ring: 'saturn_ring.jpg' },
  { name: 'uranus', d: 51118, tex: 'uranus.jpg', orbit: 34, period: 152, incl: 5.5, spin: 0.28 },
  { name: 'neptune', d: 49528, tex: 'neptune.jpg', orbit: 38, period: 172, incl: -3.0, spin: 0.27 },
  { name: 'pluto', d: 2376, tex: 'pluto.jpg', orbit: 42, period: 200, incl: 9.0, spin: 0.12 },
];
const SUNRA_JUPITER_R = 2.2; // game units; every other planet scales from real diameters

function _sunraZoneDisc() {
  // Fever-dream floor: four-land quadrant washes + Central Mountain hub + Malakor sigil rings.
  return _canvas(1024, (ctx, s) => {
    const c = s / 2;
    ctx.fillStyle = '#0a0a16'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 5000; i++) { // void grain
      const v = 8 + Math.random() * 22;
      ctx.fillStyle = `rgba(${v},${v},${v + 8},${Math.random() * 0.5})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
    const quad = (x0, y0, col) => { // four-land washes: Life/Time/Desire/Dreaming
      const g = ctx.createRadialGradient(x0, y0, 40, x0, y0, 420);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
    };
    quad(c + 260, c - 260, 'rgba(40,140,70,0.20)');   // Life = Wood (NE)
    quad(c + 260, c + 260, 'rgba(200,60,30,0.20)');    // Time = Fire (SE)
    quad(c - 260, c + 260, 'rgba(130,60,200,0.20)');   // Desire = Metal (SW)
    quad(c - 260, c - 260, 'rgba(50,110,220,0.20)');   // Dreaming = Water (NW)
    // Central Mountain: Kevin's trickster hub — bronze disc, barter glyphs
    const hub = ctx.createRadialGradient(c, c, 20, c, c, 190);
    hub.addColorStop(0, '#3a2a14'); hub.addColorStop(0.8, '#241a0c'); hub.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hub; ctx.beginPath(); ctx.arc(c, c, 190, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(220,170,90,0.75)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(c, c, 178, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(230,190,110,0.85)'; ctx.font = '44px serif'; ctx.textAlign = 'center';
    const glyphs = ['\u2715', '\u20bf', '\u2609', '\u263d', '\u2696', '\u2318', '\u2726', '\u2756'];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillText(glyphs[i], c + Math.cos(a) * 128, c + Math.sin(a) * 128 + 16);
    }
    // Malakor sigil rings: arcane runes circling the arena
    for (const [rr, alpha] of [[330, 0.55], [392, 0.35]]) {
      ctx.strokeStyle = `rgba(190,40,50,${alpha})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(c, c, rr, 0, 7); ctx.stroke();
      ctx.fillStyle = `rgba(220,80,90,${alpha})`; ctx.font = '30px serif';
      const runes = '\u16a0\u16a2\u16a6\u16a8\u16b1\u16b2\u16b7\u16b9\u16ba\u16be\u16c1\u16c3\u16c7\u16c8\u16c9\u16ca\u16cf\u16d2\u16d6\u16d7\u16da\u16dc\u16de\u16df';
      const n = 28;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        ctx.save(); ctx.translate(c + Math.cos(a) * rr, c + Math.sin(a) * rr);
        ctx.rotate(a + Math.PI / 2); ctx.fillText(runes[i % runes.length], 0, 10); ctx.restore();
      }
    }
  });
}

async function buildSunRa(g, def, api) {
  const { updaters, skyTex, fog } = buildBase(g, def, api);
  const texLoader = new THREE.TextureLoader();
  const sunraTex = (f) => {
    const t = texLoader.load('assets/stages/sunra/planets/' + f);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  };

  // ---- starfield shell ----
  {
    const N = api.isMobile ? 250 : 700;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 120 + Math.random() * 60, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = Math.abs(r * Math.cos(ph)) * 0.7 - 6;
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xbfd0ff, size: 0.55, sizeAttenuation: true, fog: false }));
    stars.frustumCulled = false; g.add(stars);
  }

  // ---- Mars: the staring head (decimated Tripo GLB sky prop) ----
  const MARS_POS = new THREE.Vector3(0, 15, -46); // lowered Dec 26: head was cropped out of the fight frame
  let marsHead = null;
  const portal = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xbfe8ff }));
  portal.position.set(0, 17.6, -40.6); g.add(portal);
  const portalLight = new THREE.PointLight(0x4a9aff, 60, 70, 2);
  portalLight.position.copy(portal.position); g.add(portalLight);
  // bleeding-eye glow: twin red points where the eyes stare (Sun Rā never blinks)
  const eyeGlowMat = new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0.9 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), eyeGlowMat);
  const eyeR = eyeL.clone();
  eyeL.position.set(-1.7, 23, -40.9); eyeR.position.set(1.7, 23, -40.9); // owner 2026-10-19 raise kept relative to head
  g.add(eyeL, eyeR);
  const eyeLight = new THREE.PointLight(0xff3a22, 25, 40, 2);
  eyeLight.position.set(0, 22.75, -40.4); g.add(eyeLight);
  try {
    const gltf = await loadGlbCandidates(new GLTFLoader(), 'assets/stages/sunra/mars-sky.glb');
    marsHead = gltf.scene;
    // normalize: fit head height to ~11 units, center it on MARS_POS
    const bbox = new THREE.Box3().setFromObject(marsHead);
    const size = bbox.getSize(new THREE.Vector3());
    const k = 11 / Math.max(size.x, size.y, size.z);
    marsHead.scale.setScalar(k);
    const c = bbox.getCenter(new THREE.Vector3());
    marsHead.position.set(MARS_POS.x - c.x * k, MARS_POS.y - c.y * k, MARS_POS.z - c.z * k);
    marsHead.traverse((o) => { if (o.isMesh) { o.material.side = THREE.DoubleSide; } });
    marsHead.rotation.y = -Math.PI / 2; // face the arena (+z); the slow spin continues from here
    g.add(marsHead);
  } catch (e) {
    stageAssetError(def, 'glb', 'assets/stages/sunra/mars-sky.glb', e);
  }

  // ---- 9 planets: real relative diameters, inclined orbits around Mars ----
  const planets = [];
  const kR = SUNRA_JUPITER_R / (142984 / 2); // game units per km of radius
  for (const p of SUNRA_PLANETS) {
    const r = Math.max((p.d / 2) * kR, 0.03);
    const pivot = new THREE.Group();
    pivot.position.copy(MARS_POS);
    pivot.rotation.x = p.incl * Math.PI / 180;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(r, api.isMobile ? 16 : 28, api.isMobile ? 12 : 20),
      new THREE.MeshStandardMaterial({ map: sunraTex(p.tex), roughness: 0.95, metalness: 0.02 })
    );
    if (p.ring) { // Saturn's ring
      const ringTex = sunraTex(p.ring);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r * 1.3, r * 2.3, 48),
        new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, side: THREE.DoubleSide, opacity: 0.9 })
      );
      ring.rotation.x = -Math.PI / 2 + 0.35;
      mesh.add(ring);
    }
    pivot.add(mesh); g.add(pivot);
    planets.push({ p, pivot, mesh, angle: Math.random() * Math.PI * 2 });
  }

  // ---- fever-dream floor disc: four lands + Central Mountain + Malakor rings ----
  // (shared shift-state S is declared with the reality-shift updater below)
  let S = null;
  {
    const discTex = _sunraZoneDisc();
    discTex.colorSpace = THREE.SRGBColorSpace; discTex.anisotropy = 4;
    discTex.wrapS = discTex.wrapT = THREE.RepeatWrapping;
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(9.18, 48),
      new THREE.MeshStandardMaterial({ map: discTex, emissiveMap: discTex, emissive: 0x8a8a9a, emissiveIntensity: 0.55, roughness: 0.85, metalness: 0.1, transparent: true, opacity: 0.96 })
    );
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.012;
    g.add(disc);
    updaters.push((dt) => { if (S && S.shiftT >= 0) discTex.offset.x += dt * 2.5; });
  }

  // ---- zone totems: wizards / thugs / goblins / knights ----
  const totemDefs = [
    { name: 'wizards', land: 'Life - Wood', color: 0x3ae06a, pos: [-11.5, 0, -3.5], geo: () => new THREE.OctahedronGeometry(1.5) },
    { name: 'thugs', land: 'Time - Fire', color: 0xff4a22, pos: [11.5, 0, -3.5], geo: () => new THREE.BoxGeometry(1.8, 3.2, 1.8) },
    { name: 'goblins', land: 'Desire - Metal', color: 0xa04aff, pos: [-11.5, 0, 4.5], geo: () => new THREE.ConeGeometry(1.3, 3.4, 7) },
    { name: 'knights', land: 'Dreaming - Water', color: 0x4aa8ff, pos: [11.5, 0, 4.5], geo: () => new THREE.BoxGeometry(0.7, 4.2, 1.4) },
  ];
  const totems = [];
  for (const td of totemDefs) {
    const grp = new THREE.Group(); grp.position.set(td.pos[0], 0, td.pos[2]);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 0.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x1a1a26, roughness: 0.9 }));
    base.position.y = 0.25; grp.add(base);
    const crystal = new THREE.Mesh(td.geo(),
      pbrMaterial('marble', { repeat: 2, tint: '#' + td.color.toString(16).padStart(6, '0'), roughness: 0.35 }));
    crystal.position.y = 2.4; grp.add(crystal);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.06, 8, 40),
      new THREE.MeshBasicMaterial({ color: td.color, transparent: true, opacity: 0.6 }));
    halo.position.y = 2.4; halo.rotation.x = Math.PI / 2.4; grp.add(halo);
    g.add(grp);
    totems.push({ grp, crystal, halo, ph: Math.random() * 10, color: td.color });
  }

  // ---- T3 panorama shell: real teardown geometry as the distant fever-dream ridge ----
  try {
    const geo = await fetchStageOBJ('assets/stages/t3/stg_n_panorama.obj');
    // PSX Y-down flip (same root cause as the T3 jumbled squares):
    // unflipped, the shell hung upside-down as a band of squares.
    geo.scale(0.016, -0.016, -0.016);
    // Atlas restored Dec 27 (Muse Fringe): the T3 lane's fixed
    // exporter + regenerated atlases merged (PR #2217), so the ridge
    // samples the real stg_n atlas again, same unlit PSX modulation
    // model as buildT3Retro. Fever tint + translucency keep it a
    // distant ridge behind Mars, not a second stage. Fail-loud if
    // the atlas is missing; vertex-color silhouette is the fallback.
    let mat = null;
    try {
      const tex = await new THREE.TextureLoader().loadAsync('assets/stages/t3/stg_n_atlas.png');
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      mat = new THREE.MeshBasicMaterial({ map: tex, vertexColors: !!geo.getAttribute('color'),
        alphaTest: 0.5, side: THREE.DoubleSide, fog: true,
        color: 0x8a7ab8, transparent: true, opacity: 0.75 });
    } catch (e) {
      stageAssetError(def, 'atlas', 'assets/stages/t3/stg_n_atlas.png', e);
      mat = new THREE.MeshBasicMaterial({ vertexColors: !!geo.getAttribute('color'), side: THREE.DoubleSide, fog: true, color: 0x2e2650, transparent: true, opacity: 0.6 });
    }
    const shell = new THREE.Mesh(geo, mat);
    shell.position.set(0, 0, -14); shell.rotation.y = Math.PI;
    g.add(shell);
  } catch (e) {
    stageAssetError(def, 'obj', 'assets/stages/t3/stg_n_panorama.obj', e);
  }

  // ---- datamosh reality-shift: glitch slices + planet smear + portal shockwave ----
  const slices = [];
  {
    const sliceGeo = new THREE.PlaneGeometry(60, 1);
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(sliceGeo, new THREE.MeshBasicMaterial({
        color: new THREE.Color().setHSL(Math.random(), 0.9, 0.55),
        transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
      }));
      m.position.set((Math.random() - 0.5) * 40, 4 + Math.random() * 26, -30 - Math.random() * 25);
      m.scale.y = 0.4 + Math.random() * 2.2;
      g.add(m); slices.push(m);
    }
  }
  const shock = new THREE.Mesh(new THREE.TorusGeometry(1, 0.18, 10, 48),
    new THREE.MeshBasicMaterial({ color: 0x9ad0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  shock.position.copy(portal.position); g.add(shock);

  S = { shiftT: -1, prePulse: -1, nextShift: 24 };
  // debug hook (used by the stage-test harness to force a shift on demand)
  g.userData.sunraDebug = { forceShift: () => { if (S.shiftT < 0) S.prePulse = 0; } };
  updaters.push((dt, t) => {
    // planets: inclined orbits, real relative sizes, visual-period motion + spin
    for (const pl of planets) {
      pl.angle += dt * (Math.PI * 2 / pl.p.period);
      pl.mesh.position.set(Math.cos(pl.angle) * pl.p.orbit, 0, Math.sin(pl.angle) * pl.p.orbit);
      pl.mesh.rotation.y += dt * pl.p.spin;
      if (S.shiftT >= 0) { // datamosh smear: jitter positions during the shift
        pl.mesh.position.x += (Math.random() - 0.5) * 1.6;
        pl.mesh.position.z += (Math.random() - 0.5) * 1.6;
      }
    }
    if (marsHead) { marsHead.rotation.y += dt * 0.08; marsHead.position.y = MARS_POS.y + Math.sin(t * 0.35) * 0.7; }
    // Mars stares: eye glow breathes, never blinks
    const stare = 0.7 + Math.sin(t * 0.9) * 0.3;
    eyeGlowMat.opacity = 0.55 + stare * 0.4;
    eyeLight.intensity = 18 + stare * 14;
    // totems drift
    for (const tm of totems) {
      tm.crystal.rotation.y += dt * 0.5;
      tm.crystal.position.y = 2.4 + Math.sin(t * 0.8 + tm.ph) * 0.25;
      tm.halo.rotation.z += dt * 0.7;
    }
    portal.rotation.y += dt * 1.2;
    // reality-shift state machine: organ pre-pulse -> datamosh bridge
    if (S.shiftT < 0 && S.prePulse < 0 && t > S.nextShift - 1.2) S.prePulse = 0;
    if (S.prePulse >= 0) { // the forehead organ reacts before transit (Tong-Nou)
      S.prePulse += dt;
      const k = Math.min(S.prePulse / 1.2, 1);
      portal.scale.setScalar(1 + k * 0.8);
      portalLight.intensity = 60 + k * 90;
      if (S.prePulse >= 1.2) { S.prePulse = -1; S.shiftT = 0; S.nextShift = t + 24 + Math.random() * 8; }
    }
    if (S.shiftT >= 0) {
      S.shiftT += dt;
      const k = S.shiftT / 1.4;
      for (const s of slices) {
        s.material.opacity = 0.5 * (1 - k);
        s.position.x += (Math.random() - 0.5) * 6;
      }
      shock.material.opacity = 0.8 * (1 - k);
      shock.scale.setScalar(1 + k * 22);
      if (S.shiftT >= 1.4) {
        S.shiftT = -1;
        for (const s of slices) s.material.opacity = 0;
        shock.material.opacity = 0; shock.scale.setScalar(1);
        portal.scale.setScalar(1); portalLight.intensity = 60;
      }
    }
  });
  return { updaters, skyTex, fog };
}

/* ---------------- God Within guardian rooms ----------------
   Branch godwithin/wiring-20261126 (owner order 2026-11-26).
   The 12 god-within anchors as guardian rooms, distributed
   3+2+2+2+3 across the 5 Devil Within chapters (see
   game/js/godwithin.js GODWITHIN_ANCHORS / GODWITHIN_CHAPTERS —
   this export is the stages.js mirror of that map, so stage code
   can look a room up by anchor or stage id). hostStageId is always
   an existing STAGES id; whStage is the chapter's WH stage name
   (DW2's is CENTRAL MOUNTAIN, whose host stage def is the
   Octagonal Shrine — the lab is built on the mountain's root).
   PRAYER's guardian is RAVE as BYOU's stand-in (BYOU has no GLB);
   the room reverts to BYOU when a BYOU model lands. */
export const GODWITHIN_GUARDIAN_ROOMS = [
  { anchor: 'PYRAMSTP', dwChapter: 1, whStageId: 'helix-palace', whStage: 'HELIX PALACE', guardianId: 'tou', guardian: 'TOU', bossId: 'samura1', note: 'The climb through the machine halls.' },
  { anchor: 'TAJI', dwChapter: 1, whStageId: 'helix-palace', whStage: 'HELIX PALACE', guardianId: 'sakura', guardian: 'SAKU RA', bossId: 'samura1', note: 'SHA’s vessel — the tomb-room, the lab’s dead heart.' },
  { anchor: 'STPAUL', dwChapter: 1, whStageId: 'helix-palace', whStage: 'HELIX PALACE', guardianId: 'skull', guardian: 'SKULL', bossId: 'samura1', note: 'Judgement hall for the lab’s experiments.' },
  { anchor: 'PYRAMID', dwChapter: 2, whStageId: 'octagonal-shrine', whStage: 'CENTRAL MOUNTAIN', guardianId: 'retsu', guardian: 'RETSU', bossId: 'gyou', note: 'The dead king entombed beneath the mountain.' },
  { anchor: 'SHRINE', dwChapter: 2, whStageId: 'octagonal-shrine', whStage: 'CENTRAL MOUNTAIN', guardianId: 'zen', guardian: 'ZEN', bossId: 'gyou', note: 'Stillness at the mountain’s heart.' },
  { anchor: 'GODDESS', dwChapter: 3, whStageId: 'octagonal-shrine', whStage: 'OCTAGONAL SHRINE', guardianId: 'sakura', guardian: 'SAKU RA', bossId: 'diablo', note: 'The idol over the ruins.' },
  { anchor: 'PRAYER', dwChapter: 3, whStageId: 'octagonal-shrine', whStage: 'OCTAGONAL SHRINE', guardianId: 'rave', guardian: 'RAVE', bossId: 'diablo', standIn: 'byou', note: 'STAND-IN: BYOU has no GLB — RAVE guards as Byou’s replacement vessel.' },
  { anchor: 'NASKA', dwChapter: 4, whStageId: 'palace-of-dreaming', whStage: 'PALACE OF DREAMING', guardianId: 'phantom', guardian: 'PHANTOM', bossId: 'phantom', note: 'The lines are only read from above — the dream-ship reads them.' },
  { anchor: 'TENG', dwChapter: 4, whStageId: 'palace-of-dreaming', whStage: 'PALACE OF DREAMING', guardianId: 'gyou', guardian: 'GYOU', bossId: 'phantom', note: 'Tengu mountain — the sky heights.' },
  { anchor: 'DEVIL', dwChapter: 5, whStageId: 'tong-nou', whStage: 'THE TRIAL / FINAL SHRINE', guardianId: 'demonio', guardian: 'DEMONIO', bossId: 'demonio', note: 'The Demon Soul — the devil is the final gate.' },
  { anchor: 'BIGHEAD', dwChapter: 5, whStageId: 'tong-nou', whStage: 'THE TRIAL / FINAL SHRINE', guardianId: 'diablo', guardian: 'DIABLO', bossId: 'demonio', note: 'The stone head that watches the final arena.' },
  { anchor: 'PYRAMSUN', dwChapter: 5, whStageId: 'tong-nou', whStage: 'THE TRIAL / FINAL SHRINE', guardianId: 'pantera', guardian: 'PANTERA', bossId: 'demonio', note: 'The panther in the sun — the final arena under the sun.' },
];
