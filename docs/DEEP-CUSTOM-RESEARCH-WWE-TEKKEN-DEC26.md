# Western Heart — Deep Customization Research: WWE 2K26 / 2K24-25 + Tekken 8 / Tekken 7

**Date:** 2026-12-26 CST
**Lane:** Research only. No code, no assets pulled, no procedural substitutes proposed.
**Purpose:** Full taxonomy reference for Western Heart character + moveset customization, so the design can match / exceed the industry floor instead of inventing a shallow version.
**Evidence rule used here:**
- **[2K26 CONFIRMED]** = stated in a 2K26 source found in this pass.
- **[2K24/25 CARRYOVER]** = documented in 2K24/2K25 (or the stable 2K22-25 system) and *not* contradicted for 2K26, but not explicitly re-documented for 2K26 in sources found. Treat as assumed-present, verify in-game before locking UI counts.
- **[TEKKEN 8] / [TEKKEN 7]** similarly.
- Slot counts are given only where a source states them. Where no count was found, it says **count not documented in sources found** — do not guess it into Western Heart as a "2K number."

> Critical distinction the owner asked for: WWE has **TWO separate systems** that must not be merged in Western Heart design:
> 1. **Create-A-Superstar (CAS) / character customization** — who the fighter *is and looks like*, plus presentation.
> 2. **Create/Edit Moveset (CAM)** — what the fighter *does in every position*, plus AI behaviour per move.
> Tekken, by contrast, has **no moveset customization** — its depth is outfit slots + effects + player-profile customization. That contrast is the whole lesson: Western Heart needs WWE depth on moves, Tekken depth on effects/panels, and neither game's shallow side.

---

## 0. Headline numbers (the floor to beat)

| System | Number | Source status |
|---|---|---|
| WWE 2K26 Create-A-Superstar save slots | **200** (doubled from 100) | [2K26 CONFIRMED] 2K newsroom + GameDaily |
| WWE 2K26 Create-An-Image slots | **2,000** (doubled from 1,000) | [2K26 CONFIRMED] |
| WWE 2K26 CAS layers | **60 attire + 40 head/body, separate pools** (was 60 total shared) | [2K26 CONFIRMED] GameDaily / Operation Sports |
| WWE 2K26 CAS layer pools in detail | Body 40; Ring Attire 1: 60; Entrance Attire 1: 60; Ring Attire 2: 60; Entrance Attire 2: 60 | [2K26 CONFIRMED] Operation Sports quoting dev Cornell G |
| WWE 2K26 body templates | **40+** starting templates before morphing | [2K26 CONFIRMED] GameDaily |
| WWE 2K26 new moves in CAM catalogue | **198 new moves/animations** added (preview count) | [2K26 CONFIRMED] Operation Sports, Feb 25 2026 |
| WWE signature slots | **Up to 5** (was 2 pre-2K24) | [2K24, carryover] GamesRadar / WhatCulture |
| WWE finisher slots | **Up to 5**, incl. Super Finisher tier at 3 stored finishers; one review parses as 2 regular + 3 super slots — see §2.9 note | [2K24, carryover] |
| WWE strike combos per superstar | **30 combos**, each customizable in CAM | [2K24/2K26 controls] SmackDown Hotel |
| WWE paybacks equipped | **2 max** (1× Level 1, 1× Level 2) | [2K25] GamerBlurb; verify 2K26 |
| WWE attire slots per superstar | **2 attire slots**, each = ring attire + entrance attire pair | [2K24/25] Twinfinite / Operation Sports |
| Tekken 8 accessory slots | **2**, no two in same body area; size/angle/depth/position editable | [TEKKEN 8] Tekken Wiki |
| Tekken 8 customize slots per character | **10 at launch → 20** (10 added early 2025); plus **Shared Customize Slot 20 → 30** in Ver.3.00 | [TEKKEN 8] Fighters Generation / patch notes — see §3.5, counts changed by patch, do not hard-code launch number |
| Tekken 7 customization categories | **16 menu categories** listed in §4 | [TEKKEN 7] Twinfinite + TKDataPatcher slot IDs |

---

## 1. SYSTEM ONE — WWE Create-A-Superstar / Character Customization

### 1.1 Where it lives / what else is in Creations (context, not CAS itself)

2K25 manual Creations list [2K25 CARRYOVER, structure stable]: Custom Signs, Custom Superstar, Custom Championship, Custom Entrance, Custom Victory, Custom Move-Set, Custom Arena, Custom Show, Custom Money In The Bank, Custom Video, Custom Image, Custom Matches. Manual wording: Custom Superstar = "Customize any Superstar on the roster, or Create your own Superstar down to the last detail, from appearance and physical attributes to entrance and in-ring attire"; Custom Move-Set = "customizing attacks, moves, paybacks and attributes."

