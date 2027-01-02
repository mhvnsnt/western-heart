/* Western Heart — UNIVERSAL Tekken 8 decoded/extracted transfer (Dec 31, 2026).
   Signed Muse Fringe.

   One pipeline for EVERY fighter and EVERY moveset row, not one-move pieces:
     WH fighter -> T8/T7/T6/TTT2/other-game base -> every row ->
     exact held clip | GENERIC-INTERIM labelled donor | named missing class,
     with frame properties (startup/active-derived/recovery, on block/hit/CH),
     tracking/homing, crush, juggle/wall/floor/balcony, reaction class and
     receiver pairing per row.

   Laws encoded here (owner Dec 30-31):
   - Pre-done first: frame/property data is the community wavu/tekkendocs
     table (data usable with credit), hash-pinned in the registry. No scratch
     decomp, no piracy, no AES keys, no credentials.
   - T8 clip bytes held = 0/7 classes. A `t8:` anim_ref is FRAME-ONLY and is
     NEVER counted as an exact clip. Exact = a held-bank clip ref
     (t3/t7/t7throw/ur/doa/vf/...).
   - Never invented clips. A missing/broken row may only borrow an existing
     exact clip from the SAME fighter, labelled GENERIC-INTERIM, and it never
     moves the exact count. Borrowing another fighter's clip as the attack
     is banned (wrong-move regression); with no same-fighter donor the row
     stays missing WITH a named reason.
   - Validation gate fails on any row that is unmapped without a reason,
     any generic row without a donor ref, and any exact row without a clip.
   Pure module: no THREE, no window, no fetch. Headless-testable. */

export const MISSING_CLASSES = Object.freeze({
  T8_CLIP_BYTES_NOT_HELD: 't8-clip-bytes-not-held', // frame row held, AnimSequence bytes 0, PC-copy door
  NO_EXACT_CLIP_JOIN: 'no-exact-clip-join', // held bank exists, input+damage join not proven
  NO_CLIP_BANK_HELD: 'no-clip-bank-held', // base bank not in repo at all
  INPUT_TABLE_NOT_HELD: 'input-table-not-held', // clip rows held, input/name table missing (Titan/Hollow)
  CANON_PLACEHOLDER: 'canon-placeholder-not-authored', // wh: signature ref, animation not authored
  STUB_SHARED_BANK: 'stub-shared-bank', // 11-move shared donor stub, primary not locked/wired
  PROPOSAL_NOT_LOCKED: 'proposal-base-not-owner-locked', // left-open-seven proposal rows
  NO_SAME_FIGHTER_DONOR: 'no-same-fighter-generic-donor',
});

const EXACT_PREFIXES = new Set([
  't3', 't7', 't7throw', 't7graph', 'ttt2', 't6', 'ur', 'doa', 'doa6', 'vf',
  'scvi', 'sf', 'sf6', 'sfv', 'sf4', 'kof', 'kofxv', 'mk', 'urban-reign', 'teardown', 'react',
]);

export function animPrefix(ref) {
  if (!ref || typeof ref !== 'string') return 'none';
  if (ref.startsWith('UNMAPPED')) return 'UNMAPPED';
  return ref.split(':')[0].toLowerCase();
}

/* Classify one existing moveset row BEFORE the universal fill.
   row: {key, input, anim_ref, move_class, ...}; fighter: {proxy, stub} */
export function classifyRow(row, fighter = {}) {
  const ref = row && row.anim_ref;
  const p = animPrefix(ref);
  if (row && row.clip_status === 'UNMAPPED') return { state: 'missing', reason: row.unmapped_reason || MISSING_CLASSES.NO_EXACT_CLIP_JOIN, clip: null };
  if (p === 'UNRESOLVED' || p === 'tbd') return { state: 'broken', reason: String(ref), clip: null };
  if (p === 't8') return { state: 'broken', reason: MISSING_CLASSES.T8_CLIP_BYTES_NOT_HELD, clip: null };
  if (p === 'wh') return { state: 'broken', reason: MISSING_CLASSES.CANON_PLACEHOLDER, clip: null };
  if (p === 'none' || p === 'UNMAPPED') {
    return { state: 'missing', reason: row && row.unmapped_reason ? 'named-in-source' : MISSING_CLASSES.NO_EXACT_CLIP_JOIN, clip: null };
  }
  if (EXACT_PREFIXES.has(p)) {
    if (fighter.stub || fighter.proxy) return { state: 'generic', reason: MISSING_CLASSES.STUB_SHARED_BANK, clip: ref };
    return { state: 'exact', reason: null, clip: ref };
  }
  return { state: 'missing', reason: 'unknown-anim-prefix:' + p, clip: null };
}

