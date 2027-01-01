/* WESTERN HEART — weapons + Inferno, surface-sensing correction
   (Dec 27 2026, Muse Fringe).

   Owner scope, exact: Western Heart stays Tekken — core fighters,
   movesets, style and inputs are NOT broken or replaced. Weapons
   are core Tekken territory in any fight where the STAGE carries
   them (stage-based availability): wrestling ring arenas (under-
   ring / apron retrieval), backstage brawl arenas (props on the
   floor), cage (selected weapons inside at start, or exit/reach
   out and bring more in), Inferno specialty arena (weapons +
   impact-scaled fire). Other arenas have none yet. Other source
   material only in certain spots (lighting, rope/cage handling);
   no entrances, crowd Tekken-minimal.

   What was skipped before and is fixed here: props SENSE the
   surface under them (ring mat / apron / ringside floor / arena
   floor), rest on it by their measured source bounds (no floating,
   no phasing/clipping through mat or ring), collide with posts,
   ropes, cage walls and each other, and go through real timed
   setup actions — pull from under the ring, carry in, set the
   table up (legs unfold), lean it in the corner, stand the ladder
   up, climb it rung by rung, open the chair, pour the tacks.
   State meshes from the source GLBs are shown one at a time
   (folded/open/dented/broken chair, table damage states, kendo
   damage states) instead of all overlapped.

   Inputs stay Tekken and stay free: nothing is claimed unless the
   fighter is interacting with a ground/stored prop (neutral 1+2)
   or already holding one (1/2/f+1/3/4). Directional Tekken moves
   (d+1, b+2, ...) always pass through to the moveset. Anti-spam:
   pickup/setup/climb have vulnerable startup — getting hit
   interrupts them, so the opponent can keep you away from the
   weapons; dropped/broken props cool down before re-pickup.

   Held/missing exact: prop GLBs are the held 2K26 source meshes
   (Bannon-game pull). 2K26 interaction animation clips
   (weapons.clips / climb.clips) are NOT held decoded — they need
   a readable PC copy's .cak archives (CakeTools/Aurora Forge);
   no purchase made. Setup/climb motion here is timed root motion
   over the real prop state changes, labelled as such, and the
   source clips slot into the same action states when extracted.
   Pure state helpers exported for Node tests; THREE passed in. */
import { weaponAction, hazardDamage, PRESENTATION_SCOPE } from './tekken-presentation.js';
import { weaponPoseFor, carriedSeat } from './weapons-anim.js';
import { createInfernoState, infernoImpact, infernoStep, infernoOutcome, segmentFlameHeight } from './inferno-fire.js';
import { loadGlbCandidates } from './asset-config.js';

/* Measured source bounds (metres, glTF accessor min/max, Dec 27):
   every prop's long axis is +Z, thickness Y, origin near centre.
   dims = [x width, y thickness/height, z length]. */
export const PROP_DEFS = Object.freeze({
  chair:       { file: 'assets/weapons/chair.glb',       kind: 'chair',       holdable: true,  damage: 8,  durability: 4, grip: [0, 0.05, 0.1],  rot: [Math.PI / 2.4, 0, 0],
                 dims: [0.44, 0.78, 0.53], flatDims: [0.44, 0.11, 0.98],
                 states: { ground: 'Chair', setup: 'Chair_o', dented: 'Chair_b', broken: 'Chair_bb' } },
  table:       { file: 'assets/weapons/table.glb',       kind: 'table',       holdable: true,  carry: true, damage: 18, durability: 1, grip: [0, 0, 0], rot: [0, 0, 0],
                 dims: [0.81, 0.19, 2.43], setupHeight: 0.76,
                 states: { ground: 'M_Table_01', setup: 'M_Table_01', dented: 'M_Table_02', broken: 'M_Table_03' },
                 legBones: [['bone06', -1], ['bone07', 1]] },
  ladder:      { file: 'assets/weapons/ladder.glb',      kind: 'ladder',      holdable: true,  carry: true, damage: 16, durability: 99, grip: [0, 0, 0], rot: [0, 0, 0],
                 dims: [0.73, 0.21, 2.56], states: { ground: 'Ladder_State_01', setup: 'Ladder_State_01' } },
  thumbtacks:  { file: 'assets/weapons/thumbtacks.glb',  kind: 'thumbtacks',  holdable: true,  damage: 10, durability: 1, grip: [0, 0.02, 0.08], rot: [0, 0, 0],
                 dims: [0.14, 0.39, 0.16], states: { ground: 'M_bag_01', spent: 'M_bag_02' } },
  kendo:       { file: 'assets/weapons/kendo.glb',       kind: 'weapon',      holdable: true,  damage: 7,  durability: 5, grip: [0, 0, -0.15],   rot: [Math.PI / 2, 0, 0],
                 dims: [0.06, 0.05, 1.21], states: { ground: 'M_Kendo_Stick', dented: 'M_Kendo_Stick_d', broken: 'M_Kendo_Stick_b' } },
  sledgehammer:{ file: 'assets/weapons/sledgehammer.glb',kind: 'weapon',      holdable: true,  damage: 12, durability: 6, grip: [0, 0, -0.3],    rot: [Math.PI / 2, 0, 0],
                 dims: [0.18, 0.08, 1.02], states: { ground: '_0102_hammer' } },
  bat:         { file: 'assets/weapons/bat.glb',         kind: 'weapon',      holdable: true,  damage: 9,  durability: 5, grip: [0, 0, -0.1],    rot: [Math.PI / 2, 0, 0],
                 dims: [0.07, 0.07, 0.88], states: { ground: 'M_Baseball_Bat' } },
});
export const PROP_IDS = Object.freeze(Object.keys(PROP_DEFS));
export const WEAPON_ANNOUNCER_SLOTS = Object.freeze({
  pickup: 'weapon-pickup', swingHit: 'hard-hit', tableSlam: 'critical-hit',
  thumbtacks: 'weapon-thumbtacks', ladderDive: 'hype', infernoRoar: 'hype',
  infernoKo: 'kill-ko', weaponBreak: 'weapon-break',
});