**Western Heart implication:** CAS, Moveset, Entrance, Victory, Championship, Arena, Image, Sign, Video are *sibling editors* sharing one Creations hub and one image pool — not tabs buried inside CAS. Keep that separation.

### 1.2 Identity / Superstar Information

[2K24/25 CARRYOVER unless noted]
- Gender (male / female divisions; 2K25 added intergender matches, so division no longer hard-blocks matchups)
- First name / last name / ring name
- Nickname (pre-recorded list so commentary/announcer can say it)
- Hometown (city + state/country; announcer billing + crowd flavour)
- Height, weight (displayed on profile; weight feeds weight class)
- Weight class: Cruiserweight ≤220 lb, Light Heavyweight 221–240, Heavyweight 241–280, Super Heavyweight 281+ [2K24 guide values — verify exact 2K26 thresholds in-game]
- Class / fighting style archetype: Powerhouse, High-Flyer, Technician, Brawler, Striker, All-Rounder-type labels appear across sources (2K26 profile screenshot summary shows Class: POWERHOUSE; MySUPERSTAR Builder uses Archetype + Background + Weight Class) — **exact 2K26 class list not documented in sources found**
- Personality: single trait label on profile (examples seen: AGGRESSIVE, PERSEVERANT, PRIDEFUL, EGOTISTICAL) — drives AI/Universe behaviour flavour; full trait list not documented in sources found
- Crowd reaction: Cheer (face) / Boo (heel), with stronger variants in some modes
- Brand assignment: RAW / SmackDown / NXT (Universe)
- Menu-screen pose / render: selectable pose; custom render image can be enabled for menus [2K25]
- Referee attire option (2K24 preview: "ability to set a referee attire") — a third attire purpose beyond ring/entrance
- Persona / alternate versions: roster superstars can be edited into alternate attires/personas in the same 2-slot structure

**MySUPERSTAR Builder (The Island / MyRISE-adjacent, separate from CAS)** [2K25, expanded 2K26]: Gender, Background, Archetype, Weight Class shape min/max Attributes, Badge availability, and Payback access; 4 save slots in 2K25; 2K26 adds face-photo importing to the expanded MySuperstar builder. **Do not conflate with CAS:** CAS is free-form; MySUPERSTAR is a progression build with caps. Western Heart equivalent decision needed: free-form creator vs capped progression build — WWE ships both, separately.

### 1.3 Body

- **Body templates / presets:** 40+ in 2K26 [CONFIRMED]; earlier games: preset models / body types (muscular, lean, stocky etc.) as starting base, or start from scratch
- **Full body morphing [2K26 CONFIRMED, headline feature]:** mix-and-match / separately morph body parts — chest, upper arms, lower arms, stomach named by dev; "slim competitor with massive arms or heavyweight with contrasting limb sizes"; trophy description: Creations → Superstar → preset → Body → Body Parts, changing one part = "blended body"
- Body morph sliders [2K24 CARRYOVER, now expanded]: head, chest/torso, arms, legs, shoulder width, leg length, muscle definition/tone, body mass — **exact 2K26 slider list/count not documented in sources found; the named parts above are the confirmed minimum**
- Skin tone / skin colour picker
- Body paint: paintable, Switch 2 Joy-Con 2 mouse controls for face/body painting [2K26 CONFIRMED]; Image Uploader also on Switch 2

### 1.4 Head / Face

- **Face morphing:** [2K26 CONFIRMED improved interface] region-based editing — eyes, nose, mouth, jaw/jawline, ears, cheeks, brow named across 2K24 sources; facial-region editing shown in 2K26 Ringside Report footage summary
- **Face photo / face scan import:** MySuperstar builder face-photo importing [2K26 CONFIRMED]; CAS custom face textures via image upload [2K25 guide: "upload custom face textures"]; face-scan-as-base described in 2K26 creator guide (lower-authority source, treat as carryover, verify in-game)
- Head type / base head model selection [2K24]
- Eyes: shape/size/colour [2K24]
- **Hair:** hundreds of styles (length/texture), colour picker, **hair dye tool** (painted dye regions), **[2K26 NEW] two-tone hair colour blending**: two colours + blend position + blend sharpness; dye tool remains usable *alongside* blending
- **Facial hair:** beard/moustache styles; two-tone blending also applies to facial hair [2K26 CONFIRMED]
- **Makeup / face paint:** face-paint designs + colour [2K24 attire editing]; makeup category in head layers
- **Scars / skin detail:** requested in brief; **not explicitly documented in sources found for 2K24-26 CAS** — scars exist in the series historically via head/body detail layers, but mark UNVERIFIED for 2K26, check in-game head/body layer list before promising
- Masks / headwear are attire layers (§1.6), not head morph — mask selection shown in 2K26 creation footage

