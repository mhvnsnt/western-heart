# Tekken 7 item 3 — Pantera complete wave + contacts 86/86 + stub overlays filled (Dec 21, 2026)

Owner verdict 12:51 CST: Pantera throws look perfect, APPROVED. Method/quality
locked; approved throws unchanged (previous 16 contacts pairs reproduce exact
under the locked formula). Expand same gated method roster-wide in order:
Pantera complete moveset first, then every character down the roster, all
movesets/throws/animations, contacts gate facing/contact clean, proof reels
many named moves per character. This landing is the Pantera-complete wave
plus the contacts/stub gaps named on the board; roster waves follow per base
with board updates per wave. Owner Steam TEKKEN 7 verified; held material
only, no sign-in homework, no purchases, nothing claimed pulled that is not
in a repo.

## Pantera (King base) complete counts

- Throws: 267/267 clips indexed; **contacts measured 86/86 unique pairs**
  (was 16/86): 82 pairs with hand-contact frames under 0.30 m, 4 measured
  release pairs with no hand contact by design (chain `end` links, receiver
  already thrown clear: Kg_Wgs5B, Kgnewcok5B, Kg_MEX236, Kg_MEX334; empty
  rows record measured no-contact, never faked contact). Per-pair facing
  dots, min hand gap, contact frames, torso min, max joint step:
  `proof/tekken7-pantera-complete-dec21/gate.json`.
- Moves pack: 178 input moves / 101 clips, every move references a held
  clip, 101/101 clips structural pass (21 bones, finite root, unit quats).
- Graph: 2,787 moves total, 1,196 reachable, 772 unique clips,
  772/772 graph clips structural pass (21 bones, finite root, unit quats,
  frame counts match index). Large single-frame joint steps exist in source
  held-frame cuts, including in the approved throws; they are reported in
  gate.json, not hidden and not "fixed" by hand-tooling.
- Proof reel: `proof/tekken7-pantera-complete-dec21/pantera-complete-moves-proof.mp4`
  — 12 named segments (1, 2, 3, 4, u/f+2 pack strikes; front/left/back
  approved throws; Giant Swing; Tiger chain start; Boston Crab chain;
  Muscle Buster) on the held Pantera model, gold thrower / blue receiver.
  Clip proof, not a live-game capture; in-game parity is CI on this PR.
- Gate tool: `tools/anim/t7_pantera_complete_gate.py` (data-only).

## Stub/missing overlays filled from held source

TheBigTuna overlay had anna/armor-king/julia/lei/marduk missing and kuma a
0-move stub. Filled from held in-repo t7chicken frame data
(`docs/t7t8-reference/frame-data-t7/`, ISC upstream, TekkenBot-extracted,
every source row preserved verbatim under `source_row`):
anna 354, armor-king 202, julia 236, lei 524, marduk 210, kuma 225 —
**1,751 moves**. Overlay denominator is now 41 overlay fighters / 7,143
moves + 9 reconciliation fighters / 1,517 moves = **50 fighters / 8,660
moves** (was 45 / 6,909 with 5 missing + kuma stub). Per-move anim join for
these overlays is the roster-wave gate, stated UNMAPPED in each file, never
faked. Kuma's previous stub record is preserved inside its file.

## Roster denominator (full, for the waves)

35 graph bases held in `game/assets/anim/t7/<code>/`: 81,275 graph moves
total, 35,759 reachable, 22,863 unique graph clips (per-base table in
gate.json `roster_denominator.per_base`, with wire.json moves_wired where
present). 42 WH fighters play real T7 per-move clips in `t3anims.js`
T7_MOVES over 37 dirs / 36 distinct T7 characters. Honest correction to the
old board arithmetic: "42/45 fighters, 3 unwired" mixed WH fighters (42)
with the overlay denominator (45); distinct T7 characters wired is 36 of
the 50 frame-data characters. Unwired T7 bases with no T7_MOVES entry:
claudio, devil-jin, eliza, fahkumram, feng, geese, gigas, kazumi, kazuya,
kunimitsu, leo, leroy, lidia, marduk, noctis (15; graph material for some
codes is held under codes whose character identity is not file-stated here,
so no identity is guessed). Roster waves gate each base in order with the
locked Pantera method: contacts for its throw pairs, clip gate for all its
graph/pack clips, named-move proof reel, board update per wave.

## Item 3 % (proof denominators, nothing rounded up)

- Pantera wave: **complete on held material** — contacts 86/86, throws
  267/267, pack 178 moves/101 clips gated, graph clips 772/772 gated.
- Overlay moves: 50/50 fighters with frame-data overlays, 8,660 moves
  (was 45 fighters / 6,909 with stubs).
- Roster-wide gated completion: **1 of 35 graph bases** (Pantera) gated
  complete this wave; remaining 34 bases are the roster waves, in order.
  No blended % is claimed across these different denominators.
