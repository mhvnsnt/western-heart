# Character Creation — AI generation + classic CAW, one pipeline (2026-12-23)

Owner ask: pull the Hunyuan Rin pipeline into the game so character creation
can generate a 3D model in-game with auto-rigging, actual mouth/eyes/organs/
bones/joints/meshes/morphs/apertures/teeth/tongue — or statue-only and rig
it yourself — then customize; plus classic WWE 2K + Tekken creation combined.
Upgrade Rin: white body, black linework around teeth / inside mouth.

## How Rin v5 was made (the pipeline being pulled in)
1. Owner-approved T-pose render (measured Truth proportions, pink bg,
   **black aura NOT baked in — engine after-effect only**).
2. Image-to-3D: Hunyuan3D shape via free mirror Space `hy3dlab/image-to-3d`
   (official Tencent Hunyuan3D-2.1 Space quota-blocked anon), steps 30,
   octree 256, target 40k faces → GLB 20,002 verts / 40,000 faces, untextured
   white statue, no rig/jaw, grin fused. Tripo is the parallel route
   (owner running generation; expected edge texture/PBR + quad + auto-rig).
3. **No generator** (Tripo/Hunyuan/Meshy/Rodin/TRELLIS) outputs mouth
   aperture, oral cavity, separate teeth, tongue, eyes-as-organs or jaw.
   Every auto-rigger is biped-body only. So the full character =
   **AI-generated body + pipeline anatomy/rig stage** — that stage is what
   this PR wires in, and Rin v6 is its first proof.

## Rin v6 upgrade (this PR)
`tools/character-creation/rin_upgrade.py` on the Hunyuan statue →
`roster/rin/source/rin-v6-rigged.glb` (1.41 MB):
- **Texture/linework:** vertex-color texture — white body, black mouth
  outline, black separators between teeth, black upper/lower split, dark
  recessed cavity shading (467 linework/cavity verts).
- **Anatomy meshes:** separate teeth 9 upper (head) / 8 lower (jaw),
  dark oral-cavity shell, tongue (jaw). Rin has no eyes by canon — eyes
  toggle OFF for him, ON available for other creations.
- **Rig:** 23 joints incl. jaw/toes, segment-distance auto-rig skin
  weights (top-4), clips `mouth_open`, `fight_stance`, `crouch`
  (thigh/shin/ankle bend, no Y-scale).
- Proof: `proof/char-creation-gen/rin-v6-proof.png` + turntable gif —
  **software FK render, not in-engine capture**, labeled on sheet.
  Honest flaws: cavity reads wide/black at close zoom, crouch weight
  tearing at hips, teeth boxy. Next quality pass below.

## Upgrade path (quality/texture from the start)
1. **Texture paint stage:** Hunyuan3D paint / Tripo PBR from the approved
   render (multi-view) instead of vertex colors; Rin stays white + black
   teeth/mouth linework painted from the render's grin.
2. **Higher geometry:** octree 384–512, 80–150k faces, Smart Mesh/quad
   retopology (Tripo) → fingers/toes/teeth separation survives.
3. **Better rig:** Tripo Auto-Rig / UniRig / Mixamo replace segment-weight
   baseline; keep jaw + anatomy joints merged in.
4. **Anatomy v2:** carve true aperture into head mesh (boolean along grin
   curve), cavity inset fitted to carve, sculpted teeth, eye spheres +
   eyelid morphs, organ set (heart/lungs/brain — gore/damage states),
   morph targets (mouth/eyes/brow/body sliders).
5. **In-engine:** load GLB in creation suite preview, select-card + fight
   proof, aura shader after-effect.

## Wired in this PR
- `game/js/gen-pipeline.js` — pure state machine, 3 modes on one 8-stage
  spine: `ai` (image/text→generate→texture→rig→anatomy→customize→
  validate→export), `statue` (import GLB, anatomy all OFF, rig yourself),
  `classic` (WWE/Tekken CAW). Anatomy toggles: mouth aperture, oral
  cavity, teeth, tongue, eyes, organs, morphs, jaw — each OFF-able.
  `coverage()` honest x/y denominators; `toRosterRecord()` /
  `toCustomizationJson()` hand off to existing suite `profile.js` path
  (one serialization, no fork). Tests 17/17 (`node --test`).
- `game/character-creation.html` — creation screen wiring the module:
  mode picker, stage checklist with live coverage, anatomy toggles,
  classic source picker, export record preview.
- Catalog data: generators (Hunyuan free, Tripo freemium, TRELLIS free),
  riggers (Tripo/UniRig/Mixamo/segment-baseline/manual), classic sources
  with held denominators: No Mercy 220 body parts / 2,431 attire / 118
  faces, WMXIX 1,200 CAW meshes, Def Jam 22,360 indexed / 1,218 GLB
  `geometry_pending`, Tekken 16-slot spine, WWE 2K documented (no
  invented count). External generators/riggers honestly `held:false,
  wired:false` — in-game calls to them are the next lane (API keys via
  Secure Vault / repo secrets, never plaintext).

## Denominators (honest)
- Pipeline stages wired as state/coverage/gate/export: 8/8.
- Live in-game generation calls (Hunyuan/Tripo from game UI): 0/2 — spec.
- Anatomy proof on Rin: mouth/teeth/cavity/tongue/jaw 5/5 present,
  eyes/organs/morphs 0/3 (canon-off / next pass).
- Classic CAW sources cataloged 5/5, geometry-ready varies (Def Jam
  pending conversion, see DEFJAM-CAW-WIRING.md).
- In-engine capture of v6: 0/1 (software render proof only).

— Muse Cape
