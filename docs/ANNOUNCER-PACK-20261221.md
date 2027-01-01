# Western Heart announcer pack — owner recorded 2026-12-21

## Owner words (verbatim, as relayed 2026-12-21 00:02–00:17 CST)

- "Western heart" / "The repo", then 121 announcer WAV uploads (batches through 00:48 CST: title call, sneaky surprise, live and let die, die alone/with me, double kill, match to remember, are you ready, new challenger, what a rush, art of war, intensity, kill them both, keep fighting, too strong, continue countdown + 10-count, nobody believed, growls, combo calls, counter, time running out, quick-strike questions, heart beating, big damage, comeback, groovy, go for broke, perfect take 2, flawless) in batches
  (Perfect, Fight, Round 1–5, You lose, KO, Sudden Death, laughter, growl,
  ANNIHILATED, Amazing, WONDERFUL, Conclude this, Destroy them, bury them,
  Six feet under, Take him to the grave, End this, End them, Get them,
  Kill them, best fight I've ever seen, fight of the millennia, fight of
  the century, It's over, pay the price, have-what-it-takes variants,
  Killer, You win, Winner, Critical, Phenomenal, Devastating, Oh my god,
  Holy shit, Oh damn, Banger, secret maneuver, Holy fuck, aw shit, round
  laugh, Killshot, plus repeat takes).
- Model: Mortal Kombat / Tekken / King of Fighters and especially Capcom
  vs SNK. Owner correction 00:17 CST: "Yeah it's the second one I was
  talking about Capcom versus SNK 2 Mark of the Millennium. That's the
  one." (Supersedes the earlier CvS1 Millennium Fight 2000 framing.)
  CvS2 announcer behavior: pre-fight sayings, random sayings throughout
  the fight, winning sayings, random calls when a player takes the
  advantage or something cool happens, when they're about to die, when
  they get killed, win/lose. Filenames encode usage.
- "set it up and wire it up to the fight in the game" and "let me hear it"
  / 00:13 CST: "yeah I definitely want to see and hear the demo reel yeah"
- Dedupe law 00:08:44 CST: "make sure that some of them are repeats make
  sure you count all the unique ones some of them are hash exact and
  exactly the same some of them are labeled as different ones. The ones
  that have the exact same name are probably the exact same ones the ones
  that are different have different numbers on them with similar names."
- Cross-use (Cape Jones chat 00:14 CST): these lines, once mixed here,
  also wire into the Pantera fight episode and into Immortal Kombat (the
  Cape Jones version of Western Heart). Shared pack: that lane pulls
  `game/data/voices/announcer.json` + `game/assets/voices/announcer/`
  from this repo; same manifest, same triggers.

## Measured counts (sha256 of all 69 uploads)

- Total uploads: **132** (121 in the first pack + 11 in the 14:18 CST batch below)
- Unique hashes (landed clips): **115**
- Unique lines: **101**
- Batch 2026-12-21 14:18 CST (11 WAVs, order for other agents): match_point_2_4_auub.wav, locked_up_0_9tqy.wav, 1_2_3_3_lfjq.wav, kick_out_1_xhg5.wav, pinfall_2_az9q.wav, rope_break_5_2ma4.wav, submission_he_submits_6_49by.wav, tap_ouuuttt_7_f1vw.wav, count_out_8_uucy.wav, stage_select_select_your_arena_9_7qku.wav, match_Point_10_ciku.wav. Hash-deduped against the existing 104 clips: **all 11 new unique hashes, 0 duplicates**, +10 unique lines (match-point is 2 takes of one line). Wired triggers: match-point (2 takes, game.js round flow), grapple-lock/locked-up, pin-count 1-2-3, kick-out, pinfall, rope-break, submission (he submits), tap-out, count-out (pool recorded; ring-out count system still owed), stage-select/select-your-arena (main.js stage screen). Exact originals in `game/assets/voices/announcer/`, chain renders in `game/assets/voices/announcer-chain/` (same filenames), manifest pools/counts updated, 10 to-record slots filled and removed.
- Hash-duplicate uploads: 17 (exact pairs: round 2/3/4/5 second uploads,
  you-lose, KO, sudden-death, six-feet-under take 2, it's-over 29=31,
  holy-shit 47=56, oh-damn 45=51, banger 46=53, secret-maneuver 48=52,
  holy-fuck 50=54, aw-shit 59=61, round-laugh 57=60). Duplicates are
  listed as aliases in each clip's `sourceUploads`/`duplicateUploads`;
  the same bytes are never landed twice.
