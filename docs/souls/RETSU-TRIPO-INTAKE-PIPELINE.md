# Retsu — Tripo intake → rig → Gigas → card pipeline (prepped 2026-12-23)

Runs the moment owner's Tripo share link / GLB arrives. No step invents
canon; design reference is `RETSU-CONCEPT-CANON-20261223.md` + concept art.

## 1. Intake / scan
- Pull via repo `tools/tripo-pull/tripo-pull.py` (public share API, no
  sign-in/tokens — proven Gyōza PR #2015, Rin PR #2032) or accept GLB.
- Verify: glTF magic, verts/tris, PBR textures, skins/anims (expect statue
  0/0), bounds, arm span vs height (T-pose aspect, no squash/stretch).
- Land source at `roster/retsu/source/retsu-tripo.glb` + manifest
  (sha256, dims, counts). Compare vs concept sheet by eye before rigging:
  horns, purple eyes, chest-face eyes/nose/mouth, armor, claws.
- Decontaminate background color baked into basecolor (Rin pink lesson);
  purple eye flames + ooze are effect layers, strip if baked, rebuild as FX.

## 2. Clean / retopo
- Simplify to game budget (~60k tris target, UV-preserved, Rin precedent),
  keep chest-face rings/mouth and horn silhouette readable at select size.
- Separate meshes where animation needs them: chest mouth upper/lower,
  tongue, spider limbs (6), tentacles (4), skirt tassets, hair.

## 3. Rig — Tekken 8 + WWE 2K26 floor/gate (PR #2026 standard)
- ≥65 bones: spine chain, neck/head, jaw (helm), fingers 15/hand, toes,
  plus **chest-face rig**: chest jaw/mouth aperture, tongue chain,
  chest-eye look targets, core orb pulse morph.
- **Extra-limb chains**: spider limb ×6 (3 joints + claw each),
  tentacle ×4 (spline chain, sucker side marked), all with
  capsule colliders + self-collision vs body/armor/each other.
- Colliders per bone, weights normalized, no candy-wrapper twist
  (Scimitar hand lesson), crouch bend ≥60° joints not scale, chest
  mouth open ≥20° with cavity/tongue (GNM-measured, PR #2026).
- Auto-rig route: Tripo auto-rig if exported, else UniRig/Mixamo body +
  hand-authored extra-limb/chest chains. Gate FAIL = not fielded.

## 4. Gigas wiring (owner lock: Retsu = Gigas, everything)
- Retarget Gigas bank `assets/anim/t7/crz/` stance/graph/throws +
  t7-gigas moveset (103 moves held, PR #2031) onto new skeleton.
- Own generic bank `t7_gigas` 20/20 slots (bake owed, named gap) —
  never Jin/Steve/Bryan generic. Skull sole Bryan untouched.
- Hit effects: Gigas effects + Retsu layer (purple eye flame, black
  ooze splatter on hit, chest-mouth snap on throws/rage).

## 5. Transformation — spider/tentacle form (owner spec 2026-12-23)
- **Tentacles + spider limbs come out of his back.** Base form = armored
  samurai only; transformation deploys 6 spider limbs + 4 tentacles
  from back/hips, matching `retsu-spider-tentacle-form.jpg`.
- **Gradual, Tekken 8-style escalation** (like Devil Jin / Kazuya devil
  form build-up): not instant full form —
  - Stage 0 base: ooze light drip, purple eyes lit.
  - Stage 1 (damage taken / round progress): ooze drips more, chest
    mouth cracks open, first tentacles/limbs emerge from back.
  - Stage 2: full spider/tentacle deployment, ooze heavy (drips,
    puddles, splatter), chest face fully expressive.
  - Rage/heat equivalent: max ooze + eye-flame flare + chest-mouth roar.
  - Exact triggers/thresholds/cost = owner call, owed; stages wired
    data-driven so numbers tune without re-rigging.
- **Ooze escalates as he fights**: liquid-library black-ooze preset
  (PR #2034), emitter rate/viscosity/puddle decals scale with stage +
  damage; drips from limbs, armor seams, chest mouth.
- Extra limbs animate in stance/idle (menace sway, ground taps),
  strike/grapple assists in moves where Gigas kit allows, colliders live
  only when deployed (no invisible-limb hits in base form).

## 6. Chest-face emotes / expressions / zoom (owner spec 2026-12-23)
- Chest face is an expressive second face: target eyes blink/track/
  widen, gold nose flare, red mouth closed→open→tongue out→roar,
  core orb pulse. Emote set: idle, taunt, win, lose, rage, hurt,
  throw, KO — mapped to match states + selectable taunts.
- **Zoom moments**: camera push-in on chest face for intro, transformation
  stage-up, rage art, win pose — Tekken 8 cinematic framing, face fills
  frame, ooze/tongue detail readable. Select-screen card can zoom too.
- Helm face emotes in parallel: purple eye flame intensity/shape.

## 7. Card / select proof
- Recapture portrait from real model in-engine (replace Bryan donor card),
  fighting stance angle, chest face readable, hand/claw untwist check.
- Proof set: turntable, stance, crouch, chest-mouth open/close, tongue,
  transformation stages 0→1→2, ooze escalation, emote sheet, zoom shot,
  fight clip vs Skull (vessel vs soul). Show owner individually.

## Denominators at prep time
- Concept 4/4, pipeline spec 1/1, model 0/1 (owner generating),
  rig 0/1, Gigas-on-new-body 0/1, transformation 0/1, card recapture 0/1.
  All unblocked except model arrival + owner trigger/threshold calls.

— Muse Cape
