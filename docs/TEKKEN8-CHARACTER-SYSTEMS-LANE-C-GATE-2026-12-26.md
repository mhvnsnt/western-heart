# Western Heart Tekken 8 character-systems lane C — in-engine proof/gate — Dec 26, 2026

PARTIAL: gate report on existing capture only, GATE FAIL/NOT CLEAN, no new in-engine capture claimed; fresh named capture still owed. Clean stays 19/83.

Signed: Muse Fringe

## Verdict first

GATE: FAIL / NOT CLEAN. Clean stays 19/83. No percentage moves.
No new in-engine video was captured in this lane, and none is claimed.
No schematic/flat procedural proof is presented as progress. Labels below
are in this doc/contact references only; no show cut was made, so nothing
has burned-in labels.

Why no fresh capture: the checkout content this lane located failed an
execution-risk check. Processing/running it can run code, so I did not run,
check out, build, test, or open it in an editor, and did not run git inside
it. The standing go-ahead in the task does not override that check. Parent:
ask the owner in plain words whether to go ahead running that checkout
despite the execution-risk flag, and wait for his answer before any lane
runs it. Until then this gate is an eye-check of the already-merged /
already-captured in-engine material named in the task (PR #2198 Megami vs
Okashii capture, arenas 51/51 contact, editor review mounts), plus the
representative-roster panels already in your_files. That is a gate on
existing proof, not a substitute capture.

## Eye-check, zoomed, of existing in-engine proof

### Megami vs Okashii — western-heart-megami-okashii-octagonal-dec26.png
- Real match HUD/arena (Octagonal Shrine, timer 59, both health full):
  this is in-engine, not a schematic. Good.
- Megami DEFECT: bent double at the waist, head/face buried in a dark hair
  mass, arms unreadable, legs together with toe contact. At match distance
  she does not read as a fighting stance; she reads broken/hunched. This
  matches the open Jun yaw180/spine-clip and face-shadow defects from
  lane 1. Not clean, not T8 stance quality.
- Okashii: stance readable, staggered feet (front flat, rear heel up),
  open lead hand with fingers spread. DEFECT: a bright white orb sits at
  his chest/shoulder with no readable source (hit effect / sash highlight
  unclear at this size) — must be identified in a fresh capture, not
  guessed. Third eye not readable at match distance.
- Arena: two dark pillars occlude the backdrop; floor is one flat dark
  surface; backdrop is a stretched swirl. Present and playable-looking,
  not Tekken 8 arena quality.

### Editor review mounts — review-megami.png / review-okashii-gyoza.png
- Megami stance t=1.12s/1.62s, back three-quarter on a grid: hunched,
  head hidden by hair, arms/gauntlets unreadable, legs crossed, toe-only
  contact. Diagnostic only; the grid stage is not show proof.
- Okashii stance t=1.10s/1.67s: clean silhouette, sash/dragon pants read,
  fingers spread on the lead hand, feet grounded. Best of the set.
  Still a grid diagnostic, not an arena/match proof.

### Arenas 51/51 — western-heart-arenas51-dec26-contact.jpg
51/51 present is not 51/51 at standard. Eye-check defects visible in the
contact sheet itself:
- liminal-chamber: blown-out white frame with a red asset-missing banner.
- t3-a through t3-u: pixelated/blocky backdrop bands over flat single-
  colour floors (purple/green/brown slabs).
- ur-stage003/004/028/029/030/031: cluttered, wrong-scale props (oversized
  truck front, robot-like rig, floating fragments).
- nm-* rings: repeated flat crowd band, red ropes dominate, mat flat.
- palace-of-dreaming / phantom-marketplace / plains-of-chi-u: flat floor
  planes with backdrop images, no T8 lighting/geometry depth.
Arena count gate passes; T8-quality gate fails.

