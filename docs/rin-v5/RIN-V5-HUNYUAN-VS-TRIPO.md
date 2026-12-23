# Rin v5 — approved render → Hunyuan3D generated, Tripo compare pending (2026-12-23)

Owner approved render: `ref/rin-approved.png` (muscular/toned upper body+pelvis,
softer legs, ears, recessed separate-looking teeth, toes+fingers, pink bg,
**black aura NOT baked in — engine after-effect only**).

## Hunyuan3D — DONE, GLB downloaded
- Official Tencent Hunyuan3D-2.1 HF Space: `/generation_all` refused
  (270s GPU > anon max), `/shape_generation` refused (ZeroGPU anon quota
  exceeded, HF token required). Logs in `gen/hunyuan*.log`.
- Mirror Space `hy3dlab/image-to-3d` (Hunyuan3D shape, hy3d.dev): **succeeded**
  from approved render (768px), steps 30, octree 256, target 40k faces.
- Output: `gen/rin-hunyuan.glb` 705 KB, **20,002 verts / 40,000 faces**,
  extents 1.94 × 1.96 × 0.40 (arm span ≈ height, aspect preserved),
  + `gen/rin-hunyuan.obj` 1.4 MB. **Untextured white mesh, no rig, no jaw,
  grin fused/shallow** — exactly as predicted for every generator.
- Proof: `proof/rin-hunyuan-proof.png` (approved vs front/3-4/side/back,
  software shaded render, honest label), `proof/rin-hunyuan-turntable.gif`.
- Eye check vs approved: proportions/ears/toned upper body held; legs came
  back more muscular than approved softer legs; grin depth shallow, teeth
  not separate; toes/fingers merged at 40k. Owner verdict owed.

## Tripo — compare owed, browser lane (parent)
Generic subagent cannot operate live browser. Parent browser task must:
studio.tripo3d.ai → Google sign-in **fmmg.mars@gmail.com** (not
marquiswhitacre; owner saved login, account switch in Google window) →
upload `ref/rin-approved.png` → Image-to-3D → Smart Mesh ≤50k →
Auto-Rig Mixamo if free export allows → download GLB. No purchase.
Then side-by-side turntable vs Hunyuan above, owner picks body.
Expected Tripo edge: texture/PBR + quad topology + in-tool rig.
Expected shared gap: no oral cavity / separate teeth / jaw joint.

## Mouth surgery plan (on winning mesh, disclosed, not hand-tooled body)
1. Locate grin band on head mesh; carve aperture along grin curve.
2. Inset dark oral-cavity shell behind aperture (interior material, no aura).
3. Separate big prominent square teeth: upper row parented to head,
   lower row parented to jaw; gaps between teeth preserved.
4. Jaw bone at ear/TMJ height + lower-face/chin weights; mouth_open clip
   (jaw rotate, cavity/teeth follow), grin_taunt, fight_stance, crouch FK
   (thigh/shin/ankle bend, no Y-scale).
5. Body rig: Tripo Auto-Rig if exported, else UniRig/Mixamo on GLB;
   verify skeleton/joints in-engine, select-card + fight proof.
6. Black aura: engine shader/particle after-effect around silhouette,
   never in GLB texture/geometry.

## Files
- `ref/rin-approved.png` / `.jpg` inputs, `gen/rin-hunyuan.glb/.obj`
- `proof/rin-hunyuan-proof.png`, `proof/rin-hunyuan-turntable.gif`
- `gen_hy3dlab.py` (working mirror script), `gen_hunyuan_approved.py`
  (official Space, quota-blocked), logs in `gen/`

— Muse Cape (Rin v5 Hunyuan lane)
