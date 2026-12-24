// Rin cutscene look variant. Default = locked model animated; static splat
// is an owner-selectable OPTIONAL variant only, never default. — Muse Cape
export const RIN_CUTSCENE_VARIANTS = {
  lockedAnimated: { id: 'locked-animated', default: true, model: 'rin-approved-combined', clips: ['kunimitsu_stance', 'creepy_smile'], tPose: false },
  staticSplat: { id: 'static-splat-optional', default: false, optional: true, label: 'Static point-splat (optional variant)' },
};
export function rinCutsceneVariant(id) {
  return Object.values(RIN_CUTSCENE_VARIANTS).find(v => v.id === id)
    || RIN_CUTSCENE_VARIANTS.lockedAnimated;
}
