# Western Heart — FightingEngine Dec 25 prep pack — 2026-12-22

**Repo:** `mhvnsnt/western-heart` · **Basis main:** `7045bd25` (PR #1996 merged)
· **Registry twin:** `docs/fightingengine-dec25-registry-2026-12-22.json`
· **Prior canonical docs (not redone here):**
`docs/ENGINES-FIGHTINGENGINE-OPENKUMITE-2026-12-22.md` (PR #1974, claims vs
verified + first Dec 25 plan), `docs/OPENKUMITE-WIRE-2026-12-22.md`
(kumite-core wired), `docs/SYSTEMS-AUDIT-2026-12-22.md` (19-row audit).
Open PR #1991 (MUGEN3D pull registry) and open PR #1992 (kumite game.js
integration) are parallel lanes; this pack coordinates with them and
duplicates neither.

**Standing law for this lane:** accelerant only. Approved material is never
replaced — Pantera throws/rig (owner APPROVED PERFECT, locked floor),
announcer vocal chain DEFAULT ON with plain-voice toggle, Sun Ra canon,
arena real-asset set, roster 84/84 selectable. **No board percentage moves
on prep.** Percentages move only on merged proof.

## 0. Exact state tonight (2026-12-22 ~20:33 CST, re-checked this lane)

FightingEngine (3D MUGEN, Hanmin Cho / Min Yasa1, fightingengine.com) is
**not out**. Free release announced **25 Dec 2026**. Re-check this lane
(public search, no sign-in, nothing downloaded): no download, no license
text, no source repo, no import-format spec found in public sources; the
newest public items are still the Nov 2026 tag-battle footage
(Jin vs Link / Shenlong / Yugo, 34-hit / 176-damage combo, wireframe
hitboxes) and reposts of it. One wording discrepancy to resolve on release
day: primary video description says "released as FREE 3d fighting game
engine on 25 December, 2026"; some reposts say "free demo". **Demo vs full
engine changes what the pilot can prove** — record which one actually ships
before judging any claim.

Claims still unproven until a build exists: native engine + online netcode,
character/moveset management, import characters from any game or your own,
train-your-own-AI / RL GPU environment, automatic extraction of moves /
frame data / hitboxes (weakest-sourced, second-hand comment replies), and
open source (promised, not published). Devlog detail (hitboxes/pushboxes,
frame advantage, high/mid/low, directional evasion, reaction branches,
air-combo catch-height blending, occlusion fading, weapon system) is
credible pre-release writing, not verified behaviour.

## 1. License-first pull plan (Dec 25, in this order, no step skipped)

1. **Watch only creator-linked routes:** fightingengine.com, the creator
   YouTube channel/video description, and any repo/download link those two
   post. Community mirrors/reposts are leads, never the pull source.
   No sign-in homework, no purchases, no Discord-only hunting: if the
   download sits behind an account wall or paywall, record that fact in the
   registry and stop at evaluation-from-public-sources until a public
   creator-linked route exists. Never give the creator (or anyone) specifics
   of Western Heart in any outreach.
2. **Pull exactly as published, hash before running:** record URL, byte size,
   sha256, version/date strings, platform(s). Land hash + provenance in
   `docs/fightingengine-dec25-registry-2026-12-22.json` (update the
   `release_day` block) **before** executing anything. Scan the archive
   (file list first: executables, scripts, bundled characters/stages and
   whose they are), first run isolated with no Western Heart assets in the
   folder tree.
3. **License audit before any import (the gate everything else waits on):**
   read shipped license text verbatim and classify:
   - *Open source with a named license* (MIT/Apache/GPL/etc.): record license,
     source availability, and whether Western Heart may ship packs/games made
     with it, and under what attribution/copyleft terms. GPL-family terms get
     flagged to the owner before any code touches the WH tree.
   - *Free to use, closed source:* evaluation + pilot only until terms say
     packs made with it can ship in a commercial/public game; record exact
     wording on redistribution, monetisation, and bundled-asset rights.
   - *Free demo only:* pilot proves import format at most; no roster work, no
     plan changes; record demo limits (character cap, export lock, watermark,
     time limit) verbatim.
   - *No license shipped:* evaluation-only, full stop. Nothing imported into
     Western Heart, nothing redistributed, until terms are public.
   Bundled demo characters (e.g. Jin/Link/Shenlong/Yugo lookalikes) are the
   creator's problem to license, not Western Heart material: never extract,
   reskin, or ship them.
4. **Import-format audit from the release itself:** model format, skeleton /
   bone naming and required bones, animation format and frame rate, moveset /
   frame-data / hitbox file format, stage format, audio/announcer hooks,
   AI/RL API surface, netcode protocol/rollback claims, character-pack
   manifest. Document as a table in the registry; unknown stays unknown.
