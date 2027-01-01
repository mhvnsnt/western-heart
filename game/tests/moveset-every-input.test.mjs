// moveset-every-input.test.mjs — every-input validator + generic-fallback gate (2026-12-25)
// Run: node game/tests/moveset-every-input.test.mjs
// Law: community-extracted first, no generic fallback, no handtool, UNMAPPED explicit.
// t8: anim_refs are frame-only (T8 clip bytes 0 held) and never count as wired clips.
import fs from 'node:fs';
const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url)));
const reg = read('../data/moveset-every-input-registry-20261225.json');
const fe = read('../assets/movesets/t7-feng-wei.json');
const gy = read('../assets/movesets/okashii-gyoza.json');
const idx = read('../assets/movesets/index.json');
const fail = m => { console.error('FAIL', m); process.exit(1); };
if (!reg.generic_fallback_banned) fail('generic fallback not banned');
const feWired = Object.values(fe.moves).filter(v => v.anim_ref).length;
if (Object.keys(fe.moves).length !== 166 || feWired !== 113) fail(`feng 166/${feWired} != 166/113`);
if (fe.unmapped_explicit.length !== 53) fail('feng unmapped != 53');
const joined = Object.values(fe.moves).filter(v => v.fill3_gyoza_join);
if (joined.length !== 53) fail('fill3 joins != 53');
for (const v of joined) {
  if (!/^t7:fen:rotsm_\d+$/.test(v.anim_ref)) fail('join anim_ref not rotsm clip: ' + v.anim_ref);
  if (v.anim_ref !== `t7:fen:rotsm_${v.fill3_gyoza_join.graph_clip}`) fail('join clip mismatch');
}
const gyRows = Object.keys(gy.moves).length;
const gyRes = Object.values(gy.moves).filter(v => v.anim_ref && !/^(UNRESOLVED|UNMAPPED)/.test(v.anim_ref)).length;
const gyNamed = Object.values(gy.moves).filter(v => v.name).length;
if (gyRows !== 166 || gyRes !== 105 || gy.unmapped_explicit.length !== 61) fail(`gyoza rows/res/unmapped ${gyRows}/${gyRes}/${gy.unmapped_explicit.length}`);
if (gyNamed < 161) fail('gyoza names regressed: ' + gyNamed);
if (idx.fighters['okashii-gyoza'].moves !== 166) fail('index gyoza moves != 166');
// every canon fighter in registry: rows accounted, unmapped explicit, t8 frame-only flagged
for (const [f, r] of Object.entries(reg.fighters)) {
  const sum = Object.values(r.anim_ref_prefixes).reduce((a, b) => a + b, 0);
  if (sum !== r.rows) fail(`${f} prefix sum ${sum} != rows ${r.rows}`);
  if (!Array.isArray(r.unmapped_explicit)) fail(f + ' unmapped not explicit');
}
for (const [f, r] of Object.entries(reg.source_banks)) {
  if (r.wired + r.unmapped_explicit.length !== r.rows) fail(f + ' source bank denominator');
}
if (reg.source_banks['t7-noctis'].unmapped_explicit.length !== 51) fail('kai/noctis unresolved != 51');
if (reg.source_banks['t7-geese'].unmapped_explicit.length !== 75) fail('tou/geese unresolved != 75');
console.log(`moveset-every-input PASS feng=113/166 gyoza=${gyRes}/166 named=${gyNamed} kai-unresolved=51 tou-unresolved=75 generic-banned=1`);
