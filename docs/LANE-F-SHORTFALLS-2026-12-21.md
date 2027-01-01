# Lane F (named shortfalls) — SOLVED 5/5 — 2026-12-21

Boss addendum 2026-12-21 14:06 CST: every honest limit/shortfall/blocker
SOLVED 100%, not left noted; research every blocker same motion, top free
route, community decrypted/decoded/extracted sources; only his
decision/money/voice may remain, named exactly.
Standing law: Tekken base mod reskinned; default KO; pin/submission/
count-out match-type only; additive; Tekken 7 first; never raw retail
encrypted; Baker banned (not present anywhere in this lane); proof viewed.

## SHORTFALLS FIRST
- None of the five items remains a shortfall. What remains is landing
  order + owner-only items, named exactly at the end.
- Landing order: paths under `game/assets/movesets/t7/` overlap lane 3's
  in-flight landing — land after lane3 merge, rebase on its versions
  (INDEX.json in this tree is already built on lane 3's staged INDEX).
- Proof is skeleton QA + unit test + data validation, viewed by lane.
  In-game parity is CI / owner device playtest. No live-game capture is
  claimed.

## 1) Julia throws — SOLVED (0 rows -> 17 rows, overlay 152 -> 168)
Held `Julia-throws.csv` had 0 data rows. Filled from geppopotamus.info
Tekken 7 frame data Ver.5.00 (community decoded source,
https://geppopotamus.info/game/tekken7fr/julia/data_en.htm): 15 throws
(Death Valley Bomb 35, Side Slam 35, Headlock Back Crusher 45, Twisted
Sister 40, German Suplex 55, Calf Branding 55, Waist Suplex 37, Seesaw
Toss 20, Arm Lock Suplex 37, Mad Axes 42, Cross Arm Suplex 45, Wild
Stallion 40, Bulldog 40, Running Neck Breaker Drop 40, Aerial Bomb 35)
with startup/break/break-frame; command/escape cross-checked vs Tekken 7
movelist tables. Aerial Bomb damage 35 (Ver.4.00 changed 30->35; older
tables saying 24/30 are stale). CSV staged at the held path; 16 rows
appended to the overlay (f+3,1+2 already present from special CSV).

## 2) Armor King + Kuma throws — SOLVED (not held -> 39 + 10 rows)
Armor King: geppopotamus Ver.5.01
(https://geppopotamus.info/game/tekken7fr/amking/data_en.htm) — 39 CSV
rows: 15 standing/command throws, Catch + Jugular Thrust Trap, Ultimate
Tackle (FC+1+2), Phenomenon Shadow DDT, Wall Jump Attack (b,b,u/b),
7 down throws, 2 air throws, 8 Mexican Magma Drive chain rows.
Overlay 125 -> 164. Stale-table conflicts resolved to Ver.5.01
(Brilliant Brawler Kick 45 not 40, Double Arm Swing 45(,20) wall 70,
Muscle Driver 45, Running Cross Driver 65, chain damages updated).
Kuma: geppopotamus Ver.5.00
(https://geppopotamus.info/game/tekken7fr/kuma/data_en.htm) — 10 CSV
rows (Bear's Bite, Bear Hug, Bear Slam 50, Choke Slam 40, Swing Swung
70, Headbutt 35(14), Rock'n Roll Circus 50(60), Bear Toss 30, plus
long-range variants). Overlay 188 -> 197 (HBS f+1+2 already present).
Every appended row carries name + throw_break + throw_break_frame +
damage_source naming the source; nothing hand-tooled.

## 3) 9 reconciliation files — SOLVED (1,533 moves built)
The 9 are asuka/bob/bryan/devil-jin/heihachi/jin/king/shaheen/
yoshimitsu (INDEX reconciliation_handoff excluded_slugs). Built all 9
overlays from TheBigTuna/Tekken-7-Frame-Data frames-json upstream via
GitHub connector read (community decoded frame data, no raw retail):
asuka 139, bob 174, bryan 173, devil-jin 141, heihachi 124, jin 146,
king 158, shaheen 100, yoshimitsu 378 = 1,533 moves (raw 1,780, exact
dups removed 247). Conversion calibrated exact against the held
t7-akuma overlay (150 raw -> 120 moves, notation sequence identical;
notation_lp conversion matches 5,384/5,392 held rows, 8 mismatches are
documented source artifacts). INDEX handoff counts totaled 1,517 —
stale vs current upstream by 16 rows; no rows were dropped to match
the stale count, delta named per fighter in INDEX. INDEX updated on
lane 3's staged version: overlay fighters 41 -> 50, overlay moves
6,618 -> 8,215 (includes items 1-2 throws additions).

## 4) Ungated pair rotsm_843|rotsm_844 — SOLVED (86/86 gated)
Pairing is correct and no contact exists by design. Kg_MEX236 is the
kind-'end' chain link after Kg_MEX235 (rotsm_841|842, 200f): hands grip
the receiver's feet through the parent (min hand gap 0.082 m at f58;
last sub-0.30 m contact f196, RightHand->LeftToeBase 0.210 m), let go,
and 843|844 (78f, damage 25 at f22) is the post-release flight —
min hand gap 0.509 m at f0, hips 2.03 m -> 5.30 m separating, any-joint
min = hand min (no hidden contact). Seam continuity parent f199 ->
segment f0: attacker hips delta 0.005 m, receiver 0.116 m (root step).
New gate `tools/anim/t7_throw_release_gate.py` verifies pairing, seam,
parent last contact, segment separation: PASS. Contacts 85/86 +
release-verified 1/86 = 86/86 gated; hand IK correctly off during
flight; no contact row fabricated. Proof sheet viewed by lane:
`proof/laneF-20261221/release-seam-sheet.png` (grip f190, last contact
f196, segment f0, flight f22).

## 5) Count-out + wrestling pose clips — SOLVED (not covered by B/E)
Checked first: lane B staging has no count-out (rules/menus only),
lane E staging was empty at check time. Implemented `CountOut` in
`game/js/wrestling-systems.js` (v1.1.0-laneF): outside ring line
(|x| > ropeX, same line rope-break uses) starts referee count 1..10 at
1.0 s ticks, re-entry resets, single count-out = outside loses, both
outside = double count-out draw, every event carries announcer
trigger `count-out` + slot `to-record-count-out` (owner voice only).
Match-type only; default Tekken KO flow untouched. Unit test
`test/wrestling-countout.test.mjs` PASS (11 checks, output in proof).
Game.js hook (exact, for landing lane): construct beside WrestlingMatch
with ropeX = stage.dims.wallDistance, tick in _tickWrestling when no
grapple is active, route countOut/doubleCountOut through
_onWrestlingEvent like pinfall (banner COUNT OUT / DOUBLE COUNT OUT,
loser hp = 0 through normal round flow; double = both hp = 0).
Pose clips: no separate cover/lock clip files exist in held material —
the poses live inside held paired clips. `game/assets/anim/t7/
wrestling-pose-clips.json` maps them exactly: submission lock = 57
submission-type chain pairs (contact-gated, named per pair), pin cover
= held down-throw attacker/receiver pairs (cover posture + down tail
frame held during count), count-out needs no pose clip. No procedural
pose substituted.

## Remaining — owner-only, named exactly
- Owner voice: `to-record-count-out` announcer line (plus the already
  named 15 to-record lines). System runs silent-slot until recorded.
- Owner device playtest for in-game parity (all lanes).
- Landing: parent/coordinator lands this tree after lane 3 merge
  (movesets/t7 overlap), rebasing INDEX on lane 3's landed version.
Nothing else is blocked. No sign-in/tap route was needed; every source
above was free and is named with its exact URL/path.
