# Western Heart — roster closest-done sequential — 2026-12-30

— Muse Fringe

Owner order Dec 30: keep working, show proof each character getting done,
starting closest to done; clean 20/84 upward 21, 22, 23 … 84. Numbers move
only on re-gate proof + owner eye. This PR lands the fixes that make the
closest fighters measurable/correctly judged; it does **not** move the clean
number by itself. Clean stays **20/84** until the re-gate registry merges.

## Closest queue (Dec 28 regate, 84 measured, 20 clean / 64 failed)

1. **Ryusan** — sole fail `R knee bends backward 56°`, model owner-approved
   perfect, untouched. Root cause: knee-back test compared joint-position
   bend axis against the up-leg bone *rotation* reference; an undriven/stale
   control bone makes a normal flex read backward once body yaw passes
   ~104.5° (synthetic proof in lane report). Fix: require both thigh and
   shin hinge references to agree it bends backward; real backward bend
   (Megami 71°) still fails at any yaw. Diagnostics added
   (flexSignThigh/flexSignShin/hingeDev) to prove mechanism on re-gate.
2. **Rin** — fails [] but stance/walkFwd/light all missing in gate. Root
   cause: Blender lowercase bone names (`pelvis`, `upperarmL`, `shinL`…)
   canonicalized to null, so no bank clips bound at all — in gate *and* in
   a real fight. Fix: canonBoneName Blender mapping; FIGHTER_BANK
   rin='yoshimitsu' (roster base; Jin belongs to Demonio; Kunimitsu stays
   alternate bank); gate shin/hand name patterns so Rin is measured, not
   silently passed. Residual: gate model is rin-body-v2 (owner-rejected
   quality), approved combined base still chunked/unwired — named, owed.
3. **Megami walkFwd** — Jun bank has no t3_walk_fwd.json; baked MegamiWalk
   gap-fills in a fight (PR #2184) but gate harness never called
   applyEmbeddedSlots and its embedded clip map was empty. Fix: clay
   buildFighter mirrors Fighter._bindT3 order. Megami still carries
   stance/light leg fails — measurable, not clean.
4. **14 ankle-only near-miss** (tou 58, gyou 59, chatur 56,
   baek-master-white 64, bannon/bf-hall-nighter/bf-pablo/
   bf-wreck-patterson 50, kai 54/57, zui 52/51, kingtyrant 53/55,
   awapop 53/58, star 57/56, silvertongue 63/60): old ankle number was
   total flex-axis angle, conflating twist with roll. Fix: decompose into
   twist (around shin axis) + roll (inversion/eversion), each judged at the
   unchanged 50° bound; old total kept as diagnostic. Synthetic proof:
   pure pitch reads 0/0, pure twist 60 fails, pure roll 60 fails,
   twist41+roll41 (old 55.28 fail) decomposes inside bounds; no
   old-passing foot newly fails. Candidates only — re-gate decides each.
5. **Burger** — crush 3.6–4.1% + ankle 58–77 + L shin 162: real defect,
   visible in proof panel trailing shin/ankle compressed/twisted. Source-rig
   fix owed, not a gate fix. Not claimed.
6. 17 missing-clips-only fighters (rin + 16) need the same clip-resolution
   audit Rin got, one by one.

Upper bound if every candidate moved: 20/84 → 35/84. Realistic: re-gate
names each component; some stay failed with a named defect — that is a
finding about the clip/rig, fixed at source next.

## Proof

- Eye-checked panel (existing videos, labels outside frames):
  Ryusan cleanest to eye, knees natural; Rin stance/kicks play, feet/shins
  plank-like; Burger trailing shin visibly compressed/twisted; Megami
  default intact, walk fail not visible in stills.
- Synthetic gate math: pure pitch/twist/roll/combined + knee-back stale
  reference table (lane reports in workspace wh-roster-seq-dec30/).
- All five patched files parse-checked; CI is the execution proof.

## Next, in order

Re-gate Ryusan + Rin + Megami + 14 ankle candidates first (owner plain yes
naming the checkout for local run, or CI-side gate), proof panel/video each,
registry merge moves 20 → 21 → 22 … only on pass + owner eye. Then Burger
source-rig, then 16 missing-clips audits, sequential to 84.

— Muse Fringe
