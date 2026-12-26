# Western Heart — What remains for 100% working (2026-12-25)

Direct answer: **No. Character models and movesets are not all working/perfected yet.**

Verified fresh 2026-12-25 evening: main `505cedde`, **168 open PRs**.
Merged Dec 25: #2141 Opening Fight Scene, #2146 universal quality lock,
#2163 repo-landing sweep, #2160 FightingEngine verdict, #2159 recovered files,
#2093 Rin v19. Open with failing checks at audit time: #2164 Void Grid/Liminal
(2 fail), #2165 hit effects (2 fail), #2161 arena+clean (1 fail),
#2158 Okashii bake (2 fail + 1 cancelled). Merge green-only; queued/mergeable ≠ merged.

## Denominators (do not mix)
- Selectable on main: **84/84** (PR #2161 audit). Madelyn = test rig, excluded
  from fighter denominators → **83 fighters** for clean/bake counts.
- Okashii Gyōza bake stack #2158 not merged → roster not yet 85 selectable.
- Attires: 165 slots / 159 fieldable (6 unrigged never fielded).
- Arenas: **49** on main registry (Canon 8 + Cape 2 + T3 15 + UR 6 + SunRa 1 +
  NoMercy 17); Rin-story 7 more in unmerged #2117/#2124; Void Grid rename +
  Liminal Sketchfab interim in unmerged #2164.

## Models — not perfected
- Dynamic clean on main: **19/83 = 22.9%** (#2161/#2149). 64/83 not clean-proven.
- Universal quality-lock runtime: 83/83 (#2146 merged) — a floor/gate, not proof
  each model is perfect.
- Bake audit (#2123/#2125, Dec 24): approved bake candidate **1/83 Rin**
  (since: Rin jaw-crack bake + Zui tangent bake landed via #2141);
  verdict-then-bake 2/83 Retsu/Kai; **broken fix-first 31/83** (zen, demonio,
  phantom, diablo, skull, kinpo, waterfall, burger, scimitar, dio, michiko,
  star, thor, slice, docfrank, charger, dorowani, chatur, pond, ryusan, tobi,
  megami, menajerii, kronos, deathfang, koreshi, rave, vainabel, chordz,
  gashadokuro, aotsuki); unverified audit+verdict 49/83; model URL unresolved 27/83.
- 43 owner-named broken cards: 32/43 refitted in #2010, 11 spec-only then;
  deep-refit 11 in #2038, in-engine recapture/dynamic gate 0/11 then.
- In-engine full-body capture was 0/83 (Dec 22 showcase); no later all-roster
  in-engine recapture has landed. Software proofs ≠ in-engine proof.
- Still owed per model: source-topology/PBR audit, rig/weights/facing, fingers,
  authored LOD1/2, select-card recapture, owner eye verdict, then bake.
- Nine Souls own bodies: Sha/Jin missing, Byou portrait-only (Dec 23 audit).
- Gyōza/Okashii: model+eyes12 bake in #2158 stack, merge + in-engine check owed.
- Zui pinky zero-mass weights owed. Megami two-file afro/lashes/hair owed.
  Scimitar hand-only recapture verdict owed. Tarzanian Devil selectable,
  58-joint, moveset assignment decision owed.

## Movesets — not perfected
- No fighter has a fully owner-verdicted, in-engine, every-input moveset proof.
- Generic fallback largely retired (#2035: Demonio sole Jin, Zui sole Steve;
  #2042/#2039/#2040 UR proxy retired, explicit-null 8 no generic), but:
  - Kai/Noctis: 55/106 rows wired, 51 unresolved (#2057).
  - Tou/Geese: 31/106 wired, 75 unresolved (#2059).
  - Star/Christie: bank 12/20, 8/20 clip bytes not held, row rebuild owed (#2061).
  - Gyōza/Feng: 106/166 resolved, 60 unresolved (#2009).
  - Burger/Bob + forms: rows/packs wired in stages; Kusaregedo must retarget
    onto Burger 3D body (Demon form) — not done; bridge relief mesh rejected.
  - Urban Reign: inputs 529/944, 461 blocked-unproven, eye verdict owed (#2060).
  - Null-8: Charger/Blanka, Kronos/Zangief, Deathfang/Iori, Koreshi/Kakashi,
    Bannon/Jeffry clip bytes 0 — need owned readable PC installs (SF6/KOF XV/
    Storm/VF5). SF6 frame data only (#2149); T8 frame 43/43, meshes/clips/
    arenas/facial/voice **0 held** (#2131).
  - DOA6 12,816 clips held, fight-move map 0; Def Jam playable clips 0
    (.orl/.ord); AKI/KOC2 retarget/eye proof owed (#2055).
  - Master Sensei Leroy frame data missing; Byou/Wang 7/20, Kevin/Baek 13/20
    at last counts; unassigned T7 bases Kazumi/Fahkumram/Marduk/Claudio/
    Eliza/Kazuya/Leo/Lidia — no invented fighters to spend them.
  - Rin/Kunimitsu: graph 997/2,309 reachable, clips 730/731, T8 anim 0;
    main rin.json Jin→Kunimitsu replacement + hand candidate #2119
    incorporation must be re-verified on newest baked base.

## Rest of game to 100%
1. Merge discipline: 168 open PRs triaged — merge green-only in dependency
   order, close superseded/unused (old Rin bases, Star-Eliza, hand-tooled
   tentacles/splat/decimated proofs, old ooze/aura). Never merge past red.
2. Arenas: last-5 No Mercy untextured/blocky (#2161), pano dressing, T3/UR/NM
   fidelity, Liminal Map006 extract 0/9 (Sketchfab interim only), Void Grid
   rename merge, in-engine captures all arenas, round-evolution triggers.
3. Opening Fight Scene: bespoke intros 81/83 owed, voice lines recorded
   (never TTS), in-engine realtime capture. Timing/camera/quality locks hold.
4. Story: Rin 20 fights / 21–22 cutscenes — docs/runtime partial (#2111/#2112/
   #2116/#2122/#2126 unmerged), 19 movie cutscenes to build realtime,
   arena/game-loop hookup, announcer/voice.
5. Modes/systems: 12 modes registered; wrestling cover/lock poses, menu
   entry, count-out; announcer ear verdict + menu slots; device playtest;
   rollback unverified; hit-effects picker UI + in-match proof (#2165).
6. Liquid/aura: RIN Mouth Slime + locked Tekken aura restored in #2141;
   in-engine Rin/Retsu capture, SSFR/WebGPU hookup owed. Runtime, never baked.
7. Character creator: live generators, retopology, GNM anatomy, classic CAW,
   in-engine proof, roster gate.
8. Owner decisions owed: Demonio devil trigger/cost/model, Retsu transform
   thresholds/model, Tarzanian moveset, Def Jam assignment, announcer ear,
   device playtest. Rights/provenance: retail extracts internal reference;
   shipping needs clean-room/original or licensed material.

## Definition of 100%
83/83 (85 selectable with Okashii) models clean in-engine + owner verdict +
baked approved; every moveset row wired to a real clip, no generic/null,
in-engine contact/facing proof; 49+7 arenas Tekken-8-quality in-engine;
12 modes + story complete; announcer/voice recorded; CI green on main;
owner device playtest passed. None of those denominators is at 100% today
except selectable 84/84, quality-lock runtime 83/83, T8 frame data 43/43,
and announcer clips wired (ear verdict owed).

— Muse Cape
