# Tekken / Tekken 8 cutscene systems — pulled in before building
Owner: cutscenes with actual 3D models; pull everything Tekken 8 / all Tekken
games use to make cutscenes before we start, then start. — Muse Cape

## What Tekken story cutscenes are built from (clean-room, no proprietary data)
Real-time in-engine scenes on the fight models/stages: cinematic camera
director (intro/prefight dialogue shots easing into fight framing), facial
animation rigs (jaw/lips/brows/eyes, FACS-style), lip-sync to recorded VO,
body acting clips layered over stance/idle, stage-matched 3-point lighting +
practicals, post (letterbox, DOF, motion blur, ACES tonemap), dialogue +
subtitles, QTE prompts in story fights, announcer ROUND/FIGHT handoff with
no load cut, skip-to-fight. Tekken 8 adds seamless cutscene→fight camera
continuity and Heat/Rage cinematic cameras (see tekken-camera audit PR #2112).

## Denominator — 12 systems, honest status
Wired 7 / partial 4 / missing 1 (game/js/tekken-cutscene.js CUTSCENE_SYSTEMS):
- wired: camera director, lip-sync viseme track, lighting rigs, dialogue/
  subtitles, QTE windows/branches, seamless transition, skip
- partial: facial/FACS (Rin baked jaw/tongue/corners/morphs; roster 0/83
  audited), body acting (stance/idle layers; bespoke per-scene owed), post
  (letterbox/vignette/ACES descriptor; DOF/motion-blur engine hookup owed),
  announcer (cards wired; audio cue hookup owed)
- missing: recorded voice lines (never TTS for owner lines)

## Rin Fight 1 (BYOU/Zui) actual models
- Rin: rin-approved-combined.glb OWNER-LOCKED, kunimitsu_stance +
  creepy_smile, FACS/talk clips held in GLB (14 clips)
- Zui: zui.glb actual Tripo model, 1.57M verts, CMU135_04_boxing held;
  Steve stance clip owed (Zui sole Steve canon) — named, not faked
- Beats: 49 DAYS → face assembly → BYOU arrival → Zui line → Rin line
  (+QTE) → stance-lock → ROUND 1 → FIGHT control handoff, camera continuous
- Proof: software point-splat render of actual GLB geometry/textures,
  skinned poses — labelled not in-engine; in-engine capture owed

## Owed
Engine hookup (renderer DOF/motion blur, announcer/VO audio), roster facial
rigs, bespoke body acting per scene, Zui Steve stance, in-engine capture.
Merge green-only after #2111/#2112/#2116 stack.
— Muse Cape
