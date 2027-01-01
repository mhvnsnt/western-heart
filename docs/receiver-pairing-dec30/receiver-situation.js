// Western Heart lane B (Dec 30) — receiver situation ordering, pure/headless.
// Fixes _pickT7Reaction ordering gaps found in audit: counter-hit was only
// reached from the front (side/back checks ran first), and airborne/down/
// wall situations had no route, dropping juggle/ground/wall receivers to the
// generic clip. Tekken priority: guard > throw > airborne/down > wall >
// counter > back > side > front; crouch twin first when crouching.
export function receiverSituation(o = {}) {
  if (o.guarded) return 'block';
  if (o.airborne) return 'air';
  if (o.down) return 'down';
  if (o.nearWall && o.wallSplat) return 'wall';
  if (o.counter) return 'counter';
  if (o.side === 'back') return 'back';
  if (o.side === 'left' || o.side === 'right') return o.side;
  return 'front';
}
export function receiverSlotTries(o = {}) {
  const s = receiverSituation(o), tries = [];
  if (o.crouch && !['air','down','wall'].includes(s)) tries.push('crouch_' + s);
  tries.push(s);
  // Record-defined fallbacks only: side/back/counter -> front (same victim
  // move in source record); air/down/wall -> launch/knockdown chain, never
  // a standing front reaction on a grounded/airborne body.
  if (['left','right','back','counter'].includes(s)) { if (o.crouch) tries.push('crouch'); tries.push('front'); }
  if (s === 'air') tries.push('launch');
  if (s === 'down' || s === 'wall') tries.push('knockdown');
  return [...new Set(tries)];
}
