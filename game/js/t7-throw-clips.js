/* ============================================================
   WESTERN HEART — t7-throw-clips.js (Tekken 7 throw pairs)
   Pure T7 throw wiring: no THREE, no window, no fetch at import
   time, so node can test it headlessly (same discipline as
   t3-throw.js).

   SOURCE: game/assets/anim/t7/<base>/throws/pairs.json
   (wh-t7-throw-pairs/1; Pantera <- king, Ryusan <- dnc /
   Lucky Chloe, 2026-12-30), written by
   tools/anim/t7_throw_pairs_export.py from the base's own motbin:
   graph.json + graph.commands.json (which input reaches which
   throw attempt) + graph.reactions.json (tools/anim/
   t7_graph_import.py --reactions: throw motion HitCondition ->
   ReactionList receiver, TekkenMods 'Reaction List' /
   TKMovesets2 tk_reaction). Nothing in this file is typed per
   throw.

   ROLES (2026-12-04, fixes the Lane 5 inversion): the ATTACKER
   plays the attempt (e.g. ThrmvLB2_00, common_709) and, on
   connect, the throw MOTION (Kg_FLnage00_n, rotsm_574); the
   OPPONENT plays the RECEIVER (Kg_FLnage00_y, rotsm_575) from the
   same frame. Lane 5 played the attempt on the attacker and the
   attacker's own throw motion on the opponent. On escape the
   thrown fighter plays escapes[i].escaper (Esc_*_n) and the
   attacker escapes[i].thrower (Esc_*_y).

   PAIR FRAME (from the clips themselves): a throw's two clips are
   authored in one frame. The receiver starts at the origin facing
   back along the pair axis (hips yaw ~180); root_t x is the pair
   forward axis and root_t z the pair lateral axis (the applier's
   hips track carries travel 90 deg off the body — t3anims.js
   T7_MOVES). Checked on the data: the 1+3 thrower starts at
   x = -1.17 facing +forward (receiver ahead of it); the LEFT
   side throw (requirement 5) thrower starts at z = -0.80 with
   hips yaw +90 and the RIGHT one (6) at z = +0.80 with yaw -90,
   both facing the receiver. With body +Z = pair forward and
   body +X = pair lateral (glTF: faces +Z, character left = +X),
   the receiver (facing -Z) has its LEFT at -X, so requirement 5
   'Throw Hit Left Side' = attacker on the receiver's left.
   ============================================================ */

/** Asset dirs for the throw clips + pair tables (page-relative), per WH fighter.
    Clip keys collide across bases (common_709 is a different clip in king/ and dnc/),
    so every table/clip/contact cache below is keyed by fighter id; the no-fighter
    default stays 'pantera' for the original King call sites and tests. */
export const T7_THROW_DIRS = {
  pantera: 'assets/anim/t7/king/throws/',
  ryusan: 'assets/anim/t7/dnc/throws/',
  // Jan 2 2027 lane A: every held bank whose wire.json names the fighter
  // (24 banks / 26 fighters; pairs+chains+contacts already in repo).
  yukihyo: 'assets/anim/t7/aki/throws/',
  torch: 'assets/anim/t7/ann/throws/',
  scimitar: 'assets/anim/t7/arb/throws/',
  cyborgx: 'assets/anim/t7/asa/throws/',
  kinpo: 'assets/anim/t7/ask/throws/',
  burger: 'assets/anim/t7/bob-graph/throws/',
  slice: 'assets/anim/t7/dra/throws/',
  kai: 'assets/anim/t7/edd/throws/',
  kingtyrant: 'assets/anim/t7/edd/throws/',
  star: 'assets/anim/t7/edd/throws/',
  'okashii-gyoza': 'assets/anim/t7/fen/throws/',
  pond: 'assets/anim/t7/frv/throws/',
  samura1: 'assets/anim/t7/jac/throws/',
  demonio: 'assets/anim/t7/jin/throws/',
  rin: 'assets/anim/t7/jin/throws/',
  'buffalo-bill': 'assets/anim/t7/law/throws/',
  rave: 'assets/anim/t7/lei/throws/',
  silvertongue: 'assets/anim/t7/lil/throws/',
  michiko: 'assets/anim/t7/ltn/throws/',
  bruno: 'assets/anim/t7/mig/throws/',
  dio: 'assets/anim/t7/mrx/throws/',
  waterfall: 'assets/anim/t7/mut/throws/',
  awapop: 'assets/anim/t7/nin/throws/',
  tou: 'assets/anim/t7/pau/throws/',
  zui: 'assets/anim/t7/ste/throws/',
  'mariposa-monarch': 'assets/anim/t7/zaf/throws/',
};
export const T7_THROW_CLIP_DIR = T7_THROW_DIRS.pantera;
export const T7_THROW_TABLE = T7_THROW_CLIP_DIR + 'pairs.json';
export function t7ThrowDir(fid = 'pantera') { return T7_THROW_DIRS[fid] || null; }
export const T7_THROW_FPS = 60;

