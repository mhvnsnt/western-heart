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

   SOURCE CLIPS, EXACT (registry PR #2247, 183 relevant rows):
   verified 13 rows / 3 motions (154/155 ROPE climb, 843 Drag to
   Table Lean/on Fire), file-known 56 rows / 20 MotionArea banks,
   unlinked 114 rows. Verified carry/setup/ladder-climb rows: 0/183.
   154/155 must NOT be slotted as ladder climb; 843 is dragging the
   opponent to a leaning table, not setting the table up. Those
   slots stay EMPTY below until the named banks are pulled/decoded
   (56 rows) or a readable owned PC copy resolves the 114 unlinked.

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
  pickup:            { source: { status: 'file-known-nearest', motion: 60455, name: 'HIAC - Pickup',
                                 bank: 'Animation/Acts/Basic/MotionArea_60375_60470.clips' },
                       interim: { clip: 'crouch', scrub: true, lean: 0.45 } },
  retrieve:          { source: { status: 'none-in-183', motion: null },
                       interim: { clip: 'crouchHold', scrub: false, lean: 0.55 } },
  'cage-retrieve':   { source: { status: 'none-in-183', motion: null },
                       interim: { clip: 'crouchHold', scrub: false, lean: 0.55 } },
  carry:             { source: { status: 'none-in-183', motion: null,
                                 nearest: '24096 Carry Reposition: Cradle to Ladder Bridge (Left), bank-named, not carry locomotion' },
                       interim: { clip: 'walkFwd', idleClip: 'stance', scrub: false, lean: 0.12 } },
  'setup-table':     { source: { status: 'file-known-nearest', motion: 28450, name: 'SETUP - Announce Table OMG',
                                 bank: 'Animation/Acts/Basic/MotionArea_28450_28470.clips' },
                       interim: { clip: 'grab', scrub: true, lean: 0.35 } },
  'lean-table':      { source: { status: 'verified-paired-not-setup', motion: 843, name: 'Drag to Table Lean',
                                 bank: 'Animation/Acts/Basic/MotionArea_00760_00975.clips',
                                 hashes: ['3ea676198867cbd7', '4632c95d34f92258', '91e807456d6d36eb'] },
                       interim: { clip: 'grab', scrub: true, lean: 0.30 } },
  'setup-ladder':    { source: { status: 'none-in-183', motion: null },
                       interim: { clip: 'grab', scrub: true, lean: 0.25 } },
  'climb-ladder':    { source: { status: 'none-in-183', motion: null,
                                 note: '154/155 are rope climb, never ladder climb' },
                       interim: { clip: 'stance', scrub: false, lean: 0.18 } },
  'climb-rope':      { source: { status: 'verified', motions: [154, 155],
                                 banks: ['Animation/Acts/Basic/MotionArea_00154_00155.clips',
                                         'Animation/Acts/Basic/MotionArea_00155_00158.clips'] },
                       interim: null },
  'drag-to-table':   { source: { status: 'verified', motion: 843,
                                 bank: 'Animation/Acts/Basic/MotionArea_00760_00975.clips' },
                       interim: null },
  'open-chair':      { source: { status: 'none-in-183', motion: null },
                       interim: { clip: 'crouch', scrub: true, lean: 0.40 } },
  pour:              { source: { status: 'none-in-183', motion: null },
                       interim: { clip: 'crouch', scrub: true, lean: 0.45 } },
  swing:             { source: { status: 'file-known', motions: [15030, 15032, 15038, 15085],
                                 note: 'chair/ladder/sledge strike rows bank-named; bytes not pulled' },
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
    return { kind: 'swing', prop: held.id, clip: 'light', scrub: k, lean: -0.10,
      handR: null, handL: null }; // prop already hand-parented; body swings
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
