# Okashii Gyoza blink + talk — Google GNM interior (Dec 24, 2026) — Muse Fringe

Owner: cut mouth aperture with Google GNM, blink + talk, whole-face
anatomy (brows/nostrils/jawline move, blink crosses whole eye), full
interior teeth/gums/tongue/palate/uvula/pharynx sock as held GNM donor.
Stacked on PR #2134 (lock) / #2130 / #2110 waist-arm fix / #2092.
Base model byte-identical to that stack's model-rigged.glb
(sha256 1af90e50d420068cb1e8790e382affdafa31e26058e12664b2d1591cc589e3ec,
blob eae62f90). Approved clean Tripo monk default + Feng Wei moves
untouched except face aperture cuts, Jaw bone, lower-face jaw weights,
morph targets. Face/head-twist lane files not touched.

## Donors (held, measured, no procedural substitutes)
- Oral interior: Kevin canonical GNM interior parts — teeth upper/lower,
  gums upper/lower, tongue (+up/out/groove/retract morphs), GNM mouth
  sock, soft palate, uvula (+sway morphs), pharynx. Fitted s=0.92 to
  measured mouth (seam y1.5295, lips front z0.065; teeth front z0.044,
  recessed behind lips). Upper teeth/gums/palate/uvula/pharynx rigid
  Head; lower teeth/gums/tongue/sock rigid Jaw (single deform path).
- Eyes/lids: Google GNM donor pack eyeballs (sclera/iris/pupil groups)
  seated at measured eye centres (±0.038, 1.596), socket backing from
  donor globe, GNM lid patches trimmed to eye region, blink = GNM
  donorkey blink delta (travel 15.4mm, whole eye).
- Whole-face morph fields transferred from Kevin GNM-method head morphs
  + GNM donorkey OO by normalized landmark-frame correspondence,
  Laplacian-smoothed, symmetrized: blink_L/R, jaw_open, AA/OH/OO/EE/
  MM/FV, smile, brow_raise/furrow, nose_wrinkle, nostril_flare,
  cheek_raise, jawline_tense, squint, mouth_seal (18 targets, sparse
  glTF accessors, decode-verified).
- Real Jaw bone (54th joint, child of Head, TMJ pivot (0,1.588,-0.005));
  lower-face skin reweighted Head->Jaw by anatomical mask (1,051 verts
  jaw-dominant), chin drop 11.1mm at 12 degrees.
- Aperture cuts: mouth 35 tris, eyes 218 tris. Boundary edges 85 =
  the three aperture loops only, nonmanifold 0.
- Animation clip `blink_talk` baked in GLB (4s, no words): blink,
  EE/AA/MM/OH/OO/FV talk with jaw rotation, brow/nostril/cheek/
  jawline coupled, tongue morphs, blink, rest.

## Gates (proof/okashii-face-gnm-dec24/gates.json)
Blink eye coverage 100% L/R (lid at blink=1 over eye ellipse),
teeth front z0.044 vs lip plane 0.065 (no protrusion), weight-sum
error 5e-8, sparse morph decode error 1e-5, brow_raise mean travel
2.5mm, nostril_flare 1.1mm, jawline_tense 0.9mm in-region.
Proof: contact sheet (rest/blink/AA/OH/OO/EE/3-4/side) + closeup
blink+talk video, eye-checked. Rest mouth closed, teeth hidden;
talk opens with teeth/tongue visible; side view no oral clip-through.

## Honest defects / owed
- Software-raster proof (no Blender on this VM); in-engine three.js
  check owed (sparse morph accessors are standard glTF, verify loader).
- Lid patch facet shading in extreme closeup; teeth read small/jagged
  in software proof, smooth normals in GLB.
- Uvula/pharynx visible only at wide OH; tongue large-ish at AA stack.
- Model 34.4MB (sparse morphs; gltfpack repack owed as size pass).
- Owner eye verdict pending; roster/clean counts unchanged.

Signed: Muse Fringe
