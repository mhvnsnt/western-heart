# FightingEngine Tools Registry — USE THESE, NO HAND-TOOLING

Owner order 2026-12-25: FightingEngine wired/merged clean, use it to finish the
unfinished game; find everything that helps build the rest, label/file it so
agents use it and do not hand-tool or use broken substitutes.

Held: FightingEngine 0.1.0, 4,149 files, hash-verified, extracted local
`~/workspace/western-heart-fightingengine-dec25/extracted/`. License: editor/
player/tools proprietary, NOT redistributed into this public repo; registry,
formats, templates, presets and exporter live here. Players/agents use their
own held copy. Blender add-on GPL-3.0+.

## Agent rule (binding)
Before building any character/moveset/arena/menu/reaction/retarget piece by
hand, check this registry first. If a FightingEngine tool/format/preset covers
it, use that route. Hand-tooled/broken substitutes are a FAIL. Reskin rule:
import base, keep animations/moveset/reactions/hitboxes, replace model/skin/
name/voice with Western Heart identity, or attach to the WH character who
already carries that moveset. Western Heart is 3D MUGEN with our characters.

## Extractors / importers / converters
- `Tools/Blender/fightingengine_rig-0.11.1.zip` — Blender rig/import add-on
  (GPL-3.0+): import model, rig, export character pack. How trailer
  Link/Jin/Bloody Roar tiger got in.
- `Runtime/bin/retarget_bridge.exe`, `inspect_retarget.exe` — retarget
  motions between skeletons + inspect mapping. Use for roster-wide moves.
- `Runtime/engine/tools/prepare_blender_character_pack.pyc`,
  `glb_asset.pyc`, `godot_bone_mapping.pyc`, `bone_roles.pyc`,
  `author_reference_pose.pyc`, `reference_pose_presets.pyc`,
  `retarget_reference.pyc` — character pack prep, GLB handling, bone mapping.
- `Runtime/engine/tools/export_package.pyc`, `package_file.pyc`,
  `package_scripts.pyc`, `collect_stage.pyc`, `stage_bundle.pyc`,
  `material_bundle.pyc`, `material_maker/` — match-pack/stage/material export.
- `Runtime/engine/tools/motion_catalog.pyc`, `motion_library.pyc`,
  `animation_binding/labels/layer/sheet/timing.pyc` — motion library/binding.

## Validators / checkers (gate every piece)
- `Runtime/bin/check_game_roster.exe`, `check_stage_bundle.exe`,
  `check_screen_pack.exe`, `check_match_playback.exe`,
  `inspect_material_bundle.exe`
- Validation modules: `body_geometry_validation`, `character_readiness`,
  `collider_patch_validation`, `command/condition/controller/cycle_motion/
  event/facing/flight/frame_damage/juggle/movement/recovery/reversal/
  ribbon_mesh/state_lifecycle/timing/vitals_validation.pyc`
- `Runtime/Player/render_character_card.exe`, `render_stage.exe`,
  `stage_live.exe` — proof renders for eye-check panels.

## Engine / editor / match runners
- `Editor.exe`, `Runtime/bin/fightingengine_editor.exe`,
  `fightingengine_studio.dll`, `standalone_editor.pyc` — authoring.
- `Game.exe`, `Runtime/Player/fightingengine_sokol.exe` — player.
- `Runtime/bin/headless_match.exe`, `training_match.exe`,
  `training_client/package.pyc` — headless/training/AI matches, proof runs.
- `fightingengine_pads.dll` — controller input.

## Formats (wire Western Heart data into these)
`.fecmd` commands, `.festate` states, `.fepose` poses, `.fedef` definitions,
`.feanim` animation, `.feshape` body/push shapes, `fighter.json` skeleton/
mesh, `character.json`, `stage.json`, screenpack `system.json`/`fight.json`,
roster/scene templates `SDK/Templates/{roster,scene}.json`.
Exporter in repo: `game/js/mugen3d-export.js`
(`buildFightingEngineRoster()`, `buildReskinImportPlan()`), registry
`game/data/mugen3d/fightingengine-0.1.0-registry.json`, full 4,149-file
manifest `game/data/mugen3d/fightingengine-0.1.0-file-manifest.json`,
Pantera pilot `game/data/mugen3d/pilot-pantera.json`, tests
`test/mugen3d-export.test.mjs` + `tools/ci/mugen3d-export.test.mjs`.

## Presets / templates / sample content
- `SDK/Presets/Movement` (12), `DefaultReactions` (39), `Camera` (3),
  `rigs.json`, `strikes.json`, `universal-body.feshape`,
  `universal-push.feshape` — attach roster-wide, do not hand-author.
- FightMan (+Blaze): template fighter, 11 attacks, 158 states/commands,
  reactions/motions/audio/effects/portraits — reskin base, identity owner pick.
- TrappedUnderIce stage: arena format reference for all 49 arenas.
- Default screenpack: menus/HUD/health/gauge/KO graphics, fonts, sounds.
- Round calls: Round 1-9/Final/Fight/KO/Time Up/Double KO/Draw/Ring Out
  (per-asset CC-BY/MIT; WH announcer chain stays DEFAULT, Sun Ra canon).

## Docs (read before authoring)
`SDK/Documentation/en/guide/` 01-state-lab, 02-character, 03-motion,
04-match-pack, 05-screenpack, 06-reactions, 07-flight, 08-objects,
09-timeline, 10-states, 11-commands, 12-triggers, 13-controllers,
14-resources, 15-index, 16-extended, 17-states-list, 18-motions-list,
19-retargeting, 20-shared-motions, 21-blender-stages, 22-known-issues,
first-trial; `creator-kit.md`; Manual HTML.

## Finish-the-game mapping
- Roster/moves: retarget_bridge + motion_library + presets -> clean waves.
- Arenas: stage_bundle/collect_stage/render_stage + TrappedUnderIce format.
- Menus/HUD: screenpack format + check_screen_pack.
- Reactions/collision: DefaultReactions + universal body/push shapes.
- Story mode: roster/scene templates + match-pack format.
- Proof: headless_match + render_character_card/render_stage, eye-checked.
Owed: in-engine pilot (Windows build; Linux coming), merge PR #2160 in
Netlify batch, FightMan reskin identity.

— Muse Fringe