- Similar names with different hashes are distinct takes and all kept
  (e.g. it's-over ×3 unique, oh-damn ×2, holy-shit ×2, you-lose ×2,
  have-what-it-takes ×3).

## Where it lives / how it is wired

- Audio (exact original WAV bytes, no re-encode, PCM 44.1 kHz stereo):
  `game/assets/voices/announcer/announcer-<line>-<take>.wav` (115 files)
- Manifest/registry: `game/data/voices/announcer.json` — every clip with
  clean id, line text, trigger, category, priority, sha256, duration,
  sample rate/channels, original upload filename(s); `pools` by trigger;
  `counts`; `toRecord` slots (not-yet-recorded, never picked by pools).
- Director: `game/js/announcer.js` — shuffle-bag pools (no repeat until
  pool exhausted), per-trigger cooldowns, priority interrupt (match-flow
  cuts random commentary; randoms never stomp a speaking line).
  Playback via `voice.announceClip()` (voice bus + BGM ducking).
- Fight hooks (`game/js/game.js`, `game/js/main.js`): pre-fight saying →
  Round N call → Fight; deciding both-match-point round = Sudden Death;
  first-attack sneaky surprise; counter/hard/clean/big-damage reactions; combo ≥4 combo calls; time-low at 10s; both-low comeback; defender <25% HP
  near-death finish prompts; blocked heavy = pay-the-price; random
  commentary at low chance; K.O./Double-KO/Time-Up → Perfect/Flawless (no-damage winner) or
  Killshot/Annihilated; match over = You Win + Winner, or You Lose.
- Demo reel: `proof/announcer-demo-20261221.mp3` (+ `.mp4` title-card
  version) — pre-fight → Round 1 → Fight → clean/hard/critical reactions
  → hype → random laugh → near-death → finish prompt → KO → Killshot →
  Annihilated → Perfect → You Win → Winner → alternate Sudden Death /
  You Lose ending. Demo is a separate mix; source clips untouched.
- Test: `test/announcer-pack.test.mjs`.

## Proof verification record (sha256)

- `proof/announcer-demo-20261221.mp3` — 4470a4ff8d09e3edce99d0d8430ac7c81ccf43e0de29ab26b16fb70e79da3a25
- `proof/announcer-demo-20261221.mp4` — 1b3c8bebe4ec86bf0784f67514e4aff5d756766c653c945c59c83af1cd52114f
- `proof/announcer-full-demo-20261221.mp3` — 6f9e8b0ec4647c2b328a6294ac48efded685fc1a90da4a736aa64e13d16849bc
- `proof/announcer-full-demo-20261221.mp4` — 2b875162a2698a8459e2c6ab14b50a167dcd7a31707ca7d39beefe389152b66e
- `proof/announcer-full-demo-chain-20261221.mp3` — 1dbef9b79cccb39e9b7b850aa08eb5b9da2ee14f0d202ddfbc15ae6e72a8aff2
- `proof/announcer-full-demo-chain-20261221.mp4` — 6b9181e6ebcc162fd37d5a735b17615c133bf0b8da79ed0d2e95bbecfed1957d

## Recording script — parallel line list to record next (CvS2-style)

Owner wants MORE lines (menu + random fight chatter like CvS2) and a
list equal/bigger than his current count to record against. Slots are
already in the manifest `toRecord` (status not-yet-recorded); record in
any order, name files by the line, uploads slot straight into pools.

Menu / system: Welcome to Western Heart · Main menu · Arcade mode ·
Versus mode · Training mode · Options · Select your fighter · Select
your stage · Versus · Get ready · New challenger approaches · Continue?
(+ countdown) · Game over · Final Round · Time Up · Draw · Double K.O.

