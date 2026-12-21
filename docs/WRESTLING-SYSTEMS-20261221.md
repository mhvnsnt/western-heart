# Western Heart wrestling systems — owner item 4 (2026-12-21)

PARTIAL: the five named systems work in match flow (proof below);
cover/lock pose clips, a wrestling mode/menu entry, count-out, and
the recorded announcer lines are still outstanding (see Defects).
Proof record: proof/wrestling-systems-20261221.mp4
SHA-256 86463222c973c7c1699146999275ccd7ea0bae0d3f76069b91d7c2607d96fec8
(446476 bytes, 640x360, 11.67s) + proof/wrestling-systems-20261221.json
SHA-256 5e85367fbc94d59118d6a41806b8e584280f0f630c3eeff0808e3b48aad6e41b.

Owner order (7-item 100% list, item 4): wrestling systems — pin count,
submission/tap-out, rope break, paired grapples in the match flow, with
announcer trigger slots. Owner holdings noted in the order: WWE 2K26
(Monday Night War + Ringside 1–6 + SF pack) on Xbox, WWE 2K22/20/19 on
Steam. No pirated downloads, no sign-in homework, no purchases were used:
this increment is built only from material already held in owner repos.

## Audit first (main `31375f7`, before this change)

| System | Held state before | Evidence |
| --- | --- | --- |
| Paired grapples/throws | **Working in match** | `game/js/game.js` throw-lock + break window, `game/js/t3-throw.js` file-pair selection, throw breaks (1/2/1+2) in `combat-systems.js` |
| Submission chains | **Built, never called from a fight** | `game/js/chrono-grapple.js`: 4 chains (armbar, kimura, triangle, rear-naked choke), MuscleStrain tap/snap, deterministic; `integration.js` lazy-inits it and runs only the cosmetic `update()` — no fight code ever called `stepCombat()` |
| Pin count / kick-out | **Absent** | No pin code anywhere in `game/js` |
| Rope break | **Absent** | No ring ropes; arena bound is the stage wall (`dims.wallDistance`, 8.4 standard) |
| Announcer wrestling lines | **To-record slots held** | `game/data/voices/announcer.json` `toRecord`: pin-count, rope-break, submission, tap-out, count-out (owner pack 2026-12-21) |
| Held paired-animation material | Bannon-game (3.3 GB) and M-Endorphin (845 MB) registries exist in owner repos; Western Heart's own paired throw clips are the in-game pair source today. No new animation bytes were pulled in this increment — the finish layer binds the same pair contract (`_wrestlingPair`) the paired throws use, so held pair clips can drive the cover/lock poses next without changing the arbiter. |

## What landed (smallest finished increment)

- **`game/js/wrestling-systems.js`** (new, pure/deterministic, no THREE/DOM):
  `WrestlingMatch` arbiter.
  - Paired grapple entry: range + defender-down checks from real
    positions, pair bound both ways (`attacker._wrestlingPair`).
  - Pin: referee count 1-2-3 at 0.85 s per count; kick-out struggle
    scales with defender HP — fresh defender mashing kicks out before
    the 2, hurt defender makes a near-fall after the 2, beaten defender
    cannot beat the 3 even mashing.
  - Submission: reuses ChronoGrapple exactly per its written contract
    (`startChain` on entry, `stepCombat(fixedDt)` every combat tick);
    tap/snap/escape drive the round. Defender struggle feeds
    `escapeTorque`.
  - Rope break: defender within reach of the rope line (stage wall)
    forces release of pin or submission, checked before count/tap so a
    break on the same tick wins; 1.5 s re-grapple immunity after any
    break/kick-out/escape.
  - Every beat emits an announcer trigger + manifest slot
    (`WRESTLING_ANNOUNCER`).
- **`game/js/game.js`** wiring, opt-in wrestling rules only
  (`startMatch` `opts.wrestling`, or `?wrestling=1`) — the default
  Tekken round flow is untouched:
  - Downed defender + attacker in grapple range: player covers with
    BLOCK held (BLOCK+DOWN = submission), CPU covers after a beat
    (pin when the defender is beaten, submission while they still
    have fight; chain rotates by round).
  - Count/kick-out/rope-break banners, submission HUD note, announcer
    trigger per beat at match-flow priority.
  - Pinfall/tap-out finish the round through the normal round flow,
    bannered PINFALL!/TAP OUT! — never a fake K.O.
- **`game/js/announcer.js`**: wrestling trigger cooldowns (0 — the count
  must land on every count once recorded), plus a hang fix: triggering
  a to-record slot at priority ≥ 90 looped forever (pool never appears,
  `load()` returns instantly, replay re-triggers). To-record triggers
  are now silent no-ops until the owner records them.
- **`game/data/voices/announcer.json`**: three to-record slots added
  beside the held five — kick-out, pinfall, grapple-lock. Lines for the
  owner to record: "1... 2... 3!", "Kick out!", "Pinfall!",
  "Submission!", "Tap out!", "Rope break!", "Locked up!", "Count out!".
  No synth line is presented as recorded; pools pick them up by trigger
  name when the WAVs land.
- **Tests/gates**: `test/wrestling-systems.test.mjs` (46 checks: entry
  gates, 1-2-3, kick-out, near-fall, rope break vs pin and submission,
  all 4 chains tap, escape, determinism, announcer slots in manifest)
  and to-record no-hang regression checks in
  `test/announcer-pack.test.mjs`. Both run in CI (`test/*.test.mjs`).

## Item 4 denominator

Systems working in a match, of the 5 named in the order:
paired grapples ✓ (held + finish entry), pin count/kick-out ✓,
submission/tap-out ✓, rope break ✓, announcer trigger slots ✓
(silent until recorded) = **5/5 systems wired**, under opt-in wrestling
rules. Not yet: cover/lock pose clips on the pair (held Bannon/
M-Endorphin pair material is the next pull), a wrestling mode/menu entry
point (rules flag + URL today), count-out, recorded announcer lines.

## Proof

`proof/wrestling-systems-20261221.mp4` — real game, demo fight with
`?wrestling=1`: submission tap, rope break, pinfall 1-2-3, with the
live event log in `proof/wrestling-systems-20261221.json`.