/* Ring geometry from stages.js (No Mercy ring kit): mat plane
   7.28 m at y=0.012, apron plane 8.7 m at y=0.006, posts/ropes
   at +-3.95 m, rope heights 0.55/0.9/1.25 m. Cage walls sit just
   outside the apron. Ringside floor is y=0. */
export const RING = Object.freeze({
  matHalf: 3.64, matY: 0.012, apronHalf: 4.35, apronY: 0.006,
  postHalf: 3.95, postR: 0.09, ropeHeights: [0.55, 0.9, 1.25],
  cageHalf: 4.45, floorY: 0,
});
/* The surface a point rests on. Ring stages sense mat > apron >
   ringside floor; other stages are one arena floor. */
export function surfaceAt(x, z, { ring = true } = {}) {
  if (!ring) return { kind: 'floor', y: 0 };
  const m = Math.max(Math.abs(x), Math.abs(z));
  if (m <= RING.matHalf) return { kind: 'mat', y: RING.matY };
  if (m <= RING.apronHalf) return { kind: 'apron', y: RING.apronY };
  return { kind: 'ringside', y: RING.floorY };
}

/* ---- stage-based availability (owner Dec 27) ---- */
const BACKSTAGE = {
  'nm-bar': ['chair', 'kendo', 'bat'],
  'nm-boiler-room': ['sledgehammer', 'chair', 'bat'],
  'nm-hallway': ['chair', 'kendo'],
  'nm-locker-room': ['chair', 'bat', 'thumbtacks'],
  'nm-parking-lot': ['chair', 'table', 'ladder', 'bat', 'sledgehammer'],
  'nm-lobby-glb': ['chair', 'kendo'],
};
export function stageWeapons({ stage = null, stageId = '', opts = {}, search = '', wrestlingRules = false } = {}) {
  const q = new URLSearchParams(search || '');
  const id = stageId || stage?.id || '';
  const inferno = !!(opts.inferno || /inferno/i.test(id) || q.has('inferno'));
  if (opts.weapons === false && !inferno) return { weapons: false, inferno: false, mode: 'none', props: [] };
  if (inferno) return { weapons: true, inferno: true, mode: 'inferno', props: [...PROP_IDS] };
  if (stage?.cage || id === 'nm-cage') {
    /* Cage factor: selected weapons start inside the cage; the rest
       wait outside — exit/reach out and bring them in. */
    const inside = (opts.cageWeapons || ['chair', 'kendo']).filter((p) => PROP_DEFS[p]);
    return { weapons: true, inferno: false, mode: 'cage', props: [...PROP_IDS], cageInside: inside };
  }
  if (BACKSTAGE[id]) return { weapons: true, inferno: false, mode: 'backstage', props: [...BACKSTAGE[id]] };
  if (stage?.ropes || /^nm-/.test(id) || wrestlingRules)
    return { weapons: true, inferno: false, mode: 'ring', props: [...PROP_IDS] };
  if (opts.weapons || q.has('weapons'))
    return { weapons: true, inferno: false, mode: 'ring', props: [...PROP_IDS] }; // QA force
  return { weapons: false, inferno: false, mode: 'none', props: [] }; // some arenas none yet
}
export function fieldEnabled(args = {}) {
  const s = stageWeapons(args);
  return { weapons: s.weapons, inferno: s.inferno, mode: s.mode, props: s.props, cageInside: s.cageInside || [] };
}

/* Spawn layout per mode. Ring: hand weapons on the apron, table /
   ladder / tacks / sledge stored under the ring (pull them out at
   the apron edge). Cage: selected inside on the mat, rest outside
   the cage wall. Backstage: on the floor around the room. */
