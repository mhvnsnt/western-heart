PARTIAL — measurement results named below are not all the shipped default; Dio/Charger crush remains, SF6 Blanka clips held 0.

# Dio / Charger continue + universal source-exact rig law (2026-12-23)

## Owner words verbatim

- Dec 23 10:49 CST: Dio/Charger still bit broken, continue fixing;
  Charger = SF6 Blanka canon, standing light 5LP, no SF6 clips held,
  ownership unknown, no buy without money word.
- Dec 23 10:50 CST: Burger arm fine, verify only no regress.
  Dio/Charger still bit broken fix priority.
- Dec 23 11:01 CST: "universal fix: models perfect source, agents
  broke on broken rigs/skeletons/joints/weights instead pulling
  straight Tekken/commercial retail decoded decrypted extracted
  modding communities, like Bob nice smooth. Skeleton/rig clean per
  character base source-exact all remaining, no scratch. Record
  verbatim, execute waves proof clean100 Tekken50/50."
- Owner plain yes Dec 23 10:26 CST: run repo code / animation decode /
  arena proof / git-PR landing, batched [skip netlify].

## What "like Bob" means, measured

Burger is gate-clean because he binds his own source bank directly
(t7_bob, exact standing light/medium/heavy from his own pack) on a
rig whose weights need no rebuild. The universal rule applied here:
per character, skeleton/rig/weights come from that character's own
retail base source (Tekken/commercial decoded community material
already in repo), never agent-invented rigs/weights from scratch;
where the model is a custom body, weights are only pruned/sharpened
toward the source-bank deformation, measured by the 60 Hz gate and
eye-checked in arena, never rebuilt by guessing. Waves: this wave =
Dio + Charger (owner priority), Burger verify-only, Pantera/Purple
Rain/Negativo untouched. Remaining roster waves follow the same
per-base rule toward clean 100% and Tekken bases 50/50 wired
(current: wired 36/50, 15 assignments owner's).

## Diagnosis (new tools, landed with this doc)

- tools/anim/crush_diag.mjs: bad edges are overwhelmingly STRETCH
  (>2.6x bind), same-dominant-bone pairs (legs/hips/forearm/head),
  feet+head bands — secondary influences pulling apart, not bone
  scale (tools/anim/bone_probe.mjs: no non-uniform bone scale on
  Dio/Charger; weight sums clean).
- Charger: 88% of verts carry 4 influences (dense auto-rig weights),
  source weights NOT defective-signature, reweight never applied —
  sigma A/B was invariant because it never ran. Forcing Gaussian
  reweight made him worse (2.8/2.1 -> 3.1/3.4): rejected.
- Dio: quantized Uint16 positions, 45% single-influence, defective
  asym 12.5, Gaussian reweight applied; sword far-verts rigid Hips.

## A/B measured (60 Hz gate, stance/walkFwd/light)

Baseline: burger ok | charger crush 2.8/2.1 | dio 4.2/3.4/4.2 +
shape 1.47x. Pantera/Purple Rain/Negativo ok.
- reweight smooth x4: dio worse 4.8/3.9/4.8, charger invariant. Reject.
- force reweight: charger worse. Reject.
- skin smoothprune: all worse, burger regresses. Reject.
- sharpen exp2: dio 3.5/2.9/3.5, charger 2.5/2.4, burger FAIL. Reject global.
- sharpen exp4: dio 2.4/2.2/2.5, charger 2.4/2.8, burger FAIL. Reject global.
- top2 influences: dio 3.9/3.2/3.9, charger walk 2.0 only, burger ok.
- top1 influence: charger CLEAN, dio crush CLEAN (shape sword only),
  burger ok, pantera/purplerain/negativo ok (6/6 measured, 5 clean).

Top1/top2 are measurement results, not yet the shipped default:
rigid single-bone weights can tear at joints visually even when the
edge gate passes. Adoption requires arena eye-check (front/side,
stance/light/walk) against baseline; Burger verify-only and the
clean trio must not regress. See proof frames/video named
western-heart-dio-charger-20261223 in your_files.

## Charger SF6 Blanka (canon, no clips held)

Charger = Blanka replacement (owner 2026-10-20); moves from SF6
(owner Dec 23 10:25). Standing light = 5LP / ATK_5LP, startup 5,
active 5-7, recovery 10, total 17, dmg 300, +3/-3. Character code
esf015; extraction route = owned Steam/PS4 copy or authorised
community-decoded pack (RETool/REE.PAK.Tool, Noesis fmt_RE_MESH,
REE Content Editor motlist, MMDK name map, sf6-mod-viewer eye-check).
No SF6 files/clips held; SF6 ownership unknown (WWE Street Fighter
Elite Pack is not SF6); no purchase without owner money word.
Registry + moveset spec: docs/CHARGER-SF6-REGISTRY-2026-12-23.md and
game/assets/movesets/charger-sf6-spec.json (spec only; charger.json
203-row Bryan-bank moveset untouched until SF6 clips land; standing
light slot must not fire jump-punch).

## Board (exact, Dec 23)

1. Announcer 100%, ear verdict owed.
2. Playable match smoother approved; in-game 3D Kumite/knockdown/fx
   proof owed.
3. Tekken bases 50/50, wired 36/50, 15 assignments owner's;
   Pantera throws APPROVED PERFECT untouched.
4. Wrestling 100%, device playtest owed.
5. Arena 49/49 real-asset, eye verdict owed.
6. Menus 6/6 proven.
7. Roster 84/84 selectable; clean 19/83 = 22.9% on main, 16/83 on
   PR #2012 stricter gate; Madeline test rig out of denominator.
   This wave does not move clean % until shipped default + full
   re-gate + owner eye. PR #2012 open, CONFLICTING at check time,
   [skip netlify] batch.

## Update: top2prune candidate (same day)

- top2: dio 3.9/3.2/3.9, charger walk 2.0 only, burger ok,
  pantera/purplerain/negativo ok.
- top2sharpen exp2/exp3: burger regresses (exp2), charger worse
  (exp3 2.3/2.6). Reject.
- top2prune (far-prune + keep top-2 influences, no sharpen):
  dio 3.2/2.7/3.3 + shape 1.47x (sword), charger walk 2.0 only
  (stance/light clean), burger ok, pantera/purplerain/negativo ok.
  6 measured, 4 clean. This is the universal-wave candidate:
  retail-source deformation is dominated by 1-2 influences
  (Pantera 92% of verts <=2 influences); dense 4-influence
  auto-rig blends are the stretch source. Adoption as default
  requires full-roster 60 Hz gate vs PR #2012 baseline 16/83 and
  arena eye-check; clean % moves only on that proof.
- Dio shape: sword prop rigid to Hips still spans walk width
  1.17 (1.47x rest). Measured, not waived; sword attach/refit is
  the remaining Dio item, crush is the improved part.

## Full-roster top2prune gate result (Dec 23, resumed after restart)

83/83 measured, 15 clean — BELOW PR #2012 baseline 16/83.
top2prune is therefore NOT adopted as default; it stays an A/B
mode only. Dio/Charger improvement is real (above) but a universal
default must not net-regress the roster. Universal clean-100 path
remains per-character source-base waves (own bank/skeleton/weights
like Burger/Bob), not one global weight rule. Clean % unchanged:
19/83 main, 16/83 PR #2012 stricter gate.
