# bf-maime: AshLane's fixed Maime in Western Heart (2026-12-06)

Owner: "AshLane has the best maime and maime is a guy" (2026-11-11); "Ashlane has the fixed maine and a lot of
stuff there like Bannon fixed and stuff too that Bannon and brutal fist don't have" (2026-11-11).

Before: roster/bf-maime/attires/attire1/model-rigged.glb (Brutal Fist pull-in) had no texture (15 untextured
materials), a 22-joint rig and Tripo's metallic 1.0 default; the material gate quarantined him, so Maime could not
be picked at all.

After: roster/bf-maime/attires/attire1/model-ashlane.glb = ashlanev2 public/models/cast/MAIME_skinned.glb (same
Tripo mesh, 18,108 triangles, textured 2048, 58-joint Mixamo rig) with metallic set to 0 by
tools/models/fix_tripo_metallic.mjs. The old file stays beside it.

- facing-rest-yaw0-90-180-270.png: tools/portraits/facing_probe.mjs rest renders; face at camera yaw 90, back at
  270, so +X like the other Brutal Fist meshes (game/assets/models/model-facing.json). Two small holes in the back
  of the mesh come from the Tripo source.
- fight-pantera-vs-maime.png / fight-poses.log: tools/anim/ab_pose_probe.mjs (pantera vs bf-maime): he faces his
  opponent, idles, takes a hit, jabs, kicks. His 1 plays T3 jin row 44, a clip an earlier audit flagged as a jumping
  jab: that is his Brutal Fist moveset wiring, older than this change, left for a moveset pass.
- Material gate: 225 keys, 13 quarantined (was 14); bf-maime passes.
