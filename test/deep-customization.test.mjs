import assert from "node:assert";
import { CHARACTER_EDITOR, MOVESET_EDITOR, BANKS, slotCount,
  createProfile, assign, completeness, save, load } from "../game/js/deep-customization.js";

assert.ok(slotCount(CHARACTER_EDITOR) >= 50, "character editor deep slots");
assert.ok(slotCount(MOVESET_EDITOR) >= 35, "moveset editor deep slots");
assert.notEqual(CHARACTER_EDITOR.id, MOVESET_EDITOR.id, "two separate menus");
const p = createProfile("megami");
assign(p, "character", "hitEffect", { bank: "hitEffects", id: "ToonHit" });
assign(p, "character", "attire1", { bank: "tekken7", id: "megami-attire1" });
assign(p, "moveset", "jab", { bank: "tekken7", id: "jun-1" });
assign(p, "moveset", "blazinMove", { bank: "fightman", id: "nj_pppp" });
assert.throws(() => assign(p, "moveset", "jab", { bank: "tekken7", id: "x", procedural: true }));
assert.throws(() => assign(p, "moveset", "nope", { bank: "tekken7", id: "x" }));
assert.throws(() => assign(p, "character", "hairStyle", { bank: "invented", id: "x" }));
const c = completeness(p);
assert.ok(c.character > 0 && c.moveset > 0);
const mem = { v: null, setItem(k, v) { this.v = v; }, getItem() { return this.v; } };
save(mem, { megami: p });
assert.equal(load(mem).megami.moveset.jab.id, "jun-1");
assert.equal(BANKS.tekken8.clips, 0, "honest held 0");
console.log("deep-customization tests PASS", c);
