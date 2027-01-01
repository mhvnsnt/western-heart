# Western Heart Deep Customization Research — Mortal Kombat + Def Jam
**Date:** 2026-12-26 CST · **Lane:** research only, no code execution from clones · **Signed:** Muse Fringe

## Plain answer first
- **Deepest true create-a-fighter in this set: Mortal Kombat: Armageddon (2006) Kreate-A-Fighter** — body/face/hair/clothes/accessories + named hand-to-hand style + named weapon style + per-attack assignment + typed special-move slots + voice/victory/bio/catchphrase. It is the template for a Western Heart *original* fighter editor.
- **Deepest roster-fighter customization: Mortal Kombat 11 Kustomize** — saved named Variations bundling abilities (3 slot points), 3 gear slots, skin, intro/victory/taunt/finishers, augments, AI behaviour. It is the template for Western Heart *existing roster* loadouts (attire + moveset creator).
- **Best style-mixing + shop/charisma loop: Def Jam: Fight for NY (2004)** — pick 1 of 5 styles, buy up to 2 more (max 3 of 5 hybrid), equip up to 4 Blazin' Moves, 5 trainable stats + hidden Charisma driven by clothes/tattoos/jewellery price. It is the template for Western Heart style hybridisation and for making cosmetics matter without breaking balance.
- **Correction to a common assumption: Def Jam Vendetta (2002) has NO create-a-fighter.** You pick 1 of 4 preset protagonists, spend cash on stats and preset outfits. Create-a-fighter arrived in Fight for NY. Sources below.
- **MK1 (2023) is a step back in depth** (1 gear piece + palettes + taunts/finishers list; Kameo = palette only) but a step forward in *partner* customization: the Kameo assist choice itself is the moveset customization.
- **MKX (2015) variations are preset, not editable** — 3 fixed builds per fighter. Useful as *preset loadouts*, not as an editor.

---

## 1. Mortal Kombat: Armageddon (2006) — Kreate-A-Fighter + Kreate-A-Fatality

Manual summary: "Customize Size, Gender, Facial Type and Clothing. Create your own Fighting and Weapon Styles, equip your character with different Special Moves, apply custom characteristics" [S1]. Producer Shaun Himmerick: boots/belts/shirts/all clothing, eye size, nose dimensions, everything in the face; body size trades speed vs damage (small female = quick/less damage, large male = more damage/slower); choose specific hand-to-hand attacks, weapon of choice, and "super moves" e.g. teleport, spear, Tombstone Drop [S3]. Only **one created fighter per memory card/profile** in the original release — a limitation Western Heart must not copy [S2].

