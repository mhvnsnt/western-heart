// Rin head-attach gate: FACS morph fields must be exactly 0 on side/ear/
// top/back head (compact support), lips/corners still move. — Muse Cape
import { readFileSync, existsSync } from 'node:fs';
const auditPath = new URL('../../docs/rin-head-attach-audit-v17.json', import.meta.url);
if (!existsSync(auditPath)) { console.log('SKIP audit json not in repo tree'); process.exit(0); }
const a = JSON.parse(readFileSync(auditPath, 'utf8'));
for (const [region, r] of Object.entries(a.regions)) {
  if (r.maxDisp !== 0) throw new Error(`${region} morph disp ${r.maxDisp} != 0 (head disconnect)`);
}
if (!(a.lipCornerTravel > 0.005)) throw new Error('lips/corners no longer travel');
console.log('PASS rin head-attach v17', a.regions, 'cornerTravel', a.lipCornerTravel);
