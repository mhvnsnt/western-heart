import assert from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';
const js = readFileSync(new URL('../js/rin-arenas.js', import.meta.url), 'utf8');
const stages = readFileSync(new URL('../js/stages.js', import.meta.url), 'utf8');
// ground circles: exactly 2 calls (liminal + underwater), none elsewhere
assert.equal((js.match(/ring\(g, 8\.9/g) || []).length, 2, 'rin ground circles != 2');
assert.ok(!/TorusGeometry\(8\.9|TorusGeometry\(7\.6|TorusGeometry\(5\.5/.test(stages), 'stages ground circle remains');
// real PBR sets present
for (const n of ['coral','bark','planks','volcanic','marble','forest','rock','sand','burned','mosaic'])
  for (const m of ['diff','nor','rough'])
    assert.ok(existsSync(new URL(`../assets/stages/pbr/${n}-${m}.jpg`, import.meta.url)), `${n}-${m} missing`);
assert.ok(js.includes('displace(') && js.includes('InstancedMesh') || js.includes('scatter('));
assert.ok(!js.includes("['procedural'"), 'procedural census remains');
console.log('rin-arenas-v2 PASS circles=2 pbr=10sets');
