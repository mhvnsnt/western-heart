# Handoff — all-models animation standard, 2026-12-12

## What is done

- Verified current main and live build both at
  `cdba95f0b635e7bf4334149f9dbfd9baaffc8d17`.
- Measured all 85 roster entries. Rows: animated clean strict 53/85;
  attacks mapped strict 41/85; targeting wired measurable 80/85; bank bound
  79/85; moveset loads today 58/85.
- Defined Batch 1 as 25 Brutal Fist fighters donor-bound plus Bannon
  bank-fixed. No open lane duplicates it.
- Cross-checked open lanes and local piles so finished work is not landed
  twice or held only on disc.

## What is not done

Batch 1 code, donor packs, tests, and in-game proof are not executed yet.
A fresh checkout and `agent_comms.md` were quarantined by execution-risk
security notices. Jay must explicitly approve processing that checkout
content after being told it can run code. Do not claim Batch 1 animation,
attack, targeting, or mapping rows closed until the batch is implemented,
tested, captured moving in game, and landed.

## Pick up here after approval

1. Claim Batch 1 files on `BOARD.md`.
2. Read `docs/anim/BATCH1-BF-UR-ARCHITECTURE-2026-12-12.md` in full.
3. Bake Titan donor pack first with existing Urban Reign tools; prove it in
   game before baking the other 24.
4. Sequence Maime with PR #1893; record which rig was proven.
5. Fix index, runtime donor fields, Urban Reign attack tier, tests, proof,
   and handoff in one clean PR series. Do not merge stale #713/#714/#970
   wholesale. Keep #1090 held for Jay.

## Landing record

This PR lands the inventory, batch plan, architecture, lane cross-check,
named audit/deploy/proof records, proof driver, selected MP4 proof cuts, and
fingerprints for large local intermediates that must not be bulk-landed.
Local copies are not deleted by this PR; deletion waits for merge/read-back
hash verification and a separate pgrep check.