```jsonc
{
  "game": "Mortal Kombat: Armageddon",
  "mode": "Kreate-A-Fighter",
  "identity": {
    "name": "free text",
    "biography": "free text story/origin/purpose",
    "catchphrase_victory_line": "free text (profanity filtered)",
    "voice": "preset by body/sex, e.g. Small Male 1, Large Male 1/2",
    "victory_pose": "preset list, e.g. Lin Kuei, Badaz, Heads Will Roll, Unassigned"
  },
  "appearance_7_pages": {
    "1_body_type": { "gender": ["male","female"], "preset": ["none","preset models e.g. MK1 Shang Tsung / female Tarkata"],
                     "size": ["small","medium","large"], "skin_color": "palette grid (row,column e.g. 4,13)",
                     "gameplay_effect": "size -> speed/damage tradeoff" },
    "2_head":      { "face": "preset type e.g. Old, Vampire, Possessed, Flaming Skull, Undead",
                     "eye_color": "palette grid", "hair": "preset style or none + color",
                     "helmet": "preset or none + color e.g. MK Hood 1" },
    "3_upper_body":{ "torso": "garment + main color + accent color", "cloth": "overlay e.g. cape/demon tail or none",
                     "gloves": "preset + main/accent color" },
    "4_lower_body":{ "pants": "garment + color", "belt": "preset + color",
                     "boots": "preset + main/accent color" },
    "5_accessories_a": { "head": "e.g. horns/mask or none + color", "chest": "e.g. cape, bat wings, gun, ninja swords + outer/inner color" },
    "6_accessories_b": { "arms": "e.g. spikes/samurai or none", "legs": "preset or none" },
    "7_attributes_face_sliders_0_to_20ish": ["nose_width","nose_length","mouth_width","lip_size",
                     "cheekbones","cheek_width","jaw_width","eyelids","eye_angle",
                     "breast_size (female only)"]
  },
  "fighting_style_hand_to_hand": {
    "style_name": "free text", "preset": ["aggressive","balanced","defensive/none"],
    "stance": "named stance e.g. Shotokan, Zi Ran Mein, Sumo, Kickboxing",
    "attacks": "assign individual basic attacks/combo pieces per button/direction"
  },
  "weapon_style": {
    "style_name": "free text", "weapon_type": ["swords","axes","..."],
    "weapon": "named weapon e.g. Katana, War Hammer, Demon Fang",
    "preset": ["aggressive","balanced","none"], "stance": "e.g. Kirehashi, Crude Hammer",
    "attacks": "assign individual weapon attacks"
  },
  "special_moves_typed_slots": {
    "slot_types_seen_in_formulas": ["projectile","charge","disabling","teleport","throw"],
    "examples": ["Chi-Blast","Banshee Scream","Mind Warp","Heel To The Gut","Spear",
                 "High Dragon Fireball","Hellfire Kick","Tele-Flurry","Vanishing Winds"],
    "note": "formulas list up to a 6th special slot; pool includes fireballs, flying kicks, invisibility, guns, health regain, electricity, taunt"
  },
  "unlocks": "extra parts (e.g. Elder God armour pieces) hidden in Konquest chests; parts also bought with Koins",
  "roster_context": "every roster fighter reduced to 2 styles (from 3 in Deadly Alliance/Deception); bosses 1 style"
}
```
Slot evidence: 7 appearance pages exactly as above (Body Type 1/7 … Attributes 7/7, with the 9 named face sliders) in the StrategyWiki Kreate-a-Fighter formula [S4]; torso/cloth/gloves, pants/belt/boots, head/chest/arms/legs accessory split and special-move list in community formulas [S5][S6]; facial sliders incl. cheekbones/jawline/eyelids/lip size and female breast-size slider, win stance, weapon stance, named styles, written bio [S7]; name/bio/catchphrase, style name/position/moves, weapon name/moves/position, special-move pool [S2].

### Kreate-A-Fatality (all fighters, incl. created)
```jsonc
{
  "rule": "no character-specific Fatalities; chain button sequences inside a draining timer, timer resets per successful sequence",
  "max_chains": "10 sequences per manual; 11th finisher = Ultimate Fatality in guides",
  "ratings_by_hits": ["1 Fatality","2 Deadly","3 Killer","4 Bloody","5 Mortal","6 Brutal",
                      "7 Evil","8 Vicious","9 Savage","10 Extreme","11 Ultimate"],
  "move_classes": ["starters/chains (most once in a row, some twice)","transitions (reposition / draw weapon, do not count as chains)","finishers (must end the sequence)"],
  "positions": ["facing","behind","knees facing","knees behind","face down","face up","weapon (sword/short-sword classes)"],
  "weapon_classes": "normal / sword classes 1-5 / big-boss class each get different chain+finisher pools"
}
```
Manual: up to 10 sequences [S1]. Ratings, positions, starters/transitions/finishers, weapon classes [S8][S9][S10]. **Verdict in sources: widely disliked as generic** — it replaced signature Fatalities [S2][S7]. Adopt the *chain builder* only as an optional extra, never as a replacement for signature finishers.

---

