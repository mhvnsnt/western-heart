/* Western Heart — weapons animation slots + held-bank pose blending.
   Owner defect Dec 28: setting table/ladder, carrying ladder,
   model stiff frozen statue, floating weapons front.

   ROOT CAUSE (audited main, PR #2245/#2247): weapons-inferno-field.js
   moves only the PROP (timed root motion, p.lift/p.unfold, carried
   prop pinned at fighter.x + facing*0.85, y=surface+0.95). It never
   sets fighter.state, never plays a clip, never IKs a hand.
   fighter.js _animate has no weapon case, so the body stays in
   idle stance / walk while the prop floats in front untouched.
   game.js only routes claimInput + _whField.update (announcer).

   SOURCE CLIPS, EXACT (Dec 28 evening, owner: hand-tooled interim
   rejected, get it from WWE 2K26 code/files): the Bannon decoded
   bank holds 6,405 clips; 588 beyond the old catalog include 126
   weapon-motion clips (15030 chair x34, 15038 running chair x34,
   15042 chair-downed x38, 15085 kendo x18, 15812 sledgehammer,
   15960 ladder-bridge). Primary clips retargeted FK->Mixamo into
   game/assets/anim/k26-weapons/ (WEAPON_SOURCE_CLIPS below) and
   swing/drag/rope slots now play SOURCE motion. The 9 SYSTEM
   interactions (pickup/retrieve/carry-loco/setup-table/lean/
   setup-ladder/climb-ladder/open-chair/pour) are NOT CAM motions:
   no motion IDs exist; they live in general-purpose animbanks
   (climb/carry/nav/scripted/ring_nav/repos/new_ingame_folders
   .clips, ~32MB, catalogued both CAKs) not yet in hand — decoded
   system clips 0/9 actions. 154/155 rope climb is never ladder
   climb; 843 drag is never table setup.

   INTERIM, LABELLED AS SUCH: no procedural substitute body, no
   invented clip. The body is driven every frame by REAL held bank
   clips (t3anims.js T3_CLIP_DEFS: stance/walkFwd/walkBack loop,
   crouchHold loop, grab/crouch one-shot phase-scrubbed across the
   action so they cannot clamp into a statue) plus the SAME
   two-bone _ik hand contact fighter.js already uses for
   wrestlingCover/wrestlingLock, with hand targets ON the prop's
   near edge / ladder rungs. When a source clip lands in a slot,
   it replaces `interim` for that slot; nothing else changes.
   Signed Muse Fringe. */

