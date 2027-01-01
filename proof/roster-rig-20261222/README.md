# Roster rig fixes proof (lane 1, 2026-12-22)

Owner direction: Dec 22 10:23 CST yes to process/run checkout; 10:39
top-level decoded Tekken 7/8 standard, fix broken/twisted/untargeted,
60 Hz eye-check, no hand-tooling/guessing; Pantera rig standard.
Madelyn = morph/bone/joint/key test rig (153 morphs, 170-joint
deform-only, no canon/moveset), kept as test reference, removed from
moveset/dynamic-clean denominators, selectable 84/84 unchanged.

## Gate (whole roster, 60 Hz, stance/walkFwd/light)

`roster-dynamic-gate-60hz.{json,log}`: measured 83/83 fighters,
**clean 19/83 = 22.9%** (was 16/84 = 19.0% at 10 Hz on 2026-12-21;
denominator now excludes the madelyn test rig).
Clean: retsu, pantera, phantom, skull, sakura, purplerain, nightwolf,
negativo, yukihyo, mariposa-monarch, pond, tobi, kronos, deathfang,
ryuji-rock, buffalo-bill, chordz, gashadokuro, aotsuki.
Missing clips 12/83: zen/kinpo/waterfall/scimitar/cyborgx/michiko/
bruno/slice/vainabel (stance+walkFwd+light), burger (light),
megami (walkFwd), menajerii (light).
Families: crush/stretch 39 fighters, L ankle 34, R ankle 29,
toes-backward 11 reports, knee-backward 3 fighters, handcuff 1.

## What changed

- Knee hinge roll now runs on T7-data banks too (diablo shin twist /
  knee-back in stance fixed; pantera exact transfer kept, clean).
- Ankle roll on by default: A(Foot) rolls about the toe direction so
  the target foot's left lands on the bank's knee hinge axis (target
  ankle hinge is knee-parallel). A/B at 60 Hz: pantera/skull/sakura
  stay clean, bannon R ankle fixed, kai R 63->54 deg, star R 52->57;
  ankle reports 81->75 roster-wide, no clean fighter lost. Rolling
  onto the bank's own ankle axis and the ankle hinge remap both
  regressed (kai/star R back to 64-171 deg) and stay opt-in/off.
- Own-bank bind: burger/purplerain/negativo bind their own T7 generic
  bank (t7_bob/t7_lee/t7_negan) instead of resolving null; purplerain
  and negativo now measure CLEAN, burger stance/walk bound (light
  still missing in t7_bob). Zen stays unmapped, no substitution.
- leg_gate facing: axis-snapped weighted vote (toe/centroid/extent +
  instance prior) instead of the foot centroid that flipped on bf-*
  template rigs; toe-off feet no longer judged toes-backward;
  handcuff/facing use bind-captured hips forward.
- Dynamic gate defaults to 60 Hz and excludes test rigs from --all;
  fast typed-array sampler, identical math (verdicts byte-identical
  on rin/kai/diablo/burger/star/pantera vs the old path).

## Eye-check (panel.jpg, named rows, stance | light)

Pantera clean front+side (standard). Bannon planted, no slab, red
border = leg-gate frame fail (L ankle 50 deg). Rin/Kai/Star capoeira
light poses read correct, feet follow shins. Burger oversized in
clay framing and light plays horizontal (light clip missing in
t7_bob, named above). Purplerain/Negativo gate-clean but sit low in
clay framing (root/scale framing in the clay renderer, named, not
hidden). Crush slabs seen on bf-cody/diablo/dio renders are real
skin-weight/accessory-bone stretch, not gate artifacts.

## Remaining exact blockers / next routes

1. Crush/stretch 39 fighters: skin weights blend across distant/
   accessory bones (bf-cody hand-chain bone_17-19 weights on thigh
   seam verts; dio hair_jiggle; diablo Tail/micro seam edges).
   Route: per-model weight cleanup against the Pantera standard
   (dominant-bone distance audit), not retarget changes.
2. Ankle residual ~50-57 deg on jin/eddy/hwoarang banks: source
   ankle flex rotates the knee axis about its own ankle axis;
   alignment roll is already applied (<=13 deg). Route: source-exact
   ankle axis transport derivation, A/B gated, never hand-tuned.
3. Missing-clip banks: kinpo/waterfall/scimitar/cyborgx/michiko/
   bruno/slice have own T7 graph dirs (ask/mut/arb/asa/ltn/mig/dra)
   but no generic bank; bake t7 generic banks from their own motbin
   state moves (tools/anim/t7_generic_bank_bake.py, needs mothead
   teardown + mannequin) or bind graph generic states. Zen = Dural
   private bank only, public build unmapped by owner decision.
   Vainabel has no bank/graph entry at all.
4. Toes-backward 11 reports / knee-backward 3 / handcuff 1: named
   per fighter in the gate json.

0 owner deletions. Tests: test/roster-rig-fixes.test.mjs 5/5.
menu-gate-j 4 FAIL and arena-roster-gate portraits ENOENT are
pre-existing in this sparse checkout (verified on unmodified tree).