## 2. Mortal Kombat: Deception (2004) + Deadly Alliance (2002) — style system + Konquest custom
```jsonc
{
  "deadly_alliance_deception_roster": {
    "styles_per_fighter": 3,
    "split": "2 hand-to-hand martial-arts styles + 1 weapon style (Blaze/Mokap: 3 hand-to-hand, no weapon)",
    "switch": "one button, mid-combo style-change continues the combo",
    "move_counts_deception": "hand-to-hand style ~25-30 moves, weapon style ~15-20 moves, each style own combos",
    "special_moves": "2-4 per character (Deadly Alliance), usable in any style; Deception 2-6",
    "finishers_deception": "2 Fatalities + 1 Hara-Kiri per character",
    "costumes": "1 alternate costume per fighter, unlocked via Krypt/Konquest chests"
  },
  "deception_konquest_shujinko": {
    "appearance_customization": "NONE - fixed aging model across story; reviewers note promised customization absent",
    "moveset_customization": "copy-fighter: after Konquest, collect Ying-Yang symbols to unlock borrowed specials",
    "borrowed_specials": ["Throw Spear (Scorpion)","Icy Breeze (Sub-Zero)","Bike Kicks (Liu Kang)",
      "Flying Jinko (Raiden)","Flaming Fist (Kobra)","Flip Scissor Kick (Li Mei)",
      "Slide (Sindel)","Opponent Slam (Ermac)","throw = Havik axe kick"],
    "also_unlockable": ["Fatality 1","Fatality 2","Hara-Kiri"],
    "styles_fixed": ["Mantis","Shaolin Fist","Dan Tien Dao (weapon)"]
  }
}
```
3-style split and exceptions [S11][S12]; Deception move counts per style [S13]; Shujinko borrowed-move list and unlock locations [S14][S15]; no appearance customization, only which borrowed moves you collect [S16]; alternate costumes via chests/Krypt [S14].

**Adopt:** 2 hand-to-hand + 1 weapon stance-switching as a *style loadout* option; Shujinko-style "learn moves by beating/meeting roster fighters" as the unlock path for a created fighter's special pool. **Do not adopt:** fixed appearance for the story protagonist.

---

## 3. Mortal Kombat X (2015) — Variations (preset builds)
```jsonc
{
  "variations_per_fighter": 3,
  "editable": false,
  "each_variation_changes": ["unique special moves (2-3 added)","some combo/normal changes",
                             "weapon/tool access","visual cue (mask on/off, aura, weapon carried)",
                             "some Brutalities gated to the variation that has the required move"],
  "shared_core": "~90% of moveset, X-Ray and Fatalities shared across all 3",
  "examples": { "Scorpion": ["Ninjitsu (dual swords)","Hellfire (fireball)","Inferno (summon minion)"],
                "Raiden": ["Thunder God","Displacer (teleport)","Master of Storms"] },
  "no_variation_option": "hidden input plays base character with no variation"
}
```
3 variants, different look/moves/playstyle [S17][S18][S19]; ~90% shared, X-Ray/Fatalities carry over [S20]; variation-exclusive Brutalities and no-variation option [S21].

**Adopt:** as named *preset loadouts* in Moveset Creator (one-tap builds), with the visual cue tied to the loadout so opponents can read it. **Do not adopt:** locking classic moves behind a single preset with no editor — MK11 already fixed this.

---

## 4. Mortal Kombat 11 (2019) — Kustomize (deepest roster editor)
```jsonc
{
  "saved_variations": "create/name/save at least 3 variants per character (2 preset + custom slots; competitive = 3 presets)",
  "abilities": {
    "slot_points": 3, "ability_cost": "1 or 2 slots (stronger/multi-tool = 2), prerequisites exist",
    "effect": "swap/add special moves and combo enders on top of a consistent core kit",
    "example_scorpion": "core Spear + Hell Port; swap in Hell Flame, Demon Breath, Burning Spear, Death Spin (2 slots)"
  },
  "gear": {
    "slots_per_fighter": 3,
    "slot_identity": "character-specific: Scorpion mask/kunai/sword; Sonya hat/bracers/turret; Sub-Zero mask/axe/kunai",
    "pieces_per_slot": "~30 per slot at launch reporting (e.g. 30 Raiden hats), each piece levels separately",
    "augment_sockets_per_piece": "typically 3 (2 generic + 1 Jinsei Essence after Aftermath patch)",
    "augment_types": ["Soul (rewards)","Nether Flame (offense)","Order Krystal (defense)",
                      "Chaos Energy (elemental)","Dragon Blood (unique)","Jinsei Essence (character-specific, 12 per character, slot 3 only)"],
    "augment_scope": "single-player/AI modes only, no ranked advantage"
  },
  "kosmetics": {
    "skin": "full costume; launch reporting 20+ per character, review count 60 total = 4-5 looks x colour variants",
    "intro_cinematic": "selectable", "victory_cinematic": "selectable",
    "end_round_taunt": "selectable", "fatalities": "selectable/unlockable", "brutalities": "selectable/unlockable"
  },
  "ai_behaviour": { "points_allocated_across": ["Grappling","Rushdown","Kombos","Reversal","Zoning","Runaway"] },
  "access": "Kustomize menu -> character -> variation -> Gear tab / Kosmetics tab / Abilities; Set as Default for ranked"
}
```
Create/name/save ≥3 variants; Kosmetics = Intros, Victories, Taunts, Brutalities, Fatalities; gear masks/weapons/special-attack items with ~3 augmentation slots; skins ~20/character at reveal; abilities swap specials; AI points across 6 categories [S22]. Official WB guide: mix/match Skins, Gear, Victory animations, abilities per Variation; Kosmetics tab holds Skins + Intro/Victory Cinematics + Fatalities/Brutalities; Gear tab per Variation [S23][S24]. 3 ability slots, 1-or-2 cost, 2 default variations [S25][S26]. 3 gear slots/~30 pieces per slot/60 skins (4-5 looks × colours) [S25]. Augment types, Jinsei slot-3, 12 Jinsei per character, single-player only [S27].