### 1.5 Tattoos / body art / designs (the layer system)

- **Layers are the core CAS currency.** 2K26: 40 head/body layers + 60 attire layers per attire, separate pools (§0). Every tattoo, logo, design, paint, scar-type detail, and clothing piece consumes layer(s).
- Tattoo placement anywhere on body (arms, chest etc.), custom designs via Create-An-Image / Image Uploader (2,000 image slots in 2K26); logos/tattoos added via uploaded images [2K25]
- Design editor per layer: position, scale, rotation, colour, material (see §1.7), mirroring/placement on part (front/back/left/right-type placement options shown in CAS footage summaries)
- Body tattoos + masks + torso armour shown in 2K26 Ringside Report menu footage

### 1.6 Attire parts (per attire slot; ring + entrance edited separately, copyable)

[2K24 preview chapter structure is the clearest menu taxonomy found: Preset Templates → Appearance: Face → Appearance: Body → Appearance: Hair & Facial → Clothing: Head → Clothing: Upper → Clothing: Lower → Superstar Information]

- **Clothing: Head** — hats, caps, bandanas, crowns, helmets, masks, glasses/headwear
- **Clothing: Upper** — tops: t-shirts, vests, jackets, tank tops, hoodies, brassiere/sports tops; arms: elbow pads, wristbands/wrist tape, gloves (incl. fingerless), arm sleeves, armbands
- **Clothing: Lower** — bottoms: trunks, tights, shorts/board shorts, jeans, pants, skirts; kneepads; leg sleeves
- **Footwear** — boots (classic to modern), shoes/sneakers, socks as separate layer
- **Accessories / extras** — capes, torso armour, entrance-only gear (robes, jackets removed for ring), championship-belt-as-prop type items where available
- **Entrance attire vs ring attire:** separate full layer stacks; entrance gear can be more elaborate; edits copyable ring↔entrance and slot 1↔slot 2 [2K25 community workflow + Operation Sports 2-slot description]
- **Casual/cutscene outfit** (MyRISE 2K25): a third appearance purpose selectable from attire slots
- **Referee attire** (2K24): see §1.2

### 1.7 Per-part editing: colours / materials / designs

- Colour picker per colour-zone of each part (multi-zone parts recolour zone-by-zone)
- **Materials per item/design [series-stable since 2K16, shown in current CAS footage]: default, cloth, matte, satin, vinyl, metallic** — gloss/roughness character changes with material; design layers also take material (e.g. matte graphic on top)
- Design/logo layer on top of part, positioned + scaled + material-assigned (§1.5)
- Hair: base colour + dye + two-tone blend (§1.4) — three stacked colour systems, keep all three distinct in design

### 1.8 Entrance (Create-An-Entrance — sibling editor, feeds CAS profile)

[2K25 manual + 2K26 CONFIRMED upgrades]
- Entrance motion (roster motions + generics), champion motion, double-champion motion, MITB briefcase motion — **four motion contexts per superstar**
- **[2K26 NEW] Advanced timeline** for Standard / Champion / Double Champion / MITB entrances: edit motion + lighting (and effects) on a timeline; stables supported; **Quad and Quint (4- and 5-person) stable entrances** in both Entrance and Victory
- Music/theme selection (roster themes + soundtrack; custom music historically platform-limited — not documented for 2K26 in sources found)
- Titantron / background movie, nameplate/graphic, lighting, pyro/effects, camera cuts [2K24/25 CARRYOVER — exact 2K26 timeline track list not documented in sources found]
- Tag/trio/stable entrances: together vs separate, full-team motion, tag finisher motion assignment shown in 2K26 stable menu summary
- Nameplate: part of entrance presentation package (graphic shown during entrance); **standalone nameplate editor not documented in sources found** — verify whether 2K26 exposes nameplate as its own slot

### 1.9 Victory (Create-A-Victory)

- Victory scene/motion for singles, tag, trio — **[2K26] quad/quint stables added**
- Crowd reaction to victory (celebrate/jeer) [2K25 manual]
- Champion victory variant [CARRYOVER, verify]

### 1.10 Taunts (in CAS profile vs in CAM — both exist, do not merge)

- In-match taunts are **moveset slots** (§2.8): wake-up taunt, crowd taunt, opponent taunt (+ corner/rope variants in series)
- Entrance/victory taunt-like motions live in Entrance/Victory editors
- Taunt animations are catalogue items added per year (e.g. 2K24 added ~30 named taunts; 2K26 adds "All New Taunts" group)

### 1.11 Attributes / personality / abilities / paybacks (character-level, edited with superstar + moveset)

