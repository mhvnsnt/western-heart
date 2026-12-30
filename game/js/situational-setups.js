/* Western Heart — situational setups/calls registry (pure, Dec 30 2026).
   Owner: top-rope climb, weapons grab, taunt, springboard setups;
   multiple setups/calls per situation; NOTHING overrides anything
   else until owner says personally. Core Tekken play preserved:
   setups are additive context calls claimed only in their situation,
   directional Tekken moves always pass through.
   Signed Muse Fringe. */

export const OVERRIDE_LOCK = Object.freeze({
  overridesAllowed: false,
  unlock: 'owner-personally',
  note: 'No setup, call, system or agent may override another until owner says so personally.',
});

/* Animation source status is exact, never faked:
   verified-decoded = clip in repo; catalogued = motion ID known in
   held bank, not yet retargeted; bank-missing = general-purpose
   animbank not in hand (money word); interim-labelled = held-bank
   scrub+IK placeholder, never called source. */
export const SITUATIONAL_SETUPS = Object.freeze([
  { id:'top-rope-climb', situation:'near-corner-ropes', arena:['ring','cage','inferno'],
    input:'1+2 context at corner', calls:[
      { id:'climb-face-in', anim:{status:'verified-decoded',motion:154,clip:'rope_climb'} },
      { id:'climb-face-out', anim:{status:'verified-decoded',motion:155,clip:'rope_climb'} },
      { id:'climb-to-taunt', anim:{status:'bank-missing',bank:'climb.clips'} },
      { id:'climb-to-dive', anim:{status:'bank-missing',bank:'climb.clips'} },
    ]},
  { id:'top-rope-taunt', situation:'standing-top-rope', arena:['ring','cage','inferno'],
    input:'taunt input on top rope', calls:[
      { id:'taunt-crowd', anim:{status:'bank-missing',bank:'scripted.clips'}, effect:'heat-time+gray-recovery' },
      { id:'taunt-opponent', anim:{status:'bank-missing',bank:'scripted.clips'}, effect:'heat-time+gray-recovery' },
      { id:'taunt-weapon-raised', anim:{status:'bank-missing',bank:'scripted.clips'}, requires:'holding-weapon' },
    ]},
  { id:'springboard', situation:'apron-or-ropes-facing-in', arena:['ring','cage','inferno'],
    input:'f+3 / f+4 at ropes or apron', calls:[
      { id:'springboard-to-ladder-bridge', anim:{status:'catalogued',motion:15960} },
      { id:'springboard-strike', anim:{status:'bank-missing',bank:'climb.clips'} },
      { id:'springboard-grab', anim:{status:'bank-missing',bank:'climb.clips'} },
      { id:'springboard-to-weapon-grab', anim:{status:'bank-missing',bank:'scripted.clips'} },
    ]},
  { id:'weapons-grab', situation:'near-ground-or-stored-prop', arena:['stage-based'],
    input:'neutral 1+2 only; directional Tekken moves pass through', calls:[
      { id:'grab-ground', anim:{status:'bank-missing',bank:'scripted.clips'}, interim:'labelled' },
      { id:'retrieve-under-ring', anim:{status:'bank-missing',bank:'scripted.clips'}, interim:'labelled' },
      { id:'grab-from-cage-select', anim:{status:'bank-missing',bank:'scripted.clips'}, interim:'labelled' },
      { id:'grab-mid-air-catch', anim:{status:'bank-missing',bank:'scripted.clips'} },
    ]},
  { id:'weapon-setup', situation:'holding-setup-prop', arena:['stage-based'],
    input:'1+2 context', calls:[
      { id:'set-table', anim:{status:'bank-missing',bank:'scripted.clips'}, interim:'labelled' },
      { id:'lean-table-corner', anim:{status:'verified-decoded',motion:843,clip:'drag_to_table_lean',note:'drag only, never setup'} },
      { id:'set-ladder', anim:{status:'bank-missing',bank:'scripted.clips'}, interim:'labelled' },
      { id:'open-chair', anim:{status:'bank-missing',bank:'scripted.clips'}, interim:'labelled' },
      { id:'pour-thumbtacks', anim:{status:'bank-missing',bank:'scripted.clips'}, interim:'labelled' },
    ]},
  { id:'ladder-top', situation:'standing-ladder-top', arena:['stage-based'],
    input:'limb buttons / taunt / f+3 f+4 dive', calls:[
      { id:'ladder-top-taunt', anim:{status:'bank-missing',bank:'climb.clips'} },
      { id:'ladder-top-strike', anim:{status:'catalogued',motion:15032,note:'ladder strike not decoded'} },
      { id:'ladder-top-grapple', anim:{status:'bank-missing',bank:'climb.clips'} },
      { id:'ladder-top-dive', anim:{status:'bank-missing',bank:'climb.clips'} },
    ]},
  { id:'ground-taunt', situation:'neutral-standing', arena:['any'],
    input:'taunt input, vulnerable, interruptible', calls:[
      { id:'taunt-signature', anim:{status:'bank-missing',bank:'scripted.clips'}, effect:'heat-time+gray-recovery' },
      { id:'taunt-weapon', anim:{status:'bank-missing',bank:'scripted.clips'}, requires:'holding-weapon' },
      { id:'taunt-downed-opponent', anim:{status:'bank-missing',bank:'scripted.clips'} },
    ]},
]);

export function setupsFor({ arenaKind = 'tekken', situation = null } = {}) {
  return SITUATIONAL_SETUPS.filter(s =>
    (s.arena.includes('any') || s.arena.includes('stage-based') || s.arena.includes(arenaKind)) &&
    (!situation || s.situation === situation));
}

export function claimSetup({ setupId, callId, ownerOverride = false } = {}) {
  const setup = SITUATIONAL_SETUPS.find(s => s.id === setupId);
  if (!setup) return { claimed:false, reason:'unknown-setup' };
  const call = setup.calls.find(c => c.id === callId);
  if (!call) return { claimed:false, reason:'unknown-call' };
  /* Additive only: a setup claim never overrides core Tekken input,
     another setup, or an existing system. Override path exists in
     shape only and stays locked until owner says personally. */
  if (ownerOverride && !OVERRIDE_LOCK.overridesAllowed)
    return { claimed:false, reason:'override-locked-owner-personally' };
  return { claimed:true, setup:setup.id, call:call.id, anim:call.anim,
           overrides:null, coreTekkenPreserved:true };
}

export function setupCounts() {
  const calls = SITUATIONAL_SETUPS.flatMap(s => s.calls);
  const by = st => calls.filter(c => c.anim.status === st).length;
  return { setups:SITUATIONAL_SETUPS.length, calls:calls.length,
    verifiedDecoded:by('verified-decoded'), catalogued:by('catalogued'),
    bankMissing:by('bank-missing') };
}
