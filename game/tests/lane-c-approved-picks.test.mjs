import assert from "node:assert";
import fs from "node:fs";
const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
const reg = read("../data/lane-c-approved-picks-20261227.json");
const idx = read("../assets/movesets/index.json");
const t3 = fs.readFileSync(new URL("../js/t3anims.js", import.meta.url), "utf8");
const roster = fs.readFileSync(new URL("../js/roster-full.js", import.meta.url), "utf8");
const fighter = fs.readFileSync(new URL("../js/fighter.js", import.meta.url), "utf8");
const altReg = read("../assets/anim/t7/ALT-BANKS-REGISTRY.json");
assert.equal(reg.status, "owner-approved-wired");
assert.ok(reg.signature.includes("Muse Cape"));
for (const f of reg.fighters) {
  const ms = read(`../assets/movesets/${f.fighter}.json`);
  const moves = Object.values(ms.moves);
  assert.equal(ms.tekken_base, f.base, `${f.fighter} base`);
  assert.equal(ms.proxy, false, `${f.fighter} proxy off`);
  assert.equal(moves.length, f.rows, `${f.fighter} rows`);
  assert.equal(moves.filter((m) => m.anim_ref).length, f.animWired, `${f.fighter} wired`);
  assert.equal(moves.filter((m) => m.clip_status === "UNMAPPED").length, f.unmappedExplicit, `${f.fighter} unmapped`);
  assert.equal(f.animWired + f.unmappedExplicit, f.rows, `${f.fighter} denominator`);
  for (const m of moves) {
    if (m.clip_status === "UNMAPPED") { assert.equal(m.anim_ref, null); assert.ok(m.unmapped_reason); }
    else assert.ok(m.anim_ref, `${f.fighter} wired row has locator`);
  }
  assert.equal(Object.keys(ms.signature_moves).length, 11, `${f.fighter} signature stub kept`);
  assert.equal(ms.strings.length, f.strings, `${f.fighter} strings`);
  assert.equal(idx.fighters[f.fighter].tekken_base, f.base, `${f.fighter} index base`);
  assert.equal(idx.fighters[f.fighter].moves, f.rows, `${f.fighter} index rows`);
  assert.ok(roster.includes(`id: '${f.fighter}'`) && roster.includes(`base: '${f.base}'`), `${f.fighter} roster base`);
  if (f.altBank) {
    assert.equal(altReg.banks[f.code].host, f.fighter, `${f.code} registry host`);
    assert.equal(altReg.banks[f.code].kind, "primary", `${f.code} primary`);
    const wire = read(`../assets/anim/t7/${f.code}/alt-bank.json`);
    assert.equal(wire.host, f.fighter, `${f.code} wire host`);
    assert.equal(Object.keys(wire.moves).length, f.altBank.moves, `${f.code} alt moves`);
    assert.ok(t3.includes(`${f.code}: { host: '${f.fighter}', kind: 'primary'`), `${f.code} loader host`);
    assert.ok(t3.includes(`'${f.fighter}': { bank:`), `${f.fighter} T7 stance wired`);
  }
}
assert.ok(fighter.includes("'bf-stick-up': 'forestlaw'"), "stick-up own forestlaw bank");
assert.ok(!t3.includes("kzm: { host: 'megami'"), "kazumi alternate on megami retired");
console.log("lane-c-approved-picks PASS cipher=167/79/88 stick-up=102/102/0 viper=101/55/46 triple-xxx=98/44/54 stances=own");
