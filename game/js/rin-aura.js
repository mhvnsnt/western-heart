// Rin locked aura wiring — after-effect on OWNER-APPROVED
// rin-approved-combined base only (PR #2099). Body clean underneath;
// toggling aura never touches the approved model/rig/mouth/gums.
// — Muse Cape
import { makeAura } from './aura-shell.js';

export const RIN_APPROVED_BASE_SHA256 =
  '7c463ee8d7ff1c526ca385912f2d59b70b6382afcec9a310de915a4c1616b47b';

// bodyMesh: Rin's skinned body mesh from rin-approved-combined.glb.
// Returns { group, update(t), setEnabled(on) }.
export function attachRinAura(bodyMesh, { enabled = true } = {}) {
  const group = makeAura(bodyMesh); // locked black core / violet rim params
  group.visible = !!enabled;
  if (bodyMesh.parent) bodyMesh.parent.add(group);
  return {
    group,
    update: t => group.userData.update(t),
    setEnabled: on => group.userData.setEnabled(on),
  };
}
