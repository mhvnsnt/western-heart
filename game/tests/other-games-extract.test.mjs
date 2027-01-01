import assert from "node:assert";
import fs from "node:fs";
const d=JSON.parse(fs.readFileSync(new URL("../data/other-games-extract-denominator.json",import.meta.url),"utf8"));
assert.equal(d.totalRoutes,18);
assert.equal(d.heldPartial+d.downloadable+d.toolOnlyOwnedPc,18);
assert.equal(d.heldPartial,7); assert.equal(d.downloadable,1); assert.equal(d.toolOnlyOwnedPc,10);
assert.equal(d.completeLegalConvertedPack,0);
for(const r of d.routes){ for(const k of ["id","game","status","priority","whNeed","held","missing","extractor","unlock"]) assert.ok(r[k],r.id+" missing "+k); }
assert.ok(d.routes.find(r=>r.id==="sf6").whNeed.includes("Blanka"));
assert.ok(d.routes.find(r=>r.id==="sparking-zero").held.includes("0/9"));
console.log(`other-games-extract PASS routes=${d.totalRoutes} heldPartial=${d.heldPartial} downloadable=${d.downloadable} toolOnly=${d.toolOnlyOwnedPc} completePack=${d.completeLegalConvertedPack}`);
