# Western Heart announcer pack — owner recorded 2026-12-21

## Owner words (verbatim, as relayed 2026-12-21 00:02–00:17 CST)

- "Western heart" / "The repo", then 69 announcer WAV uploads in batches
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

- Total uploads: **69**
- Unique hashes (landed clips): **53** — owner's ~53–54 estimate was right.
- Unique lines: **46**
- Hash-duplicate uploads: 16 (exact pairs: round 2/3/4/5 second uploads,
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
  `game/assets/voices/announcer/announcer-<line>-<take>.wav` (53 files)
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
  counter/hard/clean hit reactions; combo ≥4 hype; defender <25% HP
  near-death finish prompts; blocked heavy = pay-the-price; random
  commentary at low chance; K.O. → Perfect (no-damage winner) or
  Killshot/Annihilated; match over = You Win + Winner, or You Lose.
- Demo reel: `proof/announcer-demo-20261221.mp3` (+ `.mp4` title-card
  version) — pre-fight → Round 1 → Fight → clean/hard/critical reactions
  → hype → random laugh → near-death → finish prompt → KO → Killshot →
  Annihilated → Perfect → You Win → Winner → alternate Sudden Death /
  You Lose ending. Demo is a separate mix; source clips untouched.
- Test: `test/announcer-pack.test.mjs`.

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
