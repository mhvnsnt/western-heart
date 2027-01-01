/* ============================================================
   WESTERN HEART — Tekken 8 everything checklist (lane C, Dec 30)
   Signed: Muse Fringe.

   One registry so no Tekken 8 character/fight system is silently
   missing and the owner never has to name specifics. Machine
   twin: game/data/t8-systems-checklist.json (30 systems, each
   held/wired/proven/missing/route with exact denominators).
   Gate: test/t8-systems-checklist.test.mjs — a system row
   cannot drop, lose its denominator, or claim proof silently.

   This module also wires three held-but-unwired pure modules
   into the entry graph (game.js imports this file):
     t8-systems.js ............ T8 Heat/Tornado/chip/rage/stage
                                reference core (match Heat path
                                stays soulurge.js, owner rename)
     limb-collision.js ........ capsule self-collision solver
     character-systems-registry.js  per-character profile/gate
   Honest state: T8 content bytes 0/7 classes, frame 43/43
   (6,676 moves), fight complete 0/21, clean 20/84. Joint-limit
   numbers in repo are WH anatomical defaults, NOT T8 values.
   ============================================================ */
import { T8, newFighterT8, tornado, blockedChip, stageGimmick } from './t8-systems.js';
import { solveLimbCollision, discoverLimbChains, bodyCapsuleSpec } from './limb-collision.js';
import { characterProfile, buildRegistry, coverage, gateFrame } from './character-systems-registry.js';

export const REQUIRED_SYSTEM_IDS = Object.freeze([
  'skeleton-msl-prp', 'skin-weights', 'joint-limits', 'fingers-hands',
  'facial-lipsync', 'ik-fullbody', 'anim-clips-movesets',
  'targeting-tracking', 'hit-block-reactions', 'throws-grapples',
  'heat-soulurge', 'rage', 'tornado-chip-recoverable',
  'power-crush-parry-reversal', 'collision-body', 'collision-self-limb',
  'cloth-hair-jiggle-squeeze', 'ragdoll-physics', 'stage-break-gimmicks',
  'arenas', 'camera', 'hit-effects-niagara', 'sound-voice-announcer',
  'intro-vs-winpose', 'customization-slots', 'ai-cpu-ghost',
  'input-buffer-movelist', 'hud-menus-modes', 'replay-training-online',
  'extraction-toolchain',
]);

export const T8_CHECKLIST_SUMMARY = Object.freeze({
  schema: 'wh-t8-systems-checklist/1',
  date: '2026-12-30',
  signed: 'Muse Fringe',
  systems: REQUIRED_SYSTEM_IDS.length,
  frame: '43/43 characters, 6676 moves',
  contentBytes: '0/7 classes (meshes/clips/arenas/audio/PhysicsAsset/IK/Niagara)',
  predonePinned: '13/13 systems (PR #2257)',
  fightComplete: '0/21',
  rosterClean: '20/84',
  registry: 'game/data/t8-systems-checklist.json',
});

/* Held modules now reachable from the entry graph. Consumers
   (fighter pose step, damage routing) call these; until they
   do, the checklist rows name that integration as owed. */
export const WIRED_HELD_MODULES = Object.freeze({
  t8ReferenceCore: { T8, newFighterT8, tornado, blockedChip, stageGimmick },
  limbCollision: { solveLimbCollision, discoverLimbChains, bodyCapsuleSpec },
  characterSystems: { characterProfile, buildRegistry, coverage, gateFrame },
});

const ROW_FIELDS = ['id', 'category', 'name', 't8_exact_held', 'wh_held',
  'wired', 'proven', 'missing', 'route'];

/* Validate a parsed checklist registry. Returns error strings;
   empty array = gate green. Pure, deterministic, no I/O. */
export function validateChecklist(reg) {
  const errs = [];
  if (!reg || reg.schema !== 'wh-t8-systems-checklist/1') errs.push('schema');
  const systems = (reg && reg.systems) || [];
  const ids = systems.map((s) => s && s.id);
  for (const id of REQUIRED_SYSTEM_IDS) {
    if (!ids.includes(id)) errs.push('missing system row: ' + id);
  }
  if (new Set(ids).size !== ids.length) errs.push('duplicate system ids');
  for (const s of systems) {
    for (const f of ROW_FIELDS) {
      if (!s || typeof s[f] !== 'string' || !s[f].trim()) {
        errs.push('row ' + (s && s.id) + ' missing field ' + f);
      }
    }
    if (s && !/\d+\s*\/\s*\d+|\d/.test(s.t8_exact_held || '')) {
      errs.push('row ' + s.id + ' t8_exact_held has no denominator');
    }
  }
  const h = (reg && reg.headline_denominators) || {};
  if (!h.t8_content_bytes_classes || h.t8_content_bytes_classes.held !== 0
      || h.t8_content_bytes_classes.of !== 7) errs.push('bytes must stay honest 0/7 until extraction proof');
  if (!h.t8_frame_data || h.t8_frame_data.held !== 43 || h.t8_frame_data.moves !== 6676) {
    errs.push('frame denominator 43/43 6676');
  }
  if (!h.fight_list_complete || h.fight_list_complete.held !== 0
      || h.fight_list_complete.of !== 21) errs.push('fight list 0/21 until owner-eye proof');
  const jl = systems.find((s) => s && s.id === 'joint-limits');
  if (!jl || !/NOT T8/.test(jl.wh_held)) errs.push('joint limits must stay labelled WH defaults, NOT T8 values');
  return errs;
}