- **Attributes** [2K24/25 CARRYOVER]: numeric ratings feeding Overall (OVR). Named across sources: Strength/Power, Striking, Grappling/Technical, Aerial, Speed/Agility, Stamina, Durability/Resilience/Defense, Charisma. 2K26 profile summary shows: Striking, Grappling, Aerial, Stamina, Defense, Resilience. **Exact canonical 2K26 attribute list/count not documented in sources found** — the six above are a floor, not the full list; verify in-game.
- Attribute caps depend on build in MySUPERSTAR (archetype/background/weight class); CAS attributes freely settable within game limits [CARRYOVER]
- **Personality trait** (§1.2) + crowd reaction shape AI/Universe behaviour
- **Paybacks:** 2 equipped (Level 1 + Level 2) [2K25]; full 2K25 list in §2.10 — assigned in CAS/Edit Move-Set, triggered in match. Resiliency requires OVR 85+.
- **Abilities/Badges:** MySUPERSTAR Badges boost stats/performance, unlocked via progression, Badge Points from OVR [2K25]; older series "Abilities" (Comeback, Resiliency, Dirty Pin type) have largely folded into Paybacks/Badges — **do not design a separate Abilities list from old games without verifying 2K26 still exposes one**
- Hit Point Ratio / HP shown on some superstar cards (4000 example) [CARRYOVER, mode-dependent]

---

## 2. SYSTEM TWO — WWE Create/Edit Moveset (CAM)

### 2.1 Principles

- **Hundreds of slots** per superstar: "deep customization of superstar movesets, with hundreds of slots to assign strikes, grapples, and dives for every situation" [2K25 Ringside Report, official]
- Every roster + created superstar's moveset editable; copy/template movesets from other superstars [CARRYOVER]
- Positional taxonomy: the same input does different moves by **position** (standing / grounded / corner / ropes / apron / running / diving) and **opponent state** (standing, groggy, kneeling, seated, prone, supine, leaning, top-rope, tree-of-woe…)
- Grapple system: enter grapple lock-up, then Light/Heavy grapple (+ direction) or Irish Whip; same lock-up logic applies on ground, corner, ropes, apron [2K24/26 controls]
- Strike system: Light/Heavy strikes; **30 combos** per superstar, combo chains + combo enders (ender can be a grapple, bonus damage) all customizable in CAM
- **[2K25 NEW, carryover] AI Settings per move:** Priority, Repetition, Timing — how/when AI uses that assigned move. Not available for signatures/finishers. **This is a per-slot data field, not a global slider — Western Heart must store it per move slot.**
- 2K26 catalogue growth: 198 new moves (strikes, grapples, aerial/dives, ground/submission, taunts, ring-in/out motions…) [CONFIRMED]

### 2.2 Standing

- Light strikes (neutral + directional), heavy strikes (neutral + directional)
- Strike combos: 30 combo routes (Light/Heavy chains), combo enders
- Standing grapples: **front grapple** light/heavy (+ directional variants), **back/rear grapple** light/heavy, side grapple where applicable
- Groggy grapples (opponent stunned/groggy state, front + back)
- Chain wrestling / collar-and-elbow lock-up actions [2K25 chain wrestling from grapple; buff toggleable in settings]
- Standing submission grapple slot (R2/RT + grapple button)
- Reversal/counter strike-grapple slots (catching kicks/punches type) [series taxonomy]
- Carry/drag system moves: drag opponent, carry positions + carry attacks [controls-documented; CAM slot detail not in sources found — verify]
- Wake-up / standing actions: ring-in, ring-out, apron-to-ring, ring-to-apron motions are assignable "Ring Motion" catalogue items (2K26 examples: Skin the Cat Ring-In, Vikingo Ring-In, Vikingo Ring-Out-To-Apron)

### 2.3 Ground (opponent downed)

Sub-states documented: **supine (face up), prone (face down), kneeling, seated**; attack side matters (head side / foot side / flank in some descriptions).
- Ground strikes (stomps, elbow/knee/leg drops, mounted strikes) per sub-state
- Ground grapples per sub-state
- Ground submissions per sub-state
- Cornered-ground variants (e.g. Cornered Punches & Choke in 2K26 list)

### 2.4 Corner

Opponent sub-states: **leaning in corner, seated in corner, on top rope, tree of woe**.
- Corner strikes (incl. running corner strikes), corner grapples per sub-state
- Top-rope grapples (avalanche/superplex family), corner diving moves
- Springboard-to-corner / corner springboard attacks
- Corner signatures/finishers slot into §2.9 by position

### 2.5 Ropes / Irish Whip / Rebound

- Rope grapples (opponent leaning on ropes, groggy on ropes), middle-rope grapples
- Irish Whip attacks: rebound strikes/grapples as opponent returns, whip-to-corner follow-ups, whip-out-of-ring
- Slingshot moves (over ropes to outside / apron), rope dives

### 2.6 Running

