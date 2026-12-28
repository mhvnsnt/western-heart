/* WESTERN HEART — weapons + Inferno FIELDED in match (Dec 27 2026)
   Real held props (Bannon-game 2K26 weapon GLBs, textured source
   meshes — no procedural stand-ins), Tekken 1/2/3/4 inputs only
   (tekken-presentation.js WEAPON_INPUTS), Inferno specialty arena
   fire = inferno-fire.js impact-scaled state + merged PR #2232
   hybrid GPU renderer (inferno-fire-renderer.js).
   Tekken start/crowd unchanged: no broadcast entrances, crowd
   stays tekken-minimal (PRESENTATION_SCOPE). Weapons/Inferno are
   opt-in match types (wrestling rules / inferno / ?weapons=1 /
   ?inferno=1); a normal Tekken match is untouched.
   Pure state helpers exported for Node tests; THREE passed in. */
import { weaponAction, hazardDamage, PRESENTATION_SCOPE } from './tekken-presentation.js';
import { createInfernoState, infernoImpact, infernoStep, infernoOutcome, segmentFlameHeight } from './inferno-fire.js';

export const PROP_DEFS = Object.freeze({
  chair:       { file: 'assets/weapons/chair.glb',       kind: 'chair',       holdable: true,  damage: 8,  durability: 4, grip: [0, 0.05, 0.1],  rot: [Math.PI / 2.4, 0, 0] },
  table:       { file: 'assets/weapons/table.glb',       kind: 'table',       holdable: false, damage: 18, durability: 1, grip: [0, 0, 0],       rot: [0, 0, 0] },
  ladder:      { file: 'assets/weapons/ladder.glb',      kind: 'ladder',      holdable: false, damage: 16, durability: 99, grip: [0, 0, 0],      rot: [0, 0, 0] },
  thumbtacks:  { file: 'assets/weapons/thumbtacks.glb',  kind: 'thumbtacks',  holdable: true,  damage: 10, durability: 1, grip: [0, 0.02, 0.08], rot: [0, 0, 0] },
  kendo:       { file: 'assets/weapons/kendo.glb',       kind: 'weapon',      holdable: true,  damage: 7,  durability: 5, grip: [0, 0, -0.15],   rot: [Math.PI / 2, 0, 0] },
  sledgehammer:{ file: 'assets/weapons/sledgehammer.glb',kind: 'weapon',      holdable: true,  damage: 12, durability: 6, grip: [0, 0, -0.3],    rot: [Math.PI / 2, 0, 0] },
  bat:         { file: 'assets/weapons/bat.glb',         kind: 'weapon',      holdable: true,  damage: 9,  durability: 5, grip: [0, 0, -0.1],    rot: [Math.PI / 2, 0, 0] },
});
export const PROP_IDS = Object.freeze(Object.keys(PROP_DEFS));
/* Announcer slots: silent to-record pools until owner records them
   (announcer.js never plays a missing pool). Existing recorded
   pools cover the hype beats today. */
export const WEAPON_ANNOUNCER_SLOTS = Object.freeze({
  pickup: 'weapon-pickup', swingHit: 'hard-hit', tableSlam: 'critical-hit',
  thumbtacks: 'weapon-thumbtacks', ladderDive: 'hype', infernoRoar: 'hype',
  infernoKo: 'kill-ko', weaponBreak: 'weapon-break',
});
export function fieldEnabled({ opts = {}, stageId = '', search = '', wrestlingRules = false } = {}) {
  const q = new URLSearchParams(search || '');
  const inferno = !!(opts.inferno || /inferno/i.test(stageId) || q.has('inferno'));
  const weapons = !!(opts.weapons || wrestlingRules || inferno || q.has('weapons'));
  return { weapons, inferno };
}
/* Spawn layout inside the ring/arena bounds (metres, x = fight axis). */
export function propSpawns(half = 3.95) {
  const h = Math.max(2.4, Math.min(4.6, half));
  return [
    { id: 'chair', x: -h + 0.7, z: 1.6 }, { id: 'kendo', x: h - 0.7, z: -1.6 },
    { id: 'bat', x: -h + 0.7, z: -1.6 }, { id: 'sledgehammer', x: h - 0.7, z: 1.6 },
    { id: 'thumbtacks', x: 0, z: -h + 0.8 }, { id: 'table', x: -1.8, z: h - 0.9 },
    { id: 'ladder', x: 1.8, z: h - 0.9 },
  ];
}
export function createFieldState(half = 3.95) {
  return {
    props: propSpawns(half).map((s) => ({
      ...s, y: 0, state: 'ground', holder: null, durability: PROP_DEFS[s.id].durability,
      vx: 0, vy: 0, vz: 0, setup: false, poured: false,
    })),
    tacksArea: null, // {x,z,r} once poured, persists for the round
    inferno: createInfernoState(), infernoOn: false, half,
    events: [],
  };
}
const near = (f, p, r = 1.15) => Math.hypot(f.root.position.x - p.x, f.root.position.z - p.z) <= r;
/* One Tekken input from a fighter -> field action or null (not claimed,
   normal Tekken move proceeds). dir is facing-relative f/b/u/d/n. */