/** Standing throw situations the table carries. */
export const T7_THROW_SITUATIONS = ['front', 'back', 'left', 'right'];

/** The 21 bones every T7 king clip carries (skeleton.json). */
export const T7_THROW_BONES = ['Hips', 'Spine', 'Chest', 'Neck', 'Head',
  'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase',
  'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];

/* ---- tables, one per fighter ---- */
const _tables = {}, _tablePs = {};
/** The loaded pair table for `fid` (sync), or null. */
export function getT7ThrowTable(fid = 'pantera') { return _tables[fid] || null; }
/** Set a fighter's table directly (tests / tools). */
export function setT7ThrowTable(t, fid = 'pantera') {
  _tables[fid] = t || null; _tablePs[fid] = t ? Promise.resolve(t) : null; return _tables[fid];
}
/** Load one fighter's pairs.json once (cached); resolves null on any failure. Never throws.
    A function first argument is the old pantera-only call shape: loadT7ThrowTable(fetchFn). */
export function loadT7ThrowTable(fid = 'pantera', fetchFn = null) {
  if (typeof fid === 'function') { fetchFn = fid; fid = 'pantera'; }
  const dir = t7ThrowDir(fid);
  if (!dir) return Promise.resolve(null);
  if (_tablePs[fid]) return _tablePs[fid];
  _tablePs[fid] = (async () => {
    try {
      const f = fetchFn || (typeof fetch !== 'undefined' ? fetch : null);
      if (!f) return null;
      const res = await f(dir + 'pairs.json');
      if (!res.ok) return null;
      const t = await res.json();
      if (!t || t.format !== 'wh-t7-throw-pairs/1' || !t.inputs) return null;
      _tables[fid] = t; return t;
    } catch (e) { return null; }
  })();
  _tablePs[fid].then((t) => { if (!t) _tablePs[fid] = null; }).catch(() => { _tablePs[fid] = null; });
  return _tablePs[fid];
}

/** Input notation in the table's spelling: 'df+2+3' / 'D/F+2+3' -> 'd/f+2+3'; '*+1+3' -> '1+3'. */
export function t7ThrowNorm(input) {
  let s = String(input || '').toLowerCase().replace(/\s+/g, '');
  if (s.startsWith('*+')) s = s.slice(2);
  return s.replace(/(^|[^a-z/])([du])([fb])(?=\+|,|$)/g, '$1$2/$3');
}

/**
 * The table entry one input fires, or null. ctx: { selfBackturned, opponentBackturned }.
 * An entry fires only when every requirement it carries holds; among those, the most specific
 * (most requirements) wins — e.g. 1+3 back-turned (ThrmvBB2_L0) over the plain 1+3 (ThrmvLB2_00).
 */
export function t7ThrowEntry(table, input, ctx = {}, fid = 'pantera') {
  const t = table || _tables[fid];
  // exact spelling first: a throw reached through a non-neutral move keeps the moveset's command spelling
  // ('f,n,d,D/F+1+4': King's crouch dash, D/F held), which the plain normaliser would fold to 'd/f'
  const list = t && t.inputs && (t.inputs[String(input || '')] || t.inputs[t7ThrowNorm(input)]);
  if (!list || !list.length) return null;
  const ok = (e) => (e.requires || []).every((r) => (r === 'self_backturned' ? !!ctx.selfBackturned
    : r === 'opponent_backturned' ? !!ctx.opponentBackturned : false));
  const c = list.filter((e) => ok(e) && Object.keys(e.situations || {}).length);
  if (!c.length) return null;
  c.sort((a, b) => (b.requires || []).length - (a.requires || []).length);
  return c[0];
}

/**
 * Which side of the RECEIVER the attacker is on, from world positions and the receiver's facing
 * vector (unit, x/z). Front/back by the facing cone (|angle| <= 45 deg front, >= 135 back); sides by
 * the receiver's left vector (cos y, -sin y) for a facing (sin y, cos y), the three.js / glTF frame.
 */
export function t7ThrowSituation(receiverPos, receiverFacing, attackerPos) {
  let dx = attackerPos.x - receiverPos.x, dz = attackerPos.z - receiverPos.z;
  const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
  const fx = receiverFacing.x, fz = receiverFacing.z;
  const dot = dx * fx + dz * fz;
  if (dot >= Math.SQRT1_2) return 'front';
  if (dot <= -Math.SQRT1_2) return 'back';
  const left = dx * fz + dz * -fx; // receiver left = (fz, -fx)
  return left > 0 ? 'left' : 'right';
}

/** Resolve one throw: { input, entry, attempt, situation, sit } or null (no entry / no such situation). */
export function resolveT7Throw(input, situation = 'front', ctx = {}, table = null, fid = 'pantera') {
  const entry = t7ThrowEntry(table, input, ctx, fid);
  if (!entry) return null;
  const sit = entry.situations[situation];
  if (!sit) return null;
  return { input: t7ThrowNorm(input), entry, attempt: entry.attempt, situation, sit };
}

/** Break inputs of a situation: [{ input, windowSec: [t0, t1] }] (T7 receiver frames, 60 fps). Empty = unbreakable. */
export function t7ThrowBreaks(sit) {
  return ((sit && sit.escapes) || []).filter((e) => e.button).map((e) => ({
    input: e.button, windowSec: [Math.max(0, (e.window[0] - 1) / T7_THROW_FPS), e.window[1] / T7_THROW_FPS], escape: e }));
}

/** Damage events [{ tSec, amount, who }] in pair time. A 'hitcond' event (no frame) lands on the receiver's last frame. */
export function t7ThrowDamageEvents(sit) {
  if (!sit || !sit.damage) return [];
  const end = Math.max(sit.motion.frames || 0, sit.receiver.frames || 0) / T7_THROW_FPS;
  return sit.damage.events.map((e) => ({ tSec: e.frame == null ? end : e.frame / T7_THROW_FPS, amount: e.amount, who: e.who }))
    .sort((a, b) => a.tSec - b.tSec);
}

/** Pair duration in seconds (the longer of the two clips). */
export function t7ThrowDurationSec(a, b) {
  return Math.max(a.frames || 0, b.frames || 0) / T7_THROW_FPS;
}

/**
 * Shared pair frame anchored on the receiver: receiver at `anchor`, facing world vector `receiverFacing`.
 * Body +Z (pair forward) = -receiverFacing; body +X = (Zw.z, 0, -Zw.x). Returns { Zw, Xw, yaw } where yaw is
 * the world yaw both fighters' roots take (the clips' own hips yaw turns each body).
 */
export function t7PairFrame(receiverFacing) {
  const Zw = { x: -receiverFacing.x, z: -receiverFacing.z };
  const Xw = { x: Zw.z, z: -Zw.x };
  return { Zw, Xw, yaw: Math.atan2(Zw.x, Zw.z) };
}

/** World x/z of a fighter at clip frame f of record `rec`, in pair frame `pf` anchored at `anchor`; o = receiver root_t[0];
    s = pair scene scale (the thrower's model metres per T7 metre, Contextual Animation scene at the thrower's size; 1 = T7 metres). */
export function t7PairPos(anchor, pf, rec, f, o, s = 1) {
  const rt = rec.root_t[Math.max(0, Math.min(f, rec.root_t.length - 1))];
  const fwd = s * (rt[0] - o[0]), lat = s * (rt[2] - o[2]);
  return { x: anchor.x + pf.Zw.x * fwd + pf.Xw.x * lat, z: anchor.z + pf.Zw.z * fwd + pf.Xw.z * lat };
}

/**
 * Pair frame for an ESCAPE pair, fitted from the fighters' positions at the break. The escape clips (Esc_*_n on the
 * escaper, Esc_*_y on the attacker) share one frame with Esc_*_y near the origin; it is not the main pair's frame
 * (checked on the data: 1+3 Esc_n starts at x -0.55, Giant Swing Esc_n at x +0.63, both beside Esc_y). The frame
 * is the rotation that maps the clip offset (escaper - attacker, frame 0) onto the world offset, same handedness as
 * t7PairPos. Falls back to `fallback` (the main pair's frame) when either offset is degenerate.
 */
export function t7EscapeFrame(escRt0, atkRt0, atkPos, escPos, fallback = null) {
  const fwd = escRt0[0] - atkRt0[0], lat = escRt0[2] - atkRt0[2];
  const wx = escPos.x - atkPos.x, wz = escPos.z - atkPos.z;
  const dd = fwd * fwd + lat * lat;
  if (dd < 1e-4 || wx * wx + wz * wz < 1e-4) return fallback || t7PairFrame({ x: 0, z: -1 });
  // w = Zw*fwd + Xw*lat with Xw = (Zw.z, -Zw.x)  =>  solve Zw = (a, b), then normalise.
  let a = (wx * fwd - wz * lat) / dd, b = (wx * lat + wz * fwd) / dd;
  const n = Math.hypot(a, b) || 1; a /= n; b /= n;
  return { Zw: { x: a, z: b }, Xw: { x: b, z: -a }, yaw: Math.atan2(a, b) };
}

/* ---- chain throws (pairs.json 'chains', t7_throw_pairs_export.py --chain-roots) ---- */
/** Chain links the attacker can take out of throw motion `motionId` (T7 motbin cancels), or []. */
export function t7ChainLinks(motionId, table = null, fid = 'pantera') {
  const t = table || _tables[fid];
  const c = t && t.chains && t.chains[String(motionId)];
  return (c && c.links) || [];
}
/**
 * The link a press list completes, or null. presses: [{ input, f }] in order, f = the parent motion's frame
 * (1-based, 60 fps) at the press. A link fires when its last presses equal the link's presses in order, the
 * first and last of them fall inside the link's cancel window (parent frames) and they span no more than the
 * sequence window. An 'end' link (no input) never matches a press. First link in motbin order wins.
 */
export function t7ChainPressMatch(links, presses) {
  for (const l of links || []) {
    const want = l.presses || [];
    if (l.kind === 'end' || !want.length || presses.length < want.length) continue;
    const tail = presses.slice(-want.length);
    if (!tail.every((p, i) => p.input === want[i])) continue;
    if (tail[0].f < l.cancel_window[0] || tail[tail.length - 1].f > l.cancel_window[1]) continue;
    if (l.seq_window && tail[tail.length - 1].f - tail[0].f > l.seq_window) continue;
    return l;
  }
  return null;
}
/** The input-less link a motion flows into when its clip ends (e.g. Rolling Death Cradle part 2), or null. */
export function t7ChainEndLink(links) {
  return (links || []).find((l) => l.kind === 'end') || null;
}
/** Every clip key the chain links reachable in the table use (preload). */
export function t7ChainKeys(table = null, fid = 'pantera') {
  const t = table || _tables[fid], ks = new Set();
  for (const c of Object.values((t && t.chains) || {})) for (const l of c.links || []) {
    ks.add(l.motion.key); ks.add(l.receiver.key);
    for (const e of l.escapes || []) { ks.add(e.escaper.key); ks.add(e.thrower.key); }
  }
  return [...ks];
}

/** Asset path for one throw clip of one fighter, or null (unknown fighter). */
export function t7ThrowClipPath(key, fid = 'pantera') {
  const dir = t7ThrowDir(fid);
  return dir ? `${dir}${key}.json` : null;
}

/** Every clip key one entry can play (attempt, each situation's pair, each escape pair). */
export function t7ThrowEntryKeys(entry) {
  const ks = new Set([entry.attempt.key]);
  for (const s of Object.values(entry.situations || {})) {
    ks.add(s.motion.key); ks.add(s.receiver.key);
    for (const e of s.escapes || []) { ks.add(e.escaper.key); ks.add(e.thrower.key); }
  }
  return [...ks];
}

/**
 * Structural validation of one standalone wh-anim/1 throw clip record.
 * Returns { ok, errors }. Never throws. Frame count checked against the table when it is loaded.
 */
export function validateT7ThrowClip(key, rec, table = null) {
  const errors = [];
  if (!rec || typeof rec !== 'object') return { ok: false, errors: ['not an object'] };
  if (rec.format !== 'wh-anim/1') errors.push(`format ${rec.format} != wh-anim/1`);
  if (rec.fps !== 60) errors.push(`fps ${rec.fps} != 60`);
  if (rec.loop !== false) errors.push('loop is not false');
  const bones = rec.bones || [];
  if (bones.length !== 21) errors.push(`bones ${bones.length} != 21`);
  for (const b of T7_THROW_BONES) if (!bones.includes(b)) errors.push(`missing bone ${b}`);
  const rot = rec.rot_xyzw || {};
  const rootT = rec.root_t || [];
  const fwd = rec.root_motion_fwd_m || [];
  const n = rootT.length;
  if (n === 0) errors.push('root_t is empty');
  if (fwd.length !== n) errors.push(`root_motion_fwd_m ${fwd.length} != root_t ${n}`);
  let nan = 0, zero = 0, badNorm = 0, badLen = 0;
  for (const b of bones) {
    const arr = rot[b];
    if (!arr || arr.length !== n) { badLen++; continue; }
    for (const q of arr) {
      if (!Array.isArray(q) || q.length !== 4) { badLen++; continue; }
      if (q.some((v) => typeof v !== 'number' || !Number.isFinite(v))) { nan++; continue; }
      const l = Math.hypot(q[0], q[1], q[2], q[3]);
      if (l === 0) zero++;
      else if (Math.abs(l - 1) > 0.01) badNorm++;
    }
  }
  if (badLen) errors.push(`${badLen} bone channels with wrong length`);
  if (nan) errors.push(`${nan} non-finite quat components`);
  if (zero) errors.push(`${zero} zero quats`);
  if (badNorm) errors.push(`${badNorm} quats with |norm-1| > 0.01`);
  for (let f = 0; f < n; f++) {
    const t = rootT[f];
    if (!Array.isArray(t) || t.length !== 3 || t.some((v) => typeof v !== 'number' || !Number.isFinite(v))) { errors.push(`root_t[${f}] is not 3 finite numbers`); break; }
  }
  const t = table || _tables.pantera;
  const meta = t && t.clips && t.clips[key];
  if (meta && n !== meta.frames) errors.push(`frames ${n} != table ${meta.frames} for ${key}`);
  return errors.length ? { ok: false, errors } : { ok: true, errors: [] };
}

/* ---- clip loaders (browser fetch; cached; never throw) ---- */
const _clipCache = new Map();
const _clipRecords = new Map();
const _clipId = (fid, key) => fid + ':' + key;
/** One clip record that already loaded, or null. Sync read only — never triggers a fetch. */
export function getT7ThrowClipRecord(key, fid = 'pantera') {
  return _clipRecords.get(_clipId(fid, key)) || null;
}
/** One standalone throw clip record, validated, or null (missing / fetch fails / invalid). */
export async function loadT7ThrowClip(key, fetchFn = null, fid = 'pantera') {
  const id = _clipId(fid, key), path = t7ThrowClipPath(key, fid);
  if (!path) return null;
  if (_clipCache.has(id)) return _clipCache.get(id);
  const p = (async () => {
    try {
      const f = fetchFn || (typeof fetch !== 'undefined' ? fetch : null);
      if (!f) return null;
      const res = await f(path);
      if (!res.ok) return null;
      const rec = await res.json();
      if (!validateT7ThrowClip(key, rec, _tables[fid]).ok) return null;
      return rec;
    } catch (e) { return null; }
  })();
  p.then((rec) => { if (rec) _clipRecords.set(id, rec); else _clipCache.delete(id); }).catch(() => { _clipCache.delete(id); });
  _clipCache.set(id, p);
  return p;
}
/* ---- paired-animation warp (2026-12-04, throw pose fix) ----
   Industry method for one paired animation on two differently sized bodies: Unreal Engine 5 Contextual Animation
   (one shared scene/pair frame, each actor's track authored relative to it) + Motion Warping (the root track is
   warped toward a sync point) + a hand-contact IK pass (Control Rig / Full Body IK two-bone limb solve toward the
   partner's contact point). Here the pair frame is t7PairPos; the warps are:
   1) receiver lift: while the T7 receiver's hips are ABOVE their standing height (the receiver is being carried by
      the thrower's arms), its hips height is driven in the THROWER's space at the THROWER's scale; grounded frames keep
      the receiver's own scale. Blended by t7LiftWeight (smoothstep over the first 0.15 m of T7 lift, no pop).
   2) thrower hands: on the T7 contact frames (throws/contacts.json, tools/anim/t7_throw_contacts.py) each hand is
      pulled toward receiver joint + its T7-relative offset, correction capped at T7_HAND_IK_MAX_M. */
export const T7_THROW_CONTACTS = T7_THROW_CLIP_DIR + 'contacts.json'; // pantera path; per-fighter below
export const T7_HAND_IK_MAX_M = 0.15;
const _contacts = {}, _contactsPs = {};
/** Loaded contact table for `fid` (sync) or null. */
export function getT7ThrowContacts(fid = 'pantera') { return _contacts[fid] || null; }
/** Set a fighter's contact table directly (tests / tools). */
export function setT7ThrowContacts(t, fid = 'pantera') {
  _contacts[fid] = t || null; _contactsPs[fid] = t ? Promise.resolve(t) : null; return _contacts[fid];
}
/** Load one fighter's contacts.json once (cached); resolves null on failure. Never throws. */
export function loadT7ThrowContacts(fid = 'pantera', fetchFn = null) {
  if (typeof fid === 'function') { fetchFn = fid; fid = 'pantera'; }
  const dir = t7ThrowDir(fid);
  if (!dir) return Promise.resolve(null);
  if (_contactsPs[fid]) return _contactsPs[fid];
  _contactsPs[fid] = (async () => {
    try {
      const f = fetchFn || (typeof fetch !== 'undefined' ? fetch : null);
      if (!f) return null;
      const res = await f(dir + 'contacts.json');
      if (!res.ok) return null;
      const t = await res.json();
      if (!t || t.format !== 'wh-t7-throw-contacts-1' || !t.pairs) return null;
      // index rows by frame for O(1) lookup
      for (const hands of Object.values(t.pairs)) for (const h of Object.keys(hands)) {
        const m = new Map(); for (const r of hands[h]) m.set(r[0], r); hands[h] = m;
      }
      _contacts[fid] = t; return t;
    } catch (e) { return null; }
  })();
  _contactsPs[fid].then((t) => { if (!t) _contactsPs[fid] = null; }).catch(() => { _contactsPs[fid] = null; });
  return _contactsPs[fid];
}
/** T7 contact row for one hand at T7 frame f of pair (motionKey, receiverKey): {joint, off:[fwd,up,lat], gap, w} or null.
    w ramps 1 -> 0 as the T7 gap goes 0.22 -> contact_max (so the IK fades in/out at contact edges). */
export function t7ThrowContact(motionKey, receiverKey, hand, f, table = null, fid = 'pantera') {
  const t = table || _contacts[fid];
  const p = t && t.pairs && t.pairs[motionKey + '|' + receiverKey];
  const m = p && p[hand];
  if (!m) return null;
  const r = m instanceof Map ? m.get(f) : (Array.isArray(m) ? m.find((x) => x[0] === f) : null);
  if (!r) return null;
  const max = t.contact_max_m || 0.3, gap = r[5];
  const w = gap <= 0.22 ? 1 : Math.max(0, Math.min(1, (max - gap) / (max - 0.22)));
  return { joint: r[1], off: [r[2], r[3], r[4]], gap, w };
}
/** Lifted weight 0..1 of a T7 receiver: 0 at / below its standing hips height h7Stand, smoothstep to 1 at
    h7Stand + ramp (T7 metres). Grounded frames (0) keep the receiver's own scale; lifted frames (1) use the thrower's. */
export const T7_LIFT_RAMP_M = 0.15;
export function t7LiftWeight(h7, h7Stand, ramp = T7_LIFT_RAMP_M) {
  if (!(h7 > h7Stand) || !(ramp > 0)) return 0;
  const x = Math.min(1, (h7 - h7Stand) / ramp);
  return x * x * (3 - 2 * x);
}
/** Receiver lift warp: world metres to ADD to the receiver's hips height = w x (target - current), where target is
    the hips height in the thrower's space at the thrower's scale and w = t7LiftWeight. 0 when w is 0 or inputs bad. */
export function t7LiftWarp(current, target, w) {
  if (!(w > 0) || !Number.isFinite(current) || !Number.isFinite(target)) return 0;
  return Math.min(1, w) * (target - current);
}
/** Clamp a correction vector {x,y,z} to length max (in place). */
export function t7ClampVec(v, max = T7_HAND_IK_MAX_M) {
  const l = Math.hypot(v.x, v.y, v.z);
  if (l > max && l > 0) { const k = max / l; v.x *= k; v.y *= k; v.z *= k; }
  return v;
}
/** Load one fighter's table, then every clip of every entry (background preload at fighter bind).
    Resolves the table or null. A function first argument is the old pantera-only call shape. */
export async function preloadT7Throws(fid = 'pantera', fetchFn = null) {
  if (typeof fid === 'function') { fetchFn = fid; fid = 'pantera'; }
  const t = await loadT7ThrowTable(fid, fetchFn);
  if (!t) return null;
  const keys = new Set();
  for (const list of Object.values(t.inputs)) for (const e of list) for (const k of t7ThrowEntryKeys(e)) keys.add(k);
  loadT7ThrowContacts(fid, fetchFn).catch(() => {});
  for (const k of t7ChainKeys(t, fid)) keys.add(k);
  await Promise.all([...keys].map((k) => loadT7ThrowClip(k, fetchFn, fid)));
  return t;
}