- Running strikes (attacker running), running grapples
- Counter/rebound vs running opponent (catch moves)
- Running corner, running springboard variants

### 2.7 Springboard / Diving / Aerial / Apron

- **Springboard:** from ropes (lean-to-ropes input), running springboard, apron springboard — to standing opponent, to grounded opponent, to outside
- **Diving/aerial:** top-rope dive to standing, top-rope dive to grounded, dive to outside (group dive in 2K24+), middle-rope dives
- **Apron:** apron grapples (opponent in ring / on apron / at ringside), apron strikes, apron-to-ring and ring-to-apron attacks, apron DDT-type signatures
- Barricade moves [2K25: climb barricade + move from moveset dive assignment]

### 2.8 Holds, taunts, entrance motions inside CAM

- **Holds/submissions:** standing submission, ground submissions (§2.3), corner/rope submissions where applicable — submission is its own input, slots by position
- **Taunts:** wake-up taunt (opponent rises), crowd taunt, opponent taunt [controls-documented three taunt inputs]; corner/rope taunt variants in series taxonomy
- **Entrance motions** are *not* CAM slots — they live in Create-An-Entrance (§1.8). CAM-adjacent motion slots are ring-in/out + wake-up (§2.2). Keep this boundary.

### 2.9 Signatures / Finishers / Super Finishers / OMG-type

- **Signatures: up to 5 slots**, positioned (front, back, corner, diving middle/top rope examples documented for Becky Lynch 2K24: front Manhandle, back Manhandle, middle-rope leg drop, top-rope leg drop)
- **Finishers: up to 5 slots**, positioned likewise (standing, ground, corner, diving, apron, announce-table…)
- **Super Finisher:** performable at 3 stored finishers; enhanced/avalanche/trifecta versions (avalanche RKO/Stomp/Manhandle/Riptide, Cross Rhodes Trinity, Superman Punch+Spear combo). **Slot-model ambiguity in sources:** GamesRadar/WhatCulture say "up to five of each [signatures and finishers]"; one review parses finishers as "three super finisher slots on top of the two regular finisher slots." **Western Heart decision: model as 5 signature slots + 5 finisher slots with a Super tier flag/positions, and verify exact 2K26 slot UI in-game before copying the 2+3 split.**
- Stored-meter economy: signatures from Momentum meter, finishers stored up to 5 icons (2K24+, was 3), Instant Recovery / Payback share Momentum economy
- **Announce-table finishers** are a distinct catalogue/slot context (2K24: Better End, Final Prayer, High Justice); ladder-top signatures/finishers allowed in 2K25 if top-rope version assigned
- Tag-team finishers/signatures: separate tag moveset section (2K24 added tag moves; stable menu shows tag finisher assignment)
- Comeback: in current system a **Payback** (§2.10), not a separate CAM comeback sequence — older games had comeback ability slots; do not duplicate

### 2.10 Paybacks (assigned in moveset/superstar, 2 equipped)

Full 2K25 list [CARRYOVER to 2K26 unless changed]: Resiliency (OVR 85+), Low Blow, Poison Mist, Power of the Punch (brass knuckles), Run-In, Move Thief, Blackout (teleport), Rage (fill finisher meter), Freeze, Iron Jaw, Fireball, Paparazzi, Comeback, Powder, Bully (ref count speed), Dirty Breaker, Ref Bump [2K25 new], Adrenaline Rush, Bloodline Run-In (secret, Bloodline only), Soul Siphon (secret, MyRISE unlock). Trigger: R2/RT + Triangle/Y in context; several are DQ-risk in standard matches; some 1v1-only / not multi-man.

### 2.11 Match-type / context sections in CAM

GameRant 2K25: CAM also edits actions for **Ladder, Tables, Tag Team, Royal Rumble, Hell in a Cell** contexts. Plus series-standard: weapon attacks, cage/cell climb & attacks, elimination (Rumble) moves, ambulance/casket-type context moves where match types exist [match list changes yearly — verify 2K26 contexts in-game]. **Design rule: moveset = position taxonomy × match-context overlays, not one flat list.**

### 2.12 What CAM does NOT contain (boundaries)

Attire, entrance music/motion, victory, attributes caps — attributes/paybacks are edited alongside moveset in UI flow but belong to character (§1.11). AI Settings (§2.1) belong to each CAM slot.

---

## 3. TEKKEN 8 — Character Customization

### 3.1 Structure

Customization hub splits into: **Character Customization** (fighters), **Avatar Customization** (Arcade Quest / Fight Lounge avatar: face, face outline, skin tone, eye colour, hair, eyebrow colour, clothing/accessories), **Player Customization** (profile/UI, §3.4), **Jukebox** (background music). Official line: "most in-depth customization in the Tekken series to date… fighters, online avatars, UI elements, and background music."

