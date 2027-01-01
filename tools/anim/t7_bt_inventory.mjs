#!/usr/bin/env node
// t7_bt_inventory.mjs (2026-12-09): King T7 BACK-TURNED command list straight from the imported motbin graph, with the
// game's own interpreter (game/js/t7graph.js makeEvalCond). The neutral stance's cancel rows are evaluated in list order
// (first true row wins per input, as the exe walks the cancel list) in a back-turned state: relHeading16 = 0x8000
// (requirements 72 'backturned' and 81 true), the same match-start context as t7_graph_commands.mjs (charId 2).
// Rows with a requirement the runtime cannot decide are reported, never guessed. Per resolved move: motbin move,
// anim, bank/clip, damage, first active frame, hit level, and the opponent reactions from graph.reactions.json.
// usage: node tools/anim/t7_bt_inventory.mjs game/assets/anim/t7/king [--out file]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const HERE = fileURLToPath(new URL('.', import.meta.url));
const G = await import(pathToFileURL(join(HERE, '../../game/js/t7graph.js')).href);
const dir = process.argv[2];
const oi = process.argv.indexOf('--out'); const out = oi > 0 ? process.argv[oi + 1] : null;
const g = JSON.parse(readFileSync(join(dir, 'graph.json'), 'utf8'));
const NAMES = Object.entries(G.DIR_BITS);
const dirs = (m) => (m ? NAMES.filter(([, b]) => m & b).map(([n]) => n).join('|') : '*');
const btns = (m) => [1, 2, 4, 8, 16].filter((b) => m & b).map((b) => (b === 16 ? 'RA' : String(Math.log2(b) + 1))).join('+');
const STATE = { dead: false, charId: 2, controller: 0, playerVars: { [0x938]: 0, [0x964]: 0 }, playerFlags: new Array(100).fill(0), relHeading16: 0x8000 };
const ev = G.makeEvalCond(STATE);
const F = G.F;
const neutral = g.moves.find((m) => m.name === (g.stance_name || 'Kg_sKAM00_')) || g.moves.find((m) => m.name === 'Kg_sKAM00_');
const reqList = (i) => g.requirements[String(i)] || [];
const decide = (i) => { let unk = []; for (const [c, p] of reqList(i)) { const v = ev(c, p); if (v === false) return { v: false }; if (v == null) unk.push([c, p]); } return unk.length ? { v: null, unk } : { v: true }; };
const seen = new Map(); const report = [];
for (const r of neutral.cancels) {
  const cmd = r[F.cmd]; if (cmd === G.GROUP_END || cmd === G.AUTO) continue;
  if (cmd >= G.SEQ0 && cmd <= G.SEQ_MAX) continue;
  const rq = reqList(r[F.req]); const cs = rq.map((x) => x[0]);
  if (!cs.includes(72) && !cs.includes(81)) continue; // back-turned rows only
  const b = btns(r[F.buttons]); if (!b) continue; // turn / step rows (no button)
  const notation = 'BT.' + (r[F.dir] ? dirs(r[F.dir]) + '+' : '') + b;
  const d = decide(r[F.req]); const to = g.moves[r[F.to]];
  const row = { notation, row: r[F.group_row], req: rq, decided: d.v, unknown: d.unk || null, to: to ? to.name : r[F.to] };
  report.push(row);
  if (d.v !== true || seen.has(notation)) continue;
  seen.set(notation, { notation, dir_mask: r[F.dir], buttons: b, motbin_move: to.name, motbin_id: to.id, anim: to.anim, bank: to.bank, clip: to.clip,
    damage: to.damage, first_active: to.first_active, last_active: to.last_active, hitlevel: '0x' + (to.hitlevel >>> 0).toString(16), row: r[F.group_row], req: rq });
}
let reac = null; try { reac = JSON.parse(readFileSync(join(dir, 'graph.reactions.json'), 'utf8')); } catch (e) { /* optional */ }
const moves = [...seen.values()];
if (reac && reac.moves) for (const m of moves) { const x = reac.moves[m.motbin_move] || reac.moves[String(m.motbin_id)]; if (x) m.reactions = x; }
const res = { format: 'wh-t7-bt-inventory/1', generated_by: 'tools/anim/t7_bt_inventory.mjs', state: { relHeading16: 0x8000, charId: 2 }, neutral: neutral.name, moves, rows: report };
if (out) writeFileSync(out, JSON.stringify(res, null, 1));
for (const m of moves) console.log(m.notation.padEnd(22), m.motbin_move.padEnd(14), String(m.damage).padStart(6), 'fa', m.first_active, m.hitlevel, m.anim, m.bank + '_' + m.clip);
const und = report.filter((r) => r.decided == null); if (und.length) console.log('undecided rows', und.length, JSON.stringify(und.slice(0, 6)));
