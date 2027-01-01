# Lane 3 (contacts) — PARTIAL — 2026-12-21

Boss order: "Do all of them" (2026-12-21 12:58 CST) + Tekken-base law 13:00
(Western Heart = Tekken mod reskinned; default = Tekken KO/rounds/health;
pin/submission match-rule/match-type only; grapples classified Tekken-way)
+ additive law 13:32 (WH's own extra systems stay; nothing removed) +
source law 13:33 (Tekken material already decrypted/decoded/extracted from
modding communities; held material first; no raw retail files).

## SHORTFALLS FIRST
- Contacts 85/86, not 86/86. One pair ungated, named below with measured
  reason. Never hand-tooled.
- Fighters wired stays 42 in `T7_MOVES`; the "3 unwired of 45" is a
  denominator mismatch in the census (42 WH fighters over 45 Tekken overlay
  slugs), proven below. No fighter was invented or wired on a guess.
- Proof is skeleton QA from held clips (viewed by lane), not a live-game
  capture. In-game parity is CI / owner device playtest.
- Julia throws CSV held in repo has 0 data rows; Armor-King and Kuma have
  no throws CSV held. Their overlays carry throw rows only where the held
  special CSV marks them.

## Contacts 16/86 -> 85/86
The 16/86 table was stale: regenerating with the held tool
`tools/anim/t7_throw_contacts.py` on the held clips (all 267 present)
gives 82/86. The 4 remaining pairs are chain-end leg-lock segments whose
hands grip the receiver's feet/toes, joints the tool's GRAB list omitted.
Measured hand-to-toe minima: rotsm_751 0.062 m, rotsm_803 0.233 m,
rotsm_851 0.067 m, rotsm_843 0.509 m. GRAB extended with
LeftFoot/RightFoot/LeftToeBase/RightToeBase (runtime resolves
`vic.bones[c.joint]` generically; ToeBase is in the WH bone map):
85/86. 49 existing pairs changed rows where a foot is now the true
nearest grab joint.

Ungated: `rotsm_843|rotsm_844` (Kg_MEX236, submission-type chain end,
damage 25 at frame 22). Min hand gap 0.509 m at frame 0 to RightToeBase;
hips already 2.03 m apart and separating. No sub-0.30 m hand contact
exists in the held clip, so no contact row was fabricated. Receiver
reaction remains the held receiver clip; hand IK simply has no measured
contact frame for this pair.

Gate: `tools/anim/t7_pantera_throw_gate.py` PASS (contacts_gated=85,
ungated=1). Its old `_n`/`_y`-only name check false-failed 10 correctly
paired rows (Kg_AirRRbom_n2, Kg_gsw_00n, Kgnewco*Bn); suffix rule fixed
to attacker `n[digit]` / receiver `y`, verified against all 92 held
motion/receiver names.

Tekken grapple-type classification (all 86, per pair in
`proof/lane3-contacts-20261221/gate.json` with first contact frame, min
gap, grab joints, facing dots at frame 0, receiver root max step):
throw front 14, side 2, back 3, crouching-opponent 3, air-throw/slam 7,
submission-type chain grapple 56, submission-type figure-four 1.
Facing spot checks match the Dec 21 census gate (front thrower 0.869 /
receiver 0.884; side 1.0 / -0.042; back 0.983 / -1.0).

Bank contacts also generated where wire.json said `contacts: null`:
ann 7/7, arb 6/6, mut 6/6, lei 6/6 unique pairs, wire.json updated to
`throws/contacts.json`. jul 9/9 and kum 6/6 contacts generated too
(those banks have no wire.json/moves.pack.json; nightwolf/gashadokuro
are wired via the julia/kuma dirs, so jul/kum are duplicate roster-batch
banks, not unwired fighters).

## Overlays: 5 built + kuma filled (36 -> 41 fighters, 5,392 -> 6,618 moves)
From held rbnorway CSVs only (community decrypted/decoded frame data):
anna 216 moves, armor-king 125, julia 152, lei 375, marduk 170,
kuma 188 (was 0-move stub; basic+special, 23 exact dups removed, no
other bear's rows). Schema `wh-t7-overlay/1`, name null (source carries
notation only), anim_ref UNMAPPED with exact lookup key, damage_source
states rbnorway CSV / NOT TheBigTuna MOD on every move.
`INDEX.json` updated (41 fighters, 6,618 moves, missing list cleared
except the DLC MOD-damage note); validator count 36 -> 41.
Validator PASS: 41 fighters, 6,618 moves, 0 hard failures.

Exact missing held files (nothing hand-tooled):
- `teardown/community/tekken7/framedata/rbnorway/csv/Julia/Julia-throws.csv` — present, 0 data rows.
- Armor-King throws CSV and Kuma throws CSV — not held in repo.
- Reconciliation overlay files for asuka/bob/bryan/devil-jin/heihachi/
  jin/king/shaheen/yoshimitsu — still not in repo (INDEX
  reconciliation_handoff says held locally by coordinator); their WH
  fighters are wired, the overlay files are the gap.
- Contact row for rotsm_843|rotsm_844 — no measured contact in held clip.

## Fighters wired: 42, and the "3 unwired" named honestly
`t3anims.js` T7_MOVES has exactly 42 WH fighters. The census denominator
45 is Tekken overlay slugs (36 overlay + 9 reconciliation), a different
set: 16 of those 45 slugs (claudio, devil-jin, eliza, fahkumram, feng,
geese, gigas, josie, katarina, kazumi, kazuya, kunimitsu, leo, leroy,
noctis, shaheen) have no WH fighter in T7_MOVES, while T7_MOVES includes
anna/armor-king/julia/lei/marduk/panda bases outside the 45. So "3
unwired" (45-42) names no real fighters. WH moveset files with a T7 slug
but no T7_MOVES entry are 8 attire variants inheriting a wired parent
(burger-demon, burger-speed-demon, burger-the-mouth,
demonio-bloodline-ember, demonio-human, demonio-winged,
gyou-spirit-body, mariposa) plus zen (hidden/no-model, NOT Heihachi by
owner decision, lane 2). Wiring variants needs rest-pose entries +
in-game proof; not guessed here. Board denominator should be corrected
by coordinator: wired WH fighters 42, overlay slugs 41, reconciliation
overlay files 9 missing.

## Proof (viewed by lane)
- `proof/lane3-contacts-20261221/contacts-proof-sheet.png` — front throw,
  boston chain, new leg-lock foot contact, ungated pair; first-contact +
  mid frames, red measured contact lines. Skeleton QA only.
- `proof/lane3-contacts-20261221/leglock-foot-contact.gif` — rotsm_851 pair.
- `proof/lane3-contacts-20261221/gate.json` — all 86 pairs measured.
- Gate tool PASS and overlay validator PASS output in PR body.
