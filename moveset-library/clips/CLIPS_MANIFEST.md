# CLIPS MANIFEST — Dural / Jeffry / Bass / Christie animation hunt (2026-12-14)

Boss order: "you gotta go find and pull the clips from somewhere. The missing ones, the missing animation clips."

**PARTIAL — headline first: zero extracted 3D animation clips for any of the four exist in any community source checked.** All eight source families were hunted (Tekken mods, DOA5/6 modding, XNALara/XPS, MMD, Models Resource, GitHub, SFM/GMod Workshop, archive.org). Communities distribute rigged models, costume swaps, pose packs, and converter tools — not extracted VF/DOA fight clips. What was pulled is staged below with honest labels. Per-lane detail with source URLs: CLIPS_MANIFEST.tekken-github.md, CLIPS_MANIFEST.doa-workshop.md, CLIPS_MANIFEST.xnalara-mmd.md, CLIPS_MANIFEST.models-archive.md.

Total staged: ~600 MB across dural/, jeffry/, bass/, christie/.

## Dural (Virtua Fighter) — 0 clips
- `dural/IA_vf5fs_dural.zip` 72.3 MB ⚠️>35MB and `dural/IA_vf5fs_dural.7z` 74.3 MB ⚠️>35MB — VF5FS XPS rigged model (106 bones, glass/gold/metal/oil/stone variants), archive.org. Model-with-rig, no clips.
- `dural/vf1_pack_2.zip` 64.1 MB ⚠️>35MB — crypt-XPS VF1-style pack from VF5US (Dural + Shun/Lion/Aoi/Taka), 9 XPS rigged models, zero clips/poses.
- Tools (547,912 B): MikuMikuLibrary (VF5 models+motions converter, no sample data), PyFArc (VF5 archive unpacker), bpy_virtuafighter5 (model import, no animation), noesis-project-diva (VF5 models only).
- TekkenMods: 0 Dural mods. SFM/GMod Workshop: no Dural item. MMD: no Dural model/motion. Models Resource has Dural models (VF5FS/32X/Superstars) but Cloudflare-403 to curl — URLs in lane manifest for a live-browser pull.

## Jeffry McWild (Virtua Fighter) — 0 extracted clips; fan-made generic motion only
- `jeffry/bowlroll_100511_spinach_fight_scene_motion.zip`, `bowlroll_68234_spinach_fight_motion1.zip`, `bowlroll_7234_hiro_bajiquan_motion.zip` (0.58 MB total) — 86 fan-made MMD .vmd fight clips (combos, guard, down, damaged, knockback, Bajiquan). Generic, NOT Jeffry-specific, NOT extracted.
- `jeffry/IA_Jeffry_MUGEN_CVS-POTS_NexusGaming.zip` 4.89 MB — fan-made 2D MUGEN Jeffry, Animation.air with 210 actions. Fan-made 2D, not 3D, not extracted.
- Same 4 VF5 tool zips as Dural (547,912 B).
- No Jeffry 3D rig pulled: crypt-XPS VF1 Pack 1 (116 MB, Mega) blocked by Mega bandwidth limit — retry after reset. TekkenMods/SFM/GMod/MMD: nothing.

## Bass Armstrong (Dead or Alive) — 0 clips, weakest of the four
- `bass/DOA5_Bass_Armstrong_GMod_1132333617.gma` 4.0 MB — DOA5 Bass GMod ragdoll (XNALara port); inner .mdl verified: exactly 1 sequence (`ragdoll`). Model-with-rig, NOT a clip.
- `bass/IA_Dead_or_Alive_2_Blender_Models.zip` 33.9 MB — DOA2 all-character pack; Bass = BAS00–03 raw .bin parts + PNGs, no .blend/.fbx inside.
- Tools (36.3 MB): Joschuka Project-G1M + fmt_g1m (DOA6 G1A/G2A skeletal-animation converters), eArmada8/gust_stuff 35.9 MB ⚠️>35MB (G1A→glTF converter, bulk is tutorial images), Raq1 DOA5-Model-Tool (models only), VincentNLOBJ/chrtool (DOA2 extractor), eterniti/redelbe (DOA6 mod loader). No sample animation data in any.
- XPS Bass models exist but unauthenticated downloads dead/walled (SendSpace dead, Baidu unusable, DeviantArt download button needs signed-in browser). No Bass .MPM (Private Paradise is girls-only). Nexus Bass = costumes. Models Resource DOA4 Bass FBX (4 costumes) Cloudflare-403 — browser pull candidate, best rigged Bass available.

## Christie (Dead or Alive) — 0 clips; models, poses, costume swaps
- XPS rigged models: `DOA5U_Christie_Sports_v2_by_Zareef.7z` 13.2 MB, `yandex_christie2_xps.zip` 11.5 MB, 7× IA Zareef DOA5/5LR models (11.6–17.5 MB each), `IA_DOA5Infinite_Christie.rar` 2.9 MB, 3× IA bikini XPS items (16.2 MB, 36.3 MB ⚠️>35MB, 38.0 MB ⚠️>35MB).
- `christie/DOA5_Christie_GMod_870161699.gma` 22.9 MB — suit+dress ragdolls, 1 ragdoll sequence each. Model-with-rig.
- `christie/DOA_Pose_Collection_StayDown_Rehabhardcore.rar` 76.1 MB ⚠️>35MB — 30 fan-made static DOA poses incl. Christie. Poses, NOT clips.
- Tekken costume swaps (20.5 MB, fan-made .pak, host character's animations, NOT Christie's): Anna Serpent Catsuit, Christie Costume 29, T8 Leo DOA5 Christie Sports.
- Same DOA tool zips as Bass (373,002 B; gust_stuff shared from bass/).
- Blocked: Nexus Christie .MPM dance pack (mod 236, fan-assembled Autolink) + DOA5.5 pack (666) + DOA6 custom-moves mod (189) — Nexus login wall, needs signed-in browser session.

## Files over 35 MB (flagged, not split — upload batching)
dural/IA_vf5fs_dural.7z 74.3 MB · dural/IA_vf5fs_dural.zip 72.3 MB · dural/vf1_pack_2.zip 64.1 MB · christie/DOA_Pose_Collection_StayDown_Rehabhardcore.rar 76.1 MB · christie/IA_generic-item.mesh_20260523_1923.zip 38.0 MB · christie/IA_generic-item.mesh_20260523.zip 36.3 MB · bass/eArmada8_gust_stuff.zip 35.9 MB.

## What remains missing / real route to clips
Extracted fight clips for all four. They are not distributed anywhere checked; they have to be made by running the staged converters on owned game files: VF5 via PyFArc → MikuMikuLibrary motions (Dural/Jeffry); DOA6 G2A via Project-G1M/gust_stuff (Bass/Christie — both are in DOA6). DOA5LR has no public animation converter. Also pending retry/browser pulls: Mega VF1 Pack 1 (Jeffry rig), DeviantArt Bass XPS, Nexus Christie .MPM pack, Models Resource DOA4 Bass/Christie FBX + Dural models, CPU King DOA5LR moveset .bin files (BASS_UPD04.bin / CHRISTIE_UPD05.bin, Mega 509-blocked).