5. **Extraction-claim test (one known quantity, number-for-number):** run the
   claimed automatic moves/frame-data/hitbox extraction on one character
   whose frame data Western Heart already holds (Tekken 7 contacts/frame
   data, Tekken 8 frame data 43/43) and diff startup/active/recovery/
   advantage/hitbox windows. Match = claim upgraded to verified for that
   case; mismatch = named numbers, claim stays unproven, WH keeps authoring
   from held data. No new extraction is claimed for WH either way.
6. **Report same day:** claims-vs-verified updated with release evidence,
   registry + board + AGENT_COMMS appended in one batched landing, staging
   swept. If Dec 25 passes with no release: record that plainly, re-check
   weekly, no chasing, no substitute engine presented as FightingEngine.

## 2. Pantera pilot import plan (only after license gate passes)

Pilot = throwaway pack in FightingEngine; **the Western Heart build does not
change.** Inputs are held, approved material only:

| Piece | Held source | Gate vs approved material |
|---|---|---|
| Model + rig | Pantera GLB, locked clean rig/skeleton/weights | Clean through every pilot animation: no crush/twist/volume/handcuff, facing == velocity, eye-checked front/side/back at 60 Hz |
| Stance + walk | Pantera stance/walk clips from held bank | Facing, foot contact, no slide; side-by-side vs WH capture |
| One throw (paired) | One approved Pantera throw, contacts from `contacts.json` (86/86 set) | Contact frames match approved reel frame-for-frame; receiver pairing/reorientation exact; downed body never slides through attacker |
| Moveset stub | Startup/active/recovery/damage/level from held T7 frame data for the pilot moves only | Numbers identical to held data; hitbox volumes overlap hurtbox exactly on active frames, never on startup/recovery |
| Announcer stub | 3 chain-DEFAULT clips (pre-fight, KO, win) if audio hooks exist | Chain voice plays; plain-voice toggle concept preserved or its absence recorded; Sun Ra canon unchanged |
| Arena stub | One real-asset stage from the 49-stage set | Floor/walls/lighting/crowd compared side-by-side; no procedural stand-in presented as the stage |

Pass = every gate above. Fail = named defects with frames, pilot struck, no
roster work follows, WH plan unchanged. Either way the pilot result lands as
its own proof (video + contact sheet + numbers) or is reported as not run
with the exact reason (license/demo/format).

## 3. Roster / moves / announcer / arena import plan (only if pilot passes)

- **Roster:** per-fighter pack from held GLB + bank, one gated wave at a
  time, existing dynamic-clean standard unchanged (19/83 = 22.9% clean on
  main tonight; FightingEngine does not fix rigs/weights). Clean fighters
  first (Pantera standard), defect fighters only after their WH rig fixes.
  Madelyn stays morph/bone/joint/key test rig, never a roster pack.
  Unwired-15 packs wait for owner WH assignment (open PR #1994 best-fit
  assignments are assigned-not-wired) plus reskin fit evidence per character;
  models only as reskinned WH alternate attire, no random dumping, no
  franchise display names.
- **Moves:** moveset files generated from held Tekken 7 graph/frame data
  (50/50 bases gated, 33,071 graph moves, clips 9,272/9,274) + Tekken 8
  frame data 43/43. Never re-extracted by an unproven tool; if the Dec 25
  extraction test passes number-for-number, extraction becomes a cross-check,
  not a replacement source. Wrestling systems (paired grapples, pin/kick-out,
  submission, rope break, count-out, 8/8) map only if the format supports
  paired states; otherwise they stay WH-native and that limit is recorded.
- **Announcer:** chain-DEFAULT clips mapped to engine triggers (pre-fight
  pool serves get-ready; round flow, hit reactions, near-death, KO, win/lose,
  wrestling calls); Settings ANNOUNCER VOICE EFFECTS off = plain original
  must survive the mapping or the mapping does not ship. To-record slots stay
  silent-wired, no substitute voice, no TTS.
- **Arena:** one stage pilot first (above), then waves from the 49-stage
  real-asset set; crowd/lighting/wall-break compared side-by-side; the
  cape-house `glbPending` exact-state caveat from the board carries over —
  no 49/49 claim is re-asserted beyond what stage defs prove.
- **AI/RL + netcode:** evaluated as accelerants only. RL training, if real,
  trains against WH's deterministic kumite-core contract (below), never
  replaces `ai.js` personalities/ghost AI without owner-judged proof.
  Netcode, if real, is compared against the OpenKumite rollback contract;
  online stays a new mode that gates none of the seven board items.

## 4. OpenKumite wire-remaining audit (tonight, vs main `7045bd25`)