### Representative roster panels already held (Dec 23-24, pre-current-main)
western-heart-burger-charger-dio-20261223-contact.png,
western-heart-dio-chatur-20261224-panel.png,
western-heart-chatur-universal-collision-20261224-panel.png,
western-heart-okashii-gyoza-fingers-hands-dec24-panel.png
- Pantera (standard): stance/light readable, tail and mane read, light
  attack extends cleanly. The locked standard; untouched.
- Burger: light attack airborne sprawl, cloth/skirt reads as a slab.
  Not clean (owner verdict Dec 22: Burger/Charger/Dio really broken).
- Charger: hunched, head buried in hair spikes, arms tucked, fingers
  unreadable. Not clean; SF6 Blanka clips held 0.
- Dio: robe slab residual explicitly labelled NOT claimed clean on the
  Dec 24 panel; sword-like slab at the feet in stance/light. Not clean.
- Chatur: measured self-collision numbers on-panel — stance penetration
  0; light 0.158m -> 0 with ankle spike residual; heavy 0.127m -> 0;
  universal solver panel: penetration 0.1909m -> 0, opponent 0.2204m -> 0,
  floor 0.0994m -> 0, tests 14/14, Chatur R ankle 60-degree light residual
  remains, in-engine video owed. Solver numbers are real; the ankle
  residual and clay/grey presentation mean not clean, not show proof.
- Okashii fingers closeups: curl range from flat to full claw is visible
  and hands are modelled, but lane 1 measured finger channels 0/19 Feng
  clips (30 finger joints rigged). Rigged fingers with no clip channels
  is not T8 finger animation. Fingertips merge in some closeup frames.

## Tekken 8 systems — exact held state (from lane 5 / lane 1 reports)
- T8 held: frame data 43/43 characters, 6,676 moves; t8-systems.js
  60 Hz Heat/chip/recoverable/Tornado/Rage/stage-break core exists.
- T8 held 0: meshes, clips, arenas/ring geometry, audio, UI, FX, code.
- t8-systems in-match integration still owed (lane 5). So joint limits,
  rig/weights, targeting, IK, collision, fingers, physics and abilities
  are NOT proven from T8 source in-engine; what is proven is WH's own
  systems plus Tekken 7 graph banks (50/50 wired, lane 5) and the WH
  universal self-collision solver numbers above. Claiming T8-source
  character systems wired would be false.
- No buy without owner money word: T8 $23.99 / SF6 $19.99 sale to Jan 4
  (lane 5 recheck). Extraction chain pinned for same-day use if bought.

## What a passing lane C capture must show (once owner clears the run)
Named video, no burned-in labels, actual game, representative roster
Megami/Okashii/Pantera/Chatur/Dio/Charger/Burger: stance, walk forward/
back, light/heavy attacks, a throw pair, finger closeup in motion,
self/opponent/floor collision contact, in a named arena at match camera
plus zoomed panels. Gate per character: facing = velocity, feet grounded
(no toe-only stance), head/face readable, fingers move from clip channels,
zero penetration above the 3 cm deadband, no robe/cloth slabs, no
unidentified glow orbs. Anything less stays NOT CLEAN and clean stays
19/83.

## UNFINISHED board (exact, carried)
- Announcer 100%, ear verdict owed. Match smoother approved, device
  playtest owed. Tekken graph 50/50, wired 50/50. Wrestling systems 100%,
  device owed. Arenas 51/51 present, T8-quality pass + eye verdict owed
  (liminal-chamber missing asset, t3/ur stages below standard).
  Menus/modes 6/6. Roster 84/84 selectable (+ Okashii = 85 with test rig
  per lane 1), clean 19/83 = 22.9%, no move without fresh in-engine
  capture + owner eye.
- Lane C owed: owner plain yes/no on running the flagged checkout;
  then fresh named capture above; Megami spine/facing/face-shadow fix;
  Okashii finger channels + white-orb identification; Chatur R ankle
  residual; Dio robe slab; Charger rig + SF6 clips; Burger cloth slab;
  t8-systems in-match integration + proof; T8/SF6 extraction only on
  owner money word.

— Muse Fringe
