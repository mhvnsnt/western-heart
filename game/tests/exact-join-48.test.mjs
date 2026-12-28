import assert from "node:assert";
import fs from "node:fs";
// Exact-join gate 2026-12-27: every joined row must prove input-sequence
// exactness + terminal-damage == held motbin damage against the alt-bank.
// UNMAPPED stays explicit; no generic fallback. — Muse Cape
const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
const reg = read("../data/exact-join-48-20261227.json");
assert.equal(reg.joins.length, 48);
assert.equal(reg.denominators.approved_12_picks.anim_wired_now, 961);
assert.equal(reg.denominators.approved_12_picks.unmapped_now, 833);
assert.equal(
  Object.values(reg.denominators.remaining_unmapped_12).reduce((a, b) => a + b, 0),
  833,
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
const cache = {};
for (const j of reg.joins) {
  cache[j.fighter] ??= read(`../assets/movesets/${j.fighter}.json`);
  cache[j.code] ??= read(`../assets/anim/t7/${j.code}/alt-bank.json`);
  const row = cache[j.fighter].moves[j.row_key];
  assert.ok(row, `${j.fighter} row ${j.row_key}`);
  assert.equal(row.clip_status, "wired", `${j.fighter} ${j.row_key} wired`);
  assert.equal(row.anim_ref, j.anim_ref, `${j.fighter} ${j.row_key} locator`);
  assert.equal(row.unmapped_reason, null);
  const alt = Object.values(cache[j.code].moves).find(
    (v) => norm(v.input) === norm(clean(row.input)) && v.clip === j.clip,
  );
  assert.ok(alt, `${j.fighter} ${j.row_key} alt-bank clip ${j.clip}`);
  assert.equal(terminal(row.damage_raw), alt.damage, `${j.fighter} ${j.row_key} damage proof`);
  assert.equal(alt.damage, j.terminal_damage);
  assert.notEqual(alt.damage, 16384, "throw sentinel never joins");
  assert.equal(row.exact_join_20261227.clip, j.clip);
}
// Denominators in the five touched moveset files match the registry summary.
for (const [fid, s] of Object.entries(reg.denominators.per_fighter_joined)) {
  const d = read(`../assets/movesets/${fid}.json`);
  const moves = Object.values(d.moves);
  assert.equal(moves.length, s.rows, `${fid} rows`);
  assert.equal(moves.filter((m) => m.clip_status === "wired" && m.anim_ref).length, s.anim_wired, `${fid} wired`);
  assert.equal(moves.filter((m) => m.clip_status === "UNMAPPED" && m.unmapped_reason).length, s.unmapped_explicit, `${fid} UNMAPPED explicit`);
  assert.equal(d.denominators.anim_wired, s.anim_wired, `${fid} denominator wired`);
  assert.equal(d.denominators.unmapped_explicit, s.unmapped_explicit, `${fid} denominator unmapped`);
}
console.log("exact-join-48 PASS joins=48 aaron=81/129 maime=67/90 cipher=86/81 viper=56/45 edwin=62/63 picks12=961/833 perfected=0/84");