**Adopt almost wholesale for roster fighters**, minus: random-drop gear levelling, per-piece XP, paid rerolls, augment grind. Keep augments (if at all) as flat single-player-only modifiers, decoupled from gear appearance — MK11's own best idea was separating the buff from the look [S28].

---

## 5. Mortal Kombat 1 (2023) — Kustomize-lite + Kameo partner
```jsonc
{
  "main_fighter_4_tabs": {
    "gear": "exactly 1 cosmetic piece per fighter (Scorpion mask, Sindel headpiece, Baraka blades, Johnny glasses); purely cosmetic, no gameplay effect",
    "palettes": "skin/costume + unlocked colour palette per costume; favourite marking; random / random-favourites",
    "taunts": "stationary + walkaway end-of-round taunts, toggle which can appear",
    "finishers": "view-only list of unlocked Fatalities/Brutalities (not an equip choice)"
  },
  "kameo_partner": {
    "role": "assist fighter: own special moves, throws, defensive Breaker; Kameo Fatality/Brutality unlock by levelling",
    "customization": "palettes only (some palettes = different outfit); no gear/taunts/finishers tabs",
    "roster_at_launch_reporting": "15 Kameos",
    "mastery_levels": "fighter 35 levels, Kameo 15 levels, unlocking gear/palettes/taunts/finishers"
  },
  "invasions_only": "Talisman + Konsumables = RPG items for Invasions mode, not versus customization",
  "removed_vs_mk11": ["custom abilities","3 gear slots","augments","intro/victory selection","AI behaviour"]
}
```
Official: Gear/Palettes/Taunts/Finishers for fighters, Palettes only for Kameos [S29]. 1 gear piece, cosmetic only, examples, random/favourites, mastery 35/15 [S30][S31]. Kameo assists with specials/throws/Breakers [S32]. No augment system [S33].

**Adopt:** Kameo-style partner slot as an *optional* assist loadout (huge moveset variety per pairing), palette-per-costume + favourites/random, taunt pool toggling. **Do not adopt:** shrinking gear to 1 piece or view-only finishers — Western Heart already has selectable attire/effects direction beyond this.

---

## 6. Def Jam Vendetta (2002) — NO create-a-fighter (correction)
```jsonc
{
  "create_a_fighter": false,
  "protagonist": "pick 1 of 4 preset street fighters (Briggs, Proof, Tank, Spider), same story",
  "customization": ["cash -> stat upgrades","preset full outfits won/bought (not piece-by-piece)",
                    "girlfriend choice (story/gallery unlock, girlfriend-vs-girlfriend fight)"],
  "stats_named_in_sources": ["Power","Defense","Charisma (momentum/popularity fill rate)"],
  "blazin": "1 signature Blazin' special per fighter, activated at full popularity meter, grapple + stick",
  "win_conditions": ["pin 3-count","submission (limb gauges: head/body/arms/legs)","KO"]
}
```
No create-a-wrestler; cash for stats/outfits [S34][S35]; 4 protagonists, pin/submission/KO, limb gauges, Blazin' [S36]; girlfriend system [S35].

