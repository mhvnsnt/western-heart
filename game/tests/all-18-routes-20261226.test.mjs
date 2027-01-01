import assert from "node:assert";
import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(new URL("../data/all-18-routes-20261226.json", import.meta.url), "utf8"));
assert.equal(d.schema, "wh-all-18-routes-execution-board/1");
assert.equal(d.routes.length, 18);
const by = (s) => d.routes.filter((r) => r.status === s).length;
assert.equal(by("held-partial"), 7);
assert.equal(by("downloadable"), 1);
assert.equal(by("tool-only-owned-pc"), 10);
assert.equal(d.denominators.dynamicClean, "19/83");
assert.equal(d.denominators.perfected, "0/83");
assert.equal(d.denominators.completeLegalConvertedPack, "0/18");
assert.equal(d.pipeline.length, 9);
const codes = new Set();
for (const r of d.routes) {
  for (const k of ["code","status","priority","whNeed","held","missing","nextAutomaticStage","nextAutomaticAction","blocker","ownerTap"])
    assert.ok(r[k], r.code + " missing " + k);
  assert.ok(!codes.has(r.code), "duplicate code " + r.code);
  codes.add(r.code);
  assert.ok(d.pipeline.some((p) => r.nextAutomaticStage === p || p.startsWith(r.nextAutomaticStage)), r.code + " stage not in pipeline");
  // owner tap only PC installs / verdicts
  assert.ok(["verdict", "pc-install+verdict"].includes(r.ownerTap), r.code + " bad ownerTap " + r.ownerTap);
  if (r.status === "tool-only-owned-pc") assert.equal(r.ownerTap, "pc-install+verdict", r.code);
  else assert.equal(r.ownerTap, "verdict", r.code);
}
assert.equal(d.companionRoute.ownerTap, "pc-install+verdict");
assert.ok(d.verifiedAgainst.openPrs.length >= 4);
console.log(`all-18-routes PASS routes=18 heldPartial=7 downloadable=1 toolOnly=10 dynamicClean=${d.denominators.dynamicClean} perfected=${d.denominators.perfected}`);
