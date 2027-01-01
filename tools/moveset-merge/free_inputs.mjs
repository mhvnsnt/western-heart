#!/usr/bin/env node
/* Which of a moveset's rows can no input reach? (2026-12-14, t7_fighter_wire.py --slot-free)
   The game resolves a press through movesets.js _prepare: the file's own `slots`, then fill-only passes (canonical
   spellings, legacy letters, input_slots alternates, ...). A row keyed 'u+3+4~t7.frv' is slotted by none of them, so
   it never fires unless `slots` names it. This loads the moveset exactly as the game does and prints, as JSON
   { input: key }, every requested row whose own input resolves to NOTHING today — only those inputs are free to slot,
   so slotting them changes no input that already fires a move.
   Usage: node tools/moveset-merge/free_inputs.mjs <fighter> <key> [<key> ...]   (keys from the moveset's "moves") */
import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
await import(join(ROOT, 'tools/anim/node_game_env.mjs'));
const M = await import(join(ROOT, 'game/js/movesets.js'));
const [id, ...keys] = process.argv.slice(2);
const d = JSON.parse(readFileSync(join(ROOT, 'game/assets/movesets', id + '.json'), 'utf8'));
try { M.setInputTables(JSON.parse(readFileSync(join(ROOT, 'game/assets/movesets/t3_input_tables.json'), 'utf8'))); } catch (e) { /* optional */ }
const log = console.log; console.log = () => {};
M.registerMoveset(id, d);
const out = {};
for (const k of keys) {
  const mv = d.moves[k];
  const inp = mv && typeof mv.input === 'string' ? mv.input : null;
  if (!inp || inp in out) continue;
  if (!M.resolveMove(id, inp, { noLoadout: true })) out[inp] = k;
}
console.log = log;
console.log(JSON.stringify(out));
