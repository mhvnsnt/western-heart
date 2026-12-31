/* Build game/data/t8-universal-transfer.json from the 84-fighter moveset
   census (main b785d4b7) + t8-frame-properties.json. Signed Muse Fringe. */
import { readFileSync, writeFileSync } from 'node:fs';
import { classifyRow, fillFighterRows, reactionClass, receiverPairing, propertyFlags, crushClass, MISSING_CLASSES } from './patch/game/js/t8-universal-transfer.js';

const root = new URL('.', import.meta.url).pathname;
const census = JSON.parse(readFileSync(root + 'input/moveset-census-84.json', 'utf8'));
const props = JSON.parse(readFileSync(root + 'patch/game/data/t8-frame-properties.json', 'utf8'));
const checklist = JSON.parse(readFileSync(root + 'input/game/data/characters-done-checklist-20261230.json', 'utf8'));

/* WH fighter -> T8 slug (only where the base is in the T8 43). Others keep
   their named T7/T6/TTT2/other-game base; no T8 frame join is invented. */
const T8_SLUG = {
  rin: 'jin', demonio: 'jin', tou: 'paul', gyou: 'paul', kai: 'eddy', kingtyrant: 'eddy', star: 'eddy',
  retsu: 'bryan', skull: 'bryan', pantera: 'king', phantom: 'yoshimitsu', diablo: 'heihachi',
  sakura: 'xiaoyu', zui: 'steve', 'okashii-gyoza': 'feng', kinpo: 'asuka', burger: 'bob',
  awapop: 'nina', scimitar: 'shaheen', purplerain: 'lee', torch: 'anna', yukihyo: 'armor-king',
  slice: 'dragunov', 'mariposa-monarch': 'zafina', pond: 'raven', tobi: 'hwoarang', megami: 'jun',
  menajerii: 'roger-jr', chordz: 'lars', gashadokuro: 'kuma', aotsuki: 'panda', silvertongue: 'lili',
  'bf-brutus': 'fahkumram', 'bf-cipher': 'leo', 'bf-edwin-kennedy': 'kazuya', 'bf-maime': 'lidia',
  'bf-triple-xxx': 'claudio', 'bf-stick-up': 'law',
};
/* Left-open-seven proposal bases (NOT owner-locked; rows counted separately). */
const PROPOSAL = { 'bf-echo': 'azucena', 'bf-stan-combs': 'victor', 'bf-static': 'reina', 'bf-wreck-patterson': 'clive' };
const STUB = new Set(['bf-cody', 'bf-echo', 'bf-finxsse', 'bf-hall-nighter', 'bf-jager', 'bf-master-sensei', 'bf-onyx', 'bf-stan-combs', 'bf-static', 'bf-tarzanian-devil', 'bf-wreck-patterson']);

const normInput = (s) => String(s || '').replace(/\s+/g, '').replace(/d\/f/g, 'df').replace(/d\/b/g, 'db').replace(/u\/f/g, 'uf').replace(/u\/b/g, 'ub');
function frameFor(slug, row) {
  if (!slug || !props.moves[slug]) return null;
  const table = props.moves[slug];
  const cands = [row.t8_input, row.input, row.key].filter(Boolean);
  for (const c of cands) {
    if (table[c]) return { command: c, ...table[c] };
    const n = normInput(c);
    for (const k of Object.keys(table)) if (normInput(k) === n) return { command: k, ...table[k] };
  }
  return null;
}

const fighters = [];
const totals = { before: { total: 0, exact: 0, generic: 0, missing: 0, broken: 0 }, after: { total: 0, exact: 0, generic: 0, missing: 0, broken: 0 } };
const picks12 = new Set(checklist.fighters.filter((f) => f.stages.rowsTotal != null).map((f) => f.id));
const pickTotals = { before: { total: 0, exact: 0, generic: 0, missing: 0, broken: 0 }, after: { total: 0, exact: 0, generic: 0, missing: 0, broken: 0 } };

