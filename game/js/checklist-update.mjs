// Characters-done checklist auto-update — Western Heart
// Recounts every stage from the actual registries on main. Never hand-edit
// the generated numbers: change the source registry, run this, commit both.
//
// Sources (all read, none executed):
//   clean/failed   game/data/roster-regate-actual-*.json   (newest by name)
//   assigned       game/assets/movesets/index.json minus game/data/left-open-seven-20261227.json
//   12-pick rows   game/data/lane-{a,b,c}-*picks*.json + brutus correction override
//   proof / eye    game/data/characters-proof-eye-registry.json (default false)
// Outputs:
//   game/data/characters-done-checklist-20261230.json
//   game/data/board/board-100.json            (checklist-owned items only)
//   docs/CHARACTERS-DONE-CHECKLIST-20261230.md (skipped if docs/ absent, e.g. sparse CI)
// Usage: node game/js/checklist-update.mjs [--check]
//   --check exits 1 when a generated file differs from what is committed,
//   so a PR that moves a registry without moving the checklist goes red.
// Main refuses bot pushes and this lane's token has no workflow scope, so
// there is no auto-commit workflow: instead the gate test runs --check in
// PR CI (game-unit-tests), so any PR that moves a registry goes red until
// this script is run and its output committed in that same PR. The board
// therefore moves in the same merge as the work that moved the numbers.
// — Muse Cape
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const check = process.argv.includes('--check');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const exists = (p) => fs.existsSync(path.join(root, p));

// --- clean: newest actual-model re-gate registry -------------------------
const regateFile = fs.readdirSync(path.join(root, 'game/data'))
  .filter((f) => /^roster-regate-actual-\d+\.json$/.test(f)).sort().at(-1);
if (!regateFile) throw new Error('no roster-regate-actual-*.json registry found');
const regate = read(`game/data/${regateFile}`);

// --- assigned: moveset index entry and not still left-open ---------------
const movesetIndex = read('game/assets/movesets/index.json').fighters;
const leftOpen = read('game/data/left-open-seven-20261227.json');
const slug = (s) => 'bf-' + s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const notLocked = new Map(); // id -> proposal base
for (const f of leftOpen.fighters) if (!f.locked) notLocked.set(slug(f.fighter), f.primary);

// --- 12 distinct-base picks: rows wired / UNMAPPED -----------------------
const rows = new Map(); // id -> {rows, wired, unmapped}
for (const file of ['game/data/lane-a-4-picks-20261227.json',
                    'game/data/lane-b-4picks-20261227.json',
                    'game/data/lane-c-approved-picks-20261227.json']) {
  const fighters = read(file).fighters;
  const items = Array.isArray(fighters) ? fighters.map((f) => [f.fighter, f]) : Object.entries(fighters);
  for (const [id, f] of items) {
    const d = f.denominators ?? f;
    rows.set(id, { rows: d.rows, wired: d.anim_wired ?? d.animWired, unmapped: d.unmapped_explicit ?? d.unmappedExplicit });
  }
}
// Correction override: Brutus Fahkumram bank was held after lane A recorded
// 0 wired; the correction registry carries the real joined count.
const brutus = read('game/data/brutus-fahkumram-nsc-20261227.json').denominators['bf-brutus'];
rows.set('bf-brutus', { rows: brutus.rows, wired: brutus.anim_wired, unmapped: brutus.unmapped_explicit });

// --- proof / owner eye ----------------------------------------------------
const proofEye = exists('game/data/characters-proof-eye-registry.json')
  ? read('game/data/characters-proof-eye-registry.json').entries ?? {} : {};

// --- previous checklist: keep human notes + movement history --------------
const checklistPath = 'game/data/characters-done-checklist-20261230.json';
const prev = exists(checklistPath) ? read(checklistPath) : {};
const prevNote = new Map((prev.fighters ?? []).map((f) => [f.id, f.note ?? '']));
const prevPrimary = new Map((prev.fighters ?? []).map((f) => [f.id, f.primaryMoveset ?? '']));

