import fs from 'node:fs';
const reg = JSON.parse(fs.readFileSync(new URL('../data/lane-b-4picks-20261227.json', import.meta.url)));
const idx = JSON.parse(fs.readFileSync(new URL('../assets/movesets/index.json', import.meta.url)));
const t3 = fs.readFileSync(new URL('../js/t3anims.js', import.meta.url), 'utf8');
const fighter = fs.readFileSync(new URL('../js/fighter.js', import.meta.url), 'utf8');
const roster = fs.readFileSync(new URL('../js/roster-full.js', import.meta.url), 'utf8');
const expect = {
  'bf-aaron-ruben': { base: 'Craig Marduk', rows: 210, wired: 54, unmapped: 156 },
  'bf-maime': { base: 'Lidia Sobieska', rows: 157, wired: 61, unmapped: 96 },
  'bf-tyneshia': { base: 'Michelle Chang', rows: 102, wired: 0, unmapped: 102 },
  'bf-kobra': { base: 'Bruce Irvin', rows: 98, wired: 0, unmapped: 98 },
};
const checks = [reg.status === 'owner-approved', reg.perfected === '0/83', reg.signature.includes('Muse Cape')];
for (const [fid, e] of Object.entries(expect)) {
  const d = JSON.parse(fs.readFileSync(new URL(`../assets/movesets/${fid}.json`, import.meta.url)));
  const moves = Object.values(d.moves);
  checks.push(
    d.tekken_base === e.base, d.proxy === false, moves.length === e.rows,
    moves.filter(m => m.clip_status === 'wired' && m.anim_ref).length === e.wired,
    moves.filter(m => m.clip_status === 'UNMAPPED' && m.unmapped_reason).length === e.unmapped,
    e.wired + e.unmapped === e.rows,
    Object.keys(d.signature_moves).length === 11,
    idx.fighters[fid].tekken_base === e.base, idx.fighters[fid].moves === e.rows,
    roster.includes(`id: '${fid}'`) && roster.includes(`base: '${e.base}'`),
    reg.fighters[fid].denominators.rows === e.rows,
  );
}
checks.push(
  t3.includes("'bf-aaron-ruben': { bank: 'king', dir: 'assets/anim/t7/mar/' }"),
  t3.includes("'bf-maime': { bank: 'jin', dir: 'assets/anim/t7/nsd/' }"),
  t3.includes("mar: { host: 'bf-aaron-ruben', kind: 'primary'"),
  t3.includes("nsd: { host: 'bf-maime', kind: 'primary'"),
  t3.includes("michelle:   'assets/anim/t3/michelle/'"),
  t3.includes("bruce:      'assets/anim/t3/bruce/'"),
  fighter.includes("'bf-tyneshia': 'michelle', 'bf-kobra': 'bruce'"),
  reg.fighters['bf-kobra'].stance.status === 'UNMAPPED',
  reg.fighters['bf-tyneshia'].stance.status === 'wired-own',
);
if (checks.some(c => !c)) { console.error('lane-b-4picks FAIL', checks); process.exit(1); }
console.log('lane-b-4picks PASS aaron rows=210 wired=54 unmapped=156 stance=mar-80f maime rows=157 wired=61 unmapped=96 stance=nsd-100f tyneshia rows=102 wired=0 unmapped=102 stance=michelle-60f kobra rows=98 wired=0 unmapped=98 stance=UNMAPPED');
