import assert from "node:assert";
import fs from "node:fs";
// Brutus = Fahkumram (owner approved 2026-12-27). The Fahkumram T7 bank is
// held on main as code nsc; lane-A "no bank held / 0/137" was wrong. This
// gate re-proves all 51 exact joins (input + terminal damage) against the
// held nsc alt-bank. UNMAPPED stays explicit; no generic. — Muse Cape
const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
const reg = read("../data/brutus-fahkumram-nsc-20261227.json");
assert.equal(reg.joins.length, 51);
assert.equal(reg.denominators.approved_12_picks.anim_wired_now, 1012);
assert.equal(reg.denominators.approved_12_picks.unmapped_now, 782);
assert.equal(
  Object.values(reg.denominators.remaining_unmapped_12).reduce((a, b) => a + b, 0),
  782,
);
const norm = (s) => (s || "").replace(/[\s()]/g, "");
const clean = (s) =>
  s
    .trim()
    .replace(/\*+$/, "")
    .replace(/\s*\([A-Za-z][^)]*\)\s*$/, "")
    .replace(/,\s*[BD]\s*$/, "")
    .trim()
    .replace(/\*+$/, "");
const terminal = (raw) => {
  if (!raw) return null;
  const last = String(raw).split(",").pop().trim().replace(/\[.*?\]/g, "").trim().replace(/^\(|\)$/g, "");
  const m = last.match(/^(\d+)/);
  return m ? Number(m[1]) : null;
};
const brutus = read("../assets/movesets/bf-brutus.json");
const alt = read("../assets/anim/t7/nsc/alt-bank.json");
assert.equal(alt.host, "bf-brutus");
assert.equal(alt.kind, "primary");
assert.equal(brutus.tekken_base, "Fahkumram");
assert.equal(brutus.t7_code, "nsc");
assert.equal(brutus.stance_status, "wired-own");
for (const j of reg.joins) {
  const row = brutus.moves[j.row_key];
  assert.ok(row, `bf-brutus row ${j.row_key}`);
  assert.equal(row.clip_status, "wired", `${j.row_key} wired`);
  assert.equal(row.anim_ref, j.anim_ref, `${j.row_key} locator`);
  assert.equal(row.unmapped_reason, null);
  const a = Object.values(alt.moves).find(
    (v) => norm(v.input) === norm(clean(row.input)) && v.clip === j.clip,
  );
  assert.ok(a, `${j.row_key} alt-bank clip ${j.clip}`);
  assert.equal(terminal(row.damage_raw), a.damage, `${j.row_key} damage proof`);
  assert.equal(a.damage, j.terminal_damage);
  assert.notEqual(a.damage, 16384, "throw sentinel never joins");
  assert.equal(row.exact_join_20261227.clip, j.clip);
}
// Input-exact but damage-mismatch rows stay UNMAPPED (proof fails, no guess).
for (const m of reg.damage_mismatch_input_exact_stay_unmapped) {
  assert.equal(brutus.moves[m.row_key].clip_status, "UNMAPPED", `${m.row_key} stays UNMAPPED`);
  assert.ok(brutus.moves[m.row_key].unmapped_reason);
}
const moves = Object.values(brutus.moves);
assert.equal(moves.length, 137);
assert.equal(moves.filter((m) => m.clip_status === "wired" && m.anim_ref).length, 51);
assert.equal(moves.filter((m) => m.clip_status === "UNMAPPED" && !m.anim_ref && m.unmapped_reason).length, 86);
assert.equal(brutus.denominators.anim_wired, 51);
assert.equal(brutus.denominators.unmapped_explicit, 86);
const t3 = fs.readFileSync(new URL("../js/t3anims.js", import.meta.url), "utf8");
assert.ok(t3.includes("'bf-brutus': { bank: 'king', dir: 'assets/anim/t7/nsc/' }"), "stance wired");
assert.ok(t3.includes("nsc: { host: 'bf-brutus', kind: 'primary'"), "alt-bank host primary");
console.log("brutus-fahkumram-nsc PASS joins=51 brutus=51/86 picks12=1012/782 perfected=0/84");