const fighters = regate.fighters.map((f) => {
  const r = rows.get(f.id) ?? null;
  const pe = proofEye[f.id] ?? {};
  const assigned = Boolean(movesetIndex[f.id]) && !notLocked.has(f.id);
  const stages = {
    clean: Boolean(f.clean),
    assigned,
    rowsWired: r ? r.wired : null,          // null = rows not yet measured for this fighter
    rowsTotal: r ? r.rows : null,
    rowsUnmapped: r ? r.unmapped : null,
    proof: Boolean(pe.inEngineEveryInputProof),
    eye: Boolean(pe.ownerEyeDeviceFinal),
  };
  // Fully done needs every stage proven. Unmeasured rows (null) never count.
  stages.fullyDone = stages.clean && stages.assigned && stages.rowsUnmapped === 0
    && stages.proof && stages.eye;
  return {
    id: f.id,
    selectable: true,
    actualModelMeasured: true,
    dynamicClean: stages.clean,
    missingClips: f.missingClips ?? [],
    gateFails: f.fails ?? [],
    primaryMoveset: notLocked.has(f.id)
      ? `not locked (${notLocked.get(f.id)} proposal)`
      : (prevPrimary.get(f.id)?.includes('open') ? prevPrimary.get(f.id) : 'owner-locked/assigned'),
    stages,
    everyInputClipWiredProven: stages.rowsUnmapped === 0,
    inEngineEveryInputProof: stages.proof,
    ownerEyeDeviceFinal: stages.eye,
    fullyDone: stages.fullyDone,
    note: pe.note ?? prevNote.get(f.id) ?? '',
  };
});

const sum = (fn) => fighters.reduce((n, f) => n + (fn(f) ? 1 : 0), 0);
const rowsWired = [...rows.values()].reduce((n, r) => n + r.wired, 0);
const rowsUnmapped = [...rows.values()].reduce((n, r) => n + r.unmapped, 0);
const summary = {
  fighters: fighters.length,
  selectableIncludingMadelynTestRig: fighters.length + 1,
  actualModelsMeasured: fighters.length,
  dynamicClean: sum((f) => f.stages.clean),
  dynamicFailed: sum((f) => !f.stages.clean),
  primaryMovesetOwnerLockedOrAssigned: sum((f) => f.stages.assigned),
  primaryMovesetNotLocked: sum((f) => !f.stages.assigned),
  distinctBase12RowsWired: rowsWired,
  distinctBase12RowsUnmapped: rowsUnmapped,
  distinctBase12RowsTotal: rowsWired + rowsUnmapped,
  onyxElizaRows: prev.summary?.onyxElizaRows ?? 87,
  onyxElizaAnimWiredInOpenPR: prev.summary?.onyxElizaAnimWiredInOpenPR ?? 35,
  onyxElizaUnmappedInOpenPR: prev.summary?.onyxElizaUnmappedInOpenPR ?? 52,
  everyInputInEngineOwnerEye: sum((f) => f.stages.proof && f.stages.eye),
  fullyDone: sum((f) => f.stages.fullyDone),
};

const movement = [...(prev.movementSinceStaleBoard ?? [])];
const prevSummary = prev.summary ?? {};
const changed = ['dynamicClean', 'primaryMovesetOwnerLockedOrAssigned',
  'distinctBase12RowsWired', 'distinctBase12RowsUnmapped',
  'everyInputInEngineOwnerEye', 'fullyDone']
  .filter((k) => prevSummary[k] !== undefined && prevSummary[k] !== summary[k]);
if (changed.length) {
  const date = process.env.CHECKLIST_DATE ?? new Date().toISOString().slice(0, 10);
  movement.push(`${date} auto-recount: ` + changed.map((k) => `${k} ${prevSummary[k]} -> ${summary[k]}`).join(', '));
}

const checklist = {
  id: 'characters-done-checklist-20261230',
  date: prev.date ?? '2026-12-30',
  generatedBy: 'game/js/checklist-update.mjs from actual registries (see header); do not hand-edit numbers',
  sources: {
    clean: `game/data/${regateFile}`,
    assigned: 'game/assets/movesets/index.json minus game/data/left-open-seven-20261227.json (locked:true removes a fighter from not-locked)',
    rows12: 'game/data/lane-a-4-picks-20261227.json + lane-b-4picks + lane-c-approved-picks, bf-brutus overridden by game/data/brutus-fahkumram-nsc-20261227.json',
    proofEye: 'game/data/characters-proof-eye-registry.json (absent entry = proof and eye both false; staged acceptance is a note, never eye-final)',
  },
  signed: '— Muse Cape',
  definitionFullyDone: 'Selectable + actual model dynamic-clean + distinct primary moveset every row clip-wired/no UNMAPPED + in-engine every-input proof + owner eye/device final. Partial stages count separately and must move when merged proof lands. Rows are only measured for the 12 distinct-base picks so far; unmeasured rows never count as done.',
  summary,
  whyChecklistLookedStuck: prev.whyChecklistLookedStuck ?? [],
  movementSinceStaleBoard: movement,
  fighters,
};

