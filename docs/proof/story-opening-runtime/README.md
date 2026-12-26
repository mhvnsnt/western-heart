# Story / Opening runtime timeline — agent label

Owner-approved for repo storage 2026-12-25 so every agent can see what
this is and use it when needed. Signed: — Muse Cape

## Files in this folder

| File | What it is |
|---|---|
| `story-opening-timeline.png` | Still picture of the timeline diagram (1280×800). |
| `story-opening-timeline.mp4` | Same diagram as a 7.0s video (1280×800, 12fps, 84 frames); the purple highlight walks the Opening Fight Scene beats left to right. |
| `audit.json` | Machine-readable denominators behind the diagram. |
| `manifest.json` | Hashes/sizes + this label in machine-readable form. |
| `README.md` | This label. Read this before citing the picture/video. |

## What it means, in plain words

This is a **diagram / scoreboard, not gameplay**. It does not show any
character model, card, arena, or in-engine render. It is a map of how
the pre-fight sequence is wired and how much of it is actually done:

1. **Top row = the Opening Fight Scene beats** (the Tekken-style
   pre-fight sequence every fight uses), with locked durations:
   establishing 2.4s → p2-intro 2.6s → p1-intro 3.0s → face-off 2.0s →
   stance-lock 1.6s → ROUND 1 1.2s → FIGHT 1.2s. Total game beats
   14.0s; the rigged-model proof of this sequence is 166 frames at
   12fps = 13.833s (TIMING_CAMERA_LOCK). This diagram video is only
   7.0s because it is a diagram animation, not the proof render.
2. **Denominators line = honest completion counts.**
   - Universal opening stance basis: **83/83** fighters can enter the
     generic stance-idle opening.
   - Bespoke (character-specific) intros DONE: **2/83** (Rin, Zui).
   - Next batch REGISTERED: **13** (see boxes below).
   - Bespoke intros still owed after that batch: **68/83**.
   - Rin story: chapters 11; fight slots **25** measured from story
     data; cutscene slots **22**, built **1/22** (Fight 1 BYOU/Zui).
3. **The 13 boxes = the next bespoke-intro batch, in story order:**
   pantera, sakura, kinpo, awapop, kingtyrant, star, phantom, skull,
   zen, gyou, demonio, diablo, dio. "Registered · voice owed ·
   in-engine acting owed" means: the slot/line candidate is recorded
   from held data, but there is **no recorded voice yet (never TTS)**
   and **no in-engine acting/capture yet**. Registered ≠ done.
4. **Hookup line = where the code connects:** `modes.js`
   `_beginVersus` + `_storyFight` → `attachStoryOpening(opts)` →
   `startFight` with `opts.openingFightScene` / `opts.storyCutscene`.
   The plan is attached before the fight starts; the renderer still
   has to consume it in-engine.
5. **Blockers line = what stops this being finished:** voice
   recordings (never TTS), owner line verdicts, in-engine renderer
   consumption + realtime capture, and merging the stack green-only.

## How agents should use this

- Cite it as **story/opening wiring + denominators proof (diagram
  only)**. Never cite it as in-engine, model, arena, animation, or
  voice proof.
- Actual rigged-model Opening proof lives in
  `docs/proof/opening-fight-scene/` under the 13.833s timing/camera
  lock. RIN Mouth Slime + locked Tekken aura are exact/runtime-only
  and are not shown or changed here.
- When a bespoke intro for one of the 13 lands (acting + owner line
  verdict + real voice + in-engine capture), update the denominators
  here and in `audit.json`/`manifest.json` in the same PR, and
  regenerate or supersede this diagram — do not leave stale counts.
- Full lane doc: `docs/STORY-OPENING-RUNTIME-20261225.md`.
  Code: `game/js/story-opening-runtime.js`.
  Gate: `game/tests/story-opening-runtime.test.mjs`.
  PR: #2176 (stacked, merge green-only, not on main until checks pass).

— Muse Cape
