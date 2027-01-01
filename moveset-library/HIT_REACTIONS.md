# Hit reactions — VF / DOA / Tekken (PARTIAL)

PARTIAL: reaction *types and rules* from community/official sources below.
No decoded defender-reaction animation clips were found publicly for any of
the three games (searched GitHub/modding communities 2026-12-14; tools exist,
clips do not — see TOOLS.md). Frame values are only where a source states them.

## Virtua Fighter
- Frame-table codes: **D = Down** (knockdown), **S = Stagger**.
  Source: https://virtua-fighter.com/revo/en/character/skill/skill05.html
- Hit-effect family: knockdown, stagger, crumple, forced-crouch, spin/side-turn,
  back-turn; non-knockdown standing hit = hit stun.
  Source: https://virtuafighter.com/wiki/vf4ft-frames-guide/
- Crumple = slow collapse on feet (e.g. Jeffry b,f+P in VF4); slam = instant
  onto back (Wolf b+P); flop = non-techable knockdown (Akira b,f+P+K+G).
  Crumple/slam/flop historically not tech-rollable/quick-risable.
  Source: https://gamefaqs.gamespot.com/ps2/466561-virtua-fighter-4/faqs/21183
- Side-turned defender: +3f to guard/evade; attacker advantage bonus by move
  damage: ≤12 dmg +2, 13–24 +3, 25+ +6. Side/back crumple variants exist.
  Source: http://pkg.wikidot.com/vf5fs:system
- Back stagger: stagger vs crouching back-turned defender = long stumble,
  guaranteed follow-up. Source: VF4 guide above.
- VF5 R.E.V.O. v1.10 stagger changes: fully charged attacks no longer stagger;
  knockdown-during-stagger unchanged; stagger-reliant moves moved to an
  easier hit reaction; stance transitions (e.g. Flamingo) and wall staggers
  keep stagger. Source: https://dashfight.com/news/latest-virtua-fighter-5-producer-letter-explains-stagger-changes-8710

## Dead or Alive
- Critical stun: stagger state where defender can only Hold, cannot be thrown;
  critical combo damage is halved; white health-bar portion = damage budget
  before stun breaks into launch/knockdown; repeating same strike ends stun.
  Source: https://deadoralive.fandom.com/wiki/Critical_Hit
- Stagger escape (DOA5): hold H + rotate stick, speeds stun animation.
  Removed in DOA6; DOA6 stun amounts reduced overall. Source: same.
- DOA4 threshold/launch tiers: 1–33% of stagger threshold = normal launch,
  34–66% = counter-blow launch, 67–100% = hi-counter launch; thresholds scale
  NB 25 / CB 35 / HCB 45 damage. Source: https://www.freestepdodge.com/threads/the-art-of-combos.219/
- Named reaction types seen in official DOA6 patch notes: low stagger
  (extra small: standing, Critical Stun 32F, hold possible from 7F), low
  stagger (small/medium), foot sweep stagger, back-turned foot sweep stagger,
  wall stagger, wall fall/splat, Fatal Stun, sit-down stun.
  Sources: https://teamninja-studio.com/doa6/us/images/update/doa6_update_v115_en.pdf
  and https://www.teamninja-studio.com/doa6/us/images/update/doa6_update_v121_en.pdf
- Christie reaction examples (DOA5): BT 2P back hit = small stagger;
  Jakeiho 1K6K low-counter/hi-counter = crumple stun; H+KK normal hit =
  small stagger. Source: https://www.eventhubs.com/news/2012/sep/25/day-1-patch-dead-or-alive-5-released-tons-character-tweaks-offline-and-online-mode-improvements/

## Tekken
- Hit stun vs block stun drive frame advantage; worked example: generic jab
  i10, 17f recovery, causes 25f hitstun (+8 on hit) / 18f blockstun.
  Source: https://steamsolo.com/guide/frame-data-for-absolute-beginners-tekken-7/
- Reaction codes in community frame data: KD knockdown, ST stun, JG juggle,
  STc/JGc counter-hit-only versions; clean hit, counter hit definitions.
  Source: https://gamefaqs.gamespot.com/pc/191536-tekken-7/faqs/72021
- Unsafe = −10 or worse on block (jab punish); −12/−13/−15 punish tiers.
  Source: https://www.polygon.com/2020/1/16/21065306/tekken-7-frame-data-dlc-pay-worth-it-explainer
- Note: Western Heart already carries T7 frame data in-repo
  (game/data/t7-frame-data/), which encodes on-hit/on-CH reactions per move.
