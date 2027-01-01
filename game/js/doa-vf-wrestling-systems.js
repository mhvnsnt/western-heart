/* WESTERN HEART — DOA hold triangle + AKI grapple grammar + VF signature map.
   Pure module: no DOM/THREE/fetch/random. Clean-room system logic shaped by
   the documented DOA/AKI rules; numbers are WH tuning, marked as such.
   Data: game/data/doa-vf-wrestling-registry.json (tools/doa-vf-wrestling/
   map_held_banks.py, proven-field classification of held banks).
   No generic Jin/Steve fallback: unclassified/unmapped stays null. */
export const HOLD_CLASSES = Object.freeze(['high','mid-punch','mid-kick','low']);
export const HOLD_INPUT = Object.freeze({'8H':'high','4H':'mid-punch','6H':'mid-kick','2H':'low'});
/* Triangle: strike > throw > hold > strike. A hold beats a strike only when
   its class matches the strike's class; a throw beats any hold attempt;
   a strike beats a throw startup. Critical stun: defender may hold (not
   block/throw) until the stun threshold breaks. WH tuning windows. */
export const HOLD_TUNING = Object.freeze({activeFrames:18, whiffRecovery:30, criticalStunThreshold:3});
export function resolveHold({attackKind, attackClass=null, holdClass=null, inCriticalStun=false}={}) {
  if (!holdClass) return {result:'no-hold', beats:null};
  if (!HOLD_CLASSES.includes(holdClass)) return {result:'invalid-hold-class', beats:null};
  if (attackKind === 'throw') return {result:'throw-beats-hold', beats:'hold'};
  if (attackKind === 'strike') {
    if (!attackClass) return {result:'unclassified-strike', beats:null}; // never guess a class
    return attackClass === holdClass
      ? {result:'hold-success', beats:'strike', exitsCriticalStun:inCriticalStun}
      : {result:'hold-whiff-wrong-class', beats:null, recovery:HOLD_TUNING.whiffRecovery};
  }
  return {result:'hold-whiff', beats:null, recovery:HOLD_TUNING.whiffRecovery};
}
export function strikeBeatsThrowStartup() { return {result:'strike-beats-throw', beats:'throw'}; }
export function criticalStunStep(state={hits:0}, event) {
  const hits = event === 'stun-hit' ? state.hits + 1 : event === 'hold-success' || event === 'stun-end' ? 0 : state.hits;
  return {hits, inStun:hits > 0 && hits < HOLD_TUNING.criticalStunThreshold,
          thresholdBroken:hits >= HOLD_TUNING.criticalStunThreshold, canHold:hits > 0, canBlock:hits === 0};
}
/* AKI grammar: tap = weak grapple, hold = strong grapple, direction picks
   the slot; spirit gates reversals/finishers. Slot names match the held
   No Mercy bank's mk_slot_eligibility vocabulary. WH tuning thresholds. */
export const AKI_TUNING = Object.freeze({strongHoldFrames:12, reversalSpiritMin:0.25, finisherSpiritMin:0.8});
export function akiGrappleSlot({heldFrames=0, direction='neutral', behind=false, spirit=0}={}) {
  const strong = heldFrames >= AKI_TUNING.strongHoldFrames;
  const dir = ['up','down','left','right'].includes(direction) ? direction : 'neutral';
  if (spirit >= AKI_TUNING.finisherSpiritMin && strong)
    return {slot: behind ? 'backFinisherSlot' : 'frontFinisherSlot', tier:'special', direction:dir};
  const base = behind ? (strong ? 'backStrongGrappleSlot' : 'backWeakGrappleSlot')
                      : (strong ? 'frontStrongGrappleSlot' : 'frontWeakGrappleSlot');
  const idx = {neutral:1, up:2, down:3, left:4, right:5}[dir];
  return {slot:`${base}${idx}`, tier:strong ? 'strong' : 'weak', direction:dir};
}
export function akiReversal({spirit=0, defenderWeak=false}={}) {
  if (spirit < AKI_TUNING.reversalSpiritMin) return {canReverse:false, reason:'spirit-below-threshold'};
  return {canReverse:true, kind: defenderWeak ? 'weak-reversal' : 'strong-reversal'};
}
/* VF signature reference only — UR donor banks are the deeper base for
   El Toro/Pablo; Jeffry is already wired as Bannon. Null = no assignment. */
export const VF_SIGNATURE = Object.freeze({
  'bf-el-toro-de-oro':{source:'WOLF (VF)', rows:21},
  'bf-pablo':{source:'EL BLAZE (VF)', rows:28},
  'bannon':{source:'JEFFRY (VF)', rows:25},
});
export function vfSignature(fighterId) { return VF_SIGNATURE[fighterId] ?? null; }