export function fieldInput(state, fighter, foe, act, dir = 'n') {
  const held = state.props.find((p) => p.holder === fighter);
  const onLadder = fighter._whOnLadder || null;
  const input = act === '1+2' ? '1+2' : (dir === 'f' && act === '1' ? 'f+1'
    : dir === 'f' && (act === '3' || act === '4') ? `f+${act}` : act);
  if (onLadder) {
    const a = weaponAction({ input, onLadder: true, atLadderTop: fighter.root.position.y > 1.6 });
    if (!a) return null;
    if (a === 'ladder-dismount' || a.startsWith('ladder-dive')) fighter._whOnLadder = null;
    state.events.push({ kind: a, by: fighter });
    return a;
  }
  if (held) {
    const a = weaponAction({ input, holding: held.id });
    if (!a) return null;
    if (a === 'weapon-drop') { held.holder = null; held.state = 'ground'; held.x = fighter.root.position.x; held.z = fighter.root.position.z; }
    if (a === 'weapon-throw') {
      held.thrownBy = fighter; held.holder = null; held.state = 'thrown';
      held.x = fighter.root.position.x; held.y = 1.3; held.z = fighter.root.position.z;
      held.vx = (fighter.facing || 1) * 7; held.vy = 2.2; held.vz = 0;
    }
    if (a.startsWith('weapon-') && a !== 'weapon-drop' && a !== 'weapon-throw') {
      fighter._whSwing = { prop: held, t: 0.16, mult: a === 'weapon-overhead' ? 1.5 : a === 'weapon-thrust' ? 1.2 : 1 };
    }
    state.events.push({ kind: a, by: fighter, prop: held.id });
    return a;
  }
  if (input === '1+2') {
    const p = state.props.filter((q) => q.state === 'ground' && near(fighter, q))
      .sort((a, b) => Math.hypot(fighter.root.position.x - a.x, fighter.root.position.z - a.z)
        - Math.hypot(fighter.root.position.x - b.x, fighter.root.position.z - b.z))[0];
    if (!p) return null;
    const a = weaponAction({ context: PROP_DEFS[p.id].kind, input });
    if (!a) return null;
    if (a.startsWith('pickup')) { p.holder = fighter; p.state = 'held'; }
    if (a === 'setup-table') { p.setup = true; p.state = 'setup'; }
    if (a === 'pour-thumbtacks') {
      p.state = 'spent'; p.poured = true;
      state.tacksArea = { x: fighter.root.position.x, z: fighter.root.position.z, r: 1.1 };
    }
    if (a === 'climb-ladder') { fighter._whOnLadder = p; fighter.root.position.x = p.x; fighter.root.position.z = p.z; }
    state.events.push({ kind: a, by: fighter, prop: p.id });
    return a;
  }
  return null;
}
/* Per-frame field step: thrown props, swing hit, tacks/table hazards,
   Inferno heat from HP deltas (impact-scaled), burn + hazard KO.
   Returns events; game.js applies announcer/UI. Pure over plain
   fighter-shaped objects ({root:{position},hp,facing,state}). */