### 3.2 Character slots (per outfit)

Official area list: **full body, head, glasses, upper body, lower body, shoes, and two types of accessories**. Community recipe taxonomy (the practical full list) adds: **Hair, Eyes, Head, Glasses, Upper Body, Lower Body, Full Body/Full Outfit, Shoes, Accessory 1, Accessory 2, Aura, Hit Effect** — plus menu items seen in footage: **Illustration/Character Panel, Vigor, K.O. Effect**.

| Slot | Notes |
|---|---|
| Hair | Style + colour zones; character-specific + generic styles |
| Eyes | Eye sets (colour/pattern, e.g. Mishima Zaibatsu Eyes, Justify Eyes); Fight Pass items |
| Head | Hats, helmets, hoods, ears, crowns-type headgear |
| Glasses | Sunglasses, LED glasses, blindfolds-type eyewear |
| Upper Body | Tops/jackets/coats; multi-zone recolour (recipes show up to 5-6 colour zones) |
| Lower Body | Pants/skirts/shorts; multi-zone recolour |
| Full Body / Full Outfit | One-piece suits (e.g. Cyber Suit); overrides upper+lower (and often shoes logic) |
| Shoes | **[T8 NEW separate slot]** footwear independent of lower body |
| Accessory 1 + Accessory 2 | **2 slots**; attach areas: face, head, left/right shoulder, arms, legs, back, hovering; no two in same area; **size, angle, depth, position editable** (Soulcalibur-style), colour zones editable; Item Moves are back accessories → max 1 Item Move |
| Aura | Equippable aura (Lightning Aura, Orb etc.) + colour; optional in recipes |
| Hit Effect | Effect on hits (Comic Effect Pow, Cyclone, Falling Sakura, Butterflies, Ice Blast, 8 Logo…), colour variants, language variants for comic effect |
| K.O. Effect | Effect on KO (menu-documented in footage summary) |
| Vigor | Menu item in footage summary — **exact function not documented in sources found; verify in-game** (likely Heat/vigor visual) |
| Illustration / Character Panel | Per-character artwork panel (character illustrations, fan artwork panels added 2025) |
| Default outfit set | Default outfits usable only as a full set with recolour, not split into parts [Tekken Wiki] — a limitation Western Heart should NOT copy: owner law is parts swappable |
| Unequipped base | Plain white shirt, blue jeans + brown belt, black/white sneakers |

Colour system: precise per-zone colour control (TTT2-level), brightness adjustment in recipes; accessory transform numbers shareable as recipes (community recipe format proves data model: item + zone colours + transform tuple).

### 3.3 What Tekken 8 does NOT have

No body morphs, no face morph/photo, no tattoos-as-layers, no attire layer stack, no moveset editing, no entrance editor. Depth is: part slots × colour zones × accessory transforms × effects. **Western Heart takeaway: copy effects/panel/accessory-transform depth; do not let Tekken's outfit-only ceiling cap the WWE-side systems.**

### 3.4 Player Customization (profile, separate from character)

- **Title** (text title, e.g. Tekken Newbie, Best In The Streets)
- **Title Plate** (banner/plate art behind title)
- **Player Information Panel** (profile card art)
- **Health Gauge** (gauge skin)
- **Magic Mirror** (opponent moves invisible after match — anti-copy)
- Backgrounds, stickers, profile poses (Fight Pass rewards: Banner, Background, Sticker, Profile Pose per character)
- Ver.3.00: multiple Player Customize saves, switchable at character select/quick select; gauge shown in Replay/Spectate

### 3.5 Save slots (patch-dependent — design for growth)

- Launch: 10 customize slots per character
- Early 2025: +10 per character → **20 per character**; Shared Customize Slot added (20 shared across all characters), Favourites + Replace functions (Patch 1.11)
- Ver.3.00 (Season 3): Shared slot +10 → **30 shared**; Player Customize multi-save
- **Lesson: slot counts grow by patch; Western Heart data model must not hard-cap at launch numbers.**

---

## 4. TEKKEN 7 — Customization (predecessor taxonomy)

Menu categories [Twinfinite]: **Head, Hair, Full-Face, Hair Accessory, Glasses, Make-up, Upper Body, Lower Body, Entire Body, Upper Accessory, Lower Accessory, Effects, Aura, Skin Tone, Mirroring, Character Panel** (16).

Internal slot IDs [TKDataPatcher modding docs — the real data model]:
1 Head, 2 Hairstyle, 3 Full Head, 4 Hair Accessory, 5 Glasses, 6 Face (make-up), 9 Upper Body, 10 Full Body, 11 Lower Body, 12 Upper Accessory, 13 Lower Accessory, 14 Extra (Devil Jin wings, Chloe tails, Yoshimitsu swords — character-specific), 15 Effects, 17 Aura. Slot groups include Mirroring, Skin Tone, Aura, Lower/Full/Upper Body, Head.

