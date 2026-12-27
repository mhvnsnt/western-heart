import assert from "node:assert";
import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(new URL("../data/left-open-seven-20261227.json", import.meta.url), "utf8"));
assert.equal(d.need_count, 7);
assert.equal(d.fighters.length, 7);
const names = d.fighters.map(f => f.fighter);
assert.deepEqual([...names].sort(), ["Cody","Echo","Hall Nighter","Jager","Stan Combs","Static","Wreck Patterson"].sort());
const primaries = d.fighters.map(f => f.primary);
assert.equal(new Set(primaries).size, 7, "7 distinct primaries, no sharing");
assert.equal(d.denominators.t8_frame_rows_held, 543);
assert.equal(d.denominators.t8_clip_bytes_held, 0, "T8 clips honestly 0");
assert.equal(d.denominators.doa6_fight_moves_mapped, 0, "DOA fight mapping honestly 0");
assert.equal(d.denominators.vf_clip_bytes_held, 0);
for (const f of d.fighters) { assert.ok(f.route.length > 20); assert.ok(f.held.length > 10); }
assert.ok(d.status.includes("not locked"));
assert.ok(d.signature.includes("Muse Cape"));
console.log("left-open-seven PASS fighters=7 distinctPrimaries=7 t8FrameRows=543 clipBytes=0 locked=false");
