// ooze-3d gate: volume math must hold; flat-sprite regression fails. — Muse Cape
import { anisotropicKernel, beerLambert, OOZE_3D, ooze3dCoverage } from '../game/js/ooze-3d.js';
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + ' ' + m); if (!c) fail++; };
// kernel: centre max, falls off, stretched along velocity (strand, not disc)
ok(anisotropicKernel([0,0,0],[0,-1,0]) > 0.99, 'kernel centre ~1');
ok(anisotropicKernel([0,-0.03,0],[0,-1,0]) > anisotropicKernel([0.03,0,0],[0,-1,0]),
   'kernel stretches along velocity (3D strand)');
// thickness: thin transmits more than thick (Beer-Lambert)
const thin = beerLambert(0.05), thick = beerLambert(1.0);
ok(thin[0] > thick[0] && thick[0] < 0.1, 'Beer-Lambert thin>thick, core black');
ok(OOZE_3D.roughness <= 0.1 && OOZE_3D.clearcoat === 1, 'wet clearcoat material');
ok(ooze3dCoverage().flatSprites === 'banned', 'flat sprites banned');
process.exit(fail ? 1 : 0);