export function stepField(state, dt, fighters) {
  const out = [];
  for (const p of state.props) {
    if (p.state === 'thrown') {
      p.vy -= 9.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      for (const f of fighters) {
        if (f !== p.thrownBy && f.hp > 0 && Math.abs(f.root.position.x - p.x) < 0.55 && Math.abs(f.root.position.z - p.z) < 0.55 && p.y < 1.9) {
          const dmg = PROP_DEFS[p.id].damage * 0.7; f.hp = Math.max(0, f.hp - dmg);
          out.push({ kind: 'weapon-throw-hit', prop: p.id, on: f, damage: dmg }); p.state = 'ground'; p.y = 0;
        }
      }
      if (p.y <= 0) { p.y = 0; p.state = 'ground'; }
    }
    if (p.holder) { p.x = p.holder.root.position.x; p.z = p.holder.root.position.z; p.y = 1.05; }
  }
  for (const f of fighters) {
    const foe = fighters.find((g) => g !== f);
    if (f._whSwing) {
      f._whSwing.t -= dt;
      if (f._whSwing.t <= 0) {
        const prop = f._whSwing.prop, mult = f._whSwing.mult; f._whSwing = null;
        const dx = foe.root.position.x - f.root.position.x;
        if (foe.hp > 0 && Math.sign(dx) === (f.facing || 1) && Math.abs(dx) < 1.75
            && Math.abs(foe.root.position.z - f.root.position.z) < 0.8) {
          const dmg = PROP_DEFS[prop.id].damage * mult;
          foe.hp = Math.max(0, foe.hp - dmg);
          prop.durability -= 1;
          out.push({ kind: 'weapon-hit', prop: prop.id, by: f, on: foe, damage: dmg });
          if (prop.durability <= 0) { prop.holder = null; prop.state = 'broken'; out.push({ kind: 'weapon-break', prop: prop.id }); }
        } else out.push({ kind: 'weapon-whiff', prop: prop.id, by: f });
      }
    }
    if (f._whOnLadder) f.root.position.y = Math.min(2.3, (f.root.position.y || 0) + dt * 1.4);
    /* hazards: slammed/down on tacks or through a set table */
    const down = f.state === 'down' || f.state === 'thrown' || (f.root.position.y || 0) < 0.25 && f._whWasAir;
    if (down && state.tacksArea && !f._whTackCd
        && Math.hypot(f.root.position.x - state.tacksArea.x, f.root.position.z - state.tacksArea.z) < state.tacksArea.r) {
      const dmg = hazardDamage('thumbtack-slam'); f.hp = Math.max(0, f.hp - dmg); f._whTackCd = 2;
      out.push({ kind: 'thumbtack-slam', on: f, damage: dmg });
    }
    const table = state.props.find((p) => p.id === 'table' && p.state === 'setup');
    if (down && table && Math.abs(f.root.position.x - table.x) < 1.2 && Math.abs(f.root.position.z - table.z) < 0.7) {
      const dmg = hazardDamage('table-slam'); f.hp = Math.max(0, f.hp - dmg); table.state = 'broken';
      out.push({ kind: 'table-slam', on: f, damage: dmg });
    }
    if (f._whTackCd) f._whTackCd = Math.max(0, f._whTackCd - dt);
    f._whWasAir = (f.root.position.y || 0) > 0.6;
  }
  if (state.infernoOn) {
    state.inferno = infernoStep(state.inferno, dt);
    for (const f of fighters) {
      const prev = f._whPrevHp ?? f.hp, dealt = Math.max(0, prev - f.hp);
      if (dealt > 0) {
        const seg = Math.max(0, Math.min(15, Math.floor(((Math.atan2(f.root.position.z, f.root.position.x) + Math.PI) / (2 * Math.PI)) * 16)));
        state.inferno = infernoImpact(state.inferno,
          { damage: dealt, speed: Math.abs(f.vx || 0), fallHeight: Math.max(0, f.root.position.y || 0) }, seg);
        out.push({ kind: 'inferno-feed', damage: dealt, heat: state.inferno.heat });
      }
      f._whPrevHp = f.hp;
      const dist = state.half - Math.max(Math.abs(f.root.position.x), Math.abs(f.root.position.z));
      const seg = Math.max(0, Math.min(15, Math.floor(((Math.atan2(f.root.position.z, f.root.position.x) + Math.PI) / (2 * Math.PI)) * 16)));
      const oc = infernoOutcome(state.inferno, { segment: seg, distToFlame: dist,
        thrownThrough: dist < 0.25 && (f.state === 'thrown' || Math.abs(f.vx || 0) > 4), throwBroken: false });
      if (oc.kind === 'burn' && f.hp > 0) { f.hp = Math.max(0, f.hp - oc.dps * dt); f._whPrevHp = f.hp; }
      if (oc.kind === 'hazard-ko' && f.hp > 0) { f.hp = 0; out.push({ kind: 'inferno-ko', on: f, height: oc.height }); }
    }
  }
  return out;
}
export function infernoHeights(state) {
  return Array.from({ length: 16 }, (_, s) => segmentFlameHeight(state.inferno, s));
}