Fight chatter: First attack · Massive damage · What a combo · What a
comeback · Time is running out · One hit could end this · Match point ·
Flawless · Counter hit · What a throw · Blocked · So close (whiff) ·
Is that all you've got (taunt) · The crowd loves it · Unbelievable ·
Champion · Try again.

More takes wanted for existing pools: pre-fight sayings (have 3, CvS2
has a deep bench), random-comment/laughs, hype/advantage, near-death
prompts, hard-hit reactions — every extra take deepens the shuffle bag.

## Internal canon (secret, not a public reveal)

Owner 2026-12-21 00:50 CST: the announcer voice is secretly Sun Ra — narrator and holder of the games, the one running the game; technically Sun Ra saying all of it. More Sun Ra lines later (to-record slots `sun-ra-secret`).

Pre-fight pool (are-you-ready / what-a-rush / have-what-it-takes) is the owner's get-ready-for-the-next-battle equivalent, mapped as `next-battle` pool alias in the manifest — no separate slot to record.

Expanded to-record list now in manifest: MK finish prompt/named finisher, mercy/spare, flawless victory, test-your-might bonus, character name calls, enter your name, SF Alpha motivational randoms, Killer Instinct combo ladder (double/triple/super/hyper/brutal/master/killer/ultra) + combo breaker + supreme victory, Soulcalibur stage-of-history welcome, Guilty Gear heaven-or-hell duel, wrestling pin count/rope break/submission/tap out/count-out, launcher/juggle/wall splat/ring out, rage meter full, both-low/one-hit-left, match point, game over/champion/victory speech, character-select long speech + choose fighter/style, Sun Ra cosmic narrator (later/secret).

## Full demo + attachment audit (2026-12-21 02:09 CST)

Owner verbatim: "get all of the voice lines together and made and attached to appropriate places and then make another demo reel that has every single one of the voice lines in the demo reel." / "make sure you're getting it all pushed and merged into main cleanly." / "Don't hold any files hostage on your computer in the home hatch or in the hidden folders make sure everything's getting pushed to the repos."

Audit: 121 uploads = 104 unique hash clips / 91 unique lines / 17 hash-duplicate aliases. All 104 clips in manifest pools, files on disk hash-match manifest. Attachment fixes this pass: critical-hit (counter+heavy), powerful-hit (>=30% HP), hype (combo>=7), quick-strike (light hits), menu title+intro, groove-select on select screen, new-challenger on versus/stage, next-battle after winner, continue + continue-count after you-lose — every pool now has a live hook.

Full demo: `proof/announcer-full-demo-20261221.mp3` + `.mp4` (labeled frames, category cards) + `proof/announcer-full-demo-20261221-tracklist.md`. Every unique clip exactly once (104); hash-duplicates identical audio, aliased. Source WAVs untouched, demo mix only.

## Lane A wiring (2026-12-21): playable match + menus/modes

- To-record trigger slots now fire at their real places and stay silent
  until recorded (never fake voice): `final-round` + `match-point`
  (game.js deciding round, FINAL ROUND banner, round-call fallback so
  the round is never announced with silence), `character-select`
  (main.js select screen, groove line fallback), `stage-select`
  (stage screen, new-challenger fallback), `versus` (menus.js VS
  screen), `champion` / `game-over` (modes.js mode-win screen).
  Champion slot trigger corrected `winner` -> `champion` with its own
  empty pool in the manifest, same for the other wired slots.
- Director fix: triggering an empty to-record pool no longer loops
  `load() -> trigger()` forever; replay only happens before the
  manifest itself has loaded.
- Double announcer removed: the 2026-10-24 menus.js legacy hook played
  Round/Fight/KO/Perfect/You-Win clips a second time over the director.
  Retired to voice unlock + manifest load; director owns every call.
- Arcade ladder loss now runs CONTINUE? at the same rung against the
  recorded continue + 10-count clips (12 s), then GAME OVER with
  RETRY LADDER; CONTINUE retries the same rung, GIVE UP ends the run.
- Test: `test/match-flow-menus.test.mjs`. Proof video + stage log:
  `proof/playable-match-20261221.md`.