export const WEAPON_ANIM_SLOTS = Object.freeze({
  pickup:            { source: { status: 'general-purpose-bank-missing', nearestMotion: 60455, name: 'HIAC - Pickup',
                                 bank: 'Animation/Acts/Basic/MotionArea_60375_60470.clips' },
                       interim: { clip: 'crouch', scrub: true, lean: 0.45 } },
  retrieve:          { source: { status: 'general-purpose-bank-missing', motion: null },
                       interim: { clip: 'crouchHold', scrub: false, lean: 0.55 } },
  'cage-retrieve':   { source: { status: 'general-purpose-bank-missing', motion: null },
                       interim: { clip: 'crouchHold', scrub: false, lean: 0.55 } },
  carry:             { source: { status: 'general-purpose-bank-missing', motion: null,
                                 nearest: '24096 Carry Reposition: Cradle to Ladder Bridge (Left), bank-named, not carry locomotion' },
                       interim: { clip: 'walkFwd', idleClip: 'stance', scrub: false, lean: 0.12 } },
  'setup-table':     { source: { status: 'general-purpose-bank-missing', nearestMotion: 28450, name: 'SETUP - Announce Table OMG',
                                 bank: 'Animation/Acts/Basic/MotionArea_28450_28470.clips' },
                       interim: { clip: 'grab', scrub: true, lean: 0.35 } },
  'lean-table':      { source: { status: 'verified-paired-not-setup', motion: 843, name: 'Drag to Table Lean',
                                 bank: 'Animation/Acts/Basic/MotionArea_00760_00975.clips',
                                 hashes: ['3ea676198867cbd7', '4632c95d34f92258', '91e807456d6d36eb'] },
                       interim: { clip: 'grab', scrub: true, lean: 0.30 } },
  'setup-ladder':    { source: { status: 'general-purpose-bank-missing', motion: null },
                       interim: { clip: 'grab', scrub: true, lean: 0.25 } },
  'climb-ladder':    { source: { status: 'general-purpose-bank-missing', motion: null,
                                 note: '154/155 are rope climb, never ladder climb' },
                       interim: { clip: 'stance', scrub: false, lean: 0.18 } },
  'climb-rope':      { source: { status: 'verified-decoded', motions: [154, 155],
                                 clips: ['rope_climb'],
                                 banks: ['Animation/Acts/Basic/MotionArea_00154_00155.clips',
                                         'Animation/Acts/Basic/MotionArea_00155_00158.clips'] },
                       interim: null },
  'drag-to-table':   { source: { status: 'verified-decoded', motion: 843,
                                 clips: ['drag_to_table_lean'],
                                 bank: 'Animation/Acts/Basic/MotionArea_00760_00975.clips' },
                       interim: null },
  'open-chair':      { source: { status: 'general-purpose-bank-missing', motion: null },
                       interim: { clip: 'crouch', scrub: true, lean: 0.40 } },
  pour:              { source: { status: 'general-purpose-bank-missing', motion: null },
                       interim: { clip: 'crouch', scrub: true, lean: 0.45 } },
  swing:             { source: { status: 'verified-decoded', motions: [15030, 15038, 15042, 15085, 15812],
                                 clips: ['chair_swing_standing','chair_running','chair_downed','kendo_yes_lock','sledgehammer_top_rope'],
                                 note: '126 decoded weapon-motion clips in bank; primaries retargeted k26-weapons/; ladder strike 15032 not decoded, kendo 15085 is Yes Lock OMG not standing swing' },
                       interim: { clip: 'light', scrub: true, lean: -0.10 } },
});

/* Grip half-widths from PROP_DEFS dims (table 0.81, ladder 0.73):
   hands land inside the near edge, never at the floating centre. */
const GRIP = { table: { reach: 0.38, half: 0.34, y: 1.24, under: 0.50 },
               ladder: { reach: 0.36, half: 0.30, y: 1.26, under: 0.68 },
               chair: { reach: 0.34, half: 0.20, y: 0.90, under: 0.90 } };
const gripOf = (id) => GRIP[id] || { reach: 0.36, half: 0.22, y: 0.95, under: 0.95 };
const clamp01 = (v) => Math.max(0, Math.min(1, v));

/* Pure: derive this frame's weapon pose for a fighter from field
   state. Returns null when no weapon pose owns the body (normal
   Tekken stance/walk/attack untouched). handR/handL/footR/footL
   are WORLD targets for fighter.js _ik, on the prop, not in air. */