// --- board: only the checklist-owned items move ---------------------------
const boardPath = 'game/data/board/board-100.json';
const board = read(boardPath);
const boardBefore = JSON.stringify(board.items) + JSON.stringify(board.movement_log);
for (const item of board.items) {
  if (item.id === 'roster-dynamic-clean') { item.now = [summary.dynamicClean, summary.fighters]; item.fully_done = [summary.fullyDone, summary.fighters]; }
  if (item.id === 'distinct-base-picks') { item.rows_wired = rowsWired; item.rows_unmapped = rowsUnmapped; item.rows_total = rowsWired + rowsUnmapped; }
  if (item.id === 'left-open-seven-locked') item.now = [leftOpen.fighters.filter((f) => f.locked).length, leftOpen.fighters.length];
  if (item.id === 'characters-fully-done') {
    item.now = [summary.fullyDone, summary.fighters];
    item.dynamic_clean = [summary.dynamicClean, summary.fighters];
    item.primary_locked_or_assigned = [summary.primaryMovesetOwnerLockedOrAssigned, summary.fighters];
    item.primary_not_locked = [summary.primaryMovesetNotLocked, summary.fighters];
    item.every_input_in_engine_owner_eye = [summary.everyInputInEngineOwnerEye, summary.fighters];
  }
}
if (JSON.stringify(board.items) + JSON.stringify(board.movement_log) !== boardBefore && changed.length) {
  const date = process.env.CHECKLIST_DATE ?? new Date().toISOString().slice(0, 10);
  board.movement_log.push(`${date} checklist auto-recount: clean ${summary.dynamicClean}/${summary.fighters}, assigned ${summary.primaryMovesetOwnerLockedOrAssigned}/${summary.fighters}, rows ${rowsWired} wired/${rowsUnmapped} UNMAPPED, proof+eye ${summary.everyInputInEngineOwnerEye}/${summary.fighters}, fully done ${summary.fullyDone}/${summary.fighters}`);
}

// --- human checklist doc ---------------------------------------------------
const cleanList = fighters.filter((f) => f.stages.clean).map((f) => f.id).join(', ');
const notLockedList = fighters.filter((f) => !f.stages.assigned).map((f) => f.id).join(', ');
const md = `# Western Heart — characters done checklist — 2026-12-30

— Muse Cape

Generated by \`game/js/checklist-update.mjs\` from the actual registries on main.
The gate test recounts it in PR CI and goes red if a registry moves without
the checklist moving, so the numbers move in the same merge as the work.
Do not hand-edit the numbers here.

## Direct answer

**Fully done: ${summary.fullyDone}/${summary.fighters} fighters.** Nobody yet has every stage proven: dynamic-clean model, distinct primary moveset with every row clip-wired and no UNMAPPED, in-engine every-input proof, and final owner eye/device verdict.

That does **not** mean nothing moved. The checklist looked stuck because the final number is all-or-nothing and the living board itself was stale.

## Checklist that must increase as pieces land

| Stage | Now | What moves it |
|---|---:|---|
| Fighters in denominator | **${summary.fighters}** | A fighter is added to or removed from the roster re-gate registry. Madelyn is the test rig and stays excluded, so selectable is ${summary.selectableIncludingMadelynTestRig}. |
| Actual default models measured | **${summary.actualModelsMeasured}/${summary.fighters}** | The roster dynamic gate is re-run on the actual main models and its registry is merged. |
| Dynamic-clean stance/walk/light | **${summary.dynamicClean}/${summary.fighters}** | A fighter's model passes the dynamic gate in a merged re-gate registry. Fixing a model in an open PR does not move it until that PR merges and the re-gate runs again. |
| Dynamic failed / fix owed | **${summary.dynamicFailed}/${summary.fighters}** | The same re-gate, in the other direction: every new clean pass takes one off this number. |
| Primary moveset owner-locked/assigned | **${summary.primaryMovesetOwnerLockedOrAssigned}/${summary.fighters}** | V locks a primary for a left-open fighter and the lock is recorded in the left-open registry. |
| Primary not locked | **${summary.primaryMovesetNotLocked}/${summary.fighters}** | The same lock, in the other direction. Still open: ${notLockedList}. |
| Distinct-base 12 rows clip-wired | **${rowsWired.toLocaleString('en-US')}/${(rowsWired + rowsUnmapped).toLocaleString('en-US')}** | A move row in one of the 12 distinct-base picks gets a real clip wired in a merged lane registry. |
| Distinct-base 12 rows UNMAPPED | **${rowsUnmapped.toLocaleString('en-US')}/${(rowsWired + rowsUnmapped).toLocaleString('en-US')}** | The same wiring, in the other direction. UNMAPPED stays explicit; no generic fallback ever fills it. |
| Onyx Eliza rows in open PR | **${summary.onyxElizaAnimWiredInOpenPR}/${summary.onyxElizaRows} anim-wired, ${summary.onyxElizaUnmappedInOpenPR} UNMAPPED** | PR #2210 merging green would move Onyx into the main counts; while it is open it counts for nothing on main. |
| Every-input in-engine + owner eye/device | **${summary.everyInputInEngineOwnerEye}/${summary.fighters}** | A fighter is proven in-engine on every input and V gives the final eye/device verdict, recorded in the proof/eye registry. Staged acceptance ("a lot cleaner") is a note, not this stage. |
| **Fully done** | **${summary.fullyDone}/${summary.fighters}** | One fighter clears every stage above at the same time. This is the last number to move, by design. |

Dynamic-clean ${summary.dynamicClean}: ${cleanList}.

## Why the checklist was not increasing

1. **All-or-nothing final bar:** partial wins cannot move fully-done ${summary.fullyDone}/${summary.fighters} until the last stage lands, so the stages above must be reported every time.
2. **Stale living board:** the board still said clean 19/84 and rows 913 wired / 881 UNMAPPED after Dec 28 merges proved **20/84** and **1,012 wired / 782 UNMAPPED**.
3. **Open PRs do not count as main:** model-stack fixes, Onyx Eliza in #2210, and similar open work may be real, but they do not move main counts until merged green and re-gated.
4. **Approvals were not fed back:** owner approvals and staged acceptance must enter the movement log immediately, labelled approval vs gate-clean vs lock. Dorowani Dec 29 is staged acceptance — "a lot cleaner… improvements going forward" — not perfect/locked.
5. **No automatic merge update:** the movement log depended on an agent remembering. Now the script recounts from the registries and the gate test fails any PR whose registry moved without the checklist, so the update lands in the same merge.

## Movement log

${movement.map((m) => `- ${m}`).join('\n')}

Per-fighter stages (clean / assigned / rows wired / proof / eye / fully done):
\`game/data/characters-done-checklist-20261230.json\`.
Gate: \`test/characters-done-checklist.test.mjs\` runs this script with \`--check\`.

— Muse Cape
`;