Notes:
- Conflicts: full-face mask blocks make-up etc.; pieces conflict rather than layer
- Item Moves/weapons via Upper/Lower Accessory (handgun, blade, rifle examples)
- Recolour per item; Fight Money purchase + equip; Treasure Battle / Tournament unlocks; Season Pass sets (metallic hair/outfits; SP3: glasses, accessories, hairstyles, facial hair, effects, auras + player panels/health bars/plates)
- Player customization in T7: panels, health bars, plates (SP3 wording) — ancestor of T8 Title/Plate/Panel/Gauge
- T7 judged less detailed than T6/TTT2 (fewer clothing/hairstyles); T8 restored T6-style character-specific items + TTT2 colour precision + separate shoes + accessory transforms

**T7 → T8 delta summary:** Upper/Lower Accessory (fixed) → 2 free accessories with transforms; Entire Body → Full Body set; Effects → split into Hit Effect + K.O. Effect (+Vigor?); Make-up/Full-Face/Skin Tone/Mirroring largely dropped for fighters (avatar keeps face/skin); Eyes added; Shoes split out; Panel kept + Title/Plate/Gauge expanded.

---

## 5. Western Heart synthesis — required taxonomy (research conclusion, not a build order)

1. **Two editors minimum, WWE-style:** Character (identity/body/face/hair/attire layers/presentation/attributes/personality/paybacks) and Moveset (positional slots + AI per slot). Entrance/Victory as sibling editors with timeline. Image/design pool shared.
2. **Layer budget floor:** 40 head/body + 60 per attire (ring + entrance × 2 slots) = WWE 2K26. Anything less is below current floor.
3. **Moveset floor:** hundreds of positional slots; 30 combos; 5 signatures; 5 finishers incl. super tier; ground/corner/rope/apron/running/springboard/diving/holds/taunts/match-context sections; AI Priority/Repetition/Timing per slot.
4. **Tekken effects layer on top (owner already ordered hit effects/auras selectable):** Hit Effect, K.O. Effect, Aura, trail/vigor-type effect, Character Panel, Title, Title Plate, Health Gauge — as *selectable slots per attire*, actual effects only, no procedural templates (standing owner law).
5. **Accessory transforms:** 2+ free accessories with size/angle/depth/position (Tekken 8) *in addition to* WWE attire layers — the two systems compose, neither replaces the other.
6. **Colour/material:** per-zone colours + material per part/design (cloth/matte/satin/vinyl/metallic/default) + hair dye + two-tone blend with position/sharpness.
7. **Save-slot growth:** 200 CAS / 2,000 images (WWE) and patch-grown Tekken slots prove caps must be data-driven, not hard-coded.
8. **Unverified — check in-game (owner owns WWE 2K26 + Tekken 8) before locking:** exact 2K26 attribute list, personality trait list, class list, scars category, nameplate slot, CAM match-context list, carry/drag CAM slots, finisher 2+3 vs 5 slot UI, Tekken 8 Vigor function, trail slot existence. This file deliberately does not invent those.

---

## Sources

### WWE 2K26
- 2K Newsroom, Ringside Report (Universe/Community Creations, Feb 17 2026): https://newsroom.2k.com/news/players-creativity-takes-center-stage-as-wwer-2k26-universe-and-community-creations-details-revealed-in-ringside-report-narrated-by-bayley
- GameDaily, Creation Suite double content (body morph, layers 60+40, 40+ templates, two-tone hair, advanced entrance timeline, quad/quint): https://gamedaily.com/games/wwe-2k26-creation-suite-features-double-the-content
- Operation Sports, Creation Suite upgrades (layer pools per attire, morph parts chest/arms/stomach): https://www.operationsports.com/wwe-2k26-creation-suite-upgrades-add-body-morphing-and-60-layer-attires/
- Operation Sports, 198 new CAM moves: https://www.operationsports.com/wwe-2k26-adds-over-195-new-moves-to-its-create-a-moveset-catalogue/
- RealSport101, Universe/Creations overhaul summary: https://realsport101.com/article/wwe-2k26-universe-creations-overhaul-drafts-200-caw-slots-and-advanced-entrances
- ClutchPoints, Creation details: https://clutchpoints.com/gaming/wwe-2k26-creation-details
- SmackDown Hotel, 2K26 controls (grapple/combo 30, positional lock-up): https://www.thesmackdownhotel.com/news/wwe2k26/wwe-2k26-controls-scheme-full-guide-for-ps5-xbox-series
- Take-Two release summary (200 CAS, 2,000 images, body/face morph, two-tone): https://www.take2games.com/ir/news/show-never-stops-wwer-2k26-king-kings-edition-attitude-era

