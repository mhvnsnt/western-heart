/* Western Heart — T7 receiver situation ordering (Dec 30, 2026).
   Pure module: no THREE, no window, no fetch, so it is headless-testable
   in game/tests/receiver-situation.test.mjs.

   A T7 move record carries 12 receiver slots (t3anims.js T7_HR_SLOTS):
   block / front / back / left / right / counter, each with a crouch_
   twin. This module only ever returns those names (plus the pre-existing
   'crouch' fallback the old inline code already used).

   Order mirrors the decoded T3 HitSelectReaction precedence already
   wired in t3-reaction-select.js: guard, then air, then down, then
   counter, then direction. Wall-splat sits with air/down: the 12-slot
   record has no air, down, or wall slot, so those receivers get NO T7
   pick (empty list) and keep their existing air / knockdown /
   wallsplat state clip. A standing directional chain is never played
   on an airborne, grounded, or wall body, and no slot name is invented.
   Where a T3 row exists, _pickReaction's exact T3 air/down selection
   runs before this module is reached.

   Bug fixed vs the pre-Dec-30 inline order in fighter.js: direction
   (side/back) was tested before counter, so a counter-hit landing
   from the side or behind never selected the counter receiver slot.
   Side geometry itself is unchanged: |dz|>|dx| means the attacker is
   at a side (dz*facing>0 -> 'right', else 'left'), dx*facing<0 means
   behind ('back'), otherwise 'front'. dx/dz are attacker minus
   defender; facing is the defender's facing. */

export function t7ReceiverSituation(o = {}) {
  if (o.guarded) return 'block';
  if (o.airborne) return 'air';
  if (o.down) return 'down';
  if (o.wallSplat) return 'wall';
  if (o.counter) return 'counter';
  const dx = o.dx || 0;
  const dz = o.dz || 0;
  const f = o.facing || 1;
  if (Math.abs(dz) > Math.abs(dx)) return dz * f > 0 ? 'right' : 'left';
  if (dx * f < 0) return 'back';
  return 'front';
}

/* Ordered slots to try against t7HitReactionChain. Crouch twin first
   when crouching; side/back/counter fall back to front when they have
   no chain (the record often points them at the same victim move —
   pre-existing rule, unchanged). Block and front never fall back.
   Air/down/wall return []: UNMAPPED in the 12-slot record. */
export function t7ReceiverTries(o = {}) {
  const s = t7ReceiverSituation(o);
  if (s === 'air' || s === 'down' || s === 'wall') return [];
  const tries = [];
  if (o.crouch) tries.push('crouch_' + s);
  tries.push(s);
  if (s !== 'block' && s !== 'front') {
    if (o.crouch) tries.push('crouch');
    tries.push('front');
  }
  return [...new Set(tries)];
}
