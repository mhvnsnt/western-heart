PARTIAL — recount/audit only; dynamic gate NOT re-run in this lane, no new clean claim. Gate-proven clean stays the Dec 22 measured 19, denominator corrected to 84 fighters. Re-gate on current main + owner eye owed before the number moves.

# Western Heart — roster clean recount — 2026-12-27

— Muse Fringe

Owner question (Dec 27, 2026): "the number on the roster clean haven't I
been approving them clean as we go shouldn't that number have been
changing? Or is roster clean mean like something else as in fully clean
like missing something else"

## Plain answer

Yes — "roster clean" meant something narrower than your approvals, and
the board kept quoting a stale number. Both things are true:

1. **19/83 was one machine gate run on Dec 22, 2026**, not a running
   count of your approvals. It never moved because the gate was never
   re-run on main after that, and later approvals were never fed back
   into it. That is an agent/board failure, not you misremembering.
2. **"Dynamic clean" is stricter than "approved".** It means: stance +
   walk-forward + light attack sampled at 60 Hz with zero fails for
   crush/stretch skin weights, twisted ankles, knees bending backward,
   toes pointing backward, handcuff arms, wrong facing, holes, and no
   missing stance/walk/light clips. A model can look right and be
   approved by you and still fail one of those measured checks (for
   example one ankle angle in the light attack).

## The Dec 22 gate, exact

Source: `proof/roster-rig-20261222/roster-dynamic-gate-60hz.json` +
README on main. Measured 83/83 fighters (Madelyn test rig excluded),
clean **19/83 = 22.9%**:

retsu, pantera, phantom, skull, sakura, purplerain, nightwolf,
negativo, yukihyo, mariposa-monarch, pond, tobi, kronos, deathfang,
ryuji-rock, buffalo-bill, chordz, gashadokuro, aotsuki.

Already inside that 19, so re-approving them adds nothing twice:
**Pantera** (throws approved PERFECT, locked standard), **Purple Rain**,
**Negativo**, **Tobi**, **Retsu**.

## Approved after Dec 22 — never re-gated, so never counted

| Fighter | Owner approval | Why not in the 19 yet |
|---|---|---|
| Ryusan | Approved perfect, untouched (Dec 24) | Dec 22 gate failed him: R ankle 50°, R knee-back 72°. Later lane found knee-back was a false measurement (undriven control bone) and called him CLEAN — but the full gate was never re-run to prove it on main. |
| Burger | Cleaner, arm verified fine — do not regress (Dec 23) | Dec 22 gate: crush/stretch 3.4%/4.4%, light clip missing. Light later fixed gate-clean, but attires 2–7 are still unrigged, so he is not fully clean across attires. |
| Okashii Gyoza | Baked perfected, approved, merged (Dec 24–26) | He was not in the Dec 22 roster at all. He is a new fighter added after the gate. Finger channels 0/19 and mesh self-collision proof still owed. |
| Megami | So Real default approved (Dec 25–26) | Dec 22 gate failed the old model badly (ankles 83–115°, knee-back, toes-back, walk missing). New So Real default merged, but hair/clothes penetration measured not-zero and spine/facing defect named Dec 26. Needs re-gate. |
| Rin | Approved combined base merged (Dec 26) | Dec 22 gate: crush/stretch 2.4%, ankles 50°/56° in light. New base never re-gated. |

Also Dec 24 owner said all other models were fine/approved except the
named problems. That approval stands for look/model quality; it does
not by itself pass the measured dynamic gate for every fighter, and
agents should have said so plainly instead of repeating 19/83.

## Denominator correction

Selectable went **84 → 85** when Okashii landed. Madelyn is a test rig,
excluded from fighter denominators. Fighters are therefore **84**, not
83. Every board quoting "19/83" since Okashii landed was stale.

## Honest recount today

- Gate-proven dynamic clean: **19/84 = 22.6%** (same measured 19, correct
  denominator). No new fighter is claimed clean without a re-run.
- Owner-approved since the gate, awaiting re-gate: **5 candidates**
  (Ryusan, Burger, Okashii, Megami, Rin). If all five pass the full
  gate in-engine, clean becomes **24/84 = 28.6%**. That is a ceiling
  to prove, not a claim.
- Structural clean (resolve/parse/skinned/UV/weights) was 83/83 before
  Okashii; re-verify on 84 in the same re-gate.
- Selectable: **85** (84 fighters + Madelyn test rig).

## Fix owed, ranked

1. Re-run `roster_dynamic_gate --all` at 60 Hz on current main, all 84
   fighters, publish per-fighter pass/fail + named defect families.
2. Owner eye on the five candidates above in-engine (stance/walk/light
   video, named), bake/lock only what passes + is approved.
3. Update every board/doc denominator to 84 fighters; never quote
   19/83 again.
4. Fix-first queue from the re-gate (crush/stretch, ankle transport,
   missing clips), Pantera standard, approved models untouched.

Proof panel: `proof/roster-clean-recount-dec27/panel.png`.
