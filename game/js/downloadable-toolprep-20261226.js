// Downloadable route + tool-prep gate (2026-12-26). — Muse Cape
// Law: downloadable sources are never a named retail moveset and never a
// generic fallback for a named fighter; tool-only routes hold 0 bytes until
// a readable owned PC install exists; no keys, no pirated packs.
export function validateDownloadableToolprep(reg) {
  const errors = [];
  const dl = reg.downloadableSources || [];
  const routes = reg.toolRoutes || [];
  if (dl.length !== 3) errors.push(`downloadableSources=${dl.length} want 3 (KayKit banned-unused)`);
  if (routes.length !== 10) errors.push(`toolRoutes=${routes.length} want 10`);
  for (const s of dl) {
    if (s.retailLabel !== false) errors.push(`${s.id}: retailLabel must be false`);
    if (s.assignedNamedMoveset !== null) errors.push(`${s.id}: assignedNamedMoveset must be null`);
    if (s.genericFallbackForNamedFighter !== false) errors.push(`${s.id}: generic fallback banned`);
    if (!s.license || !s.sourceUrl) errors.push(`${s.id}: license/sourceUrl required`);
    for (const v of s.vendored || []) {
      if (!/^[0-9a-f]{64}$/.test(v.sha256 || '')) errors.push(`${s.id}: vendored sha256 malformed ${v.path}`);
      if (!(v.bytes > 0)) errors.push(`${s.id}: vendored bytes must be >0 ${v.path}`);
      if (!v.path.includes('downloadable-toolprep-20261226')) errors.push(`${s.id}: vendored path outside lane dir ${v.path}`);
    }
  }
  for (const s of dl) {
    if (/kaykit/i.test(s.id) || (s.vendored||[]).some((x)=>/kaykit/i.test(x.path)) || (s.fetchOnDemand||[]).some((x)=>/kaykit/i.test(x.name||''))) {
      errors.push(`${s.id}: KayKit banned-unused (owner quality ban 2026-12-26)`);
    }
  }
  const banned = (reg.bannedSources || []).find((s) => s.id === 'kaykit');
  if (!banned || banned.status !== 'banned-unused' || (banned.vendored||[]).length || (banned.fetchOnDemand||[]).length) {
    errors.push('kaykit must stay banned-unused with 0 vendored/fetch-on-demand');
  }
  const mixamo = dl.find((s) => s.id === 'mixamo-packed-only');
  if (!mixamo || mixamo.packedOnly !== true || mixamo.rawBytesHeld !== 0 || (mixamo.vendored || []).length !== 0) {
    errors.push('mixamo must be packed-only with 0 raw bytes held and nothing vendored');
  }
  const cmu = dl.find((s) => s.id === 'cmu-mocap');
  if (!cmu || cmu.license === 'CC0-1.0') errors.push('cmu must not be labelled CC0 (free-for-all-uses, no direct resale)');
  for (const r of routes) {
    if (r.bytesHeld !== 0) errors.push(`${r.id}: bytesHeld must be 0 while install is owed`);
    if (r.status !== 'tool-only-owned-pc') errors.push(`${r.id}: status must be tool-only-owned-pc`);
    if (!/owned PC install/.test(r.unlock || '')) errors.push(`${r.id}: unlock must name readable owned PC install`);
    if (r.keysRecorded !== false) errors.push(`${r.id}: keysRecorded must be false`);
    if (r.piratedPack !== false) errors.push(`${r.id}: piratedPack must be false`);
    if (!r.tools || r.tools.length === 0) errors.push(`${r.id}: at least one prepped tool required`);
    for (const t of r.tools || []) {
      if (!t.name || !t.version || !t.sourceUrl || !t.command || !t.inputs || !t.outputs) {
        errors.push(`${r.id}: tool manifest incomplete (${t.name || 'unnamed'})`);
      }
    }
  }
  // No recorded decryption/AES keys anywhere outside sha256 digests.
  const scrubbed = JSON.stringify(reg, (k, v) => (k === 'sha256' || k === 'pinnedCommit' ? '' : v));
  if (/0x[0-9a-fA-F]{32,}/.test(scrubbed)) errors.push('long hex key-like value recorded; keys are banned');
  if (/\bAES key\s*[:=]/i.test(scrubbed)) errors.push('AES key assignment recorded; keys are banned');
  return errors;
}
export default validateDownloadableToolprep;
