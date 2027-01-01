/* Tou ring effects (owner locked 2026-12-23: Tou gets Geese, Gyou Paul sole).
 * Geese Reppuken -> ring shockwave from Tou's hollow torso; counters/parry
 * throws -> battle itself reading the opponent. Effect ids stamped per-move
 * in tou.json + mry pack; runtime preset table for FX layer. — Muse Cape */
export const TOU_RING_FX = {
  'ring-shockwave': { kind: 'ground-wave', trail: 'teal-ring', particles: 260, color: 0x2fd8c9 },
  'battle-counter': { kind: 'counter-flash', rim: 'fresnel', particles: 180, color: 0x9ff2e4 },
  'ring-throw': { kind: 'throw-arc', trail: 'bead-spiral', particles: 120, color: 0x54e0c8 },
  'battle-rage': { kind: 'aura-shell', rim: 'fresnel', particles: 900, color: 0x0e8e7a },
  'ring-impact': { kind: 'impact-ring', particles: 60, color: 0xbff7ec },
};
export function touFxForMove(move) {
  return (move?.effects || []).map((id) => ({ id, ...TOU_RING_FX[id] })).filter((f) => f.kind);
}