### WWE 2K24 / 2K25 (carryover taxonomy)
- 2K25 manual (Creations list): https://cdn.2k.com/wwe/wwe-2k25/manuals/ps5/2KSWIN_WWE2K25_PS5_Online_Manual_ENG.pdf
- 2K25 Ringside Report gameplay (hundreds of moveset slots, AI Settings Priority/Repetition/Timing, barricade/ladder): https://2k.com/en-GB/games/wwe-2k/wwe-2k25/ringside-report/gameplay/
- 2K25 Ringside Report The Island (MySUPERSTAR Builder archetype/background/weight class, badges, paybacks, 4 slots): https://2k.com/en-GB/games/wwe-2k/wwe-2k25/ringside-report/the-island/
- GameRant, change moveset 2K25 (standing/ground/corner/rope/whip/springboard/apron/holds/diving + Ladder/Tables/Tag/Rumble/Hell in a Cell): https://gamerant.com/wwe-2k25-how-change-wrestler-moveset//
- GameRant, paybacks list 2K25: https://gamerant.com/wwe-2k25-all-paybacks-list-how-use-perform/
- Destructoid, secret paybacks 2K25: https://www.destructoid.com/all-secret-and-hidden-payback-moves-in-wwe-2k25/
- Operation Sports, change appearance 2K25 (2 attire slots, ring+entrance, casual outfit): https://www.operationsports.com/how-to-change-you-characters-appearance-in-wwe-2k25/
- Twinfinite, change appearance 2K24 (2 slots ring+entrance, hair dye, face paint, persona): https://twinfinite.net/guides/how-to-change-character-appearance-wwe-2k24/
- Smacktalks 2K24 CAS full preview chapters (Face/Body/Hair & Facial/Clothing Head-Upper-Lower/Information, referee attire): https://www.youtube.com/watch?v=F3cG-WRTRqk
- GamesRadar 2K24 preview (5 signatures/finishers, super finisher, Lynch positional sigs): https://www.gamesradar.com/wwe-2k24-preview/
- WhatCulture 2K24 details (5 sigs/finishers, super at 3 stored): https://whatculture.com/amp/gaming/wwe-2k24-early-reviews-10-major-details-we-learned
- SmackDown Hotel 2K24 controls (30 combos, meters): https://www.thesmackdownhotel.com/news/wwe2k24/wwe-2k24-controls-scheme-full-guide-for-ps5-ps4-xbox
- Create-A-Moveset sections taxonomy (standing actions/standing/grounded/corner/ropes/apron/diving/running/tag/finishers): https://smackdown.fandom.com/wiki/Create_A_Moveset
- Materials per item (cloth/matte/vinyl/satin/metallic, series-stable): https://powerupgaming.co.uk/2015/08/12/wwe-2k16-receives-expanded-create-a-superstar-options/

### Tekken 8
- Bandai Namco official customize page (character/avatar/player, title/plate/panel/gauge/magic mirror, multi-slot saves): https://tk8.tekken-official.jp/en/mode/customize.php
- Tekken Wiki Customize (T8 shoes slot, 2 accessories + transforms, item moves, default set limitation; T7 comparison): https://tekken.fandom.com/wiki/Customize
- Esports.gg avatar/player customization guide: https://esports.gg/news/tekken-8/tekken-8-avatar-customization-guide-how-to-change-your-avatar-in-tekken-8/
- Fighters Generation Dec 2024 update (10→20 slots/character, fan artwork panels): https://www.fightersgeneration.com/news1/tekken8-dec24.htm
- Patch 1.11 notes (Shared Customize Slot 20, favourites/replace): https://joinkult.gg/games/tekken-8/patches/patch-1-11-acf89aba
- Ver.3.00 summary (shared 30, player customize multi-save): https://wukeer.com/tekken-8-update-3-00-is-here-with-a-wealth-of-character-balance-changes-ranked-reset-more-playstation-universe
- Community recipe examples proving slot/colour-zone/transform data model: https://tekken8combo.kagewebsite.com/customization/customization-1544

### Tekken 7
- Twinfinite customize guide (16 categories): https://twinfinite.net/ps4/tekken-7-customize-character-how/
- Twinfinite equip items/weapons (upper/lower accessory): https://twinfinite.net/ps4/tekken-7-equip-items-weapons-how/
- TKDataPatcher docs (internal slot IDs 1-17): https://tekkenmods.com/documentation/Tekken_7/TKDataPatcher/
- PlayStation Store SP3 items (glasses/accessories/hairstyles/facial hair/effects/auras + panels/health bars/plates): https://store.playstation.com/en-ca/product/UP0700-CUSA05972_00-PS4TK7SP3BONUS01

---

Signed: **Muse Fringe**