/* Reaction class from frame-data hit/CH suffixes + property tags.
   Suffixes (wavu): a airborne, d downed, c crouching, g can guard,
   s stagger, b back-turned, w wall crush, (n) tech frame. */
export function reactionClass(frame = {}) {
  const hit = String(frame.hit || '');
  const ch = String(frame.ch || '');
  const tags = new Set(frame.tags || []);
  const out = [];
  if (tags.has('trn')) out.push('tornado');
  if (tags.has('bbr')) out.push('balcony-break');
  if (tags.has('fbr')) out.push('floor-break');
  if (tags.has('wc') || /w\b/.test(hit)) out.push('wall-crush');
  if (tags.has('spk')) out.push('spike');
  if (/a\b|a\(/.test(hit) || /a\b/.test(ch)) out.push('launch-juggle');
  if (/d\b|d\(/.test(hit)) out.push('knockdown');
  if (/c\b/.test(hit)) out.push('crouch-stagger');
  if (/s\b/.test(hit)) out.push('stagger');
  if (/b\b/.test(hit)) out.push('back-turned');
  if (frame.throw) out.push('throw-paired');
  if (!out.length) out.push(frame.hitLevel && /t/.test(frame.hitLevel) ? 'throw-paired' : 'standing-hit');
  return out;
}

export function crushClass(tags = []) {
  const out = [];
  for (const t of tags) {
    if (t.startsWith('js')) out.push('low-crush:' + t.slice(2));
    if (t.startsWith('cs')) out.push('high-crush:' + t.slice(2));
    if (t.startsWith('fs')) out.push('floating:' + t.slice(2));
  }
  return out;
}

export function propertyFlags(tags = []) {
  const s = new Set(tags.map((t) => t.replace(/[0-9~:].*$/, '')));
  return {
    homing: s.has('hom'),
    heatEngager: s.has('he'),
    heatSmash: s.has('hs'),
    heatBurst: s.has('hb'),
    rageArt: s.has('ra'),
    powerCrush: s.has('pc'),
    reversalBreak: s.has('rbr'),
    tornado: s.has('trn'),
    balconyBreak: s.has('bbr'),
    floorBreak: s.has('fbr'),
    wallCrush: s.has('wc'),
    spike: s.has('spk'),
    chip: s.has('chp'),
  };
}

/* Receiver pairing per row: which receiver slots the defender plays.
   T7 12-slot record (block/front/back/left/right/counter + crouch twins)
   or T3 HitSelectReaction quadrants; throws are paired attacker+receiver
   with a break input. Air/down/wall never play a standing chain. */
export function receiverPairing(frame = {}) {
  const rc = reactionClass(frame);
  if (rc.includes('throw-paired')) {
    return { kind: 'throw-pair', attacker: 'throw-motion', receiver: 'throw-receiver-same-frame', break: frame.break || null, situations: ['front', 'back', 'left', 'right'] };
  }
  const situations = ['block', 'front', 'back', 'left', 'right', 'counter'];
  if (rc.includes('launch-juggle') || rc.includes('tornado')) situations.push('air-juggle');
  if (rc.includes('knockdown') || rc.includes('spike')) situations.push('down-ground');
  if (rc.includes('wall-crush') || rc.includes('balcony-break')) situations.push('wall-splat');
  if (rc.includes('floor-break')) situations.push('floor-break-fall');
  return { kind: 'hit-reaction', slots: situations, crouchTwins: true, order: 'guard>air>down>wall>counter>back>side>front' };
}

/* Universal fill: missing/broken rows borrow a same-fighter exact donor by
   move_class + terminal hit level, labelled GENERIC-INTERIM. Exact rows and
   already-generic rows are untouched. No donor -> stays missing, reason kept. */
const normInput = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');
const LEGACY_RANK = { t7: 0, ttt2: 1, t6: 2, t7throw: 3, t3: 4 };
/* Legacy exact join (Jan 2 2027, lane A): a missing/broken row whose OWN
   fighter already holds an exact legacy clip for the SAME input (stance
   prefix included in the input string) plays that exact legacy row, labelled
   LEGACY-EXACT-JOIN. This is not a T8 clip claim (T8 bytes stay 0/7) and
   never a generic donor: same fighter, same input, throw/non-throw class
   must agree, canon wh: placeholders are never overwritten. Newer legacy
   bank wins (t7 > ttt2 > t6 > t7throw > t3). */
export function legacyExactJoin(row, exactRows) {
  if (!row || animPrefix(row.anim_ref) === 'wh') return null;
  const wantInput = normInput(row.input);
  if (!wantInput) return null; // no input, no exact join (never join on empty)
  const wantThrow = row.move_class === 'throw' || !!row.isGrab;
  const cands = (exactRows || []).filter((d) =>
    normInput(d.row.input) === wantInput && LEGACY_RANK[animPrefix(d.clip)] != null &&
    ((d.row.move_class === 'throw' || !!d.row.isGrab) === wantThrow));
  if (!cands.length) return null;
  cands.sort((a, b) => (LEGACY_RANK[animPrefix(a.clip)] ?? 9) - (LEGACY_RANK[animPrefix(b.clip)] ?? 9));
  return cands[0];
}
export function fillFighterRows(rows, fighter = {}) {
  const classified = rows.map((r) => ({ row: r, ...classifyRow(r, fighter) }));
  const donors = classified.filter((c) => c.state === 'exact');
  const donorFor = (r) => {
    const term = String(r.hit_level || '').split(',').pop().trim().toLowerCase();
    return (
      donors.find((d) => d.row.move_class === r.move_class && String(d.row.hit_level || '').split(',').pop().trim().toLowerCase() === term) ||
      donors.find((d) => d.row.move_class === r.move_class) ||
      donors[0] ||
      null
    );
  };
  return classified.map((c) => {
    if (c.state === 'exact' || c.state === 'generic') return { ...c, after: c.state, donor: null };
    const legacy = legacyExactJoin(c.row, donors);
    if (legacy) return { ...c, after: 'exact', clip: legacy.clip, donor: null, donorKey: legacy.row.key, label: 'LEGACY-EXACT-JOIN' };
    const d = donorFor(c.row);
    if (!d) return { ...c, after: 'missing', donor: null, reason: c.reason || MISSING_CLASSES.NO_SAME_FIGHTER_DONOR };
    return { ...c, after: 'generic', donor: d.clip, donorKey: d.row.key, label: 'GENERIC-INTERIM' };
  });
}

export function countStates(filled) {
  const n = { total: filled.length, exact: 0, generic: 0, missing: 0, broken: 0 };
  for (const f of filled) n[f.after || f.state] += 1;
  return n;
}

/* Gate: fail loud on unmapped-without-reason, generic without donor,
   exact without clip, or a t8: ref counted exact. Returns error strings. */
export function validateTransfer(fighters) {
  const errors = [];
  for (const f of fighters) {
    if (!f.id || !f.base) errors.push(`fighter missing id/base: ${JSON.stringify(f.id)}`);
    for (const r of f.rows || []) {
      const where = `${f.id}:${r.key}`;
      if (r.after === 'exact' && !r.clip) errors.push(`${where} exact without clip`);
      if (r.after === 'exact' && animPrefix(r.clip) === 't8') errors.push(`${where} t8 frame-only counted exact`);
      if (r.after === 'generic' && !(r.donor || r.clip)) errors.push(`${where} generic without donor/clip`);
      if ((r.after === 'missing' || r.after === 'broken') && !r.reason) errors.push(`${where} unmapped without reason`);
      if (!r.receiver) errors.push(`${where} no receiver pairing`);
      if (!r.reaction || !r.reaction.length) errors.push(`${where} no reaction class`);
    }
  }
  return errors;
}
