# Base assignments lane A — dvj→Demonio devil form, nsb blend→Master Sensei (2026-12-22)

Claim: this lane claims only the two assignments below + this doc + its JSON
registry + `proof/base-assign-lane-a-20261222/`. Showcase-batch1 and
stub-moveset lanes are read-only references, not overwritten. PR #1982
untouched. (AGENT_COMMS is repo-root `AGENT_COMMS.md`, not `docs/`; one claim
row appended there in this PR.)

Basis: main `9f0bc23`, audit `FIGHTER-AUDIT-TEKKEN-20261222` (lane A),
missing-audit rig rows, stub `bf-master-sensei` (11 moves), batch1 portrait.
Source-base names are internal provenance labels only, never shipped names.

## Denominators (honest, do not blend)
- T7 codes 51; wired **36/51 before and after this lane** — assignment is not
  wiring. Wired moves only when a gated pack lands. Do not report 38/51.
- Baked-unassigned 15 → **2 assigned here, 13 still unassigned**.
- Roster unchanged: 84 selectable / 83 dynamic. No new slots either side.

## 1. dvj → DEMONIO devil transformation form
- Held: dvj graph 2,222 moves, 638/638 clips baked+gated, overlay 141
  (INDEX), throw pairs 9/9 contact, frame data held (UNWIRED15-JOIN rows
  exist). Base form held: jin graph, demonio pack 76 moves/53 clips gated,
  model `demonio-a1` (shared with rin — devil attire must not break rin).
- Chain: `demonio.base` (jin pack, demonio-a1) → `demonio.devil`
  (dvj pack TO BUILD `dvj/moves.demonio-devil.pack.json` via JOIN exact
  notation, wave-style gate; devil-form model/attire MISSING) → revert at
  round end/KO/reset (proposal).
- Trigger/cost/revert: **owner decision owed**. Proposal only: rage/soul
  threshold + input, once per round, no mid-round revert. Not canon.
- `t7_codes.json` dvj `wh=[]` deliberately unchanged until the devil pack
  gates — adding `demonio` now risks base-form bank clobber in consumers
  that read wh[] as the fighter's bank. Assignment lives in the registry
  JSON beside this doc until then.
- Blockers: trigger rules; devil model/attire; pack build+gate; devil-form
  throw contacts on WH rig; showcase fighting proof (0/1).

## 2. nsb (Leroy) blend → MASTER SENSEI (`bf-master-sensei`)
- Held: nsb graph 2,230 moves, 694/694 clips, overlay 124 (INDEX), throws
  6/6 contact. **Frame data NOT held: JOIN 0/0/0 — source first, graph alone
  does not name moves.** Stub held: 11 moves, tekken_base label `heihachi`
  (donor label only; hei graph stays wired to diablo), donor ur-char016.
- Blend rule: the 11 stub moves are the identity core and are never
  overwritten on input collision (jab, elbow, spinning kick, low kick, Mars
  Counter, clinch, suplex, Iron Palm, Cobra Clutch, 1,2,3,4 combo, Five
  Point Palm). nsb fills only empty inputs/strings/stance: chain-punch
  family, Hermit-stance entry+moves (WH-renamed), parry/counter family,
  low-sweep/snap-kick-to-stance strings, rage slots.
- Frame-data route: source T7 Ver.5.00 data into the held frame-data format,
  regenerate UNWIRED15-JOIN for nsb, then exact-notation pack build.
  Candidate sources identified (nothing scraped this lane):
  wavu.wiki/t/Leroy_movelist_(Tekken_7) and
  geppopotamus.info/game/tekken7fr/leroy/data_en.htm — verify
  version/notation against the graph before joining. Also verify nsb
  rotsm.arc throw-mask provenance (byte-identical nsb/nsc/nsd registry note).
- **Rig gate FAIL (knee-back):** L knee bends backward 69°, R 52–67°, R toes
  backward (dot −0.96…−0.99). No nsb clip binding and no sensei
  showcase/fighting proof until fixed and re-gated — binding 694 clips to
  backward knees only manufactures bad proof.
- Blockers: frame data + JOIN regen; knee rig fix; pack build+gate;
  WH renaming of nsb slots; showcase fighting proof (0/1).

## Gate verdict
Assignment/design: PASS 2/2. Runtime T7_MOVES wiring: **0/2, blocked above**.
Showcase sheet/video in proof dir are data cards (sensei portrait is the
held batch1 capture; demonio has no held local portrait/model, none
substituted) — **not fighting proof, gate FAIL for proof**.

— Muse Cape (base-assign lane A)
