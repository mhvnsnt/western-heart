# Lane G — Announcer missing-lines search (2026-12-21)

## Ordered
Owner 2026-12-21 14:11–14:20 CST: he already recorded "versus"
(2–3 takes), maybe final round / champion / game over; character
select is "Choose your soul" DONE; "Choose your spirit" (not choose
your style) DONE; "Match point" recorded twice; stage-select line
reportedly added by another lane. Check held material before asking
him to record anything. No TTS, no substitute voice, his recordings
only; never wire a clip whose text is not confirmed.

## Delivered
- Searched every held source listed under Verified. **None of the
  eight owner-confirmed menu lines is in the 121-upload / 104-clip
  announcer pack, in any other voice tree in the repo, in open PRs,
  or in local lane staging.** They were recorded in a session whose
  files are not in held material yet — locating that upload batch
  (chat attachments / another lane's landing) is the unblock, not
  re-recording.
- Staged manifest corrections so the game/docs stop calling these
  lines unrecorded: `game/data/voices/announcer.json` — character
  select text is now "Choose your soul!", new `spirit-select` pool +
  slot "Choose your spirit!", versus / final-round / champion /
  game-over / match-point / stage-select slots marked
  `recorded-owner-confirmed-clip-not-located` with owner notes,
  wrestling pools added empty, tap-out given its own trigger.
  Pools stay empty (silent) until the actual clips are located —
  no clip wired without confirmed text.
- Updated `docs/LANE-B-ANNOUNCER-15-TO-RECORD.md`: only the 8
  wrestling lines are still to record.
- Test `test/announcer-laneG.test.mjs` passes (104 clips, 57 pools).

## Per-line found / missing (15 + soul/spirit)
| Line | Trigger | Result |
|---|---|---|
| Choose your soul! | character-select | Recorded per owner, clip NOT in held material |
| Choose your spirit! | spirit-select (new) | Recorded per owner, clip NOT in held material |
| Versus! (2–3 takes) | versus | Recorded per owner, clips NOT in held material |
| Final round! | final-round | Recorded per owner, clip NOT in held material |
| Champion! | champion | Recorded per owner, clip NOT in held material |
| Game over! | game-over | Recorded per owner, clip NOT in held material |
| Match point! (2 takes) | match-point | Recorded per owner, clips NOT in held material |
| Choose your stage! | stage-select | Reportedly added by another lane; NOT on main, NOT in open PRs, NOT in local lane stages |
| 1... 2... 3! | pin-count | Missing — confirmed still to record |
| Kick out! | kick-out | Missing — confirmed still to record |
| Pinfall! | pinfall | Missing — confirmed still to record |
| Submission! | submission | Missing — confirmed still to record |
| Tap out! | tap-out | Missing — confirmed still to record |
| Rope break! | rope-break | Missing — confirmed still to record |
| Locked up! | grapple-lock | Missing — confirmed still to record |
| Count out! | count-out | Missing — confirmed still to record |

## Verified how
- Manifest/audit: `game/data/voices/announcer.json` pools for
  versus/final-round/champion/game-over/character-select/
  stage-select/match-point are empty; none of 104 clip texts or 121
  source upload filenames (numbers 1–121 complete, no gaps) matches
  versus/final round/champion/game over/match point/choose/soul/
  spirit/stage. `docs/announcer-uploads-audit-20261221.json` = same
  121 uploads. Full-demo tracklist: same, zero keyword hits.
- Repo trees walked via GitHub connector reads: root, `raw/`
  (king-of-colosseum-2 only), `game/assets/voices/` (announcer =
  exactly the 104 manifest files, name-for-name; announcer-chain =
  104 processed copies; armor-king/byou/demonio/gyou/kai/pantera/
  retsu/sha/tou/zen = Tong-Nou/King placeholder oggs, not owner
  announcer), `game/assets/audio`, `game/assets/sounds` (Tong-Nou),
  `assets/`, `production/`, `shared/cast`, `docs/`, `proof/`,
  `docs/sweep`, `docs/handoffs` archives. No raw voice batch tree
  beyond the announcer pack exists in the repo.
- Open PRs listed: no stage-select/announcer-lines PR (closest:
  #1942 vocal-chain demo, #1948 lane B menus).
- Local staging: wh-lane1 (ab/ plain.wav = match-to-remember-01
  exact hash, chain.wav = its chain copy; mirror = 10 announcer
  clips), wh-laneB announcer-15 package, wh-laneA/C/D/E/F + lane3
  stages (no announcer audio), workspace filename sweep for
  versus/soul/spirit/match-point/final-round/champion/game-over/
  choose-your (only hit: another game's choose_your_character.ogg,
  not owner voice, not wired), wav/m4a modified since 2026-12-21
  00:00 (only the lane1 A/B pair).
- Transcription: downloaded 97/104 announcer wavs via connector,
  sha256-verified against manifest; + match-to-remember-01 and
  continue-count-01 from local copies (hash-verified) = 99 clips
  transcribed with faster-whisper base.en (proof/
  transcripts-99-clips-base-en.txt). Zero hits for versus, soul,
  spirit, final, champion, game over, choose, match point; every
  clip's speech matches its manifest label. 16 ambiguous clips
  re-checked with small.en — labels confirmed (one mislabel found:
  secret-maneuver-01 audio says "aw shit, where'd you find this";
  not a target line, left as-is, flagged here).
- Cape Jones repo announcer-western-heart-dec21 = cue manifest
  only, no audio. Memory search: no prior soul/spirit recording
  record; wrestling 8 confirmed missing, menu lines owner-confirmed
  recorded.

## Shortfalls / blockers (exact)
1. **Clip bytes for the 8 owner-confirmed menu lines are not in
   held material.** Unblock: find the upload batch/session they
   were recorded in (chat attachments or a lane landing not yet in
   repo/local staging) and wire takes into the staged slots —
   versus 2–3 takes, match-point 2 takes, soul/spirit may get
   variants later. Do NOT ask the owner to re-record.
2. **5 of 104 pack clips not transcribed**: are-you-ready-01,
   what-a-rush-01, intensity-in-their-eyes-01, too-strong-01,
   nobody-believed-01 — each >1 MB, GitHub connector refuses
   binary content that large and returns a download URL; text
   fetch of a wav yields nothing. Their manifest texts/filenames/
   tracklist entries account for their durations and contain no
   target line, but ear/transcript proof is owed. Unblock: browser
   lane downloads those 5 files (or the full-demo mp3) into
   staging, then transcribe.
3. Stage-select "added by another lane" could not be verified
   anywhere reachable (main, open PRs, local stages) — same
   unblock as (1).

## Next
- Parent/browser lane: locate the menu-lines upload batch + fetch
  the 5 large clips; Lane G slots are ready to receive takes.
- Owner records only the 8 wrestling lines when ready.
- On clip location: add clip entries + pool ids, flip slot status
  to recorded, re-run test/announcer-laneG.test.mjs + announcer
  pack test.