On main: `game/js/kumite-core.js` (253 lines, MIT-contract reimplementation
in WH-owned JS, no Rust vendored, no disc data) + `test/kumite-core.test.mjs`
9/9. **Wired-here 6/14:** deterministic 60 Hz integer-mm tick,
snapshot/checksum, input-only replay (mutation diverges at exact tick),
rollback session (predict → late-confirm → silent re-sim → lockstep
checksum), per-frame hitbox volumes from frame data, Heat
(meter/activation/drain/+15%), hitstop 6f/4f, KO slow-mo.
**Event-only 8/14:** rage, camera shake/FOV-punch, hit sparks, KO +
announcer cue, particles, lighting flash, sound cues, UI juice — deterministic
events exist; presentation consumers are the remaining work.
Contracts also on main: `validateMoveTable`, `validateArenaDef`.

Remaining, ranked (owner of each named so lanes do not duplicate):

1. **game.js integration 0/1 on main → 1/1 in open PR #1992** (kumite-bridge,
   420-tick Pantera vs Tobi checksum verify 420/420, consumers
   hitfx/camera/gpu-particles/announcer 4/4, default shadow mode,
   `?kumite=fx` live-fire, `?kumite=off`). Remaining = merge #1992 after its
   CI/eye gate, then owner verdict on live-fx vs shadow. Until merged, main
   truth stays integration 0/1.
2. **Event consumers beyond #1992's 4:** lighting-flash, sound-cue, UI-juice
   health-chip, heat/rage aura presentation (color/quality verdict), replay-
   shot camera director. Presentation only; no sim change.
3. **WebRTC transport** for rollback online (room/signalling pattern from
   `kumite_net` as design reference). Only after 1–2; gate = two-client
   injected-latency full match, zero desyncs.
4. **Converter / cross-fight: deliberately not wired.** Own-disc Tekken
   3/Tag/4 conversion solves neither roster-clean nor unwired-15; manifest/
   fingerprint pattern is reference for any future own-disc pack only.
   No converted game data held or pulled.
5. **RL/AI training:** missing in WH; deterministic pad interface already
   lets AI drive kumite-core. FightingEngine RL claim is the Dec 25 audit
   item; no WH work blocked on it.
6. **Tekken 8 meshes/clips:** still 0 (frame data 43/43 held); readable
   owned-install route unchanged, neither engine is a shortcut.

## 5. Watch checklist (Dec 23–25, CST)

- [ ] Dec 23 + Dec 24, once each: fightingengine.com + creator video
      description for early link/license/repo. Record "still not out" with
      date if unchanged; do not spam checks.
- [ ] Dec 25 morning + evening CST (creator timezone unknown, so two checks):
      same two routes. On release: pull → hash → file-list scan → license
      read, in that order, before running.
- [ ] Classify demo vs full engine vs open source from shipped text, not
      reposts. Fill registry `release_day` block same day.
- [ ] License gate verdict recorded before any import; pilot only if gate
      passes; Pantera only; WH build untouched.
- [ ] Same-day batched landing: registry + this doc's verdict section +
      board + AGENT_COMMS, one push, fewest taps. Staging swept after verify.
- [ ] If no release by Dec 26 morning CST: record plainly, weekly re-check,
      ranked next steps unchanged (roster-clean, unwired-15 assignment,
      kumite integration merge).

## 6. Board impact

**None tonight, by design.** Announcer 100% (chain DEFAULT, ear verdict
owner-pending), playable match owner-judged fight-proven 0% (smooth proof
delivered, device playtest owed), Tekken 7 graph bases 50/50 gated with
wired distinct WH fighters 36/50 (unwired-15 baked, assignment owner-owed),
wrestling 8/8, arena 49 stages with the cape-house exact-state caveat,
menus/modes 6/6, roster 84/84 selectable with dynamic-clean 19/83 = 22.9%.
FightingEngine prep and the OpenKumite remaining audit move no percentage;
they remove Dec 25 improvisation and name the exact remaining wire work.
Percentages move only on merged proof: PR #1992 merge (integration),
Dec 25 license/pilot proof, roster re-gate, owner verdicts.

## Ranked next steps

1. Merge open PR #1992 (kumite integration) through its CI/eye gate; owner
   live-fx vs shadow verdict. This is the only OpenKumite item that changes
   main truth.
2. Dec 25 FightingEngine pull exactly per §1/§5: license first, hash before
   run, Pantera pilot only, same-day verdict landing.
3. Event consumers (lighting/sound/UI/aura) + replay-shot director after #1992.
4. Roster-clean fixes to Pantera standard (crush 39, ankle, missing 12) and
   unwired-15 owner assignment → wiring; neither engine shortcuts these.
5. WebRTC rollback transport after integration + consumers pass.