**Adopt:** nothing structural except limb-target submission gauges and girlfriend/manager-as-corner-person flavour. Do not cite Vendetta as a CAF precedent.

---

## 7. Def Jam: Fight for NY (2004) — Create-A-Fighter (Sketch Artist + shops + gym)
```jsonc
{
  "creation_flow": "police sketch artist interview -> face/body -> pick 1st fighting style -> shops/gym progression",
  "body_face": {
    "body": ["height","weight/build/body type","skin tone"],
    "head_face": ["head/face shape + length","eyes (+colour)","brows","nose","mouth/lips","ears","facial hair"],
    "hair": "style + colour (later: barber haircut/shave/dye)",
    "voice": "voice type preset e.g. Cocky, Smooth, falsetto",
    "sex": "male created fighter only in retail story mode"
  },
  "shops_cosmetic_slots": {
    "clothing_store_snowman": ["jerseys","shirts/t-shirts","jackets","sweaters","pants","shoes","headwear"],
    "brands_licensed": ["Reebok","Phat Farm","Air Jordan","Sean John","Ecko","Rocawear","Fila","..."],
    "jeweller_jacob": ["chains/necklaces","bracelets","watches","earrings","rings"],
    "tattoo_manny": "designs by body area, permanent, removal for a price; more unlock as story progresses",
    "barber_stingray": ["haircut","shave/facial hair","hair dye"],
    "crib": ["wardrobe room (saved outfits)","trophies","cell phone messages","map"]
  },
  "fighting_styles": {
    "pool_5": ["Streetfighting","Kickboxing","Martial Arts","Wrestling","Submissions"],
    "equip_rule": "start with 1, buy up to 2 more at gym = hybrid of max 3 of 5",
    "each_style_gives": ["own strikes/grapples/combos/reversals","own danger-KO method (strong punch / strong grapple / kick combo / submission / flying attack)","starting stat bias"],
    "martial_arts_substyles": "drunken boxing/capoeira/taekwondo/jeet kune do flavour, not player-selectable"
  },
  "moves": {
    "blazin_moves": "learn every roster Blazin' Move (unlocked by beating its owner / bought at gym), equip max 4, mapped to stick directions",
    "blazin_activation": "full momentum -> Blazin' Taunt -> grapple + direction = Blazin' Move",
    "taunts": "generic taunt button builds momentum; no selectable taunt list found in retail sources",
    "entrance_victory": "no selectable entrance/victory editor in retail sources; presentation comes from outfit/voice/portrait",
    "environment": "crowd double-team, weapons, venue hazards feed momentum/cash bonuses"
  },
  "stats": {
    "trainable_5_development_points": {
      "upper_body_power": "punch + upper-body grapple/submission damage",
      "lower_body_power": "kick + lower-body move damage",
      "speed": "move/run speed",
      "toughness": "damage taken / permanent-health loss",
      "health": "health + limb-health regeneration rate"
    },
    "hidden_6th_charisma": "set by total price/quality of clothes + tattoos + jewellery; faster momentum fill; decays if outfit not changed",
    "caps_milestones": "gym raises to ~85% of potential; remainder from style-learning + milestones (e.g. land 100/5000 punches, 250 running attacks, 5 Blazin' Moves)",
    "currencies": "cash (shops) + development points (gym: stats/styles/Blazin' Moves) earned per win, scaled by performance"
  }
}
```
Sketch Artist: height, weight, head shape, eyes, mouth, nose, ears, skin tone, hair, voice [S37]; body type/eyes/nose/ears/skin/hair/voice [S38]; face length, nose/mouth/lips, build/height, skin, head+facial hair, thousands of licensed gear/tattoo/bling pieces [S39]. 1-3 of 5 styles, Charisma from clothes/tattoos/jewellery price, learn all Blazin' Moves equip 4, cash shops/brands/haircuts/tattoos/jewellery, development points at Henry Rollins gym for stats/Blazin'/+2 styles, beat fighter to unlock their Blazin' Move + jewellery [S40]. Shop slot lists: jerseys/shirts/jackets/sweaters/shoes/headwear; Jacob chains/bracelets/watches/earrings/rings; Manny tattoos permanent/removable; StingRay hair/facial/dye [S41]. Stats list + Charisma hidden stat + decay [S42]; 85% cap + milestone list [S43]; gym attributes upper/lower/speed/toughness/health [S38].