const outputs = [
  [checklistPath, JSON.stringify(checklist, null, 2) + '\n'],
  [boardPath, JSON.stringify(board, null, 2) + '\n'],
];
// Sparse CI checkouts carry a partial docs/; only compare the MD when present.
if (exists('docs/CHARACTERS-DONE-CHECKLIST-20261230.md') || !check) outputs.push(['docs/CHARACTERS-DONE-CHECKLIST-20261230.md', md]);
// Board doc: only the checklist-owned numbers move; prose stays human-owned.
const boardMdPath = 'docs/BOARD-100-2026-12-27.md';
if (exists(boardMdPath)) {
  const fmt = (n) => n.toLocaleString('en-US');
  const boardMd = fs.readFileSync(path.join(root, boardMdPath), 'utf8')
    .replace(/\*\*\d+\/84\*\* gate-proven/, `**${summary.dynamicClean}/${summary.fighters}** gate-proven`)
    .replace(/fully done \*\*\d+\/84\*\*/, `fully done **${summary.fullyDone}/${summary.fighters}**`)
    .replace(/rows \*\*[\d,]+ wired \/ [\d,]+ UNMAPPED of [\d,]+\*\*/,
      `rows **${fmt(rowsWired)} wired / ${fmt(rowsUnmapped)} UNMAPPED of ${fmt(rowsWired + rowsUnmapped)}**`)
    .replace(/Burn [\d,]+ UNMAPPED/, `Burn ${fmt(rowsUnmapped)} UNMAPPED`);
  outputs.push([boardMdPath, boardMd]);
}

let stale = 0;
for (const [p, content] of outputs) {
  const full = path.join(root, p);
  const current = exists(p) ? fs.readFileSync(full, 'utf8') : null;
  if (current === content) continue;
  if (check) { console.error(`STALE ${p}: run node game/js/checklist-update.mjs`); stale++; }
  else { fs.writeFileSync(full, content); console.log(`updated ${p}`); }
}
console.log(`checklist fighters=${summary.fighters} clean=${summary.dynamicClean}/${summary.fighters} assigned=${summary.primaryMovesetOwnerLockedOrAssigned}/${summary.fighters} rows=${rowsWired}/${rowsUnmapped} proofEye=${summary.everyInputInEngineOwnerEye}/${summary.fighters} fullyDone=${summary.fullyDone}/${summary.fighters}`);
if (check && stale) process.exit(1);
