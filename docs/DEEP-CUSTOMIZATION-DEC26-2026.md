# Western Heart deep customization — pull everything left (Dec 26, 2026)

Owner order Dec 26 08:26 CST. Two separate menus, WWE 2K way, mixed with
Tekken 8 customization, Mortal Kombat, and Def Jam. — Muse Fringe

## Exact source games identified
- **Mortal Kombat Armageddon** — Kreate-A-Fighter (7-page appearance:
  body/face/hair/clothes/accessories, named hand + weapon styles,
  typed special-move slots, voice/victory/bio) + Kreate-A-Fatality
  (chain finisher, bonus mode only).
- **MK11 Kustomize** — saved named Variations, 3 ability slot points,
  3 gear slots, Kosmetics (skin/intro/victory/taunt/finishers).
  MKX preset variations; MK1 gear/Kameo. Deception/Deadly Alliance:
  3 styles, no appearance creator (correction recorded).
- **Def Jam Fight for NY** — Sketch Artist creator, shop clothing/
  jewellery/tattoos, max 3 of 5 fighting styles hybrid, learn-all/
  equip-4 Blazin' Moves, Charisma from presentation.
  **Def Jam Vendetta has NO create-a-fighter** (correction recorded).
- **WWE 2K26** — two separate systems: Create-A-Superstar (body/face/
  hair/tattoos/attire layers/entrance/attributes) AND Create/Edit
  Moveset (strikes/grapples/corner/ground/running/springboard/
  signatures/finishers/taunts). Full taxonomy in research file.
- **Tekken 8/7** — no moveset editor in Tekken: all animations/moves/
  poses pulled into selectable banks instead. T8 customization slots:
  head/upper/lower/full outfit/accessories/hit effect/KO effect/aura/
  trail/panel/title.

## Wired this lane
- `game/js/deep-customization.js` — CHARACTER_EDITOR (75 slots) and
  MOVESET_EDITOR (50 slots) as separate menus; assign() accepts only
  held-bank entries, rejects invented/procedural; persistence
  `wh_deep_customization_v1`; completeness % per editor.
- `game/data/customization/deep-customization-taxonomy.json` — menus,
  banks, held-0, percentages with denominators.
- `test/deep-customization.test.mjs` — PASS (own staged code).

## Already in hand (percentages, denominators)
| Item | Held/wired | % |
|---|---|---|
| Tekken banks wired | 50/50, 1,378 moves, 889 clips, 0 skipped | 100% |
| T7 unwired-15 clips baked | 9,272/9,274 (33,071 graph moves) | 99.98% |
| T8 frame-data characters | 43/43, 6,676 moves | 100% |
| SF6 frame data | 32 chars / 2,442 moves, 475 Blanka anim names | — |
| FightMan selectable (shelved) | 429/429 | 100% |
| Hit effects/auras selectable | 9/9 actual + was-unused | 100% |
| Creation catalog merged | 7,791/25,784 indexed | 30.2% |
| Creation catalog equippable | 2,869/7,791 | 36.8% |
| Bannon WWE 2K26 move records | 7,098/14,999 bound | 47.3% |
| Def Jam CAW parts | 2,624 POINTS pools, wearable meshes 0 | preview |

## Held 0 / missing exact
- Tekken 8 meshes/clips/arenas/audio/FX/UI: 0 (Xbox encrypted; Steam
  $23.99 to Jan 4, no buy without money word).
- SF6 meshes/clips/rig: 0 ($19.99, ownership unknown).
- WWE 2K / Mortal Kombat / Def Jam meshes, clips, code in WH: 0 —
  taxonomy/systems adopted, assets slot in by bank id when held.
- In-menu UI mount of the two editors + in-engine proof: owed.
  Fresh clone flagged execution-risk Dec 26; owner plain yes needed
  to run checkout/game for capture. Nothing gate-red merged.

## Adoption order
MK11 variation loadout backbone → Armageddon CAF original fighters →
Def Jam style hybrid + equip-4 finishers → WWE two-menu split →
T8 effect/aura slots → ability slot points → stance switch.
Reject: random gear grind, 1-piece gear, male-only creator,
outfit decay, 1-save limit, procedural effects.

Research: `research-mk-defjam.md` (43 sources), `research-wwe-tekken.md`
(33 sources), `inventory-held.md` in lane staging.

**Western Heart unfinished board:**
1. Deep-customization PR merge green; editor UI mount + in-engine proof (clone yes)
2. Megami full merge/collision/bake proof; Okashii collision/fingers
3. Hit/auras push/merge, FightMan host proof, CI sparse
4. Arena recapture/T8 quality; roster clean 19/83 → 83/83
5. Dio/Chatur/Charger/Burger; SF6/T8 assets (money word), RETKON

— Muse Fringe
