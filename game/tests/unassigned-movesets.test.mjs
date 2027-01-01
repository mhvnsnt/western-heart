import assert from "node:assert";
import fs from "node:fs";

const d = JSON.parse(
  fs.readFileSync(
    new URL("../data/unassigned-movesets-20261226.json", import.meta.url),
    "utf8",
  ),
);

const noPrimary = d.western_heart.no_unique_primary_assigned;
assert.equal(noPrimary.length, 20);
assert.equal(new Set(noPrimary.map((f) => f.id)).size, 20);
assert.ok(noPrimary.some((f) => f.id === "bf-onyx"));
assert.equal(
  noPrimary.filter((f) => f.candidate_not_locked).length,
  4,
  "four VF candidates recorded, none locked",
);
assert.equal(d.western_heart.stub_11_move_kits, 23);
assert.equal(
  noPrimary.length +
    d.western_heart.assigned_but_stub_or_decision_owed.length,
  23,
  "20 no-primary + 3 assigned-but-stub = 23 stub kits",
);

const tekken = d.tekken_unassigned;
assert.equal(tekken.tekken7_held_banks_unassigned.length, 8);
assert.equal(tekken.tekken8_only_additions_frame_only.length, 4);
assert.equal(
  tekken.tekken7_held_banks_unassigned.length +
    tekken.tekken8_only_additions_frame_only.length,
  tekken.union_named_bases,
);
assert.equal(tekken.union_named_bases, 12);
assert.equal(tekken.tekken8_unassigned_in_frame_table.length, 9);
assert.equal(tekken.tekken8_clip_bytes_held, 0);

const doa = d.other_games_unassigned_pools.find(
  (p) => p.game === "Dead or Alive 6",
);
assert.equal(doa.unassigned_stance_banks.length, 30);
assert.equal(doa.stance_banks_held - 1, 30, "31 held minus Bass assigned");
assert.equal(doa.fight_moves_mapped, 0);

assert.equal(d.tool_only_routes_bytes_zero.length, 10);
assert.equal(d.ready_to_assign_now.full_held_tekken7_banks, 8);
assert.equal(d.ready_to_assign_now.complete_converted_pack_any_game, "0/18");
assert.ok(d.signature.includes("Muse Cape"));

console.log(
  `unassigned-movesets PASS noPrimary=${noPrimary.length} stub=${d.western_heart.stub_11_move_kits} tekkenUnion=${tekken.union_named_bases} t7Held=${tekken.tekken7_held_banks_unassigned.length} t8Only=${tekken.tekken8_only_additions_frame_only.length} doaStance=${doa.unassigned_stance_banks.length}`,
);
