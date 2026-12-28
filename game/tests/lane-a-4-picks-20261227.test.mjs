import fs from 'node:fs';
// Lane A owner-approved 2026-12-27 picks gate. — Muse Cape
const reg = JSON.parse(fs.readFileSync(new URL('../data/lane-a-4-picks-20261227.json', import.meta.url)));
const idx = JSON.parse(fs.readFileSync(new URL('../assets/movesets/index.json', import.meta.url)));
const t3 = fs.readFileSync(new URL('../js/t3anims.js', import.meta.url), 'utf8');
const fighter = fs.readFileSync(new URL('../js/fighter.js', import.meta.url), 'utf8');
const roster = fs.readFileSync(new URL('../js/roster-full.js', import.meta.url), 'utf8');
const expect = {
  'bf-edwin-kennedy': { base: 'Kazuya Mishima', rows: 125, wired: 62, unmapped: 63, inputs: 125 },
  'bf-titan': { base: 'Jinpachi Mishima', rows: 322, wired: 304, unmapped: 18, inputs: 0 },
  'bf-brutus': { base: 'Fahkumram', rows: 137, wired: 51, unmapped: 86, inputs: 137 }, // nsc bank held on main; 51 exact joins 2026-12-27 (brutus-fahkumram-nsc gate)
  'bf-hollow': { base: 'Unknown', rows: 175, wired: 159, unmapped: 16, inputs: 0 },
};
const checks = [reg.status === 'owner-approved-wired', reg.fighters.length === 4];
for (const [fid, e] of Object.entries(expect)) {
  const d = JSON.parse(fs.readFileSync(new URL(`../assets/movesets/${fid}.json`, import.meta.url)));
  const moves = Object.values(d.moves);
  checks.push(
    d.tekken_base === e.base, d.proxy === false, moves.length === e.rows,
    moves.filter(m => m.clip_status === 'wired' && m.anim_ref).length === e.wired,
    moves.filter(m => m.clip_status === 'UNMAPPED' && !m.anim_ref && m.unmapped_reason).length === e.unmapped,
    moves.filter(m => m.input).length === e.inputs,
    Object.keys(d.signature_moves).length === 11,
    idx.fighters[fid].tekken_base === e.base, idx.fighters[fid].moves === e.rows,
    idx.fighters[fid].inputs === e.inputs,
    roster.includes(`id: '${fid}'`) && roster.includes(`base: '${e.base}'`),
  );
}
checks.push(
  t3.includes("'bf-edwin-kennedy': { bank: 'heihachi', dir: 'assets/anim/t7/kaz/' }"),
  t3.includes("kaz: { host: 'bf-edwin-kennedy', kind: 'primary'"),
  t3.includes("jinpachi:   'assets/anim/t3/jinpachi/'"),
  t3.includes("unknown:    'assets/anim/t3/unknown/'"),
  fighter.includes("'bf-titan': 'jinpachi', 'bf-hollow': 'unknown'"),
  // Brutus Fahkumram stance wired-own from held nsc bank (correction 2026-12-27)
  t3.includes("'bf-brutus': { bank: 'king', dir: 'assets/anim/t7/nsc/' }"),
  t3.includes("nsc: { host: 'bf-brutus', kind: 'primary'"),
);
if (checks.some(c => !c)) { console.error('lane-a-4-picks FAIL', checks); process.exit(1); }
console.log('lane-a-4-picks PASS edwin=125/62/63 titan=322/304/18 brutus=137/51/86 hollow=175/159/16 stance=edwin+titan+hollow+brutus-nsc');