for (const cf of checklist.fighters) {
  const id = cf.id;
  const c = census.fighters[id];
  if (!c) throw new Error('census missing ' + id);
  const slug = T8_SLUG[id] || null;
  const fighterMeta = { stub: STUB.has(id), proxy: !!c.proxy && STUB.has(id) };
  const filled = fillFighterRows(c.rows, fighterMeta);
  const before = { total: c.rows.length, exact: 0, generic: 0, missing: 0, broken: 0 };
  const after = { total: c.rows.length, exact: 0, generic: 0, missing: 0, broken: 0 };
  let frameJoined = 0;
  const rows = filled.map((f) => {
    before[f.state] += 1; after[f.after] += 1;
    const fr = frameFor(slug, f.row);
    if (fr) frameJoined += 1;
    const frame = fr || { hit: f.row.on_hit, ch: f.row.on_ch, hitLevel: f.row.hit_level, tags: [], throw: f.row.move_class === 'throw' };
    const out = {
      key: f.row.key, input: f.row.input, before: f.state, after: f.after,
      clip: f.clip || null, donor: f.donor || null, label: f.label || null,
      reason: f.after === 'exact' ? null : (f.reason || null),
      frameCommand: fr ? fr.command : null,
      startup: fr ? fr.startup : (f.row.startup_frames ?? null),
      activeDerived: fr ? fr.activeDerived : null,
      recovery: fr ? fr.recovery : null,
      block: fr ? fr.block : (f.row.on_block ?? null),
      hit: fr ? fr.hit : (f.row.on_hit ?? null),
      ch: fr ? fr.ch : (f.row.on_ch ?? null),
      hitLevel: fr ? fr.hitLevel : (f.row.hit_level ?? null),
      damage: fr ? fr.damage : (f.row.damage_raw ?? f.row.damage ?? null),
      tracking: fr ? fr.tracking : null,
      crush: fr ? crushClass(fr.tags) : (f.row.crush ? [String(f.row.crush)] : []),
      properties: fr ? Object.entries(propertyFlags(fr.tags)).filter(([,v])=>v).map(([k])=>k) : null,
      reaction: reactionClass(frame),
      receiver: (()=>{const r=receiverPairing(frame); return r.kind==='throw-pair' ? 'throw-pair:break='+(r.break||'?') : 'hit:'+r.slots.join('/');})(),
    };
    for (const k of Object.keys(out)) if (out[k] == null || (Array.isArray(out[k]) && !out[k].length)) delete out[k];
    return out;
  });
  for (const k of Object.keys(totals.before)) { totals.before[k] += before[k]; totals.after[k] += after[k]; }
  if (picks12.has(id)) for (const k of Object.keys(pickTotals.before)) { pickTotals.before[k] += before[k]; pickTotals.after[k] += after[k]; }
  fighters.push({
    id, display: c.display, base: c.tekken_base, t8Slug: slug, proposalT8Slug: PROPOSAL[id] || null,
    animBank: c.anim_bank, t7Code: c.t7_code, primaryMoveset: cf.primaryMoveset,
    sourceFile: `game/assets/movesets/${id}.json`, sourceSha256: c.sha256, sourceBytes: c.bytes,
    before, after, frameJoined, rows,
  });
}

/* Proposal rows for left-open T8 bases: full frame row set, missing with
   reason, counted SEPARATELY (assignments not owner-locked). */
const proposals = Object.entries(PROPOSAL).map(([id, slug]) => ({
  fighter: id, proposalBase: slug, locked: false,
  rows: Object.keys(props.moves[slug]).length,
  state: 'missing', reason: MISSING_CLASSES.PROPOSAL_NOT_LOCKED,
  note: 'Frame rows held; clip bytes 0; generic donor only after owner locks the base.',
}));

const doc = {
  schema: 'wh-t8-universal-transfer/1', date: '2026-12-31', signed: 'Muse Fringe',
  baseMain: census.base,
  law: 'Exact = held-bank clip only; t8: refs are frame-only (clip bytes 0/7) and never exact. GENERIC-INTERIM = same-fighter exact donor, labelled, never moves exact count. Missing rows always carry a named reason; gate fails otherwise.',
  totals, pickTotals12: pickTotals, proposals, fighters,
};
writeFileSync(root + 'patch/game/data/t8-universal-transfer.json', JSON.stringify(doc));
console.log('fighters', fighters.length, 'totals', JSON.stringify(totals), 'picks12', JSON.stringify(pickTotals));
for (const f of fighters) console.log(f.id, f.base, 't8=' + (f.t8Slug || '-'), 'before', JSON.stringify(f.before), 'after', JSON.stringify(f.after), 'frameJoined', f.frameJoined);