export function propSpawns(half = 3.95, mode = 'ring', cageInside = ['chair', 'kendo']) {
  const h = Math.max(2.2, Math.min(4.6, half));
  if (mode === 'backstage') {
    const r = Math.min(h - 0.6, 2.6);
    return [
      { id: 'chair', x: -r, z: 1.2, state: 'ground' }, { id: 'kendo', x: r, z: -1.2, state: 'ground' },
      { id: 'bat', x: -r, z: -1.4, state: 'ground' }, { id: 'sledgehammer', x: r, z: 1.4, state: 'ground' },
      { id: 'thumbtacks', x: 0.8, z: -r, state: 'ground' },
      { id: 'table', x: -1.4, z: r, state: 'ground' }, { id: 'ladder', x: 1.4, z: r, state: 'ground' },
    ];
  }
  if (mode === 'cage') {
    return PROP_IDS.map((id, i) => cageInside.includes(id)
      ? { id, x: (i % 2 ? 1 : -1) * 2.2, z: i % 3 - 1, state: 'ground' }
      : { id, x: (i % 2 ? 1 : -1) * (RING.cageHalf + 0.55), z: (i % 3 - 1) * 1.6, state: 'stored' });
  }
  /* ring / inferno */
  return [
    { id: 'chair', x: -RING.apronHalf + 0.35, z: 1.6, state: 'ground' },
    { id: 'kendo', x: RING.apronHalf - 0.35, z: -1.6, state: 'ground' },
    { id: 'bat', x: -RING.apronHalf + 0.35, z: -1.6, state: 'ground' },
    { id: 'sledgehammer', x: 0, z: RING.apronHalf + 0.45, state: 'stored' },
    { id: 'thumbtacks', x: -1.6, z: RING.apronHalf + 0.45, state: 'stored' },
    { id: 'table', x: 1.6, z: RING.apronHalf + 0.45, state: 'stored' },
    { id: 'ladder', x: -1.6, z: -RING.apronHalf - 0.45, state: 'stored' },
  ];
}
export function createFieldState(half = 3.95, { mode = 'ring', props = null, cageInside } = {}) {
  const ring = mode === 'ring' || mode === 'inferno' || mode === 'cage';
  const wanted = props ? new Set(props) : null;
  return {
    mode, ring, half,
    props: propSpawns(half, mode, cageInside)
      .filter((s) => !wanted || wanted.has(s.id))
      .map((s) => ({
        ...s, y: 0, rotY: 0, holder: null, durability: PROP_DEFS[s.id].durability,
        vx: 0, vy: 0, vz: 0, setup: false, lean: false, poured: false,
        action: null, cooldown: 0, surface: surfaceAt(s.x, s.z, { ring }).kind,
      })),
    tacksArea: null,
    inferno: createInfernoState(), infernoOn: mode === 'inferno',
    events: [],
  };
}

/* Footprint half-extents of a prop in its current pose, and the
   height its underside must sit at. This is the collision truth
   the renderer grounds against — measured, never guessed. */
export function propPose(p) {
  const d = PROP_DEFS[p.id];
  let dims = d.dims, tiltX = 0;
  if (p.id === 'chair' && !p.setup) dims = d.flatDims;
  if (p.id === 'table' && p.setup && !p.lean) dims = [d.dims[0], d.setupHeight, d.dims[2]];
  if (p.id === 'ladder' && p.setup) { dims = [d.dims[0], 2.42, 0.55]; tiltX = -0.16; }
  if (p.lean) { dims = [d.dims[0], 1.72, 0.9]; tiltX = -1.05; }
  const c = Math.abs(Math.cos(p.rotY || 0)), s = Math.abs(Math.sin(p.rotY || 0));
  return {
    dims, tiltX,
    hx: (dims[0] * c + dims[2] * s) / 2,
    hz: (dims[0] * s + dims[2] * c) / 2,
    height: dims[1],
  };
}
/* Clamp a prop so its whole footprint rests on ONE surface inside
   the arena: no straddling the apron edge, no clipping posts,
   ropes or cage walls. Returns the sensed surface. */
export function settleProp(state, p) {
  const pose = propPose(p);
  if (state.ring && p.state !== 'stored') {
    const lim = state.mode === 'cage' ? RING.cageHalf - 0.12 : RING.apronHalf;
    p.x = Math.max(-lim + pose.hx, Math.min(lim - pose.hx, p.x));
    p.z = Math.max(-lim + pose.hz, Math.min(lim - pose.hz, p.z));
    /* posts are solid cylinders */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const px = sx * RING.postHalf, pz = sz * RING.postHalf;
      const dx = p.x - px, dz = p.z - pz, rr = RING.postR + Math.min(pose.hx, pose.hz);
      const dd = Math.hypot(dx, dz);
      if (dd > 0.0001 && dd < rr) { p.x = px + dx / dd * rr; p.z = pz + dz / dd * rr; }
    }
  } else if (!state.ring) {
    const lim = state.half;
    p.x = Math.max(-lim + pose.hx, Math.min(lim - pose.hx, p.x));
    p.z = Math.max(-lim + pose.hz, Math.min(lim - pose.hz, p.z));
  }
  const surf = surfaceAt(p.x, p.z, { ring: state.ring });
  p.surface = surf.kind; p.supportY = surf.y;
  if (p.state !== 'thrown' && !p.holder) p.y = surf.y;
  return surf;
}

