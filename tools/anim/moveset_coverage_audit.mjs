#!/usr/bin/env node
/* Per-fighter moveset coverage audit (2026-12-14). Node, no browser.
   Run: node tools/anim/moveset_coverage_audit.mjs [--json out.json] [--md out.md]

   Uses the game's OWN resolution code, not a copy of its tables (tools/audit_reactions.py copies them and
   goes stale):
   - moves: game/js/movesets.js getFighterMoveset / Fighter getRealMove, after the same lazy load a fight does
   - attacker clip: Fighter._attackClipPlan on the fighter's bound bank (Fighter bankIdFor + t3anims loadT3Clips)
   - receiver reaction: Fighter._pickReaction's rules: the move's t3row in the attacker bank's reaction rows (else
     common_rows), selectReactionSlot for a plain standing hit, and the slot baked in a reactions pack
     (reactionSlotBank, attacker's own bank as the defender = the worst case; a slot baked in the attacker's
     bank plays against every defender)
   - rig: the fighter's GLB skin joints through t3anims canonBoneName must cover RIG_REQUIRED (read from the
     GLB JSON chunk, names sanitized the way GLTFLoader does)
   Columns are counts over the fighter's move list. A move with no t3row gets the generic hit reaction. */
import { readFileSync, existsSync, openSync, readSync, closeSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
const THREE = await import('three');
const M = await import(join(ROOT, 'game/js/movesets.js'));
const T = await import(join(ROOT, 'game/js/t3anims.js'));
const F = await import(join(ROOT, 'game/js/fighter.js'));
const RS = await import(join(ROOT, 'game/js/t3-reaction-select.js'));
const A = await import(join(ROOT, 'game/js/assets.js'));
const { FULL_ROSTER } = await import(join(ROOT, 'game/js/roster-full.js'));

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const quiet = (fn) => async (...a) => { const l = console.log, w = console.warn; console.log = console.warn = () => {};
  try { return await fn(...a); } finally { console.log = l; console.warn = w; } };

const R = JSON.parse(readFileSync(join(ROOT, 'game/assets/anim/t3/reactions.json'), 'utf8'));
const RIG_REQUIRED = ['Hips', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand',
  'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'];
const sanitize = (n) => String(n).replace(/\s/g, '_').replace(/[\[\]\.:\/]/g, '');

function glbJoints(path) {
  const fd = openSync(path, 'r');
  try {
    const head = Buffer.alloc(20); readSync(fd, head, 0, 20, 0);
    if (head.readUInt32LE(0) !== 0x46546c67) return { err: head.toString('utf8', 0, 20).startsWith('version https://git-lfs') ? 'LFS pointer, model not in checkout' : 'not a GLB' };
    const len = head.readUInt32LE(12);
    const buf = Buffer.alloc(len); readSync(fd, buf, 0, len, 20);
    const g = JSON.parse(buf.toString('utf8'));
    const names = new Set();
    for (const s of g.skins || []) for (const j of s.joints || []) names.add(sanitize(g.nodes[j].name || ''));
    return { names: [...names] };
  } finally { closeSync(fd); }
}
function rigCheck(c) {
  const url = A.MODEL_URLS[c.model];
  if (!url) return { ok: null, note: `no MODEL_URLS entry for '${c.model}'` };
  const p = resolve(ROOT, 'game', url); // MODEL_URLS are page-relative (game/index.html)
  if (!existsSync(p)) return { ok: false, note: `model file missing: ${url}` };
  let j; try { j = glbJoints(p); } catch (e) { return { ok: false, note: `unreadable GLB: ${e.message}` }; }
  if (j.err) return { ok: null, note: j.err };
  if (!j.names.length) return { ok: false, note: 'no skin: static mesh' };
  const have = new Set(j.names.map(n => T.canonBoneName(n)).filter(Boolean));
  const miss = RIG_REQUIRED.filter(b => !have.has(b));
  return miss.length ? { ok: false, note: `bones unmapped: ${miss.join(' ')}` } : { ok: true, note: '' };
}

await quiet(M.loadFighterMovesets)();
// T7 hit-reaction pack (game/assets/anim/t7/hit-reactions): Fighter._pickReaction falls through to _pickT7Reaction
// for a move with no t3row, so a T7 move with a pack chain plays its own T7 reaction (counted as real, 2026-12-14).
const T7HR = await T.ensureT7HitReactions({ fetchJson: async (u) => JSON.parse(readFileSync(join(ROOT, 'game', u), 'utf8')) });
const IDS = FULL_ROSTER.map(c => c.id);
await quiet(M.ensureMovesets)(IDS);
const loadClips = quiet((b) => T.loadT3Clips(THREE, b));
const dirOf = (b) => { const base = b && T.T3_BANKS[b]; return base ? base.split('/').filter(Boolean).pop() : null; };

const rows = [];
for (const c of FULL_ROSTER) {
  const id = c.id;
  const ms = M.getFighterMoveset(id);
  const bank = F.bankIdFor(id, id);
  const r = { id, name: c.name || id, base: (ms && ms.tekken_base) || c.base || '', bank: bank || null,
    moves: 0, clipT7: 0, clipOwn: 0, clipBorrowed: 0, clipGeneric: 0, clipNone: 0, stepPlan: 0,
    reactPicked: 0, reactT7: 0, reactBakedOwn: 0, reactDefenderOnly: 0, reactGeneric: 0, reactMissing: 0,
    sources: [], rig: rigCheck(c) };
  if (!ms || !ms.moves) { r.note = 'no moveset loads'; rows.push(r); continue; }
  // Where the moves come from: each move's anim_ref game:character (t7:king, t3:bryan, ur:ur-char045, vf:jeffry),
  // most-used first, with its share of the move list. One entry = taken whole from one character; several = mixed.
  const src = {};
  for (const mv of Object.values(ms.moves)) {
    const a = String(mv.anim_ref || '');
    const k = a.includes(':') ? a.split(':').slice(0, 2).join(':').split('/')[0] : (a ? a.split('/')[0] : 'none');
    src[k] = (src[k] || 0) + 1;
  }
  const tot = Object.values(src).reduce((x, y) => x + y, 0) || 1;
  r.base = ms.tekken_base || r.base;
  r.sources = Object.entries(src).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${Math.round(100 * v / tot)}%`);
  const clips = bank ? await loadClips(bank) : null;
  // Real T7 per-move clips (t3anims T7_MOVES): a fight loads them at bind (ensureT7Moves) and _attackClipPlan plays
  // them ahead of every other tier. Without this load the audit undercounted every T7_MOVES fighter (Pond, Ryusan,
  // Pantera, ...) as generic (fixed 2026-12-14).
  r.t7pack = T.T7_MOVES[id] ? !!(await T.ensureT7Moves(id, THREE)) : null;
  const f = Object.create(F.Fighter.prototype);
  f.char = { id }; f._movesetId = id; f.t3actions = {}; f._t3 = bank ? { bank, clips } : null;
  const aDir = dirOf(bank);
  const bankRows = aDir && R.banks[aDir] ? R.banks[aDir].rows : null;
  for (const n of Object.keys(ms.slots || ms.moves)) {
    const mv = F.getRealMove(id, n);
    if (!mv) continue;
    r.moves++;
    let p = null; try { p = f._t3 ? f._attackClipPlan(mv, n) : null; } catch (e) { p = null; if (process.env.AUDIT_DEBUG === id) console.error(id, n, e); }
    if (!p) r.clipNone++;
    else if (p.kind === 'step-plan' && p.name === null) r.stepPlan++;
    else if (p.kind === 't7' || p.kind === 't7throw') r.clipT7++;
    else if (!p.name || !(clips && clips[p.name])) r.clipNone++;
    else if (p.kind === 'generic') r.clipGeneric++;
    else if (p.kind === 'own' || (p.name || '').startsWith('row:')) r.clipOwn++;
    else r.clipBorrowed++;
    const rk = mv.t3row;
    // T7 fall-through, as Fighter._pickReaction: no t3row, or one that resolves to no T3 row/slot.
    const t7react = () => {
      let mc = null; try { mc = T7HR && bank ? T.t7MoveClip(id, bank, mv.moveKey, null, mv.input) : null; } catch (e) { mc = null; }
      const ch = mc ? T.t7HitReactionChain(id, mc.name.slice(3), 'front') : null;
      if (ch && ch.length) { r.reactPicked++; r.reactT7++; r.reactBakedOwn++; } else r.reactGeneric++;
    };
    if (rk == null) { t7react(); continue; }
    const row = (bankRows && bankRows[rk]) || (R.common_rows && R.common_rows[rk]) || null;
    if (!row) { t7react(); continue; }
    const sel = RS.selectReactionSlot(R, row, { quadrant: 0 });
    if (!sel) { t7react(); continue; }
    r.reactPicked++;
    if (RS.reactionSlotBank(R, aDir, aDir, sel.slot)) r.reactBakedOwn++;
    else if (Object.keys(R.banks).some(d => RS.reactionSlotBank(R, d, null, sel.slot))) r.reactDefenderOnly++;
    else r.reactMissing++;
  }
  rows.push(r);
}

const verdict = (r) => {
  if (!r.moves) return 'NO MOVES';
  const bad = [];
  if (r.rig.ok === false) bad.push('rig');
  if (!r.bank) bad.push('no anim bank');
  if (r.clipNone + r.clipGeneric > 0) bad.push('attacker clips');
  if (r.reactMissing > 0 || r.reactGeneric > r.moves * 0.5) bad.push('reactions');
  return bad.length ? 'GAPS: ' + bad.join(', ') : 'complete';
};
for (const r of rows) r.verdict = verdict(r);
if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify({ generated: new Date().toISOString(), tool: 'tools/anim/moveset_coverage_audit.mjs', fighters: rows }, null, 1) + '\n');
const md = ['| Fighter | Base | Move sources | Moves | Real T7 clip | Own clip | Borrowed | Generic | None | Step plan | Real reaction | Generic reaction | Missing reaction | Bank | Rig | Verdict |',
  '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
for (const r of rows) md.push(`| ${r.id} | ${String(r.base).replace(/\|/g, '/').slice(0, 40)} | ${r.sources.join(', ')} | ${r.moves} | ${r.clipT7} | ${r.clipOwn} | ${r.clipBorrowed} | ${r.clipGeneric} | ${r.clipNone} | ${r.stepPlan} | ${r.reactPicked} | ${r.reactGeneric} | ${r.reactMissing} | ${r.bank || '-'} | ${r.rig.ok === true ? 'ok' : r.rig.ok === false ? 'BROKEN: ' + r.rig.note : '? ' + r.rig.note} | ${r.verdict} |`);
if (opt('--md')) writeFileSync(opt('--md'), md.join('\n') + '\n');
const tally = {}; for (const r of rows) { const k = r.verdict.startsWith('GAPS') ? 'gaps' : r.verdict; tally[k] = (tally[k] || 0) + 1; }
console.log(md.join('\n'));
console.log('\nSUMMARY', JSON.stringify(tally));
