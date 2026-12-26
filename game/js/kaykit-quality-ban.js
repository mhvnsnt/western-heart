// KayKit quality ban gate (owner, 2026-12-26). — Muse Cape
// Low-quality square cheap Minecraft-looking KayKit models/characters are
// banned-unused. A future piece only enters if it is not like that AND has
// an owner eye verdict recorded in the ban registry exception list.
export function validateKaykitBan(reg, downloadable, otherGames) {
  const errors = [];
  if (!reg || reg.status !== 'banned-unused') errors.push('kaykit ban registry must be banned-unused');
  const exceptions = reg?.exceptionGate?.approvedExceptions || [];
  for (const ex of exceptions) {
    if (!ex.ownerVerdict || !ex.sha256 || !ex.proof) {
      errors.push('kaykit exception needs ownerVerdict + sha256 + proof');
    }
  }
  if (exceptions.length === 0) {
    for (const s of downloadable?.downloadableSources || []) {
      if (/kaykit/i.test(JSON.stringify(s))) errors.push(`downloadable source ${s.id} references banned KayKit`);
    }
    for (const r of otherGames?.routes || []) {
      if (/kaykit/i.test(r.game || '') && !/banned-unused/.test(r.game)) {
        errors.push(`route ${r.id} lists KayKit as a source`);
      }
    }
  }
  return errors;
}
export default validateKaykitBan;
