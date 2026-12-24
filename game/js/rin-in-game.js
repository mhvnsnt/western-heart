// Rin in-game wiring — OWNER-LOCKED canonical approved combined
// (PR #2099) + locked aura (PR #2100). Approved base only; never
// regress arms/hands/mouth/gums/goo/aura. — Muse Cape
import { attachRinAura, RIN_APPROVED_BASE_SHA256 } from './rin-aura.js';

export const RIN_IN_GAME = Object.freeze({
  id: 'rin',
  selectable: true, // roster-full.js FULL_ROSTER entry, base Kunimitsu
  base: 'Kunimitsu', // owner lock 2026-12-23; not Jin, not Yoshimitsu
  moveset: 'rin',
  modelKey: 'rin-body',
  modelParts: 26,
  modelBytes: 218139932,
  modelPart00: '../roster/rin/source/rin-approved-combined.glb.part00',
  approvedBaseSha256: RIN_APPROVED_BASE_SHA256,
  stanceClip: 'kunimitsu_stance', // baked in approved GLB, T7 128f
  fingerClip: 'finger_curl',
  joints: 73,
  // Tekken 8 Kunimitsu hands/fingers denominator (owner 2026-12-23):
  // T8 frame rows held 167/167; T8 rig/skeleton/clip/hand bytes held
  // 0/167 — no readable owned T8 install / community decode held, so
  // no T8 hand rig is claimed. Hands/fingers run the held T7 Kunimitsu
  // rig (skeleton 21/21 bones) expanded to 15 finger joints/hand on
  // measured Tripo pivots (v14), preserved in the approved GLB.
  t8Kunimitsu: Object.freeze({
    frameRowsHeld: '167/167',
    rigClipHandBytesHeld: '0/167',
    t7SkeletonBones: '21/21',
    fingerJointsPerHand: 15,
  }),
});

// Call after the approved GLB instance loads (assets.js rin-body
// parts loader): attaches locked aura after-effect, body clean.
export function wireRinInGame(bodyMesh, { aura = true } = {}) {
  const auraRig = attachRinAura(bodyMesh, { enabled: aura });
  return { ...RIN_IN_GAME, aura: auraRig, update: t => auraRig.update(t) };
}
