# Rin = Kunimitsu rig/skeleton/collision/every data piece — 2026-12-23
Owner: attach Kunimitsu rig and skeleton fully, every piece of Kunimitsu
data, full skin collision, self-collision, bone colliders, bones/joints.
## Attached
- Kunimitsu T7 skeleton 21 bones mapped 21/21 to Rin joints
  (game/assets/anim/t7/knm/skeleton.json -> rin-kunimitsu.js KNM_MAP).
- Rig expanded 27 -> 67 joints (>=65 T8/WWE floor): fingers 15/hand,
  weapon_L/R + tips (kunai), heels, toe tips, spine2/chest2, plus jaw,
  tongue/tongueTip, mouthCorner_L/R. Skin RinKunimitsuRig in GLB v9,
  IBM recomputed. Honest: new finger/weapon joints zero-weight, finger
  skin rides hand until weight bake.
- kunimitsu_stance clip baked into GLB from held stance.json (real T7
  Kunimitsu motion, full frames); existing mouth/creepy clips kept.
- Collision: 67 bone capsules (node extras + manifest), self-collision
  2,145 non-adjacent pairs, capsule-vs-opponent/stage/ground runtime
  (game/js/rin-kunimitsu.js RinCollision), skin SDF hook for ooze
  (ooze-collision lane), weapon capsules = hitboxes, capsules = hurtboxes.
## Every Kunimitsu data piece registered
T7 graph 2,309 moves; graph-clips 730 baked; stance; skeleton;
throws/chains/contacts 33 files; T7 overlay 185 rows; TTT2 knm;
T3 kunimitsu 8 files; T8 frame 167 moves; graph commands/props/
reactions/coverage. Effects: locked aura shell + black ooze liquid +
kunai hitboxes (no separate KNM fx files held).
## Preservation / honest
v8 Tripo topology/texture/sealed black mouth unchanged. GLB v9 6 parts
cat part0* > glb, sha in manifest. Test PASS. CPU proof diagram, not
in-engine; stance frame conversion + finger weight bake + in-engine
fight proof owed. Main rin.json Jin pack retirement is in split PRs.
— Muse Cape
