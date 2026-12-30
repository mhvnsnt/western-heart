# Burger / Dio / Charger — execution + regression audit (2026-12-23)

Owner plain yes Dec 23 10:26 CST: run Western Heart repo code, animation
decode, arena proof render, git/PR landing; fix Burger/Charger standing
light, restore good Charger, repair Dio. Executed in
`~/workspace/wh-rigall-dec23/work` (= PR #2012 lane/rig-fixall-20261223
tree) + staged union `~/workspace/western-heart-movesperfect-dec23/union2`.

## Charger regression — cause, with evidence (not a code regression)
- GOOD: rig fix-all proof Dec 23 09:48 CST (`your_files/western-heart-rig-fixall-20261223-arena.mp4`),
  owner: skeleton/body perfect. Code = PR #2012 (axis frame quarter+half
  turn, L/R swap, defective-weight rebuild).
- BROKEN shown after: moves-perfect proof Dec 23 08:50 CST — EARLIER,
  pre-fix code (perpendicular mesh/skeleton frame: front render = his
  back, arms out sideways/handcuff, gate crush 4.7-6.0% + handcuff 20f).
- So nothing regressed in code; the broken video was older material
  presented after the good one. Restore = land PR #2012 in the Dec 23
  Netlify batch (main still has the broken frame until then) + fresh
  named arena proof from PR #2012 code (this lane).
- Residual, honest: Charger 60 Hz gate still FAIL crush 2.8/2.1%
  (threshold 2.0%), invariant across reweight sigma/power A/B
  (0.5-1.1 / 2-4 all 2.8/2.1) — not weight-falloff; likely hair-spike /
  accessory edges. Owner eye = perfect; clean % does NOT move on him.

## Burger exact standing light — DONE
Root cause chain: t7_bob generic bank had no light/medium/heavy ->
INCOMPLETE_OWN_BANK bound shared bryan bank -> generic light =
bryan jump-punch (arena height 1.93 vs stance 1.63), and
T7_MOVES/T7_STANCES bank=t7_bob mismatched bound bank=bryan, so his
own Bob pack/stance could not play through t7MoveClip/applyT7Stance.
Fix: exact Bob standing moves from his own bob-graph pack (verified
input path from Ft_sKAM00_ + exact frame data), same lp00/lk00/rk00
convention as t7_lee/t7_negan, copied wh-anim/1 byte-form by
`tools/anim/burger_bob_generic_slots.py`:
- light  = standing 1 Ft_lp00 rotsm_326, 41f, dmg 7, active 10
- medium = standing 3 Ft_lk00 rotsm_354, 56f, dmg 14, active 18
- heavy  = standing 4 Ft_rk00 rotsm_356, 50f, dmg 15, active 13
INCOMPLETE_OWN_BANK retired; Burger binds t7_bob directly like
Purple Rain (t7_lee) / Negativo (t7_negan). Gate: burger ok (clean).
Plus staged union anim_ref fill: 33 Burger rows (was 33 missing -> 0).

## Dio repair — improved, still FAIL named (not claimed clean)
Already in PR #2012: mirror-broken skeleton repair, spine linearized,
sword far-prop verts rigid to Hips, defective-weight rebuild.
This lane adds staged union anim_ref fill: 19 Dio rows (19 -> 0).
Gate now: crush 4.2/3.4/4.2% (was 6.2/5.4/5.7 pre-repair; audit
worst 6.7-8.3), walk shape width/height 1.17 = 1.47x rest (sword/
skirt diagonal). Reweight A/B: sigma 0.5/power 3 best
(3.5/3.1/3.6, shape 1.39x) but sigma is global for all
defect-signature fighters — NOT changed without a full 83 gate A/B.
Owed: Dio offline refit wave (own refit, not in PR #2010 spec list)
or full-roster sigma A/B; sword-as-prop shape exemption must be
measured, not waived.

## Gate (60 Hz, this lane)
burger ok | charger FAIL crush 2.8/2.1 | dio FAIL crush 4.2/3.4/4.2 +
shape 1.47x | pantera/purplerain/negativo ok (standard untouched).
Clean on main stays 19/83 = 22.9%; PR #2012 stricter shape gate
16/83. No clean % moves on Charger/Dio.

## Board — all 7 (Dec 23)
1. Announcer 100% (ear verdict owed)
2. Playable match: smoother approved direction; in-game 3D
   Kumite/knockdown/fx proof owed (fresh yes Dec 23 covers repo code)
3. Tekken bases 50/50, wired 36/50, 15 assignments owner's;
   Pantera throws APPROVED PERFECT, untouched
4. Wrestling 100%, device playtest owed
5. Arena 49/49 real-asset, eye verdict owed
6. Menus 6/6 proven
7. Roster 84/84 selectable; clean 19/83 = 22.9% main (16/83 PR #2012
   stricter gate); Burger now gate-clean in PR, Charger owner-perfect
   eye / crush residual, Dio improved not clean; Madeline test rig
   out of denominator

## Landing
PR #2012 [skip netlify], Dec 23 batch (at most one WH production
deploy/day, batch at/after 20:00 CST or 5+ eligible PRs). This lane
adds one batched commit to lane/rig-fixall-20261223: Burger slots +
bank bind + Dio/Burger anim_ref fills + tool + proof + this doc.
Deletions: none. Pantera/Purple Rain/Negativo files untouched.