const near = (f, p, r = 1.25) => Math.hypot(f.root.position.x - p.x, f.root.position.z - p.z) <= r;
const ACTION_TIME = { pickup: 0.45, retrieve: 0.9, 'setup-table': 1.1, 'setup-ladder': 1.0,
  'lean-table': 0.9, 'open-chair': 0.5, pour: 0.8, 'cage-retrieve': 1.1 };
function startAction(state, p, fighter, kind, to) {
  p.action = { kind, t: 0, dur: ACTION_TIME[kind] || 0.6, fighter, prop: p,
    from: { x: p.x, z: p.z, rotY: p.rotY || 0 }, to, hpAtStart: fighter.hp };
  fighter._whBusy = p.action;
  state.events.push({ kind, by: fighter, prop: p.id, phase: 'start' });
  return kind;
}
/* One Tekken input -> field action or null (not claimed; the
   normal Tekken move proceeds — inputs stay free). */
export function fieldInput(state, fighter, foe, act, dir = 'n') {
  if (fighter._whBusy) return null; // mid setup/pickup: vulnerable, inputs not claimed
  const held = state.props.find((p) => p.holder === fighter);
  const onLadder = fighter._whOnLadder || null;
  if (onLadder) {
    const input = dir === 'f' && (act === '3' || act === '4') ? `f+${act}` : act;
    const a = weaponAction({ input, onLadder: true, atLadderTop: fighter.root.position.y > 1.9 });
    if (!a) return null;
    if (a === 'ladder-dismount' || a.startsWith('ladder-dive')) {
      fighter._whOnLadder = null;
      if (a.startsWith('ladder-dive')) { fighter._whDive = { prop: onLadder, t: 0.35 }; fighter.vx = (fighter.facing || 1) * 4.5; }
    }
    if (a === 'ladder-strike') fighter._whSwing = { prop: null, t: 0.16, mult: 0.8, ladder: true };
    state.events.push({ kind: a, by: fighter, prop: onLadder.id });
    return a;
  }
  if (held) {
    if (act === '1+2' && dir === 'n') { // set down / set up what you carry
      const face = fighter.facing || 1, fx = fighter.root.position.x, fz = fighter.root.position.z;
      held.holder = null; held.state = 'ground';
      held.x = fx + face * 0.8; held.z = fz; settleProp(state, held);
      if (held.id === 'table') {
        const corner = Math.abs(fx) > 2.5 && Math.abs(fz) > 2.5;
        return corner
          ? startAction(state, held, fighter, 'lean-table', { x: Math.sign(fx) * 3.05, z: Math.sign(fz) * 3.05, rotY: Math.atan2(Math.sign(fx), Math.sign(fz)) })
          : startAction(state, held, fighter, 'setup-table', { x: fx + face * 1.15, z: fz, rotY: face > 0 ? Math.PI / 2 : -Math.PI / 2 });
      }
      if (held.id === 'ladder') return startAction(state, held, fighter, 'setup-ladder', { x: fx + face * 0.85, z: fz, rotY: 0 });
      if (held.id === 'chair') return startAction(state, held, fighter, 'open-chair', { x: fx + face * 0.7, z: fz, rotY: face > 0 ? Math.PI / 2 : -Math.PI / 2 });
      if (held.id === 'thumbtacks') return startAction(state, held, fighter, 'pour', { x: fx, z: fz });
      held.holder = fighter; held.state = 'held'; return null;
    }
    if (dir !== 'n' && dir !== 'f') return null; // d/b/u + limb = Tekken move, free
    const input = dir === 'f' && act === '1' ? 'f+1' : act;
    const a = weaponAction({ input, holding: held.id });
    if (!a) return null;
    if (a === 'weapon-drop') {
      held.holder = null; held.state = 'ground'; held.setup = false;
      held.x = fighter.root.position.x + (fighter.facing || 1) * 0.55;
      held.z = fighter.root.position.z; held.cooldown = 1.2;
      settleProp(state, held);
    }
    if (a === 'weapon-throw') {
      held.thrownBy = fighter; held.holder = null; held.state = 'thrown'; held.setup = false;
      held.x = fighter.root.position.x; held.y = 1.3; held.z = fighter.root.position.z;
      held.vx = (fighter.facing || 1) * 7; held.vy = 2.2; held.vz = 0; held.spin = 0;
    }
    if (a.startsWith('weapon-') && a !== 'weapon-drop' && a !== 'weapon-throw') {
      if (fighter._whSwingCd > 0) return null; // anti-spam swing recovery
      fighter._whSwing = { prop: held, t: 0.16, mult: a === 'weapon-overhead' ? 1.5 : a === 'weapon-thrust' ? 1.2 : 1 };
      fighter._whSwingCd = 0.55;
    }
    state.events.push({ kind: a, by: fighter, prop: held.id });
    return a;
  }
  if (act !== '1+2' || dir !== 'n') return null; // only neutral 1+2 interacts
  /* stored props: pull from under the ring / bring in from outside
     the cage — fighter must be at the apron/cage edge nearest it */
  const stored = state.props.filter((p) => p.state === 'stored' && p.cooldown <= 0)
    .filter((p) => {
      const edge = state.mode === 'cage' ? RING.cageHalf : RING.apronHalf;
      const fx = fighter.root.position.x, fz = fighter.root.position.z;
      const atEdge = Math.max(Math.abs(fx), Math.abs(fz)) > edge - 1.15;
      const sameSide = Math.sign(p.x) === Math.sign(fx) || Math.sign(p.z) === Math.sign(fz);
      return atEdge && sameSide && Math.hypot(fx - p.x, fz - p.z) < 3.2;
    })
    .sort((a, b) => Math.hypot(fighter.root.position.x - a.x, fighter.root.position.z - a.z)
      - Math.hypot(fighter.root.position.x - b.x, fighter.root.position.z - b.z))[0];
  const ground = state.props.filter((p) => (p.state === 'ground' || p.state === 'setup') && !p.action && p.cooldown <= 0 && near(fighter, p))
    .sort((a, b) => Math.hypot(fighter.root.position.x - a.x, fighter.root.position.z - a.z)
      - Math.hypot(fighter.root.position.x - b.x, fighter.root.position.z - b.z))[0];
  const p = ground || stored;
  if (!p) return null;
  const fx = fighter.root.position.x, fz = fighter.root.position.z, face = fighter.facing || 1;
  if (p.state === 'stored') {
    const to = { x: Math.max(-3.1, Math.min(3.1, fx + face * 0.4)), z: Math.max(-3.1, Math.min(3.1, fz)) };
    return startAction(state, p, fighter, state.mode === 'cage' ? 'cage-retrieve' : 'retrieve', to);
  }
  /* table/ladder on the ground: 1+2 picks up and carries; held
     1+2 sets it up (or leans the table in the corner) where the
     fighter stands — carry into the ring first, like the source game. */
  if (p.id === 'ladder' && p.state === 'setup') {
    fighter._whOnLadder = p;
    fighter.root.position.x = p.x - face * 0.42; fighter.root.position.z = p.z;
    state.events.push({ kind: 'climb-ladder', by: fighter, prop: p.id });
    return 'climb-ladder';
  }
  if (p.id === 'thumbtacks')
    return startAction(state, p, fighter, 'pour', { x: fx, z: fz });
  const a = weaponAction({ context: PROP_DEFS[p.id].kind, input: '1+2' });
  if (!a) return null;
  return startAction(state, p, fighter, 'pickup', { x: fx, z: fz });
}
function finishAction(state, p, out) {
  const a = p.action, f = a.fighter;
  p.action = null; if (f._whBusy === a) f._whBusy = null;
  p.x = a.to.x; p.z = a.to.z; if (a.to.rotY != null) p.rotY = a.to.rotY;
  if (a.kind === 'pickup') { p.holder = f; p.state = PROP_DEFS[p.id].carry ? 'carried' : 'held'; }
  else if (a.kind === 'retrieve' || a.kind === 'cage-retrieve') { p.state = 'ground'; settleProp(state, p); }
  else if (a.kind === 'setup-table') { p.setup = true; p.lean = false; p.state = 'setup'; settleProp(state, p); }
  else if (a.kind === 'lean-table') { p.setup = true; p.lean = true; p.state = 'setup'; settleProp(state, p); }
  else if (a.kind === 'setup-ladder') { p.setup = true; p.state = 'setup'; settleProp(state, p); }
  else if (a.kind === 'open-chair') { p.setup = true; p.state = 'setup'; settleProp(state, p); }
  else if (a.kind === 'pour') {
    p.state = 'spent'; p.poured = true;
    state.tacksArea = { x: f.root.position.x, z: f.root.position.z, r: 1.1 };
  }
  out.push({ kind: a.kind === 'pour' ? 'pour-thumbtacks' : a.kind, by: f, prop: p.id, phase: 'done' });
}
/* Per-frame step. Pure over plain fighter-shaped objects. */
export function stepField(state, dt, fighters) {
  const out = [];
  for (const p of state.props) {
    if (p.cooldown > 0) p.cooldown = Math.max(0, p.cooldown - dt);
    if (p.action) {
      const a = p.action;
      if (a.fighter.hp < a.hpAtStart) { // anti-spam: hit interrupts setup/pickup
        out.push({ kind: 'weapon-interrupted', by: a.fighter, prop: p.id, action: a.kind });
        if (a.fighter._whBusy === a) a.fighter._whBusy = null;
        p.action = null; if (p.state !== 'stored') { p.state = 'ground'; settleProp(state, p); }
      } else {
        a.t += dt;
        const k = Math.min(1, a.t / a.dur), e = k * k * (3 - 2 * k);
        p.x = a.from.x + (a.to.x - a.from.x) * e;
        p.z = a.from.z + (a.to.z - a.from.z) * e;
        if (a.to.rotY != null) p.rotY = a.from.rotY + (a.to.rotY - a.from.rotY) * e;
        p.lift = Math.sin(k * Math.PI) * (a.kind === 'retrieve' || a.kind === 'cage-retrieve' ? 0.25 : 0.45);
        p.unfold = (a.kind === 'setup-table' || a.kind === 'setup-ladder' || a.kind === 'open-chair') ? e : p.unfold;
        if (k >= 1) { p.lift = 0; finishAction(state, p, out); }
      }
    }
    if (p.state === 'thrown') {
      p.vy -= 9.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      p.spin = (p.spin || 0) + dt * 9;
      /* ropes stop a thrown prop below top-rope height */
      if (state.ring && p.y < RING.ropeHeights[2]) {
        for (const ax of ['x', 'z']) {
          if (Math.abs(p[ax]) > RING.postHalf - 0.1 && Math.abs(p[ax]) < RING.postHalf + 0.25) {
            p[ax] = Math.sign(p[ax]) * (RING.postHalf - 0.12);
            if (ax === 'x') p.vx *= -0.35; else p.vz *= -0.35;
            out.push({ kind: 'weapon-rope-hit', prop: p.id });
          }
        }
      }
      for (const f of fighters) {
        if (f !== p.thrownBy && f.hp > 0 && Math.abs(f.root.position.x - p.x) < 0.55
            && Math.abs(f.root.position.z - p.z) < 0.55 && p.y < 1.9) {
          const dmg = PROP_DEFS[p.id].damage * 0.7; f.hp = Math.max(0, f.hp - dmg);
          f.root.position.x += Math.sign(p.vx || 1) * 0.35; // keep-away pushback
          out.push({ kind: 'weapon-throw-hit', prop: p.id, on: f, damage: dmg });
          p.state = 'ground'; p.cooldown = 1.5; settleProp(state, p);
        }
      }
      if (p.state === 'thrown') {
        const surf = surfaceAt(p.x, p.z, { ring: state.ring });
        if (p.y <= surf.y + 0.05) { // lands ON the sensed surface, settles flat
          p.state = 'ground'; p.cooldown = 1.5; p.spin = 0;
          settleProp(state, p);
          out.push({ kind: 'weapon-landed', prop: p.id, surface: p.surface });
        }
      }
    }
    if (p.holder) {
      const f = p.holder;
      if (p.state === 'carried') { // seated at the hands (was floating x+facing*0.85, statue defect Dec 28)
        const seat = carriedSeat(f, p.id); p.x = seat.x; p.z = seat.z;
        p.y = surfaceAt(p.x, p.z, { ring: state.ring }).y + seat.under; p.rotY = (f.facing || 1) > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else { p.x = f.root.position.x; p.z = f.root.position.z; p.y = 1.05; }
    }
  }
  /* solid props: fighters cannot walk through a set table/ladder/
     chair; they can stand on the table top. */
  for (const f of fighters) {
    if (f._whSwingCd > 0) f._whSwingCd = Math.max(0, f._whSwingCd - dt);
    const foe = fighters.find((g) => g !== f);
    if (f._whSwing) {
      f._whSwing.t -= dt;
      if (f._whSwing.t <= 0) {
        const prop = f._whSwing.prop, mult = f._whSwing.mult; f._whSwing = null;
        const dx = foe.root.position.x - f.root.position.x;
        if (foe.hp > 0 && Math.sign(dx) === (f.facing || 1) && Math.abs(dx) < 1.75
            && Math.abs(foe.root.position.z - f.root.position.z) < 0.8) {
          const dmg = (prop ? PROP_DEFS[prop.id].damage : 6) * mult;
          foe.hp = Math.max(0, foe.hp - dmg);
          foe.root.position.x += (f.facing || 1) * 0.45; // spacing: keep opponent away
          out.push({ kind: 'weapon-hit', prop: prop?.id, by: f, on: foe, damage: dmg });
          if (prop) {
            prop.durability -= 1;
            if (prop.durability <= 0) {
              prop.holder = null; prop.state = 'broken'; prop.setup = false; prop.cooldown = 2;
              settleProp(state, prop);
              out.push({ kind: 'weapon-break', prop: prop.id });
            }
          }
        } else out.push({ kind: 'weapon-whiff', prop: prop?.id, by: f });
      }
    }
    if (f._whOnLadder) { // climb rung by rung, locked to the ladder face
      const lad = f._whOnLadder;
      f.root.position.x = lad.x - (f.facing || 1) * 0.42;
      f.root.position.z = lad.z;
      f.root.position.y = Math.min(2.42, (f.root.position.y || 0) + dt * 1.15);
      f._whRung = Math.floor(f.root.position.y / 0.31);
    }
    if (f._whDive) { f._whDive.t -= dt; if (f._whDive.t <= 0) f._whDive = null; }
    for (const p of state.props) {
      if (p.state !== 'setup' || p.holder === f || f._whOnLadder === p) continue;
      const pose = propPose(p);
      const dx = f.root.position.x - p.x, dz = f.root.position.z - p.z;
      if (Math.abs(dx) < pose.hx + 0.28 && Math.abs(dz) < pose.hz + 0.28) {
        const topY = (p.supportY ?? 0) + pose.height;
        if ((f.root.position.y || 0) >= topY - 0.25 && p.id === 'table' && !p.lean) {
          f._whSupportY = topY; // standing on the table
        } else if ((f.root.position.y || 0) < pose.height - 0.2) {
          const pushX = pose.hx + 0.28 - Math.abs(dx), pushZ = pose.hz + 0.28 - Math.abs(dz);
          if (pushX < pushZ) f.root.position.x = p.x + Math.sign(dx || 1) * (pose.hx + 0.28);
          else f.root.position.z = p.z + Math.sign(dz || 1) * (pose.hz + 0.28);
        }
      }
    }
    const down = f.state === 'down' || f.state === 'thrown' || ((f.root.position.y || 0) < 0.25 && f._whWasAir);
    if (down && state.tacksArea && !f._whTackCd
        && Math.hypot(f.root.position.x - state.tacksArea.x, f.root.position.z - state.tacksArea.z) < state.tacksArea.r) {
      const dmg = hazardDamage('thumbtack-slam'); f.hp = Math.max(0, f.hp - dmg); f._whTackCd = 2;
      out.push({ kind: 'thumbtack-slam', on: f, damage: dmg });
    }
    const table = state.props.find((p) => p.id === 'table' && p.state === 'setup');
    if (down && table && Math.abs(f.root.position.x - table.x) < 1.2 && Math.abs(f.root.position.z - table.z) < 0.7) {
      const dmg = hazardDamage('table-slam') + (table.onFire ? 8 : 0);
      f.hp = Math.max(0, f.hp - dmg); table.state = 'broken'; table.setup = false; table.lean = false;
      settleProp(state, table);
      out.push({ kind: 'table-slam', on: f, damage: dmg, flaming: !!table.onFire });
    }
    if (f._whTackCd) f._whTackCd = Math.max(0, f._whTackCd - dt);
    f._whWasAir = (f.root.position.y || 0) > 0.6;
  }
  if (state.infernoOn) {
    state.inferno = infernoStep(state.inferno, dt);
    /* Inferno factor: a set table near roaring flame catches fire */
    const table = state.props.find((p) => p.id === 'table' && p.state === 'setup');
    if (table && !table.onFire && state.inferno.heat > 55
        && Math.max(Math.abs(table.x), Math.abs(table.z)) > RING.matHalf - 1.1) {
      table.onFire = true; out.push({ kind: 'table-on-fire', prop: 'table' });
    }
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

/* ---------- THREE fielding: real GLB props, grounded by bbox ---- */
export async function fieldWeaponsInferno(THREE, scene, { half = 3.95, inferno = false, base = '', mode = 'ring', props = null, cageInside } = {}) {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const state = createFieldState(half, { mode: inferno ? 'inferno' : mode, props, cageInside });
  state.infernoOn = !!inferno || state.mode === 'inferno';
  const group = new THREE.Group(); group.name = 'weapons-inferno-field'; scene.add(group);
  const loader = new GLTFLoader();
  const meshes = {};
  await Promise.all(state.props.map(async (p) => {
    // TEXTURE GATE: props were the last direct loader.loadAsync() path
    // — local-only, no candidate fallback, no texture verdict. They now
    // go through loadGlbCandidates like every other model: bucket /
    // local / jsDelivr candidates, each texture-gated, all-bad throws.
    const gltf = await loadGlbCandidates(loader, PROP_DEFS[p.id].file,
      base ? new URL(base, typeof location !== 'undefined' ? location.href : undefined) : undefined,
      { label: `weapon ${p.id}` });
    const m = gltf.scene; m.name = `prop-${p.id}`;
    m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    group.add(m); meshes[p.id] = m;
    settleProp(state, p);
  }));
  let fire = null;
  if (state.infernoOn) {
    const { createInfernoFire } = await import('./inferno-fire-renderer.js');
    fire = createInfernoFire(THREE, { half: RING.matHalf + 0.65, heights: infernoHeights(state) });
    group.add(fire.group ?? fire);
  }
  const handOf = (fighter) => {
    let hand = null;
    fighter.root.traverse?.((o) => { if (!hand && /hand/i.test(o.name || '') && /r|right/i.test(o.name)) hand = o; });
    return hand;
  };
  const _box = new THREE.Box3();
  function syncMesh(p) {
    const m = meshes[p.id]; if (!m) return;
    const def = PROP_DEFS[p.id];
    /* one source state mesh at a time */
    const want = p.state === 'broken' ? def.states.broken
      : p.state === 'spent' ? def.states.spent
      : p.setup ? (def.states.setup || def.states.ground)
      : (p.durability < def.durability && def.states.dented) ? def.states.dented
      : def.states.ground;
    m.traverse((o) => { if (o.isMesh) o.visible = !want || o.name === want; });
    m.visible = p.state !== 'stored';
    if (!m.visible) return;
    if (p.state === 'held' && p.holder) {
      const hand = handOf(p.holder);
      if (hand) {
        if (m.parent !== hand) hand.add(m);
        m.position.set(...def.grip); m.rotation.set(...def.rot);
        const sw = p.holder._whSwing;
        if (sw) m.rotation.x = def.rot[0] - (0.16 - sw.t) * 9;
        return;
      }
    }
    if (m.parent !== group) group.add(m);
    const pose = propPose(p);
    /* orientation by state: source long axis +Z, thickness Y.
       Ground = flat on the surface (NO vertical flip — that was
       the floating-table defect). Setup ladder stands up; lean
       table rests against the corner; carried table/ladder ride
       in front of the fighter. */
    let rotX = 0;
    if (p.id === 'ladder' && p.setup) rotX = -Math.PI / 2 + 0.16;
    else if (p.lean) rotX = -1.05;
    else if (p.state === 'carried') rotX = p.id === 'ladder' ? -0.9 : 1.15; // edge-on against the body, source carry
    else if (p.action && (p.action.kind === 'setup-ladder')) rotX = -Math.PI / 2 * (p.unfold || 0) + 0.16 * (p.unfold || 0);
    else if (p.action && p.action.kind === 'lean-table') rotX = -1.05 * Math.min(1, p.action.t / p.action.dur);
    m.rotation.set(rotX, p.rotY || 0, p.state === 'thrown' ? (p.spin || 0) : 0);
    /* table legs unfold on their source bones during setup */
    if (def.legBones) {
      const k = p.setup && !p.lean ? 1 : (p.action?.kind === 'setup-table' ? (p.unfold || 0) : 0);
      m.traverse((o) => {
        for (const [bn, sgn] of def.legBones) if (o.name === bn) o.rotation.x = sgn * (Math.PI / 2) * k;
      });
    }
    m.position.set(p.x, 0, p.z);
    m.updateMatrixWorld(true);
    _box.setFromObject(m);
    const support = p.state === 'thrown' ? p.y
      : p.state === 'carried' ? p.y
      : (p.supportY ?? surfaceAt(p.x, p.z, { ring: state.ring }).y) + (p.lift || 0);
    /* ground the measured underside exactly on the sensed surface.
       Skinned leg bones are not in the geometry bbox: unfolded
       table legs hang 0.52 m below the slab underside (measured),
       so the slab lifts by that much and the FEET rest on the mat. */
    let legLift = 0;
    if (p.id === 'table' && !p.lean) {
      const k = p.setup ? 1 : (p.action?.kind === 'setup-table' ? (p.unfold || 0) : 0);
      legLift = 0.52 * k;
    }
    m.position.y = support - _box.min.y + legLift;
    p.renderedMinY = support; p.renderedHeight = _box.max.y - _box.min.y;
  }
  for (const p of state.props) syncMesh(p);
  return {
    state, group, meshes, fire,
    claimInput(fighter, foe, act, dir) { return fieldInput(state, fighter, foe, act, dir); },
    /* Pose step (Dec 28 weapons-anim): run BEFORE fighter.update so
       _animate plays the held-bank weapon clip + IK hands on the
       prop this frame. Busy/climb fighters rooted (vulnerable,
       anti-spam interrupt kept). */
    poseStep(fighters) {
      for (const f of fighters) {
        f._whPose = weaponPoseFor(state, f);
        if (f._whBusy || f._whOnLadder) { f.vx = 0; f.vz = 0; }
      }
    },
    update(dt, fighters, t = 0) {
      const events = stepField(state, dt, fighters);
      for (const p of state.props) syncMesh(p);
      if (fire?.update) fire.update(t, infernoHeights(state), state.inferno.heat / 100);
      else if (fire?.setHeights) fire.setHeights(infernoHeights(state));
      return events;
    },
    dispose() { scene.remove(group); },
  };
}
export { PRESENTATION_SCOPE };
