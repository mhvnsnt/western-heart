# 2026-11-29 — God Within content inventory + translation (owner order ~10:32 CST)

Owner: "what all stuff is in the Tekken 5 brawler mode and like the
progression and the levels and stuff and how are we going to translate our
stuff over — the different enemy types, the different attacks and animations,
being able to pick the character you want instead of just being forced to be
Jin, how all of our characters are going to have their own story, and all the
extra RPG elements Tekken 5 didn't have that we were going to incorporate —
and that should all be in a repo. What all stuff is there in the repo that
goes into this mode, and my other repos and games that will go into this mode.
What's all the stuff from the actual Tekken 5 files — you got all that fully
decrypted and decoded, now we can wire it up and translate it all over. It's
probably already all wired up, now we just need to start reskinning stuff and
getting the expansions going."

Delivered: `docs/GOD-WITHIN-CONTENT-AND-TRANSLATION.md` on branch
`godwithin/wiring-20261126` (3 commits, 51,014 B, blobs verified back from
the branch). Structure: (a) what T5 Devil Within has, (b) what we actually
decoded, (c) what is wired now, (d) the translation table piece by piece,
(e) the RPG elements, (f) the honest gap list (reskinning first, expansions
after).

Headlines the owner should know:

- His framing is right in the main: the T5 files are decoded, the core is
  wired, the work ahead is reskinning + expansions. One honest correction
  is in the doc (§B): the Devil Within design is fully recovered, the stage
  files are extracted (325 files), and the recompiled mode plays — but the
  game's own code overlays are still encrypted, stage geometry was never
  extracted, and the enemy/boss/economy tables were never pulled from the
  code. The design spec is the published design, confirmed against the
  extracted files where they can confirm it.
- Character select is WIRED (83 of 85 fighters, not Jin-only). Per-fighter
  stories are PROPOSAL only — the 7 rungs are the same for every fighter
  today; the beats are his to write (worked examples for RIN / TOU /
  PANTERA / DEMONIO in the doc).
- The biggest remaining build after reskinning is the mob loop: the mode
  fights guardians/bosses 1v1; there are no mob waves or room-clear yet.
  The six T5 enemy types have WH bodies assigned (§D1) but the loop is
  designed, not wired.
- RPG elements beyond T5 that are wired: shared shard wallet, death as
  progression, vessels + forces, Soul Surge, dreams (+20 shards), Banabana
  voyages (288 scenes), RNF face-pick, Rank S multiplier, 100,000-shard
  payout. Proposed further (his call): fighter XP/levels, gear/custom
  parts, New Game+.
- Owner calls restated in the doc (§F3): merge PR #1861, Def Jam Icon,
  Redux 24-part shape, STORY dead-end fix, XP/gear/NG+, per-fighter story
  beats.