**Adopt:** 3-of-5 style hybrid, equip-4 finishers learned from roster, Charisma-from-presentation (rename to Western Heart crowd/heat), shop-district presentation (barber/tattoo/jeweller/clothing as separate stations), milestone caps so grinding alone cannot max a fighter. **Do not adopt:** male-only creator, licensed-brand dependence, outfit-decay punishment, no entrance/victory/taunt selection (Western Heart should beat it there).

---

## 8. Cross-game taxonomy — every slot Western Heart should have
```jsonc
{
  "A_identity": ["name","nickname/ring name","bio","catchphrase","voice preset","entrance","victory pose/cinematic","intro","end-round taunts (pool toggle)","portrait/select-card pose"],
  "B_body": ["sex/body base","height","build/weight","muscle/definition","skin tone","face preset + sliders (nose/mouth/lips/cheek/jaw/eyelids/eye angle/brow)","eyes + colour","ears","hair style + colour","facial hair","tattoos (per body area, layered)","scars/paint/mask"],
  "C_attire_per_outfit_slot": ["headwear/mask","torso top","overlay/cloth/cape","gloves/gauntlets","belt","pants/skirt/shorts","boots/shoes","accessories head/chest/arms/legs","jewellery neck/wrist/finger/ear","main+accent colour per piece","palette variants per costume","favourites + random"],
  "D_gear_signature": ["3 character-specific gear slots (mask/weapon/tool)","weapon type + named weapon","hit-effect/aura selectable (actual used/unused effects only)"],
  "E_moveset": {
    "style_loadout": "preset variations (MKX) + custom variation (MK11) + hybrid styles max 3 of 5 (Def Jam) + stance switch 2 hand + 1 weapon (Deception)",
    "ability_slots": "3 slot points, abilities cost 1-2, prerequisites (MK11)",
    "typed_special_slots": ["projectile","charge","disabling","teleport","throw","summon/assist"],
    "per_attack_assignment": "basic attacks/combos per button for created fighter (Armageddon)",
    "finishers": "equip up to 4 signature finishers (Def Jam Blazin') + selectable Fatality/Brutality equivalents (MK11) + optional chain-builder extra (Kreate-A-Fatality), never replacing signatures",
    "partner_assist_optional": "Kameo slot with own palette + assist moves (MK1)"
  },
  "F_stats_progression": ["upper power","lower power","speed","toughness","health/regen","charisma/heat from presentation","AI behaviour points: grappling/rushdown/combos/reversal/zoning/runaway","milestone caps beyond training"],
  "G_saved_loadouts": "named variations bundling B+C+D+E+F, set-as-default, copy/delete, unlimited created fighters (fix Armageddon 1-per-card)"
}
```

## 9. Ranked adoption list for Western Heart
1. **MK11 Variation bundle as the loadout object** — one saved, named build = attire + gear + abilities + intro/victory/taunt/finishers. This is the backbone; everything else plugs into it.
2. **Armageddon Kreate-A-Fighter for original fighters** — 7-page appearance, face sliders, named hand + weapon styles, per-attack assignment, typed special slots, voice/victory/bio. Unlimited saves.
3. **Def Jam 3-of-5 style hybrid + equip-4 finishers learned from roster** — gives created/roster fighters identity without authoring a new moveset per character; finishers unlock by beating their owner (Shujinko copy-fighter path, Deception).
4. **Def Jam Charisma/heat from presentation** — clothes/tattoos/jewellery quality speeds meter gain. Cosmetics matter, balance stays readable. No decay punishment.
5. **MK11 ability slot points (3 points, cost 1-2)** — prevents stacking every strong special; prerequisites for enhanced versions.
6. **Deception stance-switch (2 hand + 1 weapon)** as an optional style type inside the loadout, mid-combo switch.
7. **MK1 Kameo partner slot (optional mode/loadout flag)** + palette-per-costume, favourites/random, taunt-pool toggles.
8. **MKX preset variations** shipped as one-tap starter loadouts with readable visual cues.
9. **Kreate-A-Fatality chain builder only as bonus finisher mode**, rated 1-11, signature finishers untouched.
10. **Reject:** random gear drops/per-piece levelling/augment grind (MK11 launch), 1-gear-piece shrink + view-only finishers (MK1), male-only creator + outfit decay (Def Jam), 1-created-fighter limit (Armageddon), preset-only protagonist (Vendetta).

