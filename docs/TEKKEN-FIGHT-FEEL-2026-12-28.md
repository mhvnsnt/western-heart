# Western Heart — Tekken fight list hooked canon — 2026-12-28

PARTIAL: wired + unit-proven this lane; owner eye / device playtest owed
for the whole list. No in-engine video this pass: fresh checkout is
execution-risk flagged, so audit/edit ran through the GitHub API +
fetched file text only, and no repo code was executed locally. CI
(game-unit-tests) is the execution gate. No procedural/flat substitute
proof is presented as game footage.

Main audited: `85a46b16` (Dec 28). Style, controls and core movesets
unchanged. PR #2247 (clips-fetch) files untouched; board movement is
recorded here instead of `docs/BOARD-100-2026-12-27.md` to avoid a
board conflict with that open PR — fold into the board on its merge.

## Exact held / wired / proven per system (21)

Held = data/asset in hand on main. Wired = live code path.
Proven = merged test or in-engine proof (unit = this lane's test).

| System | Held | Wired (where) | Proven |
|---|---|---|---|
| Hit reaction | T3 reaction tables/clips, reactionFor table | fighter `_pickReaction` + game reactionFor/feelFor | existing tests; anchor asserted this lane |
| Block reaction | guard bits, block clips | fighter guarded branch, game block branch | existing; anchor asserted |
| Pushback | move.knock per move | fighter vx on hit/block; **NEW wall transfer** game block branch + `pushbackFor` | unit this lane |
| Guard stun | T8 frame advantage (43/43 chars) | `stunFromAdvantage(move.t8.blk)` fighter | existing; anchor asserted |
| Spark | HitFX stack + selectable actual effects 9/9 | game hitfx.spawn tiers hit/heavy/counter/block/grab/ko/surge | existing |
| Hitstop | feel tiers (hit 6f…wall 14f, counter +3f) | game `_hitStop`, freezes sim + fx | existing |
| Collision | hurt capsules, swept limb, pushboxes | hitbox.js + fighter pushout (wall-aware split) | existing hitbox tests |
| Tracking | sidestep SSL/SSR, ssDir | **NEW homing/tracking/weak-side lateral gate** game contact + `lateralTolerance` | unit this lane |
| Whiff recovery | startup/active/recovery per move | **NEW whiff marking** game `_resolveCombat` + `whiffRecovery`, event bus | unit this lane |
| Juggle | launcher airtime from frame data | scaling x0.8/x0.5, screw/tornado one extender, air blend | existing |
| Wall | arena limits, nearWall | wall splat armed on hit, max-hits drop, stage-break distinct | existing; anchor asserted |
| Ground | FUFT/FDFA/FUHT/FUFA ground moves | knockdown fall-direction ground stance 0.6s | existing |
| Tech | WAKEUPS list (was orphan) | **NEW stick-held tech roll** fighter knockdown rise + invuln | unit this lane |
| Wakeup | ground moves + input buffer | **NEW stand/back-roll/side-roll**, buffered limb = rising attack, ground moves keep priority | unit this lane |
| Throw break | T7/T3 throw tables, break windows | paired throw windows + legacy 0.3s lock, tryThrowBreak | existing; anchor asserted |
| Chip | 12% guard chip, recoverable pool | fighter block branch, guardDamage option, Urge floor-at-1 | existing |
| Rage | RageSystem, art/drive moves | ≤25% HP, armor, slow-mo on art, aura | existing |
| Sound | audio punch/kick/block/grab/ko/whiff/grunt/rage | game hit/block/ko branches, voice hit/ko | existing (feelFor sound names emit on bus; no subscriber yet — named gap) |
| Camera shake | arena.shake | tiered light/heavy/counter/grab/ko, feel multiplier | existing |
| Slowmo | V-Shift + rage slow-mo | **NEW KO slow-mo** 0.22x / 0.85s game accumulator | unit this lane |
| KO | knockout state, announcer, xray hook | game ko branch + rage/xray/stage-break hooks + **NEW slow-mo beat** | unit (slow-mo) + existing |

Count: **21/21 systems wired** (was 16/21 wired + 5 gaps: tracking,
wall pushback transfer, tech, wakeup options, KO slow-mo; whiff
recovery was implicit, now marked). Unit-proven this lane: the 5 new
pieces + regression anchors. Owner-eye/device-proven: **0/21 this
lane** — that proof is still owed and no number here claims it.

## What changed

- `game/js/tekken-fight-feel.js` (new, pure): trackingClass /
  lateralTolerance / sidestepEvades, pushbackFor, wakeupForStick /
  wakeupForPress / WAKEUP_OPTIONS, KO_SLOWMO, whiffRecovery /
  isWhiffPunishable, FIGHT_FEEL_SYSTEMS registry.
- `game/js/game.js`: tracking/homing contact path (linear gate
  unchanged for unflagged moves; flags read from move record only,
  never invented), wall pushback transfer on block, KO slow-mo,
  whiff marking + event.
- `game/js/fighter.js`: tech/wakeup at knockdown rise when no
  ground-stance moves apply (hold b back roll, u/d side roll,
  neutral stand; rolls strike-invulnerable while rolling).
- `test/tekken-fight-feel-dec28.test.mjs`: module tests + wiring
  text assertions. PASS locally (module only; repo code not run).

## Honest gaps / next

1. Per-move homing/tracking flags: engine reads them, moveset data
   does not carry them yet (same UNMAPPED state as per-move hitbox).
   Until the moveset lane authors flags, every move stays linear —
   behavior identical to before this lane. Authoring flags from T8
   frame-data properties is the follow-up that makes tracking bite.
2. feelFor sound names (hit_wall, guard_break…) emit on the combat
   bus with no subscriber; game plays generic punch/kick/block.
   Subscriber mapping to existing audio methods is a small follow-up.
3. Tech-roll invuln uses WH `invuln` (strike+throw); Tekken tech
   rolls are throwable. Split invuln kinds if owner wants exact.
4. Owner eye + device playtest for all 21; in-engine video once a
   checkout is cleared to run.

## Board movement (fold into BOARD-100 on #2247 merge)

- New board item: Tekken fight-feel list **16/21 → 21/21 wired**,
  unit-proven 5 new pieces, owner-eye/device **0/21** owed.
- No roster-clean, arena, weapons or clips number moved by this lane.

— Muse Fringe