export function weaponPoseFor(state, fighter) {
  if (!state || !fighter || !fighter.root) return null;
  const fx = fighter.root.position.x, fz = fighter.root.position.z;
  const fy = fighter.root.position.y || 0, face = fighter.facing || 1;

  if (fighter._whOnLadder) {
    const lad = fighter._whOnLadder, rung = Math.floor(fy / 0.31);
    const hi = rung % 2 === 0; // hands/feet alternate rung by rung
    return { kind: 'climb-ladder', prop: 'ladder', clip: 'stance', scrub: null, lean: 0.18,
      handR: [lad.x - face * 0.16, fy + (hi ? 1.62 : 1.34), lad.z + 0.24],
      handL: [lad.x - face * 0.16, fy + (hi ? 1.34 : 1.62), lad.z - 0.24],
      footR: [lad.x - face * 0.20, fy + (hi ? 0.31 : 0.02), lad.z + 0.18],
      footL: [lad.x - face * 0.20, fy + (hi ? 0.02 : 0.31), lad.z - 0.18] };
  }

  const busy = fighter._whBusy;
  if (busy) {
    const slot = WEAPON_ANIM_SLOTS[busy.kind] || WEAPON_ANIM_SLOTS.pickup;
    const k = clamp01(busy.t / (busy.dur || 0.6));
    const g = gripOf(busy.prop?.id);
    /* Hands ride the prop's near edge as it lifts/unfolds: low at
       grab, rising with setup, so contact is visible all action. */
    const rise = busy.kind === 'setup-ladder' ? 0.70 + 0.65 * k
      : busy.kind === 'setup-table' ? 0.62 + 0.24 * k
      : busy.kind === 'lean-table' ? 0.65 + 0.45 * k
      : busy.kind === 'open-chair' ? 0.55 + 0.30 * k
      : busy.kind === 'pickup' ? 0.45 + 0.55 * k
      : 0.55 + 0.30 * Math.sin(k * Math.PI); // retrieve/pull arc
    /* Hands point AT the prop (lean/retrieve targets sit diagonal /
       behind the apron edge), spaced across its near edge. */
    const pp = busy.prop;
    let dx = pp ? pp.x - fx : face, dz = pp ? pp.z - fz : 0;
    const dl = Math.hypot(dx, dz);
    if (dl < 0.15) { dx = face; dz = 0; } else { dx /= dl; dz /= dl; }
    const hx = fx + dx * g.reach, hz = fz + dz * g.reach;
    return { kind: busy.kind, prop: pp?.id || null,
      clip: slot.interim.clip, scrub: slot.interim.scrub ? k : null,
      lean: slot.interim.lean * Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.5),
      handR: [hx - dz * Math.min(g.half,0.34), fy + rise, hz + dx * Math.min(g.half,0.34)],
      handL: [hx + dz * Math.min(g.half,0.34), fy + rise, hz - dx * Math.min(g.half,0.34)] };
  }

  const held = state.props.find((p) => p.holder === fighter);
  if (held && held.state === 'carried') {
    const g = gripOf(held.id), moving = Math.abs(fighter.vx || 0) > 0.05;
    const back = moving && Math.sign(fighter.vx) !== face;
    return { kind: 'carry', prop: held.id,
      clip: moving ? (back ? 'walkBack' : 'walkFwd') : 'stance', scrub: null, lean: 0.12,
      handR: [fx + face * g.reach, fy + g.y, fz + g.half],
      handL: [fx + face * g.reach, fy + g.y, fz - g.half] };
  }
  if (held && held.state === 'held' && fighter._whSwing) {
    const k = clamp01(1 - fighter._whSwing.t / 0.16);
    const src = sourceClipForSwing(held.id);
    return { kind: 'swing', prop: held.id,
      clip: src && _sourceReady.has(src) ? `k26:${src}` : 'light',
      sourceClip: src, scrub: k, lean: -0.10,
      handR: null, handL: null }; // prop already hand-parented; body swings SOURCE clip when loaded
  }
  return null;
}

/* Carried prop seat: near edge at the hands (reach), centre just
   beyond them — replaces the floating x+facing*0.85 pin. Proof
   gate: measured hand-bone to prop near-edge distance < 0.15 m. */
export function carriedSeat(fighter, propId) {
  const g = gripOf(propId), face = fighter.facing || 1;
  return { x: fighter.root.position.x + face * (g.reach + 0.08),
           z: fighter.root.position.z, gripY: g.y, under: g.under };
}

/* ---- Real WWE 2K26 source clips (Dec 28 evening) ----
   Decoded AnimIT clips from the owner Bannon bank, FK-retargeted to
   Mixamo wh-anim/1 (docs/WEAPONS-SOURCE-CLIPS-2026-12-28.md).
   Bind directly; never double-retarget through retargetT3Clips.
   window = [startFrame,endFrame] at 60fps the swing scrub maps to. */