## Sources
- [S1] MK Armageddon manual (Kreate-a-Fighter, Kreate-A-Fatality up to 10): https://dn720002.ca.archive.org/0/items/ps2_Mortal_Kombat-_Armageddon_Mortal_Kombat_Kollection_USA/Mortal_Kombat-_Armageddon_Mortal_Kombat_Kollection_USA_text.pdf
- [S2] GameFAQs Wii Armageddon review (name/bio/catchphrase/styles/specials/1 per card): https://gamefaqs.gamespot.com/wii/934714-mortal-kombat-armageddon/reviews/106181
- [S3] GoNintendo Armageddon producer interview (clothing/face/size tradeoff/attacks/weapon/supers): https://gonintendo.com/stories/29243
- [S4] StrategyWiki Kreate a Fighter formula (7 pages, face sliders, typed specials, voice/victory): https://Strategywiki.org/wiki/Mortal_Kombat:_Armageddon/Kreate_a_Fighter
- [S5] SuperCheats Armageddon formulas (slots/colours/special slots): https://www.supercheats.com/playstation2/mortalkombatarmageddon.htm
- [S6] DragonHints Armageddon (accessory slots, Elder God unlocks): https://www.dragonhints.com/games/ps2/m/22373-mortal-kombat-armageddon/cheats.html?v=50
- [S7] GameFAQs PS2 Armageddon review (face sliders, breast size, win/weapon stance, bio): https://Gamefaqs.gamespot.com/ps2/931479-mortal-kombat-armageddon/reviews/106246
- [S8] MK Nightmares Kreate-A-Fatality guide (levels/positions/classes): https://www.mknightmares.com/armageddon/fatalities.html
- [S9] GameSpy Armageddon guide p.8 (10 chains, transitions, weapon classes): http://ps2.gamespy.com/playstation-2/mortal-kombat-armageddon/guide/page_8.html
- [S10] GameFAQs Kreate-a-Fatality FAQ (ratings 1-11, move types): https://gamefaqs.gamespot.com/wii/934714-mortal-kombat-armageddon/faqs/50260
- [S11] Wikipedia Deadly Alliance (3 styles, 2 hand + 1 weapon, exceptions): https://en.wikipedia.org/wiki/Mortal_Kombat:_Deadly_Alliance
- [S12] Giant Bomb Deadly Alliance (style switch mid-combo, alt costumes): https://giantbomb.com/wiki/Games/Mortal_Kombat_Deadly_Alliance
- [S13] GameFAQs Deception move list (25-30 / 15-20 moves per style): https://gamefaqs.gamespot.com/ps2/919922-mortal-kombat-deception/faqs/32897
- [S14] MK Nexus Deception Konquest codes (Shujinko moves, alt costumes): https://www.mknexusonline.com/forums/Thread-mortal-kombat-deception-movelist-and-konquest-code-ps2-gc
- [S15] MK Wiki Shujinko moveset (borrowed specials, styles): https://mortalkombat.fandom.com/wiki/Shujinko/Moveset
- [S16] GameFAQs Deception review (no Shujinko appearance customization): https://gamefaqs.gamespot.com/xbox/919923-mortal-kombat-deception/reviews/79921
- [S17] Xbox Wire MKX variants: https://news.xbox.com/en-us/2015/04/16/games-a-closer-look-at-the-fighter-variants-of-mortal-kombat-x/amp/
- [S18] Gosunoob MKX variations guide: https://www.gosunoob.com/mortal-kombat-x/character-variations-guide/
- [S19] GamesRadar MKX review (3 visually distinct variations): https://www.gamesradar.com/mortal-kombat-x-review/
- [S20] PCWorld MKX preview (~90% shared, X-Ray/Fatalities carry): https://www.pcworld.com/article/431702/mortal-kombat-x-hands-on-preview-kombat-refined.html
- [S21] MK Wiki Character Variations (exclusive Brutalities, no-variation, MK11 return): https://mortalkombat.fandom.com/wiki/Character_Variations
- [S22] Xbox Wire MK11 reveal (≥3 variants, Kosmetics, gear/augments, skins, AI): https://news.xbox.com/en-us/2019/01/18/5-big-takeaways-mortal-kombat-11/
- [S23] WB Support MK11 DLC/Kustomize access: https://mortalkombatgamessupport.wbgames.com/hc/en-us/articles/360021910834-How-Do-I-Access-My-DLC-Or-Add-on-Content
- [S24] WB Support MK11 Skins and Kustomization Guide: https://mortalkombatgamessupport.wbgames.com/hc/en-us/articles/360021910034-Skins-and-Kustomization-Guide
- [S25] MK11 review via Bussplay (3 ability slots cost 1-2, 3 gear slots, ~30/slot, 60 skins): https://bussplay.com/buzz/articles/36698/Mortal-Kombat-11-Review
- [S26] Cultured Vultures MK11 custom variations (slot costs/prerequisites): https://culturedvultures.com/mortal-kombat-11s-custom-variations/
- [S27] WB Support MK11 Aftermath augment changes (types, Jinsei 12/character, SP only): https://mortalkombatgamessupport.wbgames.com/hc/en-us/articles/360048718333-Mortal-Kombat-11-Aftermath-05-26-Patch-Augment-Changes
- [S28] GameRevolution MK11 preview (augments separated from gear look): https://www.gamerevolution.com/originals/484751-mortal-kombat-11-preview-ps4-pc-switch-xbox
- [S29] WB Support MK1 Kustomize (fighter 4 tabs, Kameo palettes only): https://mortalkombatgamessupport.wbgames.com/hc/en-us/articles/19387483291923-How-Can-I-Kustomize-My-Characters-and-Kameos
- [S30] TheGamer MK1 gear/skins (1 cosmetic gear piece, favourites/random, mastery 35/15): https://www.thegamer.com/mortal-kombat-1-gear-how-to-unlock-guide/
- [S31] TheLoadout MK1 skins (4 areas, Kameo palettes only): https://theloadout.com/mortal-kombat-1/change-skins
- [S32] MortalKombat.com MK1 game info (Kameo assists/throws/Breakers): https://www.mortalkombat.com/en-us/game
- [S33] GamingBolt MK1 review (no augments, Talisman/Konsumables, 15 Kameos): https://gamingbolt.com/mortal-kombat-1-review
- [S34] GameSpy Def Jam Vendetta (no create-a-wrestler, cash stats/outfits): http://ps2.gamespy.com/playstation-2/def-jam-vendetta/5780p1.html
- [S35] GameFAQs Vendetta review (4 protagonists, girlfriend, popularity/Blazin'): https://Gamefaqs.gamespot.com/gamecube/562455-def-jam-vendetta/reviews/51414
- [S36] Wikipedia Def Jam Vendetta (pin/submission/KO, limb gauges, 46 characters): https://en.wikipedia.org/wiki/Def_Jam_Vendetta
- [S37] GameRevolution Fight for NY review (Sketch Artist slots incl. voice): https://www.gamerevolution.com/review/32363-def-jam-fight-for-ny-review
- [S38] GameSpot Fight for NY review (creation slots, gym stats): https://www.gamespot.com/reviews/def-jam-fight-for-ny-review/1900-6107921/
- [S39] GameSpy Fight for NY (face/build/hair detail, licensed gear): http://ps2.gamespy.com/playstation-2/def-jam-vendetta-2/
- [S40] Wikipedia Def Jam: Fight for NY (3 of 5 styles, Charisma, equip 4 Blazin', shops/gym): https://en.wikipedia.org/wiki/Def_Jam:_Fight_for_NY
- [S41] GameFAQs Fight for NY review (shop slot lists, tattoo/barber/jeweller): https://gamefaqs.gamespot.com/ps2/920171-def-jam-fight-for-ny/reviews/81002
- [S42] GameFAQs Fight for NY FAQ (5 stats + hidden Charisma + decay): https://gamefaqs.gamespot.com/xbox/920170-def-jam-fight-for-ny/faqs/32715
- [S43] RPGnet Fight for NY thread (85% cap, milestones, substyles): https://forum.rpg.net/index.php?threads/i-have-def-jam-fight-for-new-york.147462/

— Muse Fringe