/* ---------- THREE fielding: real GLB props + PR #2232 fire ---------- */
export async function fieldWeaponsInferno(THREE, scene, { half = 3.95, inferno = false, base = '' } = {}) {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const state = createFieldState(half); state.infernoOn = !!inferno;
  const group = new THREE.Group(); group.name = 'weapons-inferno-field'; scene.add(group);
  const loader = new GLTFLoader();
  const meshes = {};
  await Promise.all(state.props.map(async (p) => {
    const gltf = await loader.loadAsync(base + PROP_DEFS[p.id].file);
    const m = gltf.scene; m.name = `prop-${p.id}`;
    m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    /* source orientation: long axis +Z, origin near centre.
       Ground pose per prop; held pose applied on attach. */
    if (p.id === 'table') m.rotation.x = -Math.PI / 2;      // flat, legs down after setup flip in sync
    if (p.id === 'ladder') { m.rotation.x = -Math.PI / 2.25; } // leaning, climbable
    if (p.id === 'chair') m.rotation.y = Math.PI / 2;
    m.position.set(p.x, p.id === 'table' ? 0.12 : 0.05, p.z);
    group.add(m); meshes[p.id] = m;
  }));
  let fire = null;
  if (inferno) {
    const { createInfernoFire } = await import('./inferno-fire-renderer.js');
    fire = createInfernoFire(THREE, { half: state.half + 0.65, heights: infernoHeights(state) });
    group.add(fire.group ?? fire);
  }
  const handOf = (fighter) => {
    let hand = null;
    fighter.root.traverse?.((o) => { if (!hand && /hand/i.test(o.name || '') && /r|right/i.test(o.name)) hand = o; });
    return hand;
  };
  return {
    state, group, meshes, fire,
    claimInput(fighter, foe, act, dir) { return fieldInput(state, fighter, foe, act, dir); },
    update(dt, fighters, t = 0) {
      const events = stepField(state, dt, fighters);
      for (const p of state.props) {
        const m = meshes[p.id]; if (!m) continue;
        m.visible = p.state !== 'broken' && p.state !== 'spent';
        if (p.state === 'held' && p.holder) {
          const hand = handOf(p.holder);
          if (hand && m.parent !== hand) { hand.add(m); m.position.set(...PROP_DEFS[p.id].grip); m.rotation.set(...PROP_DEFS[p.id].rot); }
          else if (!hand) { if (m.parent !== group) group.add(m); m.position.set(p.x + (p.holder.facing || 1) * 0.45, 1.05, p.z); }
          const sw = p.holder._whSwing;
          if (sw && hand) m.rotation.x = PROP_DEFS[p.id].rot[0] - (0.16 - sw.t) * 9;
        } else {
          if (m.parent !== group) { group.add(m); m.rotation.set(p.id === 'table' ? -Math.PI / 2 : p.id === 'ladder' ? -Math.PI / 2.25 : 0, p.id === 'chair' ? Math.PI / 2 : 0, 0); }
          m.position.set(p.x, p.state === 'thrown' ? p.y : p.id === 'table' ? (p.setup ? 0.45 : 0.12) : 0.05, p.z);
          if (p.state === 'thrown') m.rotation.z += dt * 9;
        }
      }
      if (fire?.update) fire.update(t, infernoHeights(state), state.inferno.heat / 100);
      else if (fire?.setHeights) fire.setHeights(infernoHeights(state));
      return events;
    },
    dispose() { scene.remove(group); },
  };
}
export { PRESENTATION_SCOPE };