export const WEAPON_SOURCE_CLIPS = Object.freeze({
  chair_swing_standing: { file: 'chair_swing_standing.json', motion: 15030, hash: 'FDC40D01801F8F7A', name: 'Chair Strike vs Standing', frames: 391, fps: 60, window: [15, 215] },
  chair_running: { file: 'chair_running.json', motion: 15038, hash: '4F60E43F402C1F52', name: 'Running Chair Strike', frames: 136, fps: 60, window: [0, 135] },
  chair_downed: { file: 'chair_downed.json', motion: 15042, hash: 'D09E0EF6B8FB497B', name: 'Chair Strike vs Downed', frames: 361, fps: 60, window: [0, 360] },
  kendo_yes_lock: { file: 'kendo_yes_lock.json', motion: 15085, hash: '203D3382FAFCF36A', name: 'Kendo Yes Lock OMG', frames: 619, fps: 60, window: [0, 618], note: 'paired lock, not a standing swing; never slotted as swing' },
  sledgehammer_top_rope: { file: 'sledgehammer_top_rope.json', motion: 15812, hash: 'C3A45ABB6B97E819', name: 'Sledgehammer Strike vs Top Rope', frames: 123, fps: 60, window: [0, 122] },
  drag_to_table_lean: { file: 'drag_to_table_lean.json', motion: 843, hash: '4632C95D34F92258', name: 'Drag to Table Lean', frames: 143, fps: 60, window: [0, 143] },
  rope_climb: { file: 'rope_climb.json', motion: 154, hash: 'ACD3D07531176494', name: 'IYO SKY Rope Climb 2', frames: 130, fps: 60, window: [0, 130], note: 'rope climb, never ladder climb' },
});
/* Exact candidate banks for the 9 system interactions (0/9 decoded). */
export const WEAPON_SYSTEM_BANKS = Object.freeze([
  'Animation/animbanks/ingame/general_purpose/climb.clips',
  'Animation/animbanks/ingame/general_purpose/carry.clips',
  'Animation/animbanks/ingame/general_purpose/nav.clips',
  'Animation/animbanks/ingame/general_purpose/scripted.clips',
  'Animation/animbanks/ingame/general_purpose/ring_nav.clips',
  'Animation/animbanks/ingame/general_purpose/repos.clips',
  'Animation/animbanks/ingame/general_purpose/new_ingame_folders.clips',
]);
export function sourceClipForSwing(propId) {
  if (propId === 'chair') return 'chair_swing_standing';
  if (propId === 'sledgehammer') return 'sledgehammer_top_rope';
  return null; // ladder/table/kendo/bat: no standing-swing source clip decoded; interim labelled, never faked
}
const _sourceReady = new Set();
const _sourceLoading = new Map();
const _sourceData = new Map();
/* Register a source clip as fighter.t3actions['k26:<name>'] once its
   JSON loads (fetch relative to game page, same base as T3 banks).
   Returns the action key when ready, else null (interim plays). */
export function ensureWeaponSourceAction(fighter, name, THREE, fetchJson) {
  const def = WEAPON_SOURCE_CLIPS[name];
  if (!def || !fighter || !fighter.mixer || !THREE) return null;
  const key = `k26:${name}`;
  if (fighter.t3actions && fighter.t3actions[key]) return key;
  const build = (data) => {
    const tracks = [], bones = data.bones || [];
    let n = 0;
    for (const b of bones) n = Math.max(n, (data.rot_xyzw[b] || []).length);
    if (!n) return;
    const times = new Float32Array(n);
    for (let i = 0; i < n; i++) times[i] = i / (data.fps || 60);
    for (const b of bones) {
      const quats = data.rot_xyzw[b]; if (!quats || !quats.length) continue;
      const values = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { const q = quats[Math.min(i, quats.length - 1)];
        values.set(q, i * 4); }
      tracks.push(new THREE.QuaternionKeyframeTrack(
        `${b === 'Chest' ? 'Spine2' : b}.quaternion`, times, values));
    }
    const clip = new THREE.AnimationClip(key, n / (data.fps || 60), tracks);
    clip.userData = { source: 'REAL WWE 2K26 decoded clip', motion: def.motion, hash: def.hash, window: def.window, fps: def.fps };
    fighter.t3actions = fighter.t3actions || {};
    fighter.t3actions[key] = fighter.mixer.clipAction(clip);
    _sourceReady.add(name);
  };
  if (_sourceData.has(name)) { build(_sourceData.get(name)); return key; }
  if (!_sourceLoading.has(name)) {
    const get = fetchJson || ((u) => fetch(u).then((r) => r.json()));
    _sourceLoading.set(name, get(`assets/anim/k26-weapons/${def.file}`)
      .then((d) => { _sourceData.set(name, d); })
      .catch(() => { _sourceLoading.delete(name); }));
  }
  return null;
}
export function weaponSourceReady(name) { return _sourceReady.has(name); }
